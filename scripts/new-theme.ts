/**
 * Start a new theme: `themes/<id>/` from Foundation's tokens, base stylesheet, contrast pairs and fonts (so it meets
 * the theme contract from its first build), every one of Foundation's component IDs as a plain template to redesign
 * (scaffold/README.md), its content, defaults and assistant examples wired into the pack, all empty, registered among
 * the themes in progress in `themes/index.ts` (IN_PROGRESS_THEMES): built and tested here, never published until it is
 * moved into PUBLISHED_THEMES.
 *
 *   npm run new-theme -- <id> "<Name>"                     a theme in progress
 *   npm run new-theme -- <id> "<Name>" --license MIT        another licence for its components (SPDX; one the
 *                                                          Builder accepts for published sites)
 */
import { newTheme } from '../shared/scaffold';

const args = process.argv.slice(2);
const license = args.includes('--license') ? args.splice(args.indexOf('--license'), 2)[1] : undefined;
const [id, name] = args;
if (!id || !name) {
  console.error('Usage: npm run new-theme -- <id> "<Name>" [--license <SPDX>]');
  process.exit(1);
}
const written = newTheme(process.cwd(), id, name, { license });
for (const file of written) console.log(`  ${file}`);
const components = written.filter((f) => f.endsWith('/') && f.includes('/components/')).length;
console.log(`Created ${name} with ${components} plain components to redesign. Next: npm run build:fast, npm test, then npm run capture -- --component <componentId> --theme ${id}.`);
