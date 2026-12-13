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
import { existsSync, realpathSync } from 'node:fs';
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
        if (s.packet?.inputs !== state.packet!.inputs) {
          held = 'a rebuilt packet';
          return;
        }
        s.pending = {
          gate,
          round: s.round,
          inputs: s.packet!.inputs,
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
    const current = io.packetStale(root, state).length === 0 && state.packet?.inputs === p.inputs;
    let recorded = false;
    io.updateState(root, theme, (s) => {
      if (s.pending?.toolUseId !== p.toolUseId || s.pending.sessionId !== p.sessionId) return;
      s.pending = undefined;
      if (!read || s.receipts.some((r) => r.toolUseId === p.toolUseId && r.sessionId === p.sessionId)) return;
      s.receipts.push({ gate: p.gate, round: p.round, inputs: p.inputs, answer: read.answer, text: read.text, sessionId: p.sessionId, toolUseId: p.toolUseId, at: new Date().toISOString(), current, consumed: false });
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
    const answered = state.receipts.some((r) => r.gate === gate && r.round === state.round && r.inputs === state.packet!.inputs);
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
  const pushWord = () => {
    if (word || quoted) {
      if (want === 'redirect') redirects.push(word);
      else if (want === 'heredoc') heredocs.push(word);
      else words.push(word);
      want = undefined;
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
          // `2>&1`: a duplication, not a file.
          i++;
          while (/[\d-]/.test(line[i + 1] ?? '')) i++;
          continue;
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
  return /claude-agent-sdk|claude-code\/cli/.test(command);
}

export function bashProblem(
  command: string,
  root: string,
  cwd: string,
  state: rs.RunState,
  may: (rel: string) => { ok: boolean; reason?: string },
): string | undefined {
  let dir = cwd;
  const check = (target: string, what: string): string | undefined => {
    if (!target || target.startsWith('/dev/')) return undefined;
    const rel = repoRelative(root, dir, target.replace(/^~(?=\/)/, process.env.HOME ?? '~'));
    if (rel === undefined) return undefined;
    const r = may(rel);
    return r.ok ? undefined : `${what} ${r.reason}`;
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
      dir = resolve(dir, (args[0] ?? process.env.HOME ?? dir).replace(/^~(?=\/|$)/, process.env.HOME ?? '~'));
      continue;
    }
    if (rs.STEPS[state.step].gate && drives(name, args, command)) {
      return 'at a gate nothing drives a terminal or starts another Claude session: only the author answers the gate question';
    }
    const paths = args.filter((a) => !a.startsWith('-'));
    let targets: string[] = [];
    let what = `${name} would change`;
    if (WRITERS.has(name)) targets = paths;
    else if (MOVERS.has(name)) targets = name === 'mv' ? paths : paths.slice(-1);
    else if (name === 'dd') targets = args.filter((a) => a.startsWith('of=')).map((a) => a.slice(3));
    else if ((name === 'sed' || name === 'perl') && args.some((a) => /^-[a-zA-Z]*i/.test(a) || a.startsWith('--in-place'))) {
      targets = paths.filter((a) => existsSync(resolve(dir, a)));
      what = `${name} -i would change`;
    } else if (INTERPRETERS.test(name) && args.some((a) => ['-c', '-e', '--eval'].includes(a) || /^-[a-zA-Z]*[ce]$/.test(a))) {
      const code = args.join(' ');
      if (WRITE_CALLS.test(code)) targets = [...code.matchAll(/['"`]([^'"`\s]*[/.][^'"`\s]*)['"`]/g)].map((m) => m[1]);
      what = 'the inline script would change';
    } else if (name === 'git') {
      let i = 0;
      while (i < args.length && args[i].startsWith('-')) i += ['-C', '-c', '--git-dir', '--work-tree'].includes(args[i]) ? 2 : 1;
      const sub = args[i];
      const rest = args.slice(i + 1);
      if (sub === 'add' || sub === 'rm' || sub === 'mv') staged = true;
      if (sub === 'rm' || sub === 'mv' || sub === 'restore' || (sub === 'checkout' && rest.includes('--'))) {
        targets = rest.filter((x) => !x.startsWith('-'));
        what = `git ${sub} would change`;
      }
      if (sub === 'commit') {
        if (staged) return 'stage and commit in separate calls, so the commit check sees what the commit will carry';
        const all = rest.some((a) => a === '--all' || /^-[a-zA-Z]*a/.test(a));
        const files = new Set(io.git(root, ['diff', '--cached', '--name-only', '--no-renames', '-z']).split('\0').filter(Boolean));
        if (all) for (const f of io.git(root, ['diff', '--name-only', '--no-renames', '-z']).split('\0').filter(Boolean)) files.add(f);
        for (const rel of files) {
          const r = may(rel);
          if (!r.ok) return `the commit would include ${r.reason}`;
        }
      }
    }
    for (const t of targets) {
      const p = check(t, what);
      if (p) return p;
    }
  }
  return undefined;
}
