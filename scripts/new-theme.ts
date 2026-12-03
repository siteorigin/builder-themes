/**
 * Start a new theme: `themes/<id>/` from Foundation's tokens, base stylesheet, contrast pairs and fonts (so it meets
 * the theme contract from its first build), its own copies of Foundation's header and footer, and the content folders,
 * registered among the private themes in `themes/index.ts`.
 *
 *   npm run new-theme -- <id> "<Name>"                     a private theme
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
for (const file of newTheme(process.cwd(), id, name, { license })) console.log(`  ${file}`);
console.log(`Created ${name}. Next: npm run new-component -- ${id} <componentId>, then npm run build:fast and npm test.`);
