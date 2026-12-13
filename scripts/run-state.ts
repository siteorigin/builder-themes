/**
 * The `new-theme` run's position (#103): the only way a run moves from step to step, records a score or an audit, and
 * builds the gate packet. The hooks in `.claude/settings.json` (scripts/run-state-hook.mjs) print the state every turn
 * and refuse what the current step does not allow.
 *
 *   npm run run-state -- start <id>                                  begin a run (or resume one: an existing state wins)
 *   npm run run-state -- start <id> --at <step> --approved A1=<sha>[,A2=<sha>]
 *                                                                    adopt a theme begun before run state
 *   npm run run-state -- show [<id>]                                 the state, as the hooks print it
 *   npm run run-state -- next <id> [<step>]                          move on, if the step's exit checks pass
 *   npm run run-state -- score <id> <value> --commit <sha> --surface foundations|theme
 *   npm run run-state -- audit <id> <report.json>                    the gate's process audit (references/codex.md)
 *   npm run run-state -- packet <id>                                 build and check the gate packet at HEAD
 *   npm run run-state -- check-packet <id>                           is the built packet still what the author would see
 *   npm run run-state -- stop <id>                                   release the checkout once the author stopped the run
 *
 * Runs under plain `node` (erasable TypeScript), like the hook.
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, appendFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  ADOPTABLE,
  AFTER_GATE,
  GATES,
  STEPS,
  STEP_IDS,
  afterGate,
  afterRescore,
  checkPool,
  checkSynthesis,
  decisions,
  describe,
  gateStep,
  maxRound,
  openBriefLines,
  openDecisions,
  roundFindings,
  type Gate,
  type Pool,
  type RunState,
  type Step,
} from '../shared/run-state.ts';
import {
  activeFile,
  activeTheme,
  branchOf,
  buildPacket,
  checkPreviews,
  commitExists,
  dirtyPaths,
  git,
  headOf,
  isAncestor,
  loadState,
  foundationsMoved,
  packetFileProblems,
  packetInputs,
  positionProblems,
  renderedChanges,
  packetStale,
  runPaths,
  saveState,
  sha256,
  stepViolations,
  updateState,
  withLock,
  writePacket,
} from '../shared/run-state-io.ts';

const root = git(process.cwd(), ['rev-parse', '--show-toplevel']).trim();

class Refusal extends Error {}

function refuse(lines: string[] | string): never {
  throw new Refusal(Array.isArray(lines) ? lines.join('\n') : lines);
}

function opt(args: string[], name: string): string | undefined {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
}

function themeArg(args: string[]): string {
  const id = args[0] ?? activeTheme(root);
  if (!id || !/^[a-z][a-z0-9-]*$/.test(id)) refuse('Name the theme: npm run run-state -- <command> <id>');
  return id;
}

function must(theme: string): RunState {
  const state = loadState(root, theme);
  if (!state) refuse(`No run state for ${theme}. Begin with: npm run run-state -- start ${theme}`);
  return state;
}

const review = (theme: string) => {
  try {
    return readFileSync(join(root, 'themes', theme, 'REVIEW.md'), 'utf8');
  } catch {
    return '';
  }
};
const scaffolded = (theme: string) => existsSync(join(root, 'themes', theme, 'index.ts'));

/** Commands that move the run need the hooks on: the checkout's marker must name this theme. */
function requireActive(theme: string): void {
  const active = activeTheme(root);
  if (active !== theme) {
    refuse(active ? `This checkout holds ${active}'s run, not ${theme}'s.` : `The hooks are off: this checkout holds no run. Resume with npm run run-state -- start ${theme}.`);
  }
}

/** Clears the marker only if it names this theme, under the lock. */
function release(theme: string): void {
  if (activeTheme(root) === theme) rmSync(activeFile(root), { force: true });
}

/** The process audit's checks, each answered (references/process-audit.schema.json). */
const AUDIT_CHECKS = ['pool-from-brief', 'synthesis-on-pool', 'values-in-usage-map', 'apply-follows-findings', 'nothing-left-open', 'one-question', 'rescored', 'approvals-given'];
const now = () => new Date().toISOString();

function readPool(theme: string): Pool | undefined {
  try {
    return JSON.parse(readFileSync(runPaths(root, theme).pool, 'utf8')) as Pool;
  } catch {
    return undefined;
  }
}

