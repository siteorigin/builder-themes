/**
 * The hooks that hold a `new-theme` run to its step (#103). `.claude/settings.json` runs scripts/run-state-hook.mjs,
 * which loads this module only when the checkout holds a run (`.tmp/new-theme/active`).
 *
 * - SessionStart, UserPromptSubmit: the state, into the model's context, every turn.
 * - PreToolUse on Edit, Write, MultiEdit, NotebookEdit: refuse a path the current step may not change.
 * - PreToolUse on Bash: refuse a write whose destination the step may not change (a redirect, a writing command, an
 *   inline script), a commit carrying such a path, and at a gate driving a terminal or starting another Claude session.
 * - PreToolUse on AskUserQuestion: only at a gate, only the packet's question with its fixed options, nothing
 *   pre-filled, while the packet and its previews are current, and while no other session has the question open.
 * - PostToolUse on AskUserQuestion: the author's answer to a recorded call becomes a receipt `run-state next` consumes.
 * - PostToolUseFailure, Interrupt: a failed or dismissed question leaves the gate open.
 * - Stop: a turn at a gate whose packet passes doesn't end before the question is asked.
 *
 * What a hook sees of an answer, and what it can't tell apart, is in .agents/skills/new-theme/references/gate-answers.md:
 * these guard against a run drifting off its step, not against one that sets out to forge an answer. The Bash checks
 * read the command, not what it does; `run-state next` and the packet check every commit of the step from Git.
 */
import { existsSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import * as rs from '../shared/run-state.ts';
import * as io from '../shared/run-state-io.ts';

export interface HookInput {
  hook_event_name?: string;
  session_id?: string;
  prompt_id?: string;
  tool_use_id?: string;
  tool_name?: string;
  tool_input?: Record<string, unknown>;
  tool_response?: Record<string, unknown>;
  cwd?: string;
  stop_hook_active?: boolean;
  reason?: string;
}

/** A pending question from another session blocks this one's for this long, then counts as abandoned. */
const PENDING_HOLD_MS = 6 * 60 * 60 * 1000;

function emit(value: unknown): void {
  process.stdout.write(JSON.stringify(value));
}

function deny(reason: string): void {
  emit({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `new-theme run: ${reason}` } });
}

function context(event: string, text: string): void {
  emit({ hookSpecificOutput: { hookEventName: event, additionalContext: text } });
}

