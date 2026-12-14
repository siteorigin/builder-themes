/**
 * Section outlines held to what the sections render (scripts/outline-check.ts): every case of every section a theme
 * reads through an outline, or those named, rendered and read as the Markdown copy reads it. Prints one line per
 * difference, `theme / component / case / field: problem`, and exits 1 when there is any.
 *
 *   npm run outlines -- --theme broadsheet                          every outlined section of a theme
 *   npm run outlines -- --theme broadsheet --component hero.split   one section (repeat --component for more)
 *   npm run outlines -- --theme broadsheet --component hero.split --case filled   its named cases (repeatable)
 *   npm run outlines -- --summary                                   every published theme, a count per section
 *
 * Without `--theme`, every published theme. tests/section-outlines.test.ts holds the sections it lists to the same
 * reading on every run.
 */
import { listThemes, registerPacks } from '@catalogue/index';
import { PUBLISHED_THEMES, THEMES } from '../themes/index';
import { packOf } from '../shared/release';
import { asPublished, findingLine, outlineFindings, outlineProject, type OutlineFinding } from './outline-check';

const args = process.argv.slice(2);
const all = (name: string) => args.flatMap((a, i) => (a === `--${name}` ? [args[i + 1]] : []));
for (const name of ['theme', 'component', 'case'])
  for (const v of all(name)) if (!v || v.startsWith('--')) throw new Error(`--${name} needs a value.`);
const themes = all('theme');
const components = all('component');
const cases = all('case');
if (components.length && themes.length !== 1) throw new Error('--component goes with one --theme.');
if (cases.length && components.length !== 1) throw new Error('--case goes with one --component.');

const root = process.cwd();
const known = new Set(THEMES.map((t) => t.id));
for (const id of themes) if (!known.has(id)) throw new Error(`There is no theme "${id}".`);
const previous = listThemes();
// Every theme registered as its published release would be, so each one's sections read through their outlines.
const packs = THEMES.map((t) => asPublished(packOf(t, root).pack));
registerPacks(packs);
const findings: OutlineFinding[] = [];
try {
  for (const id of themes.length ? themes : PUBLISHED_THEMES.map((t) => t.id)) {
    const pack = packs.find((p) => p.id === id)!;
    const only = cases.length ? { [components[0]]: cases } : undefined;
    const found = await outlineFindings(id, outlineProject(root, pack, components.length ? components : undefined, only));
    findings.push(...found);
    if (!args.includes('--summary')) for (const f of found) console.log(findingLine(f));
  }
} finally {
  registerPacks(previous);
}
if (args.includes('--summary')) {
  const count = new Map<string, Set<string>>();
  for (const f of findings) {
    const key = `${f.theme} / ${f.component}`;
    count.set(key, (count.get(key) ?? new Set()).add(f.problem));
  }
  for (const [key, problems] of [...count].sort((a, b) => b[1].size - a[1].size)) console.log(`${problems.size}\t${key}`);
}
console.error(`${findings.length} difference${findings.length === 1 ? '' : 's'}.`);
process.exitCode = findings.length ? 1 : 0;