/**
 * The state with every approved gate the round's findings name outstanding, as they stand when a round's own rescore
 * (after its apply) ends; the whole theme's rescore after review leaves the gates a round already took alone.
 */
function withFindingGates(state: RunState): RunState {
  if (state.history.at(-1)?.from !== 'apply') return state;
  const md = review(state.theme);
  const named = new Set<Gate>([...(state.roundGates ?? []), ...(md ? (roundFindings(md, state.round).findings ?? []).flatMap((f) => f.gates) : [])]);
  return { ...state, outstanding: GATES.filter((g) => state.outstanding.includes(g) || (named.has(g) && state.approvals[g])) };
}

/** The state with Gate A2 outstanding when the foundations changed since it approved them. */
function withA2(state: RunState): RunState {
  if (state.outstanding.includes('A2') || !foundationsMoved(root, state).length) return state;
  return { ...state, outstanding: GATES.filter((g) => g === 'A2' || state.outstanding.includes(g)) };
}

function moveTo(state: RunState, to: Step, head = headOf(root)): void {
  state.history.push({ from: state.step, to, at: now(), commit: head });
  state.step = to;
  state.stepCommit = head;
  state.pending = undefined;
  if (STEPS[to].gate) state.packet = undefined;
}

// ---------------------------------------------------------------------------------------------------------------

function start(args: string[]): void {
  const theme = themeArg(args);
  const at = opt(args, 'at') as Step | undefined;
  withLock(root, () => {
    const active = activeTheme(root);
    if (active && active !== theme) refuse(`This checkout holds ${active}'s run. One run per worktree: start ${theme} in its own worktree.`);
    const existing = loadState(root, theme);
    if (existing) {
      if (at) refuse(`${theme} already has run state at ${existing.step}; it wins over --at.`);
      writeFileSync(activeFile(root), theme + '\n');
      return;
    }
    const head = headOf(root);
    const state: RunState = {
      version: 1,
      theme,
      branch: branchOf(root),
      step: 'brief',
      round: maxRound(review(theme)),
      stepCommit: head,
      startCommit: head,
      approvals: {},
      outstanding: [],
      receipts: [],
      history: [],
    };
    if (at) {
      const needs = ADOPTABLE[at];
      if (!needs) refuse(`--at takes one of ${Object.keys(ADOPTABLE).join(', ')}.`);
      const given = Object.fromEntries((opt(args, 'approved') ?? '').split(',').filter(Boolean).map((kv) => kv.split('=')));
      for (const g of needs) {
        const commit = given[g];
        if (!commit) refuse(`Adopting at ${at} needs the revision Gate ${g} approved: --approved ${needs.map((x) => `${x}=<sha>`).join(',')}`);
        if (!commitExists(root, commit) || !isAncestor(root, commit, 'HEAD')) refuse(`${commit} is not a commit in this branch.`);
        state.approvals[g as Gate] = { commit: git(root, ['rev-parse', commit]).trim(), at: now(), provenance: 'adopted' };
      }
      // No reference pool was approved at A1 before run state, so the adopted run opens A1 once, then carries on; and
      // A2 again when the foundations changed since the revision it approved.
      state.step = 'gate-A1';
      state.outstanding = ['A1'];
      state.outstanding = withA2(state).outstanding;
      state.continuation = at;
    }
    saveState(root, state);
    writeFileSync(activeFile(root), theme + '\n');
  });
  show([theme]);
}

function show(args: string[]): void {
  const state = must(themeArg(args));
  const lines = [describe(state)];
  const approvals = GATES.filter((g) => state.approvals[g]).map((g) => `${g} ${state.approvals[g]!.commit.slice(0, 7)} (${state.approvals[g]!.provenance})`);
  lines.push(`Approvals: ${approvals.join(', ') || 'none'}.`);
  const open = state.receipts.filter((r) => !r.consumed);
  if (open.length) lines.push(`Answers not yet acted on: ${open.map((r) => `${r.gate} round ${r.round}: ${r.answer}${r.current ? '' : ' (stale)'}`).join('; ')}.`);
  lines.push(`State: ${runPaths(root, state.theme).state}. Evidence: ${runPaths(root, state.theme).dir}.`);
  if (activeTheme(root) !== state.theme) lines.push(`Not active in this checkout: npm run run-state -- start ${state.theme} to resume.`);
  console.log(lines.join('\n'));
}