export async function run(input: HookInput, root: string, theme: string): Promise<void> {
  if (!/^[a-z][a-z0-9-]*$/.test(theme)) throw new Error(`.tmp/new-theme/active names no theme (${theme})`);
  const state = io.loadState(root, theme);
  if (!state) throw new Error(`.tmp/new-theme/active names ${theme}, which has no run state`);
  const event = input.hook_event_name ?? '';
  const scaffolded = existsSync(join(root, 'themes', theme, 'index.ts'));
  const may = (rel: string) => rs.mayChange({ theme, step: state.step, scaffolded }, rel);

  if (event === 'SessionStart' || event === 'UserPromptSubmit') {
    const extra: string[] = [];
    const open = state.receipts.filter((r) => !r.consumed && r.current);
    if (open.length) extra.push(`The author answered ${open.at(-1)!.answer} at Gate ${open.at(-1)!.gate}: act on it with \`npm run run-state -- next ${theme}\`.`);
    context(event, [rs.describe(state), ...extra].join('\n'));
    return;
  }

  if (event === 'PreToolUse') {
    const tool = input.tool_name ?? '';
    const ti = input.tool_input ?? {};
    if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
      const target = (ti.file_path ?? ti.notebook_path) as string | undefined;
      if (!target) return;
      const rel = repoRelative(root, input.cwd ?? root, target);
      if (rel === undefined) return;
      const r = may(rel);
      if (!r.ok) deny(r.reason!);
      return;
    }
    if (tool === 'Bash') {
      const problem = bashProblem(String(ti.command ?? ''), root, input.cwd ?? root, state, may);
      if (problem) deny(problem);
      return;
    }
    if (tool === 'AskUserQuestion') {
      const gate = rs.STEPS[state.step].gate;
      if (!gate) {
        deny(`at ${state.step} no question goes to the author. A value is settled by synthesis or the brief and written in the usage map; the author sees it at the next gate, which offers Approve, Change or Stop here.`);
        return;
      }
      const stale = io.packetStale(root, state);
      if (stale.length) {
        deny(`Gate ${gate} has no current packet: ${stale.join('; ')}`);
        return;
      }
      const problem = rs.questionProblem(ti, state.packet!.question, gate);
      if (problem) {
        deny(problem);
        return;
      }
      const previews = await io.checkPreviews(root, state, gate, io.packetInputs(root, state, gate), state.packet!.previews);
      if (previews.failures.length) {
        deny(`the packet's previews are not what it showed: ${previews.failures.join('; ')}`);
        return;
      }
      let held: string | undefined;
      io.updateState(root, theme, (s) => {
        const p = s.pending;
        if (p && p.sessionId !== input.session_id && Date.now() - Date.parse(p.at) < PENDING_HOLD_MS) {
          held = `session ${p.sessionId}`;
          return;
        }
        if (s.packet?.inputs !== state.packet!.inputs || s.packet?.digest !== state.packet!.digest) {
          held = 'a rebuilt packet';
          return;
        }
        s.pending = {
          gate,
          round: s.round,
          inputs: s.packet!.inputs,
          packet: s.packet!.digest,
          question: s.packet!.question,
          sessionId: input.session_id ?? '',
          promptId: input.prompt_id,
          toolUseId: input.tool_use_id ?? '',
          at: new Date().toISOString(),
        };
      });
      if (held) deny(`the gate question is already open (${held}); only that dialog's answer counts`);
      return;
    }
    return;
  }

  if (event === 'PostToolUse' && input.tool_name === 'AskUserQuestion') {
    const p = state.pending;
    if (!p || p.sessionId !== input.session_id || p.toolUseId !== input.tool_use_id) return;
    const fromInput = (input.tool_input?.answers as Record<string, unknown> | undefined)?.[p.question];
    const fromResponse = (input.tool_response?.answers as Record<string, unknown> | undefined)?.[p.question];
    const disagree = fromInput !== undefined && fromResponse !== undefined && fromInput !== fromResponse;
    const read = disagree ? undefined : rs.readAnswer(fromResponse ?? fromInput);
    const current = io.packetStale(root, state).length === 0 && state.packet?.inputs === p.inputs && state.packet?.digest === p.packet;
    let recorded = false;
    io.updateState(root, theme, (s) => {
      if (s.pending?.toolUseId !== p.toolUseId || s.pending.sessionId !== p.sessionId) return;
      s.pending = undefined;
      if (!read || s.receipts.some((r) => r.toolUseId === p.toolUseId && r.sessionId === p.sessionId)) return;
      s.receipts.push({ gate: p.gate, round: p.round, inputs: p.inputs, packet: p.packet, answer: read.answer, text: read.text, sessionId: p.sessionId, toolUseId: p.toolUseId, at: new Date().toISOString(), current, consumed: false });
      recorded = true;
    });
    if (disagree) context('PostToolUse', 'new-theme run: the answer arrived in two different forms, so nothing was recorded. Ask the gate question again.');
    else if (!read || !recorded) context('PostToolUse', 'new-theme run: no answer to the gate question was recorded; the gate stays open.');
    else if (!current) context('PostToolUse', `new-theme run: the packet changed before the answer arrived, so "${read.answer}" can't be acted on. Rebuild the packet and ask again.`);
    else context('PostToolUse', `new-theme run: recorded the author's answer, ${read.answer}${read.answer === 'Change' && read.text !== 'Change' ? ' (their text is kept as Change notes)' : ''}. Act on it with \`npm run run-state -- next ${theme}\`.`);
    return;
  }

  if ((event === 'PostToolUseFailure' && input.tool_name === 'AskUserQuestion') || event === 'Interrupt') {
    const p = state.pending;
    if (!p || p.sessionId !== input.session_id) return;
    const matches = event === 'Interrupt' ? !p.promptId || !input.prompt_id || p.promptId === input.prompt_id : p.toolUseId === input.tool_use_id;
    if (!matches) return;
    io.updateState(root, theme, (s) => {
      if (s.pending?.toolUseId === p.toolUseId && s.pending.sessionId === p.sessionId) s.pending = undefined;
    });
    return;
  }

  if (event === 'Stop') {
    if (input.stop_hook_active) return;
    const gate = rs.STEPS[state.step].gate;
    if (!gate || !state.packet?.ok || io.packetStale(root, state).length) return;
    const answered = state.receipts.some((r) => r.gate === gate && r.round === state.round && r.inputs === state.packet!.inputs && r.packet === state.packet!.digest && r.current);
    if (answered || state.pending) return;
    emit({ decision: 'block', reason: `new-theme run: Gate ${gate}'s packet passes. Ask the author its question with AskUserQuestion (\`npm run run-state -- show ${theme}\` prints it) before ending the turn.` });
  }
}

