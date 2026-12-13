/**
 * The `new-theme` run state on disk and in Git (#103): the state file, its lock, the step's Git range, and the gate
 * packet. `shared/run-state.ts` holds the table and the checks that need none of this.
 *
 * Everything lives under `.tmp/new-theme/` in the checkout: `active` names the one theme whose run this worktree holds,
 * `<id>/state.json` is its position, `<id>/packets/` the packets built from it. The run's own evidence sits beside them:
 * `<id>/pool.json` (the reference pool), `<id>/synthesis.json`, `<id>/previews.json` (the live previews' addresses) and
 * the page slices a synthesis names. Only this module writes the state, under one lock, by atomic rename.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  STEPS,
  changedDecisions,
  checkPool,
  checkSynthesis,
  decisions,
  gatePrerequisites,
  gateQuestion,
  mayChange,
  openBriefLines,
  openDecisions,
  roundFindings,
  section,
  slicePaths,
  type Gate,
  type PacketRecord,
  type Pool,
  type RunState,
  type SynthesisQuestion,
} from './run-state.ts';
import { REVISION_FILE, themeTreeDigest, type ShowcaseStamp } from './run-state-tree.ts';

export const RUN_DIR = '.tmp/new-theme';

export function runPaths(root: string, theme: string) {
  const dir = join(root, RUN_DIR, theme);
  return {
    dir,
    state: join(dir, 'state.json'),
    packets: join(dir, 'packets'),
    pool: join(dir, 'pool.json'),
    synthesis: join(dir, 'synthesis.json'),
    previews: join(dir, 'previews.json'),
  };
}

export const activeFile = (root: string) => join(root, RUN_DIR, 'active');

/** The theme whose run this checkout holds, or nothing: the fast path every hook takes first. */
export function activeTheme(root: string): string | undefined {
  try {
    return readFileSync(activeFile(root), 'utf8').trim() || undefined;
  } catch {
    return undefined;
  }
}

export function loadState(root: string, theme: string): RunState | undefined {
  const file = runPaths(root, theme).state;
  if (!existsSync(file)) return undefined;
  return JSON.parse(readFileSync(file, 'utf8')) as RunState;
}

const sleep = (ms: number) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/** Runs `fn` holding the checkout's run-state lock: a directory, made atomically, with the holder's pid inside. */
export function withLock<T>(root: string, fn: () => T): T {
  const lock = join(root, RUN_DIR, '.lock');
  mkdirSync(join(root, RUN_DIR), { recursive: true });
  const deadline = Date.now() + 10_000;
  for (;;) {
    try {
      mkdirSync(lock);
      writeFileSync(join(lock, 'pid'), String(process.pid));
      break;
    } catch {
      let stale = false;
      try {
        const pid = Number(readFileSync(join(lock, 'pid'), 'utf8'));
        try {
          process.kill(pid, 0);
        } catch {
          stale = true;
        }
      } catch {
        // No pid yet: stale only once it is old enough that its maker has surely died.
        try {
          stale = Date.now() - statSync(lock).mtimeMs > 5_000;
        } catch {
          stale = false;
        }
      }
      if (stale) rmSync(lock, { recursive: true, force: true });
      else if (Date.now() > deadline) throw new Error(`The run-state lock ${lock} is held; try again.`);
      else sleep(50);
    }
  }
  try {
    return fn();
  } finally {
    rmSync(lock, { recursive: true, force: true });
  }
}

/** Writes the state atomically. Call it inside `withLock`, after reading the state there. */
export function saveState(root: string, state: RunState): void {
  const { dir, state: file } = runPaths(root, state.theme);
  mkdirSync(dir, { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, JSON.stringify(state, null, 2) + '\n');
  renameSync(tmp, file);
}

/** Reads, changes and writes the state under the lock. */
export function updateState(root: string, theme: string, change: (state: RunState) => void): RunState {
  return withLock(root, () => {
    const state = loadState(root, theme);
    if (!state) throw new Error(`No run state for ${theme}.`);
    change(state);
    saveState(root, state);
    return state;
  });
}

// ---------------------------------------------------------------------------------------------------------------
// Git.

export function git(root: string, args: string[]): string {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 });
}

export const headOf = (root: string) => git(root, ['rev-parse', 'HEAD']).trim();
export const branchOf = (root: string) => git(root, ['rev-parse', '--abbrev-ref', 'HEAD']).trim();

