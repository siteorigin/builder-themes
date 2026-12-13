/**
 * A `new-theme` run driven end to end through the real CLI (scripts/run-state.ts) and hook (scripts/run-state-hook.ts),
 * in a throwaway Git repository, with hook inputs shaped as the #171 probe recorded them
 * (.agents/skills/new-theme/references/gate-answers.md): the guards refuse off-step edits, commits and questions, a gate
 * moves only on an answer the PostToolUse hook stored for the current packet, and a packet goes stale when anything it
 * shows changes, at the same commit or not.
 */
import { execFileSync, spawn, spawnSync, type ChildProcess } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { themeTreeDigest } from '../shared/run-state-tree';
import type { RunState } from '../shared/run-state';

const FILES = ['scripts/run-state.ts', 'scripts/run-state-hook.ts', 'shared/run-state.ts', 'shared/run-state-io.ts', 'shared/run-state-tree.ts'];
const T = 'quill';

let dir: string;
let server: ChildProcess;
let origin: string;

/** What the preview server stamps as the revision it serves (scripts/showcase.ts writes the real one). */
function stamp(value: unknown): void {
  write('.tmp/stamp.json', JSON.stringify(value));
}

// The preview server runs in its own process: the CLI and hook run synchronously, which would stall one in this one.
const SERVER = `
const { createServer } = require('node:http');
const { readFileSync } = require('node:fs');
const s = createServer((req, res) => {
  if (req.url === '/showcase-revision.json') { res.setHeader('content-type', 'application/json'); res.end(readFileSync(process.argv[1], 'utf8')); }
  else res.end('<!doctype html><title>showcase</title>');
});
s.listen(0, '127.0.0.1', () => process.stdout.write(s.address().port + '\\n'));
`;

function sh(cmd: string, args: string[]): string {
  return execFileSync(cmd, args, { cwd: dir, encoding: 'utf8' });
}

function write(rel: string, text: string): void {
  mkdirSync(dirname(join(dir, rel)), { recursive: true });
  writeFileSync(join(dir, rel), text);
}

function commit(message: string): string {
  sh('git', ['add', '-A']);
  sh('git', ['commit', '-q', '-m', message]);
  return sh('git', ['rev-parse', 'HEAD']).trim();
}

function cli(...args: string[]): { code: number; out: string } {
  const r = spawnSync('node', ['scripts/run-state.ts', ...args], { cwd: dir, encoding: 'utf8' });
  return { code: r.status ?? -1, out: `${r.stdout}${r.stderr}` };
}

function hook(input: Record<string, unknown>): Record<string, any> | undefined {
  const r = spawnSync('node', ['scripts/run-state-hook.ts'], {
    cwd: dir,
    encoding: 'utf8',
    input: JSON.stringify({ session_id: 'S', cwd: dir, ...input }),
    env: { ...process.env, CLAUDE_PROJECT_DIR: dir },
  });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout.trim() ? JSON.parse(r.stdout) : undefined;
}

function denied(out: Record<string, any> | undefined): boolean {
  const reason = String(out?.hookSpecificOutput?.permissionDecisionReason ?? '');
  // A refusal must come from a check, never from the hook failing closed.
  if (reason.includes('hook failed')) throw new Error(reason);
  return out?.hookSpecificOutput?.permissionDecision === 'deny';
}
const edit = (file: string) => hook({ hook_event_name: 'PreToolUse', tool_name: 'Edit', tool_input: { file_path: join(dir, file) } });
const bash = (command: string) => hook({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } });
const state = (): RunState => JSON.parse(readFileSync(join(dir, '.tmp/new-theme', T, 'state.json'), 'utf8'));

function ask(question: string, id: string, over: Record<string, unknown> = {}) {
  return hook({
    hook_event_name: 'PreToolUse',
    tool_name: 'AskUserQuestion',
    tool_use_id: id,
    prompt_id: 'P',
    tool_input: { questions: [{ question, header: 'Gate', multiSelect: false, options: [{ label: 'Approve' }, { label: 'Change' }, { label: 'Stop here' }] }], ...over },
  });
}

function answer(question: string, id: string, value: string) {
  return hook({
    hook_event_name: 'PostToolUse',
    tool_name: 'AskUserQuestion',
    tool_use_id: id,
    tool_input: { questions: [], answers: { [question]: value }, annotations: {} },
    tool_response: { questions: [], answers: { [question]: value }, annotations: {} },
  });
}

