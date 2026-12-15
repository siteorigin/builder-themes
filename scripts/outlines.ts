/**
 * Section outlines held to what the sections render (scripts/outline-check.ts): every case of every section a theme
 * reads through an outline, or those named, rendered and read as the Markdown copy reads it. Prints one line per
 * difference, `theme / component / case / field: problem`, and exits 1 when there is any (2 for a usage error).
 *
 *   npm run outlines -- --theme broadsheet                          every outlined section of a theme
 *   npm run outlines -- --theme broadsheet --component hero.split   one section (repeat --component for more)
 *   npm run outlines -- --theme broadsheet --component hero.split --case filled   its named cases (repeatable)
 *   npm run outlines -- --summary                                   every published theme: each section's distinct differences
 *
 * Without `--theme`, every published theme. tests/section-outlines.test.ts holds the sections it lists to the same
 * reading on every run.
 */
import { keptReleases, listThemes, registerPacks } from '@catalogue/index';
import { PUBLISHED_THEMES, THEMES } from '../themes/index';
import { packOf } from '../shared/release';
import { asPublished, findingLine, outlineFindings, outlineProject, outlinedComponents, type OutlineFinding } from './outline-check';

const args = process.argv.slice(2);
/** A usage error: said, and exit 2, apart from 1 for differences found. */
const usage = (message: string): never => {
  console.error(message);
  process.exit(2);
};
const values: Record<'theme' | 'component' | 'case', string[]> = { theme: [], component: [], case: [] };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--summary') continue;
  const name = a.startsWith('--') ? a.slice(2) : '';
  if (!Object.hasOwn(values, name)) usage(`Unknown argument "${a}": --theme <id>, --component <id>, --case <name> (each followed by its value) and --summary.`);
  const value = args[++i];
  if (!value || value.startsWith('--')) usage(`--${name} needs a value.`);
  values[name as keyof typeof values].push(value);
}
const { theme: themes, component: components, case: cases } = values;
if (components.length && themes.length !== 1) usage('--component goes with one --theme.');
if (cases.length && components.length !== 1) usage('--case goes with one --component.');

const root = process.cwd();
const known = new Set(THEMES.map((t) => t.id));
for (const id of themes) if (!known.has(id)) usage(`There is no theme "${id}".`);
const previous = { packs: listThemes(), kept: keptReleases() };
// Every theme registered as its published release would be, so each one's sections read through their outlines.
const packs = THEMES.map((t) => asPublished(packOf(t, root).pack));
registerPacks(packs);
const findings: OutlineFinding[] = [];
try {
  for (const id of themes.length ? themes : PUBLISHED_THEMES.map((t) => t.id)) {
    const pack = packs.find((p) => p.id === id)!;
    const outlined = outlinedComponents(pack).map((c) => c.componentId);
    for (const c of components)
      if (!outlined.includes(c)) usage(`${id} has no section "${c}" read through an outline (an outline of its buttons alone is not one).`);
    const only = cases.length ? { [components[0]]: cases } : undefined;
    let project: ReturnType<typeof outlineProject> | undefined;
    try {
      project = outlineProject(root, pack, components.length ? components : undefined, only);
    } catch (error) {
      // A case the section does not have.
      usage((error as Error).message);
    }
    const found = await outlineFindings(id, project!);
    findings.push(...found);
    if (!args.includes('--summary')) for (const f of found) console.log(findingLine(f));
  }
} finally {
  registerPacks(previous.packs, previous.kept);
}
if (args.includes('--summary')) {
  const count = new Map<string, Set<string>>();
  for (const f of findings) {
    const key = `${f.theme} / ${f.component}`;
    count.set(key, (count.get(key) ?? new Set()).add(f.problem));
  }
  // Each section's distinct differences (a field's problem, whatever cases show it).
  for (const [key, problems] of [...count].sort((a, b) => b[1].size - a[1].size)) console.log(`${problems.size}\t${key}`);
}
console.error(`${findings.length} difference${findings.length === 1 ? '' : 's'}, counted case by case.`);
process.exitCode = findings.length ? 1 : 0;