export function commitExists(root: string, commit: string): boolean {
  try {
    git(root, ['cat-file', '-e', `${commit}^{commit}`]);
    return true;
  } catch {
    return false;
  }
}

export function isAncestor(root: string, a: string, b: string): boolean {
  try {
    git(root, ['merge-base', '--is-ancestor', a, b]);
    return true;
  } catch {
    return false;
  }
}

/** Paths changed in the working tree and index, untracked files included, both sides of a rename. */
export function dirtyPaths(root: string): string[] {
  const out = git(root, ['status', '--porcelain=v1', '-z', '-uall']);
  const parts = out.split('\0').filter(Boolean);
  const paths: string[] = [];
  for (let i = 0; i < parts.length; i++) {
    const status = parts[i].slice(0, 2);
    paths.push(parts[i].slice(3));
    if (status.includes('R') || status.includes('C')) paths.push(parts[++i]);
  }
  return paths;
}

/** Paths the branch's own commits changed since a commit: first parent only, merges of the base left out. */
export function committedPathsSince(root: string, since: string): string[] {
  const out = git(root, ['log', '--first-parent', '--no-merges', '--format=', '--name-only', '-z', '--no-renames', `${since}..HEAD`]);
  return [...new Set(out.split(/[\0\n]/).filter(Boolean))];
}

/** Every path changed since the step began, committed or not, that the step may not change. */
export function stepViolations(root: string, state: RunState): string[] {
  const scaffolded = existsSync(join(root, 'themes', state.theme, 'index.ts'));
  const paths = new Set([...committedPathsSince(root, state.stepCommit), ...dirtyPaths(root)]);
  return [...paths].flatMap((p) => {
    const r = mayChange({ theme: state.theme, step: state.step, scaffolded }, p);
    return r.ok ? [] : [r.reason!];
  });
}

export function readAt(root: string, commit: string, rel: string): string {
  try {
    return git(root, ['show', `${commit}:${rel}`]);
  } catch {
    return '';
  }
}

export function sha256(data: string | Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

function readIf(file: string): string | undefined {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return undefined;
  }
}

function readJson<T>(file: string): T | undefined {
  const text = readIf(file);
  if (text === undefined) return undefined;
  try {
    return JSON.parse(text) as T;
  } catch {
    return undefined;
  }
}

/** The kits a theme ships, by their file names under `kits/`. */
export function kitIds(root: string, theme: string): string[] {
  const dir = join(root, 'themes', theme, 'kits');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => f.endsWith('.ts') && f !== 'index.ts')
    .map((f) => f.slice(0, -3))
    .sort();
}

// ---------------------------------------------------------------------------------------------------------------
// The gate packet.

export interface PacketInputs {
  digest: string;
  head: string;
  tree: string;
  pool?: Pool;
  synthesis?: { questions?: SynthesisQuestion[] };
  previews: { url: string }[];
  problems: string[];
}

/**
 * Everything the author is shown, hashed: the commit, the rendered tree, the records, the pool, the synthesis and its
 * slices, the preview addresses and the score. The process audit is given this digest and the packet's own digest adds
 * the audit, so a slice replaced at the same commit, or an audit of other inputs, never passes for this packet.
 */
export function packetInputs(root: string, state: RunState, gate: Gate): PacketInputs {
  const paths = runPaths(root, state.theme);
  const problems: string[] = [];
  const head = headOf(root);
  const tree = themeTreeDigest(root, state.theme);
  const pool = readJson<Pool>(paths.pool);
  const synthesis = readJson<{ questions?: SynthesisQuestion[] }>(paths.synthesis);
  if (existsSync(paths.synthesis) && !synthesis) problems.push('synthesis.json is not valid JSON');
  if (existsSync(paths.pool) && !pool) problems.push('pool.json is not valid JSON');
  const previewsRaw = readJson<unknown>(paths.previews);
  const previews = Array.isArray(previewsRaw) ? (previewsRaw as { url: string }[]).filter((p) => typeof p?.url === 'string') : [];
  const slices: Record<string, string> = {};
  for (const rel of slicePaths(synthesis)) {
    const file = join(root, rel);
    if (!existsSync(file)) problems.push(`the slice ${rel} does not exist`);
    else slices[rel] = sha256(readFileSync(file));
  }
  const t = join(root, 'themes', state.theme);
  const digest = sha256(
    JSON.stringify({
      theme: state.theme,
      gate,
      round: state.round,
      head,
      tree,
      brief: sha256(readIf(join(t, 'BRIEF.md')) ?? ''),
      review: sha256(readIf(join(t, 'REVIEW.md')) ?? ''),
      pool: sha256(readIf(paths.pool) ?? ''),
      synthesis: sha256(readIf(paths.synthesis) ?? ''),
      previews: sha256(readIf(paths.previews) ?? ''),
      slices,
      score: state.score ?? null,
    }),
  );
  return { digest, head, tree, pool, synthesis, previews, problems };
}