function pool(n = 15) {
  return {
    traits: [
      { id: 'writing', text: 'the product is writing' },
      { id: 'type', text: 'type-led' },
      { id: 'paper', text: 'paper surfaces' },
    ],
    sites: Array.from({ length: n }, (_, i) => ({
      name: `Site ${i}`,
      url: `https://site${i}.example/`,
      probed: '2026-12-10',
      scores: { writing: 2, type: 2, paper: 1 },
      why: 'serif text on paper',
      use: 'values',
    })),
  };
}

/** Audits the current packet (as references/codex.md's process audit would answer) and rebuilds it. */
function auditAndPacket(verdict: 'pass' | 'fail' = 'pass'): { code: number; out: string } {
  cli('packet', T);
  const inputs = state().packet!.inputs;
  write('.tmp/audit.json', JSON.stringify({ verdict, inputs, checks: [{ id: 'pool', holds: verdict === 'pass', evidence: 'synthesis on the approved pool' }] }));
  expect(cli('audit', T, '.tmp/audit.json').code).toBe(0);
  return cli('packet', T);
}

/** Asks the gate question and answers it as the author would in the dialog. */
function gateAnswer(value: string, id: string): void {
  const q = state().packet!.question;
  expect(denied(ask(q, id))).toBe(false);
  answer(q, id, value);
}

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), 'run-state-'));
  for (const f of FILES) {
    mkdirSync(join(dir, dirname(f)), { recursive: true });
    copyFileSync(join(process.cwd(), f), join(dir, f));
  }
  write('.gitignore', '.tmp/\n');
  write('themes/index.ts', 'export const IN_PROGRESS_THEMES = [];\n');
  write(`themes/${T}/BRIEF.md`, '# Quill\n\nA quiet journal.\n\n## Progress\n\n| Step | Status |\n| --- | --- |\n');
  write('docs/THEMES.md', '# Themes\n');
  sh('git', ['init', '-q', '-b', 'theme/quill']);
  sh('git', ['config', 'user.email', 'test@example.com']);
  sh('git', ['config', 'user.name', 'Test']);
  commit('brief');
  stamp({});
  server = spawn('node', ['-e', SERVER, join(dir, '.tmp/stamp.json')], { stdio: ['ignore', 'pipe', 'inherit'] });
  const port = await new Promise<string>((done) => server.stdout!.once('data', (d) => done(String(d).trim())));
  origin = `http://127.0.0.1:${port}`;
});

afterAll(() => {
  server?.kill();
  if (dir) rmSync(dir, { recursive: true, force: true });
});