/** Why the current step can't end yet, moving to `to`. */
function exitProblems(state: RunState, to: Step): string[] {
  const t = `themes/${state.theme}`;
  const out: string[] = [];
  out.push(...positionProblems(root, state));
  out.push(...stepViolations(root, state));
  const dirty = dirtyPaths(root);
  if (dirty.length) out.push(`commit the step's work first (${dirty.slice(0, 3).join(', ')}${dirty.length > 3 ? ', …' : ''})`);
  const md = review(state.theme);
  switch (state.step) {
    case 'brief': {
      if (!existsSync(join(root, t, 'BRIEF.md'))) out.push(`${t}/BRIEF.md does not exist`);
      const pool = readPool(state.theme);
      out.push(...(pool ? checkPool(pool) : [`no reference pool (.tmp/new-theme/${state.theme}/pool.json): build it from the brief`]));
      break;
    }
    case 'scaffold':
      if (!scaffolded(state.theme)) out.push(`${t}/index.ts does not exist: run npm run new-theme`);
      if (!existsSync(join(root, t, 'components', 'order.json'))) out.push(`${t}/components/order.json does not exist`);
      if (!readFileSync(join(root, 'themes', 'index.ts'), 'utf8').includes(`./${state.theme}'`)) out.push(`themes/index.ts does not register ${state.theme}`);
      break;
    case 'foundations':
      if (!decisions(md).size) out.push(`${t}/REVIEW.md has no Decisions: write the usage map`);
      break;
    case 'notes': {
      const r = roundFindings(md, state.round);
      const notes = join(runPaths(root, state.theme).dir, `notes-${state.round}.md`);
      const scratch = existsSync(notes) ? readFileSync(notes, 'utf8').trim() : '';
      if (md ? !r.notes : !scratch) out.push(md ? `${t}/REVIEW.md has no "## Round ${state.round}" with its "### Notes" written up` : `no notes for round ${state.round} in ${notes}`);
      break;
    }
    case 'trace': {
      if (!md) break;
      const r = roundFindings(md, state.round);
      if (!r.findings?.length) out.push(`round ${state.round} has no Findings table`);
      for (const f of r.findings ?? []) {
        if (!f.gates.length && !f.reopensNone) out.push(`finding ${f.id || `at line ${f.line}`} names no gate (A1, A2, B, or none for a correction within approved rules)`);
      }
      break;
    }
    case 'synthesis': {
      const file = runPaths(root, state.theme).synthesis;
      if (existsSync(file)) {
        let synthesis: unknown;
        try {
          synthesis = JSON.parse(readFileSync(file, 'utf8'));
        } catch {
          out.push('synthesis.json is not valid JSON');
          break;
        }
        // A new pool is measured only by a round that takes it back to A1, which comes before every later gate.
        const pinned = state.approvals.A1?.pool;
        const reopensA1 = !md || (roundFindings(md, state.round).findings ?? []).some((f) => f.gates.includes('A1'));
        if (pinned && !reopensA1 && sha256(readFileSync(runPaths(root, state.theme).pool)) !== pinned) {
          out.push(`pool.json changed after Gate A1 approved it: restore it from ${runPaths(root, state.theme).approvedPool}, or name A1 in a finding`);
        }
        out.push(...checkSynthesis(synthesis, readPool(state.theme), state.round));
      }
      break;
    }
    case 'decide': {
      const ids = decisions(md);
      const found = roundFindings(md, state.round).findings;
      // A round before the scaffold records its findings in the brief and its notes; once REVIEW.md exists they are here.
      if (md && !found?.length) out.push(`round ${state.round} has no findings in a Findings table: each finding is decided there`);
      for (const f of found ?? []) {
        const named = f.decision.match(/\bD\d+\b/g) ?? [];
        if (!named.length) out.push(`finding ${f.id || `at line ${f.line}`} names no decision`);
        for (const d of named) if (!ids.has(d)) out.push(`finding ${f.id} names ${d}, which the Decisions index lacks`);
      }
      const brief = existsSync(join(root, t, 'BRIEF.md')) ? readFileSync(join(root, t, 'BRIEF.md'), 'utf8') : '';
      for (const o of [...openDecisions(md, `${t}/REVIEW.md`), ...openBriefLines(brief, `${t}/BRIEF.md`)]) out.push(`${o.file}:${o.line}${o.id ? ` ${o.id}` : ''} leaves a value open (${o.what})`);
      break;
    }
    case 'rescore': {
      // Once the theme renders, a round's applied changes are scored before any gate sees them, A1 included.
      const gate = GATES.find((g) => state.outstanding.includes(g));
      const entered = state.history.filter((h) => h.to === 'apply').at(-1)?.commit;
      const applied = entered ? renderedChanges(root, state.theme, entered) : [];
      const needed = scaffolded(state.theme) && (applied.length > 0 || (gate !== undefined && gate !== 'A1'));
      if (needed) {
        // A score stands for the rendering it reviewed: fresh while nothing the theme renders from has changed since.
        const s = state.score;
        if (!s) out.push('no score recorded: npm run run-state -- score <id> <value> --commit <sha> --surface foundations|theme');
        else if (!commitExists(root, s.commit) || !isAncestor(root, s.commit, 'HEAD')) out.push(`the score's commit ${s.commit.slice(0, 7)} is not in this branch`);
        else if (renderedChanges(root, state.theme, s.commit).length) out.push(`the theme changed after the score's commit ${s.commit.slice(0, 7)}: re-score it`);
      }
      break;
    }
  }
  if (to === 'notes' && !['components', 'content', 'review', 'handover'].includes(state.step)) out.push(`a round of notes opens from a gate's Change, or from components, content, review or handover`);
  return out;
}