export async function fetchStamp(url: string, timeoutMs = 4000): Promise<ShowcaseStamp | string> {
  try {
    const page = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), redirect: 'manual' });
    if (page.status < 200 || page.status > 299) return `${url} answers ${page.status}`;
    await page.arrayBuffer();
    const stampUrl = new URL(`/${REVISION_FILE}`, url).toString();
    const res = await fetch(stampUrl, { signal: AbortSignal.timeout(timeoutMs), cache: 'no-store' });
    if (!res.ok) return `${url} serves no ${REVISION_FILE}: start it with \`npm run showcase\``;
    const stamp = (await res.json()) as ShowcaseStamp;
    return stamp;
  } catch (e) {
    return `${url} does not answer (${(e as Error).message})`;
  }
}

/** Whether each preview answers and serves this tree, and (at Gate B) whether the showcase and every kit are there. */
export async function checkPreviews(root: string, state: RunState, gate: Gate, inputs: PacketInputs): Promise<{ failures: string[]; lines: string[] }> {
  const failures: string[] = [];
  const lines: string[] = [];
  if (gate === 'A1') return { failures, lines };
  if (!inputs.previews.length) failures.push(`previews.json lists no live preview; Gate ${gate} shows the real pages`);
  const served = new Set<string>();
  for (const p of inputs.previews) {
    const stamp = await fetchStamp(p.url);
    if (typeof stamp === 'string') {
      failures.push(stamp);
      continue;
    }
    if (stamp.theme !== state.theme) failures.push(`${p.url} serves ${stamp.theme}, not ${state.theme}`);
    else if (stamp.tree !== inputs.tree) failures.push(`${p.url} serves another revision of ${state.theme}: rebuild it or run it with --watch`);
    else served.add(stamp.starter ?? 'showcase');
    lines.push(`- ${p.url}: ${stamp.starter ? `kit ${stamp.starter}` : 'the showcase'}${stamp.variation ? `, ${stamp.variation}` : ''}`);
  }
  if (gate === 'B') {
    for (const want of ['showcase', ...kitIds(root, state.theme)]) {
      if (!served.has(want)) failures.push(`no live preview of ${want === 'showcase' ? 'the showcase' : `kit ${want}`} at this revision`);
    }
  }
  return { failures, lines };
}

function scoreProblems(root: string, state: RunState, gate: Gate): string[] {
  if (gate === 'A1') return [];
  const s = state.score;
  if (!s) return [`no design-loop score is recorded (\`npm run run-state -- score ${state.theme} <value> --commit <sha> --surface ${gate === 'B' ? 'theme' : 'foundations'}\`)`];
  if (gate === 'B' && s.surface !== 'theme') return ['Gate B needs the whole theme scored, not its foundations'];
  if (!commitExists(root, s.commit) || !isAncestor(root, s.commit, 'HEAD')) return [`the score's commit ${s.commit.slice(0, 7)} is not in this branch`];
  const since = git(root, ['diff', '--name-only', s.commit, 'HEAD', '--', `themes/${state.theme}`])
    .split('\n')
    .filter((p) => p && !p.endsWith('.md'));
  if (since.length) return [`the theme changed after the score's commit ${s.commit.slice(0, 7)} (${since.slice(0, 3).join(', ')}${since.length > 3 ? ', …' : ''}): re-score it`];
  return [];
}

export interface BuiltPacket {
  markdown: string;
  record: PacketRecord;
  file: string;
}

