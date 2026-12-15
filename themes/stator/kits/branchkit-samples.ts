/**
 * Branchkit's sample repository: the one invented project whose branches the developer tool kit prints, as real text,
 * wherever it shows the tool at work (the hero's terminal, the feature rows, the worked example, Getting started and
 * the guides), so every command shows the same branches with the same numbers. Branchkit and its output are
 * fictional: the output is written by hand to show a format, never a live run.
 *
 * The repository's main branch is linear (branches are merged by fast-forward), newest first:
 *
 *   2b6f8a4 update README         main
 *   e5a7c31 sort orders by date   (feat/csv-export starts here)
 *   d9f02b6 fix login typo        fix/login-typo
 *   7e0c1aa bump deps             chore/bump-deps
 *   3a9d4c0 release 2.4.0         release/2.4
 *
 * so each branch's ahead and behind counts below follow from it: fix/login-typo's tip is on main with two commits after
 * it (0 ahead, 2 behind), feat/csv-export left main one commit before its head (1 behind) and has six of its own.
 */

export type BranchChecks = 'passing' | 'pending' | 'failing';
export type Branch = { name: string; ahead: number; behind: number; checks: BranchChecks; protected?: boolean };

/** The repository's branches other than main, in the order `status` prints them: the ones safe to tidy,
 * which its verdict counts, then the rest by last commit, newest first. */
export const BRANCHES: Branch[] = [
  { name: 'fix/login-typo', ahead: 0, behind: 2, checks: 'passing' },
  { name: 'chore/bump-deps', ahead: 0, behind: 3, checks: 'passing' },
  { name: 'feat/dark-mode', ahead: 3, behind: 0, checks: 'pending' },
  { name: 'feat/csv-export', ahead: 6, behind: 1, checks: 'failing' },
  { name: 'release/2.4', ahead: 0, behind: 4, checks: 'passing', protected: true }
];

/** Merged (nothing ahead of main) and not protected: what `tidy` deletes. */
export const MERGED = BRANCHES.filter((b) => b.ahead === 0 && !b.protected);
export const PROTECTED = BRANCHES.filter((b) => b.protected);

/** The folder the commands run in, as the terminal's prompt shows it. */
export const REPOSITORY = 'my-app';

/** `.branchkit.toml`, the whole configuration file. */
export const CONFIG = ['main = "main"', 'protect = ["main", "release/*"]', '', '[tidy]', 'merged_only = true'].join('\n');

const NAME = 16;

/** One line of the status table, 38 columns at most, so a phone shows it whole: the branch, then ahead, behind and its state right under their headings. */
const row = (name: string, ahead: string, behind: string, state: string) => `${name.padEnd(NAME)}${ahead.padStart(5)}${behind.padStart(7)} ${state}`;

/** What the last column says: merged (tidy deletes it), protected (tidy keeps it), or its checks while it is open. */
const stateOf = (b: Branch) => (b.protected ? 'protected' : b.ahead === 0 ? 'merged' : b.checks);

/** `branchkit status`: the table, then one line on what tidy would do. */
export const STATUS = {
  command: 'branchkit status',
  header: row('branch', 'ahead', 'behind', 'state'),
  rows: BRANCHES.map((b) => ({ branch: b, line: row(b.name, String(b.ahead), String(b.behind), stateOf(b)) })),
  summary: `${MERGED.length} safe to tidy, ${PROTECTED.length} protected`
};

/** `branchkit status` as the terminal prints it: the verdict first, then the table it is drawn from. */
export const statusText = (prompt = true): string[] => [...(prompt ? [`$ ${STATUS.command}`] : []), STATUS.summary, '', STATUS.header, ...STATUS.rows.map((r) => r.line)];

/** `branchkit status --stale 30 --exit-code`: the branches with no commit for more than 30 days, then the code it exits
 * with. The oldest branch is the one the table prints last. */
export const staleText = (): string[] => ['1 stale for over 30 days', '', `${'branch'.padEnd(NAME)}last commit`, `${BRANCHES[BRANCHES.length - 1].name.padEnd(NAME)}41 days ago`, '', 'exit code 1'];

