// Run from the theme worktree. The skill itself may be in Daintree's Assistant session.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { pictures: { type: 'boolean' } }
});
if (positionals.length !== 1) throw new Error('Usage: node --import tsx check-draft.mjs <theme> [--pictures]');
const [id] = positionals;
const root = process.cwd();
const load = (file) => import(pathToFileURL(join(root, file)).href);
process.env.TZ = 'UTC';

const { THEMES, IN_PROGRESS_THEMES, PUBLISHED_THEMES } = await load('themes/index.ts');
const theme = [...IN_PROGRESS_THEMES, ...PUBLISHED_THEMES].find((candidate) => candidate.id === id);
if (!theme) throw new Error(`Unknown authored theme "${id}" in ${root}`);
const { siteThemeProblems, releaseProblems } = await load('shared/builder-requirements.ts');
const { classesIn, themeContractProblems, componentPortabilityProblems } = await load('shared/portability.ts');
const { styleControlProblems } = await load('shared/style-controls-check.ts');
const { TEMPLATES_DIR, pascalCase } = await load('shared/scaffold.ts');
const { componentProject } = await load('scripts/capture-project.ts');
const { packOf } = await load('shared/release.ts');
const { registerPacks } = await load('studio/src/catalogue/index.ts');
const { componentProblems, contentProblems } = await load('tests/helpers/theme-checks.ts');

const { pack } = packOf(theme, root);
registerPacks([pack]);
const classes = new Set(THEMES.flatMap((host) => [...classesIn(host.baseCss)]));
const checks = {
  contract: themeContractProblems(theme),
  studio: await siteThemeProblems(theme),
  release: await releaseProblems(theme, root),
  content: contentProblems(pack),
  formsAndDefaults: componentProblems(theme),
  portability: [],
  controls: [],
  captures: [],
  unchangedTemplates: []
};

for (const component of theme.components) {
  const key = component.componentId;
  checks.portability.push(...componentPortabilityProblems(component, classes).map((p) => key + ': ' + p));
  checks.controls.push(...styleControlProblems(component).map((p) => key + ': ' + p));
  try {
    componentProject(root, pack, id, key);
  } catch (error) {
    checks.captures.push(error.message.startsWith(key + ':') ? error.message : key + ': ' + error.message);
  }
  const file = join(root, TEMPLATES_DIR, key, pascalCase(key) + '.svelte');
  if (existsSync(file) && readFileSync(file, 'utf8').trim() === component.source?.trim()) {
    checks.unchangedTemplates.push(key);
  }
}

const kits = theme.siteKits ?? [];
if (!kits.some((kit) => kit.id === theme.defaults?.siteKit)) checks.content.push('Missing a valid default site kit.');
for (const kit of kits) {
  if (!kit.siteTypes?.length || !kit.sampleSiteName?.trim() || !kit.pages.some((p) => p.route === '/')) {
    checks.content.push(kit.id + ': check site types, sample name and Home.');
  }
}
const report = {
  theme: id,
  state: IN_PROGRESS_THEMES.includes(theme) ? 'in progress' : 'published',
  revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  dirty: Boolean(execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' }).trim()),
  components: theme.components.length,
  variations: (theme.styleVariations ?? []).map((v) => v.id),
  kits: kits.map((k) => ({ id: k.id, shipping: k.variation ?? 'base', declaredPages: k.pages.length })),
  counts: Object.fromEntries(Object.entries(checks).map(([key, rows]) => [key, rows.length])),
  checks
};
if (Object.values(checks).some((rows) => rows.length)) {
  process.exitCode = 1;
} else if (values.pictures) {
  // Stage locally so the reviewer gets named WebPs and indexes instead of opaque cache files.
  const { stageRelease } = await load('shared/build.ts');
  const { kitWeight } = await load('shared/kit-pictures.ts');
  const { COVER_VIEWPORTS } = await load('studio/src/catalogue/content.ts');
  const { atCommitTime } = await load('shared/commit-time.ts');
  const run = join(root, '.tmp', 'new-theme', id);
  mkdirSync(run, { recursive: true });
  const pictures = mkdtempSync(join(run, 'pictures-'));
  const { previews, covers, captures, digest } = await atCommitTime(root, () =>
    stageRelease(theme, root, join(pictures, 'pack'), {
      require: true, cache: join(root, '.tmp', 'pack-previews'), pictures
    })
  );
  const expected = kits.reduce((n, kit) => n + kitWeight(pack, kit), 0) * Object.keys(COVER_VIEWPORTS).length;
  if (covers !== expected || captures !== expected) {
    throw new Error(`Expected ${expected} pictures of each kind, got ${covers} covers and ${captures} captures.`);
  }
  report.pictures = { directory: pictures, digest, previews, covers, captures };
}
console.log(JSON.stringify(report, null, 2));