describe('a new-theme run, held to its steps', () => {
  it('does nothing in a checkout that holds no run', () => {
    expect(edit(`themes/${T}/tokens.ts`)).toBeUndefined();
    expect(hook({ hook_event_name: 'UserPromptSubmit' })).toBeUndefined();
  });

  it('starts at the brief and prints the state every turn', () => {
    const r = cli('start', T);
    expect(r.code).toBe(0);
    expect(state().step).toBe('brief');
    const ctx = hook({ hook_event_name: 'UserPromptSubmit' });
    expect(ctx?.hookSpecificOutput?.additionalContext).toMatch(/step brief/);
    expect(cli('start', 'other').out).toMatch(/holds quill's run/);
  });

  it('refuses edits, questions and writes outside the step', () => {
    expect(denied(edit(`themes/${T}/BRIEF.md`))).toBe(false);
    expect(denied(edit(`themes/${T}/tokens.ts`))).toBe(true);
    expect(denied(edit('.tmp/new-theme/quill/state.json'))).toBe(true);
    expect(denied(edit('.claude/settings.json'))).toBe(true);
    expect(denied(edit('.tmp/new-theme/quill/pool.json'))).toBe(false);
    expect(hook({ hook_event_name: 'PreToolUse', tool_name: 'Write', tool_input: { file_path: join(tmpdir(), 'elsewhere.txt') } })).toBeUndefined();
    expect(denied(ask('Body 18 or 20 px?', 'q0'))).toBe(true);
    expect(denied(bash('echo {} > .tmp/new-theme/quill/state.json'))).toBe(true);
    expect(denied(bash('rm -rf .tmp/new-theme/active'))).toBe(true);
    expect(denied(bash('sed -i "" s/a/b/ scripts/run-state-hook.ts'))).toBe(true);
    expect(denied(bash('cat .tmp/new-theme/quill/state.json'))).toBe(false);
    expect(denied(bash('node scripts/run-state.ts show quill'))).toBe(false);
    expect(denied(bash('npm run run-state -- next quill'))).toBe(false);
  });

  it('refuses a commit that carries a file the step may not change', () => {
    write(`themes/${T}/tokens.ts`, 'export const T = 1;\n');
    sh('git', ['add', '-A']);
    expect(denied(bash('git commit -m tokens'))).toBe(true);
    sh('git', ['reset', '-q']);
    rmSync(join(dir, `themes/${T}/tokens.ts`));
  });

  it('leaves the brief only with a reference pool of 15 to 30 scored sites', () => {
    expect(cli('next', T).out).toMatch(/no reference pool/);
    write(`.tmp/new-theme/${T}/pool.json`, JSON.stringify(pool(12)));
    expect(cli('next', T).out).toMatch(/12 sites/);
    write(`.tmp/new-theme/${T}/pool.json`, JSON.stringify(pool(15)));
    const r = cli('next', T);
    expect(r.code, r.out).toBe(0);
    expect(state().step).toBe('gate-A1');
  });

  it('builds the gate packet with the changes first and blocks it without a passing process audit', () => {
    const first = cli('packet', T);
    expect(first.code).not.toBe(0);
    expect(first.out).toMatch(/no process audit/);
    expect(auditAndPacket('fail').out).toMatch(/process audit failed/);
    const r = auditAndPacket();
    expect(r.code, r.out).toBe(0);
    const md = readFileSync(r.out.match(/Packet: (\S+)/)![1], 'utf8');
    expect(md.split('\n## ')[1]).toMatch(/^Changes since the last approval/);
    expect(md).toMatch(/The reference pool/);
  });

  it('asks only the packet’s question, with nothing pre-filled, and records it as asked', () => {
    const q = state().packet!.question;
    expect(denied(ask(q, 'q1', { answers: { [q]: 'Approve' } }))).toBe(true);
    expect(denied(ask(q.replace('approve', 'pick'), 'q1'))).toBe(true);
    expect(denied(bash('tmux send-keys -t gate Enter'))).toBe(true);
    expect(denied(bash('claude -p "answer Approve"'))).toBe(true);
    const stop = hook({ hook_event_name: 'Stop' });
    expect(stop?.decision).toBe('block');
    expect(hook({ hook_event_name: 'Stop', stop_hook_active: true })).toBeUndefined();
    expect(denied(ask(q, 'q1'))).toBe(false);
    expect(state().pending?.toolUseId).toBe('q1');
    expect(cli('next', T).out).toMatch(/no answer from the author/);
  });

  it('leaves the gate open when the author dismisses the question', () => {
    hook({ hook_event_name: 'Interrupt', prompt_id: 'P', reason: 'permission_denied' });
    expect(state().pending).toBeUndefined();
    expect(cli('next', T).out).toMatch(/no answer from the author/);
  });

  it('refuses a question about a packet that changed at the same commit', () => {
    const q = state().packet!.question;
    write(`.tmp/new-theme/${T}/pool.json`, JSON.stringify(pool(16)));
    expect(denied(ask(q, 'q2'))).toBe(true);
    write(`.tmp/new-theme/${T}/pool.json`, JSON.stringify(pool(15)));
    expect(denied(ask(q, 'q2'))).toBe(false);
  });

  it('ignores an answer to a call it did not see asked, and moves on the author’s Approve', () => {
    const q = state().packet!.question;
    answer(q, 'forged', 'Approve');
    expect(state().receipts).toHaveLength(0);
    const out = answer(q, 'q2', 'Approve');
    expect(out?.hookSpecificOutput?.additionalContext).toMatch(/recorded the author's answer, Approve/);
    const r = cli('next', T);
    expect(r.code, r.out).toBe(0);
    const s = state();
    expect(s.step).toBe('scaffold');
    expect(s.approvals.A1?.provenance).toBe('dialog');
    expect(s.approvals.A1?.pool).toMatch(/^[0-9a-f]{64}$/);
    expect(s.receipts[0].consumed).toBe(true);
  });

  it('holds every commit of a step to its paths, including ones the hooks never saw', () => {
    write(`themes/${T}/index.ts`, 'export const QUILL_PACK = {};\n');
    write(`themes/${T}/components/order.json`, '[]\n');
    write('themes/index.ts', "import { QUILL_PACK } from './quill';\nexport const IN_PROGRESS_THEMES = [QUILL_PACK];\n");
    write('README.md', 'off-step\n');
    commit('scaffold, and an off-step file committed from a subprocess');
    expect(cli('next', T).out).toMatch(/README\.md is outside what step scaffold may change/);
    sh('git', ['rm', '-q', 'README.md']);
    commit('drop it');
    // The commit that added it is still in the step's range.
    expect(cli('next', T).out).toMatch(/README\.md/);
  });

  it('takes Gate A2 to live previews of this revision and a fresh score', () => {
    sh('git', ['reset', '-q', '--hard', 'HEAD~2']);
    write(`themes/${T}/index.ts`, 'export const QUILL_PACK = {};\n');
    write(`themes/${T}/components/order.json`, '[]\n');
    write('themes/index.ts', "import { QUILL_PACK } from './quill';\nexport const IN_PROGRESS_THEMES = [QUILL_PACK];\n");
    commit('scaffold');
    expect(cli('next', T).code).toBe(0);
    write(`themes/${T}/tokens.ts`, 'export const TOKENS = [{ id: "text.body", value: "18px" }];\n');
    write(`themes/${T}/REVIEW.md`, '# Quill: review\n\n## Decisions\n\n| ID | Decision | From |\n|---|---|---|\n| D1 | Body is 16 px or 18 px | A2 |\n');
    const foundations = commit('foundations');
    expect(cli('next', T).code).toBe(0);
    expect(state().step).toBe('gate-A2');

    write(`.tmp/new-theme/${T}/previews.json`, JSON.stringify([{ url: `${origin}/` }]));
    stamp({ theme: T, starter: null, variation: null, tree: 'another revision' });
    let r = auditAndPacket();
    expect(r.out).toMatch(/D1 leaves a value open/);
    expect(r.out).toMatch(/no design-loop score/);
    expect(r.out).toMatch(/serves another revision/);

    write(`themes/${T}/REVIEW.md`, '# Quill: review\n\n## Decisions\n\n| ID | Decision | From |\n|---|---|---|\n| D1 | Body is 18 px, so a phone line keeps 45 characters | A2 |\n');
    commit('settle D1');
    expect(cli('score', T, '8.4', '--commit', foundations, '--surface', 'foundations').code).toBe(0);
    stamp({ theme: T, starter: null, variation: null, tree: themeTreeDigest(dir, T) });
    r = auditAndPacket();
    expect(r.code, r.out).toBe(0);
    gateAnswer('Tighten the measure on phones', 'q3');
    r = cli('next', T);
    expect(r.code, r.out).toBe(0);
    const s = state();
    expect(s.step).toBe('notes');
    expect(s.round).toBe(1);
    expect(s.outstanding).toEqual(['A2']);
    expect(readFileSync(join(dir, `.tmp/new-theme/${T}/notes-1.md`), 'utf8')).toMatch(/Tighten the measure/);
  });

  it('runs a round through trace, synthesis, decide, apply and rescore, back to the gate it reopened', () => {
    expect(cli('next', T).out).toMatch(/no "## Round 1"/);
    const review = readFileSync(join(dir, `themes/${T}/REVIEW.md`), 'utf8');
    write(`themes/${T}/REVIEW.md`, `${review}\n## Round 1: Gate A2\n\n### Notes\n\nThe measure is wide on phones.\n`);
    commit('round 1 notes');
    expect(cli('next', T).code).toBe(0);
    expect(cli('next', T).out).toMatch(/no Findings table/);
    write(
      `themes/${T}/REVIEW.md`,
      `${readFileSync(join(dir, `themes/${T}/REVIEW.md`), 'utf8')}\n### Findings\n\n| # | Observation | Gate | Decision |\n|---|---|---|---|\n| 1.1 | wide on phones | A2 | D1 |\n`,
    );
    commit('round 1 findings');
    expect(cli('next', T).code).toBe(0);
    expect(state().step).toBe('synthesis');
    write(`.tmp/new-theme/${T}/synthesis.json`, JSON.stringify({ questions: [{ id: '1.1', round: 1, role: 'measure', decision: 'D1', range: '40 to 48ch', pages: [{ url: 'https://onepagelove.example/', widths: [1280, 390] }] }] }));
    expect(cli('next', T).out).toMatch(/not a values site of the pool/);
    const pages = pool().sites.slice(0, 5).map((s) => ({ url: s.url, widths: [1280, 390] }));
    write(`.tmp/new-theme/${T}/synthesis.json`, JSON.stringify({ questions: [{ id: '1.1', round: 1, role: 'measure', decision: 'D1', range: '40 to 48ch', pages }] }));
    expect(cli('next', T).code).toBe(0);
    expect(cli('next', T).code).toBe(0);
    expect(state().step).toBe('apply');
    write(`themes/${T}/tokens.ts`, 'export const TOKENS = [{ id: "text.body", value: "17px" }];\n');
    const applied = commit('apply D1');
    expect(cli('next', T).code).toBe(0);
    expect(cli('next', T).out).toMatch(/re-score|predates/);
    expect(cli('score', T, '8.6', '--commit', applied, '--surface', 'foundations').code).toBe(0);
    const r = cli('next', T);
    expect(r.code, r.out).toBe(0);
    expect(state().step).toBe('gate-A2');
  });

  it('refuses an answer that came after the packet moved', () => {
    stamp({ theme: T, starter: null, variation: null, tree: themeTreeDigest(dir, T) });
    let r = auditAndPacket();
    expect(r.code, r.out).toBe(0);
    const q = state().packet!.question;
    expect(denied(ask(q, 'q4'))).toBe(false);
    write(`.tmp/new-theme/${T}/previews.json`, JSON.stringify([{ url: `${origin}/` }, { url: `${origin}/kit` }]));
    answer(q, 'q4', 'Approve');
    expect(state().receipts.at(-1)?.current).toBe(false);
    expect(cli('next', T).code).not.toBe(0);
    r = auditAndPacket();
    expect(r.code, r.out).toBe(0);
    gateAnswer('Approve', 'q5');
    r = cli('next', T);
    expect(r.code, r.out).toBe(0);
    expect(state().step).toBe('components');
    expect(denied(edit(`themes/${T}/tokens.ts`))).toBe(true);
  });

  it('refuses a gate where the tokens changed since its approval and no Decisions row did', () => {
    let r = cli('next', T, 'notes');
    expect(r.code, r.out).toBe(0);
    expect(state().round).toBe(2);
    const review = readFileSync(join(dir, `themes/${T}/REVIEW.md`), 'utf8');
    write(`themes/${T}/REVIEW.md`, `${review}\n## Round 2: components\n\n### Notes\n\nBody reads small.\n\n### Findings\n\n| # | Observation | Gate | Decision |\n|---|---|---|---|\n| 2.1 | small body | A2 | D1 |\n`);
    commit('round 2');
    for (const step of ['trace', 'synthesis', 'decide', 'apply']) {
      r = cli('next', T);
      expect(r.code, `${step}: ${r.out}`).toBe(0);
    }
    expect(state().outstanding).toEqual(['A2']);
    write(`themes/${T}/tokens.ts`, 'export const TOKENS = [{ id: "text.body", value: "19px" }];\n');
    const applied = commit('apply, with no decision changed');
    expect(cli('next', T).code).toBe(0);
    expect(cli('score', T, '8.7', '--commit', applied, '--surface', 'foundations').code).toBe(0);
    r = cli('next', T);
    expect(r.code, r.out).toBe(0);
    expect(state().step).toBe('gate-A2');
    stamp({ theme: T, starter: null, variation: null, tree: themeTreeDigest(dir, T) });
    expect(auditAndPacket().out).toMatch(/tokens\.ts changed since Gate A2 with no Decisions row changed/);
    write(`themes/${T}/REVIEW.md`, readFileSync(join(dir, `themes/${T}/REVIEW.md`), 'utf8').replace('Body is 18 px', 'Body is 19 px'));
    commit('D1 in the usage map');
    r = auditAndPacket();
    expect(r.code, r.out).toBe(0);
    gateAnswer('Stop here', 'q6');
    r = cli('next', T);
    expect(r.code, r.out).toBe(0);
    expect(state().step).toBe('stopped');
    expect(edit(`themes/${T}/tokens.ts`)).toBeUndefined();
  });
});