async function next(args: string[]): Promise<void> {
  const theme = themeArg(args);
  const want = args[1] as Step | undefined;
  if (want && !STEP_IDS.includes(want)) refuse(`${want} is not a step.`);
  const before = must(theme);
  if (before.step === 'stopped') {
    const moved = positionProblems(root, before);
    if (moved.length) refuse([`${theme} stopped where the checkout no longer stands:`, ...moved.map((p) => `- ${p}`)]);
  } else requireActive(theme);
  const gate = STEPS[before.step].gate;
  if (gate) return await nextFromGate(theme, gate, want);
  let to: Step;
  if (before.step === 'done') refuse('The run is done.');
  if (before.step === 'stopped') to = before.stoppedAt ?? 'gate-A1';
  else if (before.step === 'rescore') to = afterRescore(withA2(withFindingGates(before)));
  else {
    const allowed = STEPS[before.step].next;
    to = want ?? allowed[0];
    if (!allowed.includes(to)) refuse(`${before.step} moves to ${allowed.join(' or ')}, not ${to}.`);
  }
  if (want && want !== to) refuse(`${before.step} moves to ${to}, not ${want}.`);
  const problems = before.step === 'stopped' ? [] : exitProblems(before, to);
  if (problems.length) refuse([`${before.step} can't move to ${to} yet:`, ...problems.map((p) => `- ${p}`)]);
  const state = updateState(root, theme, (s) => {
    // The commit the next step starts from, read before the checks that hold it.
    const checked = headOf(root);
    if (s.step !== before.step) refuse('The state changed while checking; run next again.');
    if (s.step !== 'stopped' && activeTheme(root) !== theme) refuse(`The run was released while checking: npm run run-state -- start ${theme} to resume.`);
    // The exit checks run again under the lock, on that commit.
    if (s.step !== 'stopped') {
      const now = exitProblems(s, to);
      if (now.length) refuse([`${s.step} can't move to ${to} yet:`, ...now.map((p) => `- ${p}`)]);
    }
    if (s.step === 'rescore') {
      s.outstanding = withA2(withFindingGates(s)).outstanding;
      if (afterRescore(s) !== to) refuse('The state changed while checking; run next again.');
    }
    if (to === 'notes') {
      s.round = Math.max(s.round, maxRound(review(theme))) + 1;
      s.opened = s.step;
      s.continuation ??= s.step;
      // A visible change found at handover goes back through Gate B.
      if (s.step === 'handover' && !s.outstanding.includes('B')) s.outstanding = GATES.filter((g) => g === 'B' || s.outstanding.includes(g));
    }
    if (s.step === 'trace') {
      const md = review(theme);
      s.roundGates = md ? [...new Set((roundFindings(md, s.round).findings ?? []).flatMap((f) => f.gates))] : [];
    }
    if (s.step === 'decide') {
      const md = review(theme);
      const gates = new Set<Gate>(md ? (roundFindings(md, s.round).findings ?? []).flatMap((f) => f.gates) : ['A1']);
      for (const g of s.roundGates ?? []) gates.add(g);
      // A round opened from a gate takes that gate again, and one opened from handover takes B.
      const opened = s.opened && STEPS[s.opened].gate;
      if (opened) gates.add(opened);
      // A gate not yet approved comes in its own time: a finding can only reopen one the author has seen.
      s.outstanding = GATES.filter((g) => ((gates.has(g) && (s.approvals[g] || g === opened)) || s.outstanding.includes(g)));
    }
    // The whole result reviewed and re-scored goes to Gate B.
    if (s.step === 'review' && to === 'rescore' && !s.outstanding.includes('B')) s.outstanding = GATES.filter((g) => g === 'B' || s.outstanding.includes(g));
    if (s.step === 'stopped') {
      const active = activeTheme(root);
      if (active && active !== theme) refuse(`This checkout holds ${active}'s run.`);
      s.stoppedAt = undefined;
      writeFileSync(activeFile(root), theme + '\n');
    }
    const resumedFrom = s.step === 'stopped' ? s.stoppedCommit : undefined;
    if (headOf(root) !== checked) refuse('A commit landed while checking; run next again.');
    moveTo(s, to, checked);
    if (resumedFrom) {
      // Resuming continues the step that stopped: what was committed while the hooks were off is held to it too.
      s.stepCommit = resumedFrom;
      s.stoppedCommit = undefined;
    }
    if (!STEPS[to].gate && to !== 'notes' && !['trace', 'synthesis', 'decide', 'apply', 'rescore'].includes(to) && !s.outstanding.length) {
      s.continuation = undefined;
      s.opened = undefined;
    }
    if (to === 'done') release(theme);
  });
  show([state.theme]);
}

