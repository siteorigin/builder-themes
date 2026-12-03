/**
 * Start a new component in a theme: its folder with a Svelte 5 stub following docs/SVELTE.md, a manifest, an empty
 * fixtures file, and an entry at the end of the theme's `components/order.json`.
 *
 *   npm run new-component -- <theme> <componentId>      such as: npm run new-component -- foundation hero.quiet
 */
import { newComponent } from '../shared/scaffold';

const [theme, componentId] = process.argv.slice(2);
if (!theme || !componentId) {
  console.error('Usage: npm run new-component -- <theme> <componentId>');
  process.exit(1);
}
for (const file of newComponent(process.cwd(), theme, componentId)) console.log(`  ${file}`);
console.log(`Created ${componentId}. Fill in its manifest and source, add review cases to fixtures.json, then npm run capture -- --component ${componentId} --theme ${theme}.`);