/** Builds the packet for the current gate at HEAD and checks it. Writes nothing but the packet file. */
export async function buildPacket(root: string, state: RunState): Promise<BuiltPacket> {
  const gate = STEPS[state.step].gate;
  if (!gate) throw new Error(`${state.theme} is at ${state.step}, not a gate.`);
  const theme = state.theme;
  const t = `themes/${theme}`;
  const inputs = packetInputs(root, state, gate);
  const failures = [...inputs.problems, ...gatePrerequisites(state, gate)];

  const dirty = dirtyPaths(root);
  if (dirty.length) failures.push(`uncommitted changes (${dirty.slice(0, 3).join(', ')}${dirty.length > 3 ? ', …' : ''}): a gate shows committed work`);
  failures.push(...stepViolations(root, state));

  const review = readIf(join(root, t, 'REVIEW.md')) ?? '';
  const brief = readIf(join(root, t, 'BRIEF.md'));
  if (!brief) failures.push(`${t}/BRIEF.md does not exist`);
  for (const o of [...openDecisions(review, `${t}/REVIEW.md`), ...openBriefLines(brief ?? '', `${t}/BRIEF.md`)]) {
    failures.push(`${o.file}:${o.line}${o.id ? ` ${o.id}` : ''} leaves a value open (${o.what}): settle it by synthesis or the brief, with the reason`);
  }

  // Changes since the last approval of this gate, first.
  const base = state.approvals[gate]?.commit ?? state.startCommit;
  const changedFiles = git(root, ['diff', '--name-status', base, 'HEAD', '--', t]).trim();
  const dec = changedDecisions(readAt(root, base, `${t}/REVIEW.md`), review);
  const tokensChanged = git(root, ['diff', '--name-only', state.approvals.A2?.commit ?? state.startCommit, 'HEAD', '--', `${t}/tokens.ts`]).trim() !== '';
  if (gate !== 'A1' && tokensChanged) {
    const a2 = changedDecisions(readAt(root, state.approvals.A2?.commit ?? state.startCommit, `${t}/REVIEW.md`), review);
    if (!a2.added.length && !a2.changed.length && !a2.removed.length) {
      failures.push(`tokens.ts changed since Gate A2 with no Decisions row changed: a value is settled in the usage map first`);
    }
  }

  if (gate === 'A1') {
    if (!inputs.pool) failures.push(`no reference pool (.tmp/new-theme/${theme}/pool.json): build it from the brief (owner-review.md, step 4)`);
    else failures.push(...checkPool(inputs.pool));
  } else {
    if (!decisions(review).size) failures.push(`${t}/REVIEW.md has no Decisions: the usage map comes before Gate A2`);
    const approvedPool = state.approvals.A1?.pool;
    if (!approvedPool) failures.push('no reference pool was approved at Gate A1');
    else if (sha256(readIf(runPaths(root, theme).pool) ?? '') !== approvedPool) failures.push('pool.json changed after Gate A1 approved it: take the pool back to A1');
    if (inputs.synthesis) failures.push(...checkSynthesis(inputs.synthesis, inputs.pool));
  }
  failures.push(...scoreProblems(root, state, gate));

  let findingRows: string[] = [];
  if (state.round > 0 && review) {
    const r = roundFindings(review, state.round);
    if (!r.findings?.length) failures.push(`${t}/REVIEW.md has no Findings for round ${state.round}`);
    const block = section(review, new RegExp(`^##\\s+Round\\s+${state.round}\\b`));
    const sub = block && section(block.lines.join('\n'), /^###\s+Findings\b/);
    findingRows = sub ? sub.lines.slice(1).filter((l) => l.trim()) : [];
  }

  const previews = await checkPreviews(root, state, gate, inputs);
  failures.push(...previews.failures);

  if (!state.audit) failures.push(`no process audit for this packet (references/codex.md, "Process audit"; give it inputs ${inputs.digest})`);
  else if (state.audit.inputs !== inputs.digest) failures.push(`the process audit read other inputs (${state.audit.inputs.slice(0, 12)}); audit this packet's (${inputs.digest})`);
  else if (state.audit.verdict !== 'pass') failures.push('the process audit failed: a process failure blocks the gate');

  const question = gateQuestion(theme, gate, state.round, inputs.digest);
  const md: string[] = [`# Gate ${gate}: ${theme}, round ${state.round}`, '', `Commit ${inputs.head}. Inputs ${inputs.digest}.`, ''];
  md.push('## Changes since the last approval', '');
  md.push(
    state.approvals[gate]
      ? `Since Gate ${gate} was approved at ${state.approvals[gate]!.commit.slice(0, 7)} (${state.approvals[gate]!.provenance}, ${state.approvals[gate]!.at}).`
      : `Gate ${gate} has not been approved before; compared with ${base.slice(0, 7)}, where the run began.`,
  );
  md.push('', `Decisions added: ${dec.added.join(', ') || 'none'}. Changed: ${dec.changed.join(', ') || 'none'}. Removed: ${dec.removed.join(', ') || 'none'}.`, '');
  md.push(changedFiles ? ['```text', changedFiles, '```'].join('\n') : 'No file under the theme changed.', '');
  if (gate === 'A1') {
    md.push('## The brief', '', `${t}/BRIEF.md at ${inputs.head.slice(0, 7)}.`, '');
    md.push('## The reference pool', '');
    if (inputs.pool) {
      md.push(`Traits: ${inputs.pool.traits.map((x) => `${x.id} (${x.text})`).join('; ')}.`, '');
      md.push('| Site | Use | Fit | Why |', '| --- | --- | --- | --- |');
      for (const s of inputs.pool.sites) {
        const fit = Object.values(s.scores ?? {}).reduce((a, b) => a + b, 0);
        md.push(`| ${s.name} (${s.url}) | ${s.use} | ${fit} of ${inputs.pool.traits.length * 2} | ${s.why} |`);
      }
      md.push('');
    }
  } else {
    md.push('## Live previews', '', ...(previews.lines.length ? previews.lines : ['None.']), '');
    md.push('## Score', '');
    md.push(state.score ? `${state.score.value} for the ${state.score.surface}, scored at ${state.score.commit.slice(0, 7)} (${state.score.at}).` : 'None.', '');
  }
  if (state.round > 0) md.push(`## Findings, round ${state.round}`, '', ...(findingRows.length ? findingRows : ['None.']), '');
  const candidates = (inputs.synthesis?.questions ?? []).filter((q) => q.round === state.round && q.candidates?.length);
  if (candidates.length) {
    md.push('## Candidates', '', 'Each value is settled; the others are shown beside it at 1280 and 390.', '');
    for (const q of candidates) {
      md.push(`- ${q.id} (${q.decision}, ${q.role}): ${q.range}`);
      for (const c of q.candidates!) md.push(`  - ${c.settled ? 'settled' : 'beside it'}: ${c.value} (${Object.entries(c.slices).map(([w, p]) => `${w}: ${p}`).join(', ')})`);
    }
    md.push('');
  }
  md.push('## Process audit', '', state.audit ? `${state.audit.verdict}, on inputs ${state.audit.inputs.slice(0, 12)}.` : 'None.', '');
  md.push('## The question', '', question, '', 'Approve, Change or Stop here. Anything typed is kept as Change notes.', '');
  if (failures.length) md.push('## Not ready', '', ...failures.map((f) => `- ${f}`), '');
  const markdown = md.join('\n');
  const digest = sha256(markdown);
  const file = join(runPaths(root, theme).packets, `${gate}-r${state.round}-${inputs.digest.slice(0, 12)}.md`);
  return {
    markdown,
    file,
    record: { gate, round: state.round, head: inputs.head, inputs: inputs.digest, digest, question, ok: failures.length === 0, failures, at: new Date().toISOString() },
  };
}

/**
 * Why the recorded packet no longer describes what the author would see: HEAD, the tree or any evidence moved since it
 * was built. Checked before the question is asked, when its answer arrives, and when `next` consumes it. No network.
 */
export function packetStale(root: string, state: RunState): string[] {
  const gate = STEPS[state.step].gate;
  const p = state.packet;
  if (!gate) return [`${state.step} is not a gate`];
  if (!p || p.gate !== gate || p.round !== state.round) return [`no packet is built for Gate ${gate}, round ${state.round}`];
  if (!p.ok) return [`the packet fails: ${p.failures.slice(0, 3).join('; ')}`];
  const now = packetInputs(root, state, gate);
  const out: string[] = [];
  if (now.head !== p.head) out.push(`HEAD moved from ${p.head.slice(0, 7)} to ${now.head.slice(0, 7)} after the packet was built`);
  else if (now.digest !== p.inputs) out.push('the packet inputs changed after it was built');
  const dirty = dirtyPaths(root);
  if (dirty.length) out.push(`uncommitted changes (${dirty.slice(0, 3).join(', ')})`);
  if (out.length) out.push(`rebuild it: npm run run-state -- packet ${state.theme}`);
  return out;
}

export function writePacket(built: BuiltPacket): void {
  mkdirSync(join(built.file, '..'), { recursive: true });
  writeFileSync(built.file, built.markdown);
}
