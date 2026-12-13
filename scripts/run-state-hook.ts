/**
 * The hooks that hold a `new-theme` run to its step (#103), wired in `.claude/settings.json`. Every event reads the run
 * state (shared/run-state.ts, shared/run-state-io.ts) and does nothing when this checkout holds no run.
 *
 * - SessionStart, UserPromptSubmit: the state, into the model's context, every turn.
 * - PreToolUse on Edit, Write, MultiEdit, NotebookEdit: refuse a path the current step may not change.
 * - PreToolUse on Bash: at `git commit`, the same for what would be committed; refuse obvious writes to the state, the
 *   hooks and the runbook; at a gate, refuse driving a terminal or starting another Claude session.
 * - PreToolUse on AskUserQuestion: only at a gate, only the packet's question with Approve, Change, Stop here, nothing
 *   pre-filled, and only while the packet is current. The call is recorded as asked.
 * - PostToolUse on AskUserQuestion: the author's answer to a recorded call becomes a receipt `run-state next` consumes.
 * - Interrupt: a dismissed question leaves the gate open.
 * - Stop: a turn at a gate whose packet passes doesn't end before the question is asked.
 *
 * What a hook sees of an answer, and what it can't tell apart, is in .agents/skills/new-theme/references/gate-answers.md:
 * these are guards against a run drifting off its step, not proof against one that sets out to forge an answer.
 */
