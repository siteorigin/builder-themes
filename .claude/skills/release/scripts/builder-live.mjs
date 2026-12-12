// Start the pinned SiteOrigin Builder as a person would (so it reads the live theme catalogue), in a profile of its own,
// and check through its own API that the catalogue offers every expected theme, that each installs from the catalogue,
// and that each is loaded afterwards.
//
// It is a launch a person makes, not an automated one (the app reads the live catalogue only then), so its window
// shows while it runs. The Builder is the pinned submodule, installed and built (`npm ci && npm run build` in builder/).
//
//   node .claude/skills/release/scripts/builder-live.mjs <builder dir> <work dir> <expected ids, comma-separated>
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const [builderDir, work, expectedArg] = process.argv.slice(2);
const expected = expectedArg.split(',');
const require = createRequire(join(builderDir, 'package.json'));
const { chromium } = require('playwright');
const electron = require('electron');

for (const d of ['userdata', 'documents', 'home']) mkdirSync(join(work, d), { recursive: true });
const port = 9300 + Math.floor(Math.random() * 500);
const env = { ...process.env, SITEORIGIN_USER_DATA: join(work, 'userdata'), SITEORIGIN_DOCUMENTS: join(work, 'documents'), SITEORIGIN_HOME: join(work, 'home'), OPENAI_API_KEY: '', ANTHROPIC_API_KEY: '' };
for (const k of ['SITEORIGIN_HEADLESS', 'SITEORIGIN_DEV_PACKS', 'SITEORIGIN_CATALOGUE_URL', 'SITEORIGIN_CATALOGUE_FIXTURE', 'ELECTRON_RUN_AS_NODE']) delete env[k];
const child = spawn(electron, ['.', `--remote-debugging-port=${port}`], { cwd: builderDir, env, stdio: ['ignore', 'pipe', 'pipe'] });
let log = '';
child.stdout.on('data', (d) => (log += d));
child.stderr.on('data', (d) => (log += d));

const report = { catalogue: null, installs: [], loaded: [], problems: [] };
const problem = (m) => { report.problems.push(m); console.log(`FAIL  ${m}`); };
try {
  let browser;
  for (let i = 0; i < 60 && !browser; i++) {
    try { browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`); } catch { await new Promise((r) => setTimeout(r, 1000)); }
  }
  if (!browser) throw new Error(`the Builder never opened its debugging port:\n${log.slice(-2000)}`);
  let page;
  for (let i = 0; i < 60 && !page; i++) {
    for (const p of browser.contexts().flatMap((c) => c.pages())) {
      if (await p.evaluate(() => !!window.builder?.app?.themeCatalogue).catch(() => false)) page = p;
    }
    if (!page) await new Promise((r) => setTimeout(r, 1000));
  }
  if (!page) throw new Error('no editor window with the Builder API');
  const info = await page.evaluate(() => window.builder.app.info());
  console.log(`Builder ${info.version} (${info.platform}${info.dev ? ', dev' : ''})`);

  const view = await page.evaluate(() => window.builder.app.checkThemeCatalogue());
  report.catalogue = { state: view.state, reason: view.reason ?? null, themes: view.themes.map((t) => ({ id: t.id, name: t.name, version: t.releases[0]?.version, digest: t.releases[0]?.digest, kits: t.releases[0]?.offers?.siteKits?.length ?? 0 })) };
  console.log(`catalogue: ${view.state}${view.reason ? ` (${view.reason})` : ''}, ${view.themes.length} themes`);
  if (view.state !== 'fresh') problem(`the catalogue is ${view.state}, not fresh`);
  const offered = new Map(view.themes.map((t) => [t.id, t]));
  for (const id of expected) if (!offered.has(id)) problem(`${id}: not offered by the catalogue`);
  for (const id of offered.keys()) if (!expected.includes(id)) console.log(`note  ${id}: offered, not expected`);

  for (const t of view.themes) {
    const r = t.releases[0];
    const started = Date.now();
    const result = await page.evaluate((req) => window.builder.app.installCatalogueTheme(req), { requestId: `check-${t.id}`, theme: t.id, version: r.version, digest: r.digest });
    report.installs.push({ id: t.id, version: r.version, ok: result.ok, message: result.message ?? null, seconds: (Date.now() - started) / 1000 });
    if (result.ok) console.log(`ok    ${t.id} ${r.version} installed from the catalogue (${((Date.now() - started) / 1000).toFixed(1)}s)${result.already ? ', already there' : ''}`);
    else problem(`${t.id} ${r.version}: install refused: ${result.reason ?? ''} ${result.message}`);
  }

  const packs = await page.evaluate(async () => {
    const c = await window.builder.app.catalogue();
    const list = Array.isArray(c) ? c : c.packs ?? Object.values(c).find(Array.isArray) ?? [];
    return list.map((p) => ({ id: p.id ?? p.pack?.id, version: p.version ?? p.pack?.version, components: (p.components ?? p.pack?.components ?? []).length, source: p.source ?? null }));
  });
  report.loaded = packs;
  for (const t of view.themes) {
    const p = packs.find((x) => x.id === t.id);
    if (!p) problem(`${t.id}: not loaded after its install`);
    else if (p.version !== t.releases[0].version) problem(`${t.id}: loaded at ${p.version}, not ${t.releases[0].version}`);
    else console.log(`ok    ${t.id} ${p.version} loaded, ${p.components} components`);
  }
  const after = await page.evaluate(() => window.builder.app.themeCatalogue());
  report.installedState = after.themes.map((t) => ({ id: t.id, installed: t.installed ?? t.state ?? null }));
  await page.screenshot({ path: join(work, 'builder.png') });
  await browser.close().catch(() => {});
} catch (e) {
  problem(String(e?.stack ?? e));
} finally {
  child.kill();
  writeFileSync(join(work, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`${report.problems.length ? 'FAILED' : 'PASSED'}: ${report.installs.filter((i) => i.ok).length} installed, ${report.problems.length} problems; report in ${join(work, 'report.json')}`);
  process.exit(report.problems.length ? 1 : 0);
}
