/**
 * Package built themes as single `.sotheme` files, the form a person installs from Site styles
 * (siteorigin/builder#994): a plain zip whose one top-level folder is the release, named after the theme, exactly as
 * it would sit in `userData/packs/<id>/`. Build first (`npm run build -- --require-previews`); the release is loaded
 * through the Builder's own loader as an installed pack before it is packaged, so a file that packages installs.
 *
 *   npm run package                      every shipped theme in dist/packs
 *   npm run package -- --only foundation one theme
 *
 * Writes `dist/archives/<id>-<version>.sotheme`.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, utimesSync } from 'node:fs';
import { join } from 'node:path';
import { loadPackDir } from '@builder/main/packs/loader';

const root = process.cwd();
const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : undefined;
const packs = join(root, 'dist', 'packs');
const out = join(root, 'dist', 'archives');
if (!existsSync(packs)) throw new Error('Nothing is built yet. Run "npm run build -- --require-previews" first.');
mkdirSync(out, { recursive: true });
const ids = readdirSync(packs).filter((d) => !d.startsWith('.') && (!only || d === only));
if (!ids.length) throw new Error(only ? `No built theme has the ID "${only}".` : 'No built themes in dist/packs.');
// Installed packs may reuse the code the app's own packs ship, unchanged: those are the shipped themes' code sources.
const reviewed = new Set<string>();
for (const id of readdirSync(packs).filter((d) => !d.startsWith('.'))) {
  const manifest = JSON.parse(readFileSync(join(packs, id, 'pack.json'), 'utf8')) as { components: Array<{ kind: string; source?: string }> };
  for (const c of manifest.components) if (c.kind === 'code' && c.source) reviewed.add(c.source);
}
for (const id of ids) {
  const dir = join(packs, id);
  const { pack } = await loadPackDir(dir, { dir: packs, source: 'user' }, reviewed).catch((e: Error) => {
    throw new Error(`${id} would be refused as an installed pack: ${e.message}`);
  });
  const file = join(out, `${pack.id}-${pack.version}.sotheme`);
  rmSync(file, { force: true });
  // Fixed timestamps and sorted entries, so the same release always packages to the same bytes.
  const files = execFileSync('find', [id, '-type', 'f'], { cwd: packs, encoding: 'utf8' }).trim().split('\n').sort();
  const epoch = new Date('2026-01-01T00:00:00Z');
  for (const f of files) utimesSync(join(packs, f), epoch, epoch);
  execFileSync('zip', ['-X', '-q', '-D', file, ...files], { cwd: packs });
  console.log(`${pack.id} ${pack.version} → ${file}`);
}