/** `branchkit tidy --dry-run`: what it would delete, what it keeps and why, and that nothing changed. */
export const DRY_RUN = {
  command: 'branchkit tidy --dry-run',
  lines: [
    ...MERGED.map((b) => ({ verb: 'delete', name: b.name, why: 'merged' })),
    ...PROTECTED.map((b) => ({ verb: 'keep', name: b.name, why: 'protected' }))
  ],
  summary: 'dry run: nothing was deleted'
};
export const dryRunText = (): string[] => [...DRY_RUN.lines.map((l) => `${l.verb.padEnd(8)}${l.name.padEnd(NAME)}${l.why}`), DRY_RUN.summary];

/** `branchkit tidy`: the same branches, deleted this time. */
export const TIDY = {
  command: 'branchkit tidy',
  lines: [
    ...MERGED.map((b) => ({ verb: 'deleted', name: b.name, why: '' })),
    ...PROTECTED.map((b) => ({ verb: 'kept', name: b.name, why: 'protected' }))
  ],
  summary: `${MERGED.length} branches deleted`
};

export const tidyText = (): string[] => [...TIDY.lines.map((l) => `${l.verb.padEnd(9)}${l.why ? l.name.padEnd(NAME) + l.why : l.name}`), TIDY.summary];

/** A command and what it prints, as one block of terminal text. */
export const session = (command: string, lines: string[]): string => [`$ ${command}`, ...lines].join('\n');

/** `branchkit graph`, newest first. `lane` is the column the commit sits in (0 main and what grows from its head, 1 a
 * branch that left it earlier); `join` marks the commit a lane leaves from; `more` is a run of commits shown as one
 * line. */
export type GraphLine = { lane: 0 | 1; hash?: string; message: string; label?: string; join?: boolean; more?: boolean };
export const GRAPH: { command: string; lines: GraphLine[] } = {
  command: 'branchkit graph',
  lines: [
    { lane: 0, hash: 'a41c9e2', message: 'fix charts', label: 'feat/dark-mode' },
    { lane: 0, hash: '6d0b3f1', message: 'store theme choice' },
    { lane: 0, hash: '19e7c55', message: 'add theme toggle' },
    { lane: 1, hash: '4f2a91c', message: 'add CSV', label: 'feat/csv-export' },
    { lane: 1, message: '4 more commits', more: true },
    { lane: 1, hash: '8c3e0d9', message: 'add export button' },
    { lane: 0, hash: '2b6f8a4', message: 'update README', label: 'main' },
    { lane: 0, hash: 'e5a7c31', message: 'sort orders by date', join: true },
    { lane: 0, hash: 'd9f02b6', message: 'fix typo', label: 'fix/login-typo' },
    { lane: 0, hash: '7e0c1aa', message: 'bump deps', label: 'chore/bump-deps' },
    { lane: 0, hash: '3a9d4c0', message: 'release 2.4.0', label: 'release/2.4' }
  ]
};

/** The graph as the terminal prints it: one column of `*` per lane, `|` where a lane runs on, `|/` where the second
 * lane meets main, `:` for commits left out. */
export const graphText = (): string[] => {
  const join = GRAPH.lines.findIndex((l) => l.join);
  const start = GRAPH.lines.findIndex((l) => l.lane === 1);
  const out: string[] = [];
  GRAPH.lines.forEach((l, i) => {
    if (i === join) out.push('|/');
    const open = i > start && i < join;
    const mark = l.more ? ':' : '*';
    const lanes = l.lane === 1 ? `| ${mark}` : open ? `${mark} |` : mark;
    const text = l.more ? l.message : `${l.hash}${l.label ? ` (${l.label})` : ''} ${l.message}`;
    out.push(`${lanes} ${text}`);
  });
  return out;
};

/** `branchkit config`: the settings in effect and where they came from. */
export const configText = (): string[] => ['main          main', 'protect       main, release/*', 'merged only   yes', 'read from     .branchkit.toml'];

/** Lines for rich text, which folds runs of spaces into one: the padding becomes no-break spaces, so columns hold. */
export const keepColumns = (lines: string[]): string[] => lines.map((l) => l.replace(/ {2,}/g, (run) => '\u00a0'.repeat(run.length)));