/** The path relative to the checkout, symlinks resolved, or nothing when it lies outside. */
export function repoRelative(root: string, cwd: string, target: string): string | undefined {
  const realRoot = realpathSync.native(root);
  let abs = resolve(cwd, target);
  const rest: string[] = [];
  for (;;) {
    try {
      abs = join(realpathSync.native(abs), ...rest.reverse());
      break;
    } catch {
      rest.push(basename(abs));
      const up = dirname(abs);
      if (up === abs) return undefined;
      abs = up;
    }
  }
  const rel = relative(realRoot, abs);
  if (!rel || rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return undefined;
  return rel.split(sep).join('/');
}

// ---------------------------------------------------------------------------------------------------------------
// Reading a Bash command: enough of the shell's grammar to find what it writes to.

export interface Segment {
  words: string[];
  redirects: string[];
}

/** The simple commands in a command line, split on unquoted `;`, `&&`, `||`, `|`, `&` and newlines; heredoc bodies skipped. */
export function segments(command: string): Segment[] {
  const out: Segment[] = [];
  let words: string[] = [];
  let redirects: string[] = [];
  let word = '';
  let quoted = false;
  let quote = '';
  const heredocs: string[] = [];
  let want: 'redirect' | 'heredoc' | undefined;
  // After `>&`, a word that is a descriptor number or `-` duplicates or closes one (`2>& 1`), not a file.
  let dup = false;
  const pushWord = () => {
    if (word || quoted) {
      if (want === 'redirect' && !(dup && !quoted && /^(\d+|-)$/.test(word))) redirects.push(word);
      else if (want === 'heredoc') heredocs.push(word);
      else if (want !== 'redirect') words.push(word);
      want = undefined;
      dup = false;
    }
    word = '';
    quoted = false;
  };
  const pushSegment = () => {
    pushWord();
    if (words.length || redirects.length) out.push({ words, redirects });
    words = [];
    redirects = [];
  };
  const lines = command.split('\n');
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (quote) {
        if (c === quote) quote = '';
        else if (c === '\\' && quote === '"' && i + 1 < line.length) word += line[++i];
        else word += c;
        continue;
      }
      if (c === "'" || c === '"') {
        quote = c;
        quoted = true;
      } else if (c === '\\' && i + 1 < line.length) word += line[++i];
      else if (c === '#' && !word && !quoted) break;
      else if (c === ' ' || c === '\t') pushWord();
      else if (c === ';' || c === '|' || (c === '&' && line[i + 1] === '&')) {
        pushSegment();
        if (line[i + 1] === c) i++;
      } else if (c === '>' || (c === '&' && line[i + 1] === '>')) {
        // An fd number just before belongs to the redirect, not to a word.
        if (/^\d+$/.test(word) && !quoted) word = '';
        pushWord();
        if (c === '&') i++;
        while (line[i + 1] === '>' || line[i + 1] === '|') i++;
        if (line[i + 1] === '&') {
          // `2>&1` and `>&-` duplicate or close a descriptor; `>&file` writes both streams to a file.
          let j = i + 2;
          while (/[\d-]/.test(line[j] ?? '')) j++;
          if (j > i + 2 && (j >= line.length || /[\s;|&<>)]/.test(line[j]))) {
            i = j - 1;
            continue;
          }
          i++;
          dup = true;
        }
        want = 'redirect';
      } else if (c === '<') {
        pushWord();
        if (line[i + 1] === '<') {
          i++;
          if (line[i + 1] === '<') i++;
          else {
            if (line[i + 1] === '-') i++;
            want = 'heredoc';
          }
        }
      } else if (c === '&') pushSegment();
      else word += c;
    }
    if (quote) {
      word += '\n';
      continue;
    }
    pushSegment();
    // The bodies of the line's heredocs, in order, are text, not commands.
    while (heredocs.length) {
      const end = heredocs.shift()!;
      while (li + 1 < lines.length && lines[li + 1].replace(/^\t+/, '') !== end) li++;
      li++;
    }
  }
  pushSegment();
  return out;
}