async function nextFromGate(theme: string, gate: Gate, want: Step | undefined): Promise<void> {
  const before = must(theme);
  const stale = packetStale(root, before);
  if (stale.length) refuse([`Gate ${gate} has no current packet:`, ...stale.map((p) => `- ${p}`)]);
  const p = before.packet!;
  const receipt = [...before.receipts].reverse().find((r) => r.gate === gate && r.round === before.round && r.inputs === p.inputs && r.packet === p.digest && !r.consumed);
  if (!receipt) refuse(`Gate ${gate} has no answer from the author to this packet to act on. Ask: "${p.question}" with Approve, Change, Stop here.`);
  if (!receipt.current) refuse('The answer came after the packet changed; build the packet again and ask again.');
  if (receipt.answer === 'Approve') {
    // What was approved is still what the previews serve.
    const previews = await checkPreviews(root, before, gate, packetInputs(root, before, gate), p.previews);
    if (previews.failures.length) refuse([`The previews no longer show what Gate ${gate}'s packet showed:`, ...previews.failures.map((f) => `- ${f}`)]);
  }
  const poolFile = runPaths(root, theme).pool;
  const state = updateState(root, theme, (s) => {
    // The commit the answer moves on from, read before the checks that hold it: the one the packet was built at.
    const checked = headOf(root);
    if (checked !== p.head) refuse('A commit landed after the packet was built; build the packet again and ask again.');
    const r = s.receipts.find((x) => x.toolUseId === receipt.toolUseId && x.sessionId === receipt.sessionId);
    const same = s.packet && s.packet.digest === p.digest && s.packet.inputs === p.inputs && s.audit?.report === before.audit?.report;
    if (!r || r.consumed || s.step !== before.step || s.round !== before.round || !same) refuse('The state changed while checking; run next again.');
    // Only the latest answer to this packet counts: one given after it supersedes it.
    const latest = [...s.receipts].reverse().find((x) => x.gate === gate && x.round === s.round && x.inputs === p.inputs && x.packet === p.digest && !x.consumed);
    if (latest !== r) refuse('A newer answer to this packet arrived while checking; run next again.');
    // The pool approved is the pool the packet showed: read once, and the inputs recomputed around it, under the lock.
    const pool = gate === 'A1' ? readFileSync(poolFile) : undefined;
    if (packetInputs(root, s, gate).digest !== p.inputs || (pool && !pool.equals(readFileSync(poolFile))) || packetFileProblems(root, theme, p).length) {
      refuse('The packet\'s inputs or file changed while checking; build the packet again.');
    }
    // The checkout is still the one the packet showed: committed, on the run's line.
    const moved = [...positionProblems(root, s), ...dirtyPaths(root).slice(0, 3).map((f) => `${f} has uncommitted changes`)];
    if (moved.length) refuse(['The checkout changed while checking:', ...moved.map((m) => `- ${m}`)]);
    if (activeTheme(root) !== theme) refuse(`The run was released while checking: npm run run-state -- start ${theme} to resume.`);
    // The answer acted on settles this packet: an earlier answer to it can't be taken up later.
    for (const x of s.receipts) if (x.gate === gate && x.round === s.round && x.packet === p.digest) x.consumed = true;
    let to: Step;
    if (r.answer === 'Approve') {
      s.approvals[gate] = {
        commit: s.packet!.head,
        at: now(),
        provenance: 'dialog',
        inputs: s.packet!.inputs,
        receipt: r.toolUseId,
        pool: pool ? sha256(pool) : s.approvals.A1?.pool,
      };
      // The approved pool is kept, so a later edit to pool.json can always be undone.
      if (pool) {
        mkdirSync(dirname(runPaths(root, theme).approvedPool), { recursive: true });
        writeFileSync(runPaths(root, theme).approvedPool, pool);
      }
      s.outstanding = s.outstanding.filter((g) => g !== gate);
      to = afterGate(s, gate);
      if (gate === 'A1' && to === 'scaffold' && scaffolded(theme)) to = 'foundations';
      if (!STEPS[to].gate) {
        s.continuation = undefined;
        s.opened = undefined;
      }
    } else if (r.answer === 'Change') {
      s.round = Math.max(s.round, maxRound(review(theme))) + 1;
      s.opened = s.step;
      s.continuation ??= gate === 'A1' && scaffolded(theme) ? 'foundations' : AFTER_GATE[gate];
      if (!s.outstanding.includes(gate)) s.outstanding = GATES.filter((g) => g === gate || s.outstanding.includes(g));
      if (r.text !== 'Change') {
        const dir = runPaths(root, theme).dir;
        mkdirSync(dir, { recursive: true });
        appendFileSync(join(dir, `notes-${s.round}.md`), `Gate ${gate}, ${r.at}:\n\n${r.text}\n\n`);
      }
      to = 'notes';
    } else {
      s.stoppedAt = s.step;
      s.stoppedCommit = s.stepCommit;
      to = 'stopped';
    }
    if (want && want !== to) refuse(`The author's answer (${r.answer}) moves Gate ${gate} to ${to}, not ${want}.`);
    if (headOf(root) !== checked) refuse('A commit landed while checking; run next again.');
    moveTo(s, to, checked);
    if (to === 'stopped') release(theme);
  });
  show([state.theme]);
}

