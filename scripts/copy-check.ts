/**
 * The copy each theme declares for a live session's Copy Editor, read against its components' Svelte by the pinned
 * Studio's analysis (shared/copy-check.ts, #284). Prints, for each theme:
 *
 *   CONFLICT  theme / component / field: use      proven not to be copy: take it out of copyFields, or change the markup
 *   REVIEW    theme / component / field: use      a use nobody has recorded as reviewed in this source
 *   CHANGED   theme / component / field: use      recorded, but read in a source the component no longer has
 *   PENDING   theme / component / field: use      the first report's, not yet read (with --all)
 *   REVIEWED  theme / component / field: use      read and found to be copy all the same, and why (with --all)
 *   STALE     an entry of copy-review.json that covers nothing left to review
 *
 * then, for each component with a REVIEW or CHANGED use, the entry to record in themes/<id>/copy-review.json once the
 * use is read: its source, and each field with the reason it is copy all the same. It never writes the file: what a
 * client may change is a decision someone makes in a pull request. Exits 1 when a theme does not qualify for release
 * (tests/copy-fields.test.ts and `npm run sopack` refuse the same), 2 for a usage error.
 *
 *   npm run copy-check                                        every published theme
 *   npm run copy-check -- --theme broadsheet                  one theme (repeat --theme for more; any theme here)
 *   npm run copy-check -- --theme broadsheet --component site.search   one component (repeatable)
 *   npm run copy-check -- --all                               also every pending and reviewed use
 *   npm run copy-check -- --json                              the reports as JSON
 */
import { PUBLISHED_THEMES, THEMES } from '../themes/index';
import { packOf } from '../shared/release';
import { copyReport, copyReviewFile, copyReviewProblems, findingLine, readCopyReview, type CopyReport } from '../shared/copy-check';

const args = process.argv.slice(2);
const usage = (message: string): never => {
  console.error(message);
  process.exit(2);
};
const values: Record<'theme' | 'component', string[]> = { theme: [], component: [] };
const flags = new Set<string>();
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--all' || a === '--json') {
    flags.add(a);
    continue;
  }
  const name = a.startsWith('--') ? a.slice(2) : '';
  if (!Object.hasOwn(values, name)) usage(`Unknown argument "${a}": --theme <id>, --component <id>, --all and --json.`);
  const value = args[++i];
  if (!value || value.startsWith('--')) usage(`--${name} needs a value.`);
  values[name as keyof typeof values].push(value);
}
const { theme: themeIds, component: componentIds } = values;
if (componentIds.length && themeIds.length !== 1) usage('--component goes with one --theme.');
const known = new Set(THEMES.map((t) => t.id));
for (const id of themeIds) if (!known.has(id)) usage(`There is no theme "${id}".`);

const root = process.cwd();
const reports: CopyReport[] = [];
let failed = false;
for (const theme of themeIds.length ? THEMES.filter((t) => themeIds.includes(t.id)) : PUBLISHED_THEMES) {
  const { pack } = packOf(theme, root);
  for (const c of componentIds) if (!pack.components.some((d) => d.componentId === c)) usage(`${theme.id} has no component "${c}".`);
  const components = componentIds.length ? pack.components.filter((d) => componentIds.includes(d.componentId)) : pack.components;
  const review = readCopyReview(theme.id, root);
  // A component named alone is read against its own entry, and the theme's other entries are not its business.
  const own = componentIds.length ? Object.fromEntries(Object.entries(review).filter(([c]) => componentIds.includes(c))) : review;
  const report = copyReport(theme.id, components, own);
  reports.push(report);
  if (copyReviewProblems(report).length) failed = true;
}

if (flags.has('--json')) {
  console.log(JSON.stringify(reports, null, 2));
} else {
  const all = flags.has('--all');
  for (const report of reports) {
    const lines = [
      ...report.conflicts.map((f) => `CONFLICT  ${findingLine(f)}`),
      ...report.reviews.filter((r) => r.standing === 'unrecorded').map((r) => `REVIEW    ${findingLine(r)}`),
      ...report.reviews.filter((r) => r.standing === 'changed').map((r) => `CHANGED   ${findingLine(r)}`),
      ...(all ? report.reviews.filter((r) => r.standing === 'pending').map((r) => `PENDING   ${findingLine(r)}`) : []),
      ...(all ? report.reviews.filter((r) => r.standing === 'reviewed').map((r) => `REVIEWED  ${findingLine(r)} (${r.reason})`) : []),
      ...report.stale.map((line) => `STALE     ${line}`)
    ];
    if (lines.length) console.log(lines.join('\n'));
    // The entry to record for each component with a use nobody has read in its source as it is: a reason kept from
    // an earlier review, an empty one to write, and pending fields kept only while the source is the one they were found in.
    const open = [...new Set(report.reviews.filter((r) => r.standing === 'unrecorded' || r.standing === 'changed').map((r) => r.component))];
    if (open.length) {
      console.log(`\nOnce each use is read, record why it is copy all the same in ${copyReviewFile(report.theme)} (or take the field out of copyFields):`);
      for (const component of open) {
        const uses = report.reviews.filter((r) => r.component === component);
        const changed = uses.some((r) => r.standing === 'changed');
        const reviewed: Record<string, string> = {};
        const pending: string[] = [];
        for (const field of new Set(uses.map((r) => r.field))) {
          const use = uses.find((r) => r.field === field)!;
          if (use.standing === 'pending' && !changed) pending.push(field);
          else reviewed[field] = use.reason ?? '';
        }
        const entry = { source: report.sources[component], reviewed, ...(pending.length ? { pending } : {}) };
        console.log(`  ${JSON.stringify(component)}: ${JSON.stringify(entry, null, 2).replace(/\n/g, '\n  ')}`);
      }
    }
    const count = (standing: string) => report.reviews.filter((r) => r.standing === standing).length;
    console.error(
      `${report.theme}: ${report.conflicts.length} conflicts, ${count('unrecorded') + count('changed')} uses to review, ${count('pending')} pending, ${count('reviewed')} reviewed, ${report.stale.length} stale.`
    );
  }
}
process.exitCode = failed ? 1 : 0;