const PREFIXES = new Set(['sudo', 'exec', 'nohup', 'time', 'command', 'builtin', 'nice', 'rtk', 'env']);
const WRITERS = new Set(['rm', 'rmdir', 'unlink', 'touch', 'truncate', 'chmod', 'tee', 'mkdir']);
const MOVERS = new Set(['mv', 'cp', 'ln', 'install', 'rsync']);
const INTERPRETERS = /^(python3?|node|ruby|perl|deno|bun)$/;
const WRITE_CALLS = /write_text|write_bytes|writeFile|appendFile|rmSync|unlinkSync|renameSync|os\.(remove|unlink|rename)|shutil\.|open\([^)]*['"][wax]\+?b?['"]|\.write\(/;
const DRIVERS = /^(osascript|expect|xdotool|cliclick|claude)$/;

function program(words: string[]): string[] {
  let i = 0;
  while (i < words.length && (PREFIXES.has(words[i]) || /^\w+=/.test(words[i]) || (i > 0 && PREFIXES.has(words[i - 1]) && words[i].startsWith('-')))) i++;
  return words.slice(i);
}

function drives(name: string, args: string[], command: string): boolean {
  if (DRIVERS.test(name)) return true;
  if (name === 'tmux') return args.some((a) => a === 'send-keys' || a === 'send' || a === 'paste-buffer');
  if (name === 'screen') return args.includes('stuff');
  if (name === 'npx' || name === 'bunx' || name === 'pnpx') return /claude/.test(args.find((a) => !a.startsWith('-')) ?? '');
  return false;
}

/** Options of `git commit` that take a value, and the short ones that take the rest of their argument. */
const COMMIT_VALUES = new Set(['-m', '-F', '-C', '-c', '-t', '--message', '--file', '--author', '--date', '--template', '--reuse-message', '--reedit-message', '--fixup', '--squash', '--cleanup', '--trailer', '--pathspec-from-file']);
const COMMIT_SHORT_VALUES = 'mFCct';

/** What a `git commit` would carry: the index (and with -a every tracked change), or with pathspecs those paths. */
function commitFiles(gitDir: string, rest: string[]): string[] {
  const paths: string[] = [];
  let all = false;
  let include = false;
  let literal = false;
  for (let k = 0; k < rest.length; k++) {
    const a = rest[k];
    if (literal) paths.push(a);
    else if (a === '--') literal = true;
    else if (COMMIT_VALUES.has(a)) k++;
    else if (a.startsWith('--')) {
      if (a === '--all') all = true;
      if (a === '--include') include = true;
    } else if (a.startsWith('-') && a.length > 1) {
      for (let c = 1; c < a.length; c++) {
        if (a[c] === 'a') all = true;
        if (a[c] === 'i') include = true;
        if (COMMIT_SHORT_VALUES.includes(a[c])) {
          if (c === a.length - 1) k++;
          break;
        }
      }
    } else paths.push(a);
  }
  // Run where the command runs, so its pathspecs resolve as Git resolves them; Git names the files from the top.
  const list = (args: string[]) => io.git(gitDir, [args[0], '--no-relative', ...args.slice(1)]).split('\0').filter(Boolean);
  const files = new Set<string>();
  if (!paths.length || include) for (const f of list(['diff', '--cached', '--name-only', '--no-renames', '-z'])) files.add(f);
  if (all) for (const f of list(['diff', '--name-only', '--no-renames', '-z'])) files.add(f);
  if (paths.length) for (const f of list(['diff', 'HEAD', '--name-only', '--no-renames', '-z', '--', ...paths])) files.add(f);
  return [...files];
}

function topLevel(dir: string): string | undefined {
  try {
    return realpathSync.native(io.git(dir, ['rev-parse', '--show-toplevel']).trim());
  } catch {
    return undefined;
  }
}

export function bashProblem(
  command: string,
  root: string,
  cwd: string,
  state: rs.RunState,
  may: (rel: string) => { ok: boolean; reason?: string },
): string | undefined {
  let dir = cwd;
  const realRoot = realpathSync.native(root);
  // Files outside Git that hold the run: removing the folder around one removes it.
  const anchors = ['.tmp/new-theme/active', `.tmp/new-theme/${state.theme}/state.json`, `.tmp/new-theme/${state.theme}/pool.json`];
  const expand = (target: string) => resolve(dir, target.replace(/^~(?=\/|$)/, process.env.HOME ?? '~'));
  const check = (target: string, what: string): string | undefined => {
    if (!target || target.startsWith('/dev/')) return undefined;
    const rel = repoRelative(root, dir, expand(target));
    if (rel === undefined) return undefined;
    const r = may(rel);
    return r.ok ? undefined : `${what} ${r.reason}`;
  };
  /** A path that may be a folder: everything in it counts, and a folder holding the checkout is refused outright. */
  const checkTree = (target: string, what: string): string | undefined => {
    if (!target || target.startsWith('/dev/')) return undefined;
    const abs = expand(target);
    let real: string;
    try {
      real = realpathSync.native(abs);
    } catch {
      return check(target, what);
    }
    if (realRoot === real || realRoot.startsWith(real.endsWith(sep) ? real : real + sep)) return `${what} the whole checkout, which holds the run`;
    if (!statSync(real).isDirectory()) return check(target, what);
    const rel = repoRelative(root, dir, abs);
    if (rel === undefined) return undefined;
    const inside = [
      ...(rs.protectedPath(rel) ? [rel] : []),
      ...anchors.filter((a) => a.startsWith(`${rel}/`)),
      ...io.git(root, ['ls-files', '-z', '--full-name', '--', rel]).split('\0').filter(Boolean),
    ];
    for (const f of inside) {
      const r = may(f);
      if (!r.ok) return `${what} ${r.reason}`;
    }
    return undefined;
  };
  /** The files under a folder, relative to it (a copy writes these), up to a bound past which only the folder counts. */
  const filesIn = (folder: string): string[] | undefined => {
    const out: string[] = [];
    const walk = (d: string, rel: string): boolean => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const r = rel ? `${rel}/${e.name}` : e.name;
        if (e.isDirectory()) {
          if (!walk(join(d, e.name), r)) return false;
        } else out.push(r);
        if (out.length > 5000) return false;
      }
      return true;
    };
    try {
      return walk(folder, '') ? out : undefined;
    } catch {
      return [];
    }
  };
  /**
   * Every path a copy or move writes: each source file at the place it lands, a folder's files under it. Into a folder
   * that exists a source lands inside it, and with a trailing slash (`rsync src/`, BSD `cp -R src/`, `cp -R src/.`) what
   * it holds lands there instead; both readings count, since `cp` reads a trailing slash differently on Linux.
   */
  const writes = (name: string, sources: string[], dest: string): string[] => {
    let into = false;
    try {
      into = statSync(expand(dest)).isDirectory();
    } catch {
      // Not there yet: it is what is written.
    }
    const out: string[] = [];
    for (const src of sources) {
      const bare = src.replace(/\/(\.)?\/*$/, '');
      const places = !into ? [dest] : /\/\.?\/*$/.test(src) ? [dest, join(dest, basename(bare))] : [join(dest, basename(bare))];
      let isDir = false;
      try {
        isDir = statSync(expand(bare)).isDirectory();
      } catch {
        // A source that isn't there writes nothing; its name still counts.
      }
      for (const place of places) {
        if (!isDir) {
          out.push(place);
          continue;
        }
        const files = filesIn(expand(bare));
        if (files === undefined) out.push(place);
        else out.push(...files.map((f) => join(place, f)));
      }
    }
    return out;
  };
  let staged = false;
  for (const seg of segments(command)) {
    for (const target of seg.redirects) {
      const p = check(target, 'the command writes to');
      if (p) return p;
    }
    const [cmd, ...args] = program(seg.words);
    if (!cmd) continue;
    const name = basename(cmd);
    if (name === 'cd' || name === 'pushd') {
      dir = expand(args[0] ?? process.env.HOME ?? dir);
      continue;
    }
    if (rs.STEPS[state.step].gate && drives(name, args, command)) {
      return 'at a gate nothing drives a terminal or starts another Claude session: only the author answers the gate question';
    }
    const paths = args.filter((a) => !a.startsWith('-'));
    const problems: (string | undefined)[] = [];
    if (name === 'rm' || name === 'rmdir' || name === 'unlink' || name === 'chmod') for (const a of paths) problems.push(checkTree(a, `${name} would change`));
    else if (WRITERS.has(name)) for (const a of paths) problems.push(check(a, `${name} would change`));
    else if (MOVERS.has(name) && paths.length >= 2 && !(name === 'rsync' && args.some((a) => a === '--dry-run' || /^-[a-zA-Z]*n/.test(a)))) {
      const sources = paths.slice(0, -1);
      const dest = paths.at(-1)!;
      if (name === 'mv') for (const a of sources) problems.push(checkTree(a, 'mv would change'));
      // rsync --delete removes what the destination holds beyond the source's files: everything in it counts.
      if (name === 'rsync' && args.some((a) => a.startsWith('--delete') || a === '--del')) problems.push(checkTree(dest, 'rsync --delete would change'));
      // A path that is itself a folder at the destination is replaced or merged into: what it holds counts too.
      for (const a of writes(name, sources, dest)) problems.push(checkTree(a, `${name} would change`));
    } else if (name === 'dd') for (const a of args.filter((x) => x.startsWith('of='))) problems.push(check(a.slice(3), 'dd would change'));
    else if ((name === 'sed' || name === 'perl') && args.some((a) => /^-[a-zA-Z]*i/.test(a) || a.startsWith('--in-place'))) {
      for (const a of paths.filter((x) => existsSync(expand(x)))) problems.push(check(a, `${name} -i would change`));
    } else if (INTERPRETERS.test(name) && args.some((a) => ['-c', '-e', '--eval'].includes(a) || /^-[a-zA-Z]*[ce]$/.test(a))) {
      const code = args.join(' ');
      if (WRITE_CALLS.test(code)) for (const m of code.matchAll(/['"`]([^'"`\s]*[/.][^'"`\s]*)['"`]/g)) problems.push(checkTree(m[1], 'the inline script would change'));
    } else if (name === 'git') {
      let i = 0;
      let gitDir = dir;
      while (i < args.length && args[i].startsWith('-')) {
        if (args[i] === '-C') gitDir = expand(args[i + 1] ?? '.');
        i += ['-C', '-c', '--git-dir', '--work-tree'].includes(args[i]) ? 2 : 1;
      }
      const sub = args[i];
      const rest = args.slice(i + 1);
      // Only this checkout's own repository: the Builder submodule or another clone keeps its own history.
      if (topLevel(gitDir) !== realRoot) continue;
      if (sub === 'add' || sub === 'rm' || sub === 'mv') staged = true;
      const indexOnly = rest.some((x) => x === '--staged' || x === '-S' || x === '--cached') && !rest.some((x) => x === '--worktree' || x === '-W');
      // Where a revert takes its files from: `--source`/`-s` for restore, the tree-ish before `--` for checkout, else
      // the index. The pathspecs: what follows `--`, or for restore every bare word.
      let source: string | undefined;
      let specs: string[] = [];
      const dd = rest.indexOf('--');
      if (sub === 'restore') {
        for (let k = 0; k < rest.length; k++) {
          const a = rest[k];
          if (k > dd && dd >= 0) specs.push(a);
          else if (a === '-s' || a === '--source') source = rest[++k];
          else if (a.startsWith('--source=')) source = a.slice('--source='.length);
          else if (a !== '--' && !a.startsWith('-')) specs.push(a);
        }
      } else if (sub === 'checkout' && dd >= 0) {
        source = rest.slice(0, dd).find((a) => !a.startsWith('-'));
        specs = rest.slice(dd + 1);
      } else specs = rest.filter((x) => !x.startsWith('-'));
      if (!indexOnly && specs.length && (sub === 'rm' || sub === 'restore' || (sub === 'checkout' && dd >= 0))) {
        // The files the command would touch: tracked ones it deletes, or ones that differ from where it reverts them to.
        const files =
          sub === 'rm'
            ? io.git(gitDir, ['ls-files', '--full-name', '-z', '--', ...specs])
            : io.git(gitDir, ['diff', '--no-relative', '--name-only', '--no-renames', '-z', ...(source ? [source] : []), '--', ...specs]);
        for (const rel of files.split('\0').filter(Boolean)) {
          const r = may(rel);
          if (!r.ok) problems.push(`git ${sub} would change ${r.reason}`);
        }
      }
      if (sub === 'mv') for (const a of specs) problems.push(checkTree(a, 'git mv would change'));
      if (sub === 'commit') {
        if (staged) return 'stage and commit in separate calls, so the commit check sees what the commit will carry';
        for (const rel of commitFiles(gitDir, rest)) {
          const r = may(rel);
          if (!r.ok) return `the commit would include ${r.reason}`;
        }
      }
    }
    const found = problems.find(Boolean);
    if (found) return found;
  }
  return undefined;
}