import { readFileSync, realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

interface HookInput {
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

function emit(value: unknown): void {
  process.stdout.write(JSON.stringify(value));
}

function deny(reason: string): void {
  emit({ hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: `new-theme run: ${reason}` } });
}

function context(event: string, text: string): void {
  emit({ hookSpecificOutput: { hookEventName: event, additionalContext: text } });
}

const input = JSON.parse(readFileSync(0, 'utf8') || '{}') as HookInput;
const root = resolve(process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd());
const event = input.hook_event_name ?? '';

let active: string | undefined;
try {
  active = readFileSync(join(root, '.tmp', 'new-theme', 'active'), 'utf8').trim() || undefined;
} catch {
  active = undefined;
}

async function handle(theme: string): Promise<void> {
  const rs = await import('../shared/run-state.ts');
  const io = await import('../shared/run-state-io.ts');
  const state = io.loadState(root, theme);
  if (!state) return;
  const scaffolded = (() => {
    try {
      readFileSync(join(root, 'themes', theme, 'index.ts'));
      return true;
    } catch {
      return false;
    }
  })();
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
      const rel = repoRelative(target);
      if (rel === undefined) return;
      const r = may(rel);
      if (!r.ok) deny(r.reason!);
      return;
    }
    if (tool === 'Bash') {
      const problem = bashProblem(String(ti.command ?? ''), rs, io, state, may);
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
      const problem = rs.questionProblem(ti, state.packet!.question);
      if (problem) {
        deny(problem);
        return;
      }
      const previews = await io.checkPreviews(root, state, gate, io.packetInputs(root, state, gate));
      if (previews.failures.length) {
        deny(`the packet's previews are not live at this revision: ${previews.failures.join('; ')}`);
        return;
      }
      io.updateState(root, theme, (s) => {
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
      return;
    }
    return;
  }

  if (event === 'PostToolUse' && input.tool_name === 'AskUserQuestion') {
    const p = state.pending;
    if (!p || p.sessionId !== input.session_id || p.toolUseId !== input.tool_use_id) return;
    const fromInput = (input.tool_input?.answers as Record<string, unknown> | undefined)?.[p.question];
    const fromResponse = (input.tool_response?.answers as Record<string, unknown> | undefined)?.[p.question];
    if (fromInput !== undefined && fromResponse !== undefined && fromInput !== fromResponse) {
      context('PostToolUse', 'new-theme run: the answer arrived in two different forms, so nothing was recorded. Ask the gate question again.');
      return;
    }
    const read = rs.readAnswer(fromResponse ?? fromInput);
    const current = io.packetStale(root, state).length === 0 && state.packet?.inputs === p.inputs;
    const updated = io.updateState(root, theme, (s) => {
      s.pending = undefined;
      if (!read) return;
      if (s.receipts.some((r) => r.toolUseId === p.toolUseId && r.sessionId === p.sessionId)) return;
      s.receipts.push({ gate: p.gate, round: p.round, inputs: p.inputs, answer: read.answer, text: read.text, sessionId: p.sessionId, toolUseId: p.toolUseId, at: new Date().toISOString(), current, consumed: false });
    });
    if (!read) context('PostToolUse', 'new-theme run: no answer to the gate question was recorded; the gate stays open.');
    else if (!current) context('PostToolUse', `new-theme run: the packet changed before the answer arrived, so "${read.answer}" can't be acted on. Rebuild the packet and ask again.`);
    else context('PostToolUse', `new-theme run: recorded the author's answer, ${read.answer}${read.answer === 'Change' && read.text !== 'Change' ? ' (their text is kept as Change notes)' : ''}. Act on it with \`npm run run-state -- next ${updated.theme}\`.`);
    return;
  }

  if (event === 'Interrupt') {
    const p = state.pending;
    if (p && p.sessionId === input.session_id && (!p.promptId || !input.prompt_id || p.promptId === input.prompt_id)) {
      io.updateState(root, theme, (s) => {
        s.pending = undefined;
      });
    }
    return;
  }

  if (event === 'Stop') {
    if (input.stop_hook_active) return;
    const gate = rs.STEPS[state.step].gate;
    if (!gate || !state.packet?.ok || io.packetStale(root, state).length) return;
    const answered = state.receipts.some((r) => r.gate === gate && r.round === state.round && r.inputs === state.packet!.inputs);
    if (answered || state.pending) return;
    emit({ decision: 'block', reason: `new-theme run: Gate ${gate}'s packet passes. Ask the author exactly "${state.packet.question}" with AskUserQuestion and the options Approve, Change, Stop here, before ending the turn.` });
  }
}

/** The path relative to the checkout, symlinks resolved, or nothing when it lies outside. */
function repoRelative(target: string): string | undefined {
  const realRoot = realpathSync.native(root);
  let abs = resolve(input.cwd ?? root, target);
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

const PROTECTED = /\.tmp\/new-theme\/(active|\.lock|[^/\s'"]+\/(state\.json|packets))|\.claude\/(settings(\.local)?\.json|skills|agents|hooks)|\.agents\/|(scripts|shared)\/run-state/;
const WRITES = /(^|[^<>&0-9])>>?|\b(rm|mv|cp|tee|truncate|ln|touch|install|chmod|rsync|dd|unlink)\b|\bsed\s+(-\w+\s+)*-i|\bperl\s+-\w*i|writeFile|appendFile|\bgit\s+(checkout|restore|rm|mv|apply|stash)\b/;
const DRIVERS = /^(tmux\s+send-keys|osascript|expect|xdotool|cliclick|claude|npx\s+(@anthropic-ai\/)?claude)\b|^screen\b.*-X\s+stuff|claude-agent-sdk/;

function segments(command: string): string[] {
  return command
    .split(/\n|;|&&|\|\||\|/)
    .map((s) => s.trim().replace(/^(sudo|env(\s+\w+=\S+)*|exec|nohup|time)\s+/, ''))
    .filter(Boolean);
}

function bashProblem(
  command: string,
  rs: typeof import('../shared/run-state.ts'),
  io: typeof import('../shared/run-state-io.ts'),
  state: import('../shared/run-state.ts').RunState,
  may: (rel: string) => { ok: boolean; reason?: string },
): string | undefined {
  for (const seg of segments(command)) {
    const plain = seg.replace(/\b(node|tsx|npx\s+tsx)(\s+-\S+)*\s+\S*(scripts\/run-state(-hook)?\.ts)\b/g, 'run-state');
    if (PROTECTED.test(plain) && WRITES.test(plain)) return `\`${seg.slice(0, 80)}\` would change what the run-state tooling holds (its state, the hooks, the runbook)`;
    if (rs.STEPS[state.step].gate && DRIVERS.test(seg)) return `at a gate nothing drives a terminal or starts another Claude session: only the author answers the gate question`;
    if (/^git\s+(-C\s+\S+\s+)?commit\b/.test(seg)) {
      const staged = io.git(root, ['diff', '--cached', '--name-only', '--no-renames', '-z']).split('\0');
      const tracked = io.git(root, ['diff', '--name-only', '--no-renames', '-z']).split('\0');
      for (const rel of new Set([...staged, ...tracked].filter(Boolean))) {
        const r = may(rel);
        if (!r.ok) return `the commit would include ${r.reason}`;
      }
    }
  }
  return undefined;
}

// Last, so every declaration above is initialised before a handler reads it.
if (active) {
  try {
    await handle(active);
  } catch (e) {
    // A guard that fails open would let the step slip; while a run is active a broken check refuses instead.
    if (event === 'PreToolUse') deny(`the run-state hook failed (${(e as Error).message}); fix it before going on`);
    else process.stderr.write(`run-state hook: ${(e as Error).message}\n`);
  }
}