function score(args: string[]): void {
  const theme = themeArg(args);
  const value = Number(args[1]);
  const commit = opt(args, 'commit');
  const surface = opt(args, 'surface');
  if (!Number.isFinite(value) || value < 0 || value > 10) refuse('The score is a number from 0 to 10.');
  if (!commit || !commitExists(root, commit) || !isAncestor(root, commit, 'HEAD')) refuse('--commit names the revision the design loop scored, in this branch.');
  if (surface !== 'foundations' && surface !== 'theme') refuse('--surface is foundations or theme.');
  must(theme);
  requireActive(theme);
  updateState(root, theme, (s) => {
    s.score = { value, commit: git(root, ['rev-parse', commit]).trim(), surface, at: now() };
  });
  console.log(`Recorded ${value} for the ${surface} at ${commit.slice(0, 7)}.`);
}

function audit(args: string[]): void {
  const theme = themeArg(args);
  const file = args[1];
  if (!file || !existsSync(file)) refuse('Give the process audit report: npm run run-state -- audit <id> <report.json>');
  const text = readFileSync(file, 'utf8');
  let report: { verdict?: string; inputs?: string; checks?: unknown[] };
  try {
    report = JSON.parse(text);
  } catch {
    refuse(`${file} is not JSON: the audit answers with references/process-audit.schema.json`);
  }
  if (report.verdict !== 'pass' && report.verdict !== 'fail') refuse('The report has no verdict (pass or fail).');
  if (typeof report.inputs !== 'string' || !/^[0-9a-f]{64}$/.test(report.inputs)) refuse("The report doesn't name the packet inputs it audited.");
  const checks = Array.isArray(report.checks) ? (report.checks as { id?: unknown; holds?: unknown; evidence?: unknown }[]) : [];
  for (const id of AUDIT_CHECKS) {
    const found = checks.filter((c) => c?.id === id);
    if (found.length !== 1) refuse(`The report answers check ${id} ${found.length} times; it answers each once.`);
    if (typeof found[0].holds !== 'boolean' || typeof found[0].evidence !== 'string' || !found[0].evidence.trim()) refuse(`Check ${id} needs holds (true or false) and its evidence.`);
  }
  if (checks.length !== AUDIT_CHECKS.length) refuse(`The report answers checks outside ${AUDIT_CHECKS.join(', ')}.`);
  const allHold = checks.every((c) => c.holds === true);
  if ((report.verdict === 'pass') !== allHold) refuse(`The verdict is ${report.verdict} but ${allHold ? 'every check holds' : 'a check does not hold'}.`);
  const state = must(theme);
  requireActive(theme);
  const gate = STEPS[state.step].gate;
  if (!gate) refuse(`${theme} is at ${state.step}; the process audit is for a gate.`);
  const verdict = report.verdict as 'pass' | 'fail';
  updateState(root, theme, (s) => {
    s.audit = { verdict, inputs: report.inputs!, report: sha256(text), at: now() };
  });
  const current = packetInputs(root, state, gate).digest;
  console.log(`Recorded the process audit: ${verdict}${report.inputs === current ? '' : ` (on inputs ${report.inputs.slice(0, 12)}, not the current ${current.slice(0, 12)})`}.`);
}

