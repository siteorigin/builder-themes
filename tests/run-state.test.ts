/**
 * The `new-theme` run state's table and checks (shared/run-state.ts, #103): what each step may change, the values a
 * gate refuses to leave open (held against every real REVIEW.md and BRIEF.md, so a settled rule never trips them),
 * the reference pool and synthesis, the gate question, and where an answer moves the run.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  afterGate,
  afterRescore,
  changedDecisions,
  checkPool,
  checkSynthesis,
  decisions,
  gatePrerequisites,
  GATE_OPTIONS,
  changedTokens,
  gateQuestion,
  globToRegExp,
  mayChange,
  openBriefLines,
  openDecisions,
  openValueIn,
  questionProblem,
  readAnswer,
  roundFindings,
  type Pool,
  type RunState,
} from '../shared/run-state';

const themes = join(process.cwd(), 'themes');

export function pool(n = 15): Pool {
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
      why: 'a quarterly set in a serif, on an off-white ground',
      use: 'values' as const,
    })),
  };
}

function state(over: Partial<RunState>): RunState {
  return {
    version: 1,
    theme: 'quill',
    branch: 'theme/quill',
    step: 'brief',
    round: 0,
    stepCommit: 'a',
    startCommit: 'a',
    approvals: {},
    outstanding: [],
    receipts: [],
    history: [],
    ...over,
  };
}

describe('what each step may change', () => {
  it('reads globs with ** and alternation', () => {
    expect(globToRegExp('themes/q/**').test('themes/q/components/hero/Hero.svelte')).toBe(true);
    expect(globToRegExp('themes/q/*.ts').test('themes/q/components/x.ts')).toBe(false);
    expect(globToRegExp('themes/q/{a,b}.md').test('themes/q/b.md')).toBe(true);
  });

  it('keeps a gate to the records: no component, no token', () => {
    for (const step of ['gate-A1', 'gate-A2', 'gate-B'] as const) {
      expect(mayChange({ theme: 'quill', step }, 'themes/quill/REVIEW.md').ok).toBe(true);
      expect(mayChange({ theme: 'quill', step }, 'themes/quill/tokens.ts').ok).toBe(false);
      expect(mayChange({ theme: 'quill', step }, 'themes/quill/components/hero.split/HeroSplit.svelte').ok).toBe(false);
    }
  });

  it('lets the values change only at the foundations or in a round', () => {
    expect(mayChange({ theme: 'quill', step: 'foundations' }, 'themes/quill/tokens.ts').ok).toBe(true);
    expect(mayChange({ theme: 'quill', step: 'components' }, 'themes/quill/tokens.ts').ok).toBe(false);
    expect(mayChange({ theme: 'quill', step: 'components' }, 'themes/quill/components/hero.split/HeroSplit.svelte').ok).toBe(true);
    expect(mayChange({ theme: 'quill', step: 'content' }, 'themes/quill/base.css.ts').ok).toBe(false);
    expect(mayChange({ theme: 'quill', step: 'apply', scaffolded: true }, 'themes/quill/tokens.ts').ok).toBe(true);
    expect(mayChange({ theme: 'quill', step: 'apply', scaffolded: false }, 'themes/quill/tokens.ts').ok).toBe(false);
    expect(mayChange({ theme: 'quill', step: 'apply', scaffolded: false }, 'themes/quill/BRIEF.md').ok).toBe(true);
  });

  it('never lets a step touch another theme, the state, the hooks or the runbook', () => {
    expect(mayChange({ theme: 'quill', step: 'components' }, 'themes/broadsheet/tokens.ts').ok).toBe(false);
    for (const p of [
      '.git/new-theme/quill/state.json',
      '.git/new-theme/active',
      '.tmp/new-theme/quill/packets/A1-r0-abc.md',
      '.tmp/new-theme/quill/packets/A1-r0-abc.md',
      '.claude/settings.json',
      '.agents/skills/new-theme/SKILL.md',
      'scripts/run-state-hook.mjs',
      'scripts/run-state-hook.ts',
      'shared/run-state.ts',
    ]) {
      expect(mayChange({ theme: 'quill', step: 'apply', scaffolded: true }, p).ok, p).toBe(false);
    }
    expect(mayChange({ theme: 'quill', step: 'synthesis' }, '.tmp/new-theme/quill/synthesis.json').ok).toBe(true);
    expect(mayChange({ theme: 'quill', step: 'synthesis' }, '.tmp/captures/quill/x.png').ok).toBe(true);
  });
});

describe('values left open for the author', () => {
  it('finds none in any theme’s committed REVIEW.md or BRIEF.md', () => {
    for (const t of readdirSync(themes)) {
      const review = join(themes, t, 'REVIEW.md');
      const brief = join(themes, t, 'BRIEF.md');
      if (existsSync(review)) expect(openDecisions(readFileSync(review, 'utf8')), t).toEqual([]);
      if (existsSync(brief)) expect(openBriefLines(readFileSync(brief, 'utf8')), t).toEqual([]);
    }
  });

  it('reads Broadsheet’s Decisions and its rounds', () => {
    const md = readFileSync(join(themes, 'broadsheet', 'REVIEW.md'), 'utf8');
    expect(decisions(md).size).toBeGreaterThan(50);
    expect(roundFindings(md, 6).findings?.length).toBeGreaterThan(10);
  });

  it('flags a value offered as a choice, marked as a question or left to the author', () => {
    for (const text of [
      'Body is 16 px or 18 px',
      'Body is 16px, or 18px',
      '?',
      '',
      'The section row keeps one hairline or two?',
      'The measure is TBD',
      'Body size pending the author',
      'The author to choose between the two candidates',
      'Recommended: 18 px, pending a look',
    ]) {
      expect(openValueIn(text), text).toBeDefined();
    }
  });

  it('leaves settled rules alone', () => {
    for (const text of [
      'A standfirst or section lead is `text.lead`',
      'Entries are 24 to 32 px apart',
      'The mat is the author’s pick between the two ways the bench shows works whole',
      'A form keeps honest pending, error and success states',
      'One hairline under the section row (the brief’s character: no second line)',
    ]) {
      expect(openValueIn(text), text).toBeUndefined();
    }
  });

  it('reports an open row by file, line and Decision ID, and an open line of the brief outside Progress', () => {
    const md = ['# Q', '', '## Decisions', '', '| ID | Decision | From |', '|---|---|---|', '| D1 | Rhythm: 24 px | A2 |', '| D2 | Body is `16px` or `18px` | A2 |', ''].join('\n');
    expect(openDecisions(md)).toEqual([expect.objectContaining({ file: 'REVIEW.md', line: 8, id: 'D2', what: 'two values offered as a choice' })]);
    const brief = ['# Q', '', 'The measure is TBD.', '', '## Progress', '', '| Gate A1 | pending |', ''].join('\n');
    expect(openBriefLines(brief)).toEqual([expect.objectContaining({ line: 3, what: 'a value left to be decided' })]);
  });

  it('reads a round’s findings, the gates each reopens, and none for a correction within approved rules', () => {
    const md = ['## Round 2: B', '', '### Notes', '', 'Wide.', '', '### Findings', '', '| # | Gate | Decision |', '|---|---|---|', '| 2.1 | A1, A2 | D3 |', '| 2.2 | none | D4 |', ''].join('\n');
    const r = roundFindings(md, 2);
    expect(r.notes).toBe(true);
    expect(r.findings).toEqual([expect.objectContaining({ id: '2.1', gates: ['A1', 'A2'], reopensNone: false, decision: 'D3' }), expect.objectContaining({ id: '2.2', gates: [], reopensNone: true })]);
    expect(roundFindings(md.replace('Wide.', ''), 2).notes).toBe(false);
  });

  it('names the tokens whose values changed', () => {
    const before = "[{ id: 'text.body', value: '18px' }, { id: 'space.md', value: '16px' }, { id: 'color.brand', value: '#b4231a' }]";
    const after = "[{ id: 'text.body', value: '19px' }, { id: 'space.md', value: '16px' }, { id: 'radius.sm', value: '0' }]";
    expect(changedTokens(before, after)).toEqual(['color.brand', 'radius.sm', 'text.body']);
    expect(changedTokens(before, before)).toEqual([]);
  });

  it('names the Decision IDs a change touched', () => {
    const table = (rows: string[]) => ['## Decisions', '', '| ID | Decision | From |', '|---|---|---|', ...rows, ''].join('\n');
    const before = table(['| D1 | Rhythm: 24 px | A2 |', '| D2 | Measure: 40rem | A2 |']);
    const after = table(['| D1 | Rhythm: 32 px | round 1 |', '| D3 | Type: 18 px | round 1 |']);
    expect(changedDecisions(before, after)).toEqual({ added: ['D3'], changed: ['D1'], removed: ['D2'] });
  });
});

describe('the reference pool and its synthesis', () => {
  it('takes 15 to 30 distinct sites, each probed and scored on every trait', () => {
    expect(checkPool(pool(15))).toEqual([]);
    expect(checkPool(pool(30))).toEqual([]);
    expect(checkPool(pool(14)).join()).toMatch(/14 sites/);
    expect(checkPool(pool(31)).join()).toMatch(/31 sites/);
    const p = pool(16);
    p.sites[1].url = 'https://www.site0.example/about';
    p.sites[2].scores = { writing: 2 };
    p.sites[3].probed = '';
    expect(checkPool(p).join('\n')).toMatch(/twice[\s\S]*trait type[\s\S]*probed/);
  });

  it('counts structure-only sites apart from the values, and keeps poor fits out of the values', () => {
    const p = pool(30);
    p.sites.push({ ...p.sites[0], name: 'Library', url: 'https://library.example/', use: 'structure', scores: { writing: 0, type: 0, paper: 0 } });
    expect(checkPool(p)).toEqual([]);
    const thin = pool(15);
    thin.sites[0].scores = { writing: 1, type: 0, paper: 0 };
    expect(checkPool(thin).join()).toMatch(/fits the brief 1 of 6/);
    const twice = pool(15);
    twice.traits.push({ id: 'type', text: 'again' });
    expect(checkPool(twice).join()).toMatch(/trait twice/);
  });

  it('measures only pool sites, at 1280 and 390, on five at least, and settles one candidate', () => {
    const p = pool(15);
    const pages = p.sites.slice(0, 5).map((s) => ({ url: s.url + 'article', widths: [1280, 390] }));
    const q = { id: '1.2', round: 1, role: 'body size', decision: 'D8', range: '17 to 21 px', pages };
    expect(checkSynthesis({ questions: [q] }, p)).toEqual([]);
    const off = { ...q, pages: [...pages.slice(0, 4), { url: 'https://onepagelove.example/x', widths: [1280, 390] }] };
    expect(checkSynthesis({ questions: [off] }, p).join('\n')).toMatch(/not a values site[\s\S]*4 pool sites/);
    const narrow = { ...q, pages: pages.map((x) => ({ ...x, widths: [1280] })) };
    expect(checkSynthesis({ questions: [narrow] }, p).join()).toMatch(/not measured at 390/);
    const two = {
      ...q,
      candidates: [
        { value: '18 px', settled: true, slices: { 1280: 'a.png', 390: 'b.png' } },
        { value: '20 px', settled: true, slices: { 1280: 'c.png' } },
      ],
    };
    expect(checkSynthesis({ questions: [two] }, p).join('\n')).toMatch(/2 candidates settled[\s\S]*no page slice at 390/);
  });
});

describe('the gate question and its answer', () => {
  const question = gateQuestion('quill', 'A2', 1, 'f'.repeat(64));
  const ask = (over: Record<string, unknown> = {}, q: Record<string, unknown> = {}) => ({
    questions: [{ question, header: 'Gate A2', multiSelect: false, options: GATE_OPTIONS, ...q }],
    ...over,
  });

  it('allows only the packet’s question with Approve, Change, Stop here', () => {
    expect(questionProblem(ask(), question, 'A2')).toBeUndefined();
    expect(questionProblem(ask({ answers: { [question]: 'Approve' } }), question, 'A2')).toMatch(/pre-fills/);
    expect(questionProblem(ask({ annotations: {} }), question, 'A2')).toMatch(/pre-fills/);
    expect(questionProblem(ask({}, { question: 'Body 18 or 20 px?' }), question, 'A2')).toMatch(/exactly/);
    expect(questionProblem(ask({}, { options: [{ label: '18 px' }, { label: '20 px' }] }), question, 'A2')).toMatch(/options/);
    expect(questionProblem(ask({}, { multiSelect: true }), question, 'A2')).toMatch(/single/);
    expect(questionProblem(ask({}, { header: 'Body size' }), question, 'A2')).toMatch(/header/);
    // The labels alone are not enough: an option's description could carry a value.
    const carried = GATE_OPTIONS.map((o) => (o.label === 'Approve' ? { ...o, description: 'Use 18 px' } : o));
    expect(questionProblem(ask({}, { options: carried }), question, 'A2')).toMatch(/options/);
    const reordered = [GATE_OPTIONS[1], GATE_OPTIONS[0], GATE_OPTIONS[2]];
    expect(questionProblem(ask({}, { options: reordered }), question, 'A2')).toMatch(/options/);
    expect(question).toMatch(/Gate A2 for quill, round 1: .*ffffffffffff/);
    expect(questionProblem({ questions: [ask().questions[0], ask().questions[0]] }, question, 'A2')).toMatch(/one question/);
  });

  it('reads an exact label as itself and anything else as Change notes', () => {
    expect(readAnswer('Approve')).toEqual({ answer: 'Approve', text: 'Approve' });
    expect(readAnswer('Stop here')).toEqual({ answer: 'Stop here', text: 'Stop here' });
    expect(readAnswer('Approve, but thinner')).toEqual({ answer: 'Change', text: 'Approve, but thinner' });
    expect(readAnswer(' Approve ')).toEqual({ answer: 'Change', text: ' Approve ' });
    expect(readAnswer('Stop here ')).toEqual({ answer: 'Change', text: 'Stop here ' });
    expect(readAnswer('   ')).toBeUndefined();
    expect(readAnswer('Tighten the masthead rule')?.answer).toBe('Change');
    expect(readAnswer('')).toBeUndefined();
    expect(readAnswer(undefined)).toBeUndefined();
  });
});

describe('where an answer moves the run', () => {
  it('takes a round that reopens A1 and A2 from Gate B through each gate in order, then on', () => {
    const s = state({ step: 'rescore', outstanding: ['A1', 'A2', 'B'], continuation: 'handover', approvals: {} });
    expect(afterRescore(s)).toBe('gate-A1');
    s.outstanding = ['A2', 'B'];
    expect(afterGate(s, 'A1')).toBe('gate-A2');
    s.outstanding = ['B'];
    expect(afterGate(s, 'A2')).toBe('gate-B');
    s.outstanding = [];
    expect(afterGate(s, 'B')).toBe('handover');
  });

  it('first approvals lead to the next stage', () => {
    expect(afterGate(state({}), 'A1')).toBe('scaffold');
    expect(afterGate(state({}), 'A2')).toBe('components');
  });

  it('asks no gate before the ones it rests on', () => {
    expect(gatePrerequisites(state({}), 'B')).toHaveLength(2);
    const approved = { commit: 'a', at: '', provenance: 'dialog' as const };
    expect(gatePrerequisites(state({ approvals: { A1: approved, A2: approved } }), 'B')).toEqual([]);
    expect(gatePrerequisites(state({ approvals: { A1: approved, A2: approved }, outstanding: ['A2'] }), 'B')).toHaveLength(1);
  });
});