async function packet(args: string[]): Promise<void> {
  const theme = themeArg(args);
  const state = must(theme);
  requireActive(theme);
  if (!STEPS[state.step].gate) refuse(`${theme} is at ${state.step}; a packet is built at a gate.`);
  const built = await buildPacket(root, state);
  updateState(root, theme, (s) => {
    const same = s.step === state.step && s.round === state.round && JSON.stringify(s.score) === JSON.stringify(state.score) && JSON.stringify(s.audit) === JSON.stringify(state.audit);
    if (!same) refuse('The state changed while building; build again.');
    // A question already asked about this very packet stays open; one about another packet can't be answered for this.
    if (!s.pending || s.pending.inputs !== built.record.inputs || s.pending.packet !== built.record.digest) s.pending = undefined;
    s.packet = built.record;
    // Written under the lock, once this build is known to be the one recorded.
    writePacket(built);
  });
  console.log(`Packet: ${built.file}`);
  if (built.record.ok) console.log(`Passes. Ask exactly: "${built.record.question}" with the options Approve, Change, Stop here.`);
  else {
    console.log(`Not ready (${built.record.failures.length}):\n${built.record.failures.map((f) => `- ${f}`).join('\n')}`);
    process.exitCode = 1;
  }
}

async function checkPacket(args: string[]): Promise<void> {
  const theme = themeArg(args);
  const state = must(theme);
  const problems = packetStale(root, state);
  if (!problems.length) {
    const gate = STEPS[state.step].gate!;
    problems.push(...(await checkPreviews(root, state, gate, packetInputs(root, state, gate), state.packet!.previews)).failures);
  }
  if (problems.length) refuse(['The packet is not current:', ...problems.map((p) => `- ${p}`)]);
  console.log(`The packet for Gate ${state.packet!.gate}, round ${state.round}, is current: ${state.packet!.question}`);
}

function stop(args: string[]): void {
  const theme = themeArg(args);
  must(theme);
  withLock(root, () => {
    const state = loadState(root, theme)!;
    if (state.step !== 'stopped' && state.step !== 'done') {
      refuse(`Only the author stops a run, by answering Stop here at a gate. To release this checkout by hand, the author deletes ${activeFile(root)}.`);
    }
    release(theme);
  });
  console.log(`Released ${theme}'s run; its state stays in ${runPaths(root, theme).state}.`);
}

const [command, ...rest] = process.argv.slice(2);
const commands: Record<string, (args: string[]) => void | Promise<void>> = {
  start,
  show,
  next,
  score,
  audit,
  packet,
  'check-packet': checkPacket,
  stop,
};
try {
  const run = commands[command ?? ''];
  if (!run) refuse(`Commands: ${Object.keys(commands).join(', ')}.`);
  await run(rest);
} catch (e) {
  if (e instanceof Refusal) {
    console.error(e.message);
    process.exitCode = 2;
  } else throw e;
}
