// Run from the repository root with node --import tsx. Read authored packs, including helpers that assemble
// kit pages indirectly. A hit means an instance in a declared tree, not a visit to a generated site.
import { parseArgs } from 'node:util';
import { IN_PROGRESS_THEMES, PUBLISHED_THEMES } from '../../../../themes/index.ts';

const { values: { theme, component } } = parseArgs({
  options: { theme: { type: 'string' }, component: { type: 'string' } },
});

const packs = theme === undefined ? PUBLISHED_THEMES
  : [...PUBLISHED_THEMES, ...IN_PROGRESS_THEMES].filter((pack) => pack.id === theme);
if (!packs.length) throw new Error(`Unknown authored theme: ${theme}`);

const has = (tree) => Object.values(tree?.nodes ?? {}).some(
  (node) => node.kind === 'instance' && node.componentId === component
);
const ids = (items) => items.map(({ id }) => id).join(', ') || '—';
const owners = component === undefined ? packs
  : packs.filter((pack) => pack.components.some((c) => c.componentId === component));
if (!owners.length) throw new Error(`No definition of ${component} in the selected themes`);

for (const pack of owners) {
  const { siteKits = [], styleVariations = [], pageLayouts = [], patterns = [], collectionLayouts = [] } = pack;
  if (component === undefined) {
    const pages = siteKits.reduce((n, kit) => n + kit.pages.length, 0);
    console.log(`${pack.id}  ${pack.components.length} components, ${siteKits.length} kits, ${pages} pages, ${pack.media?.length ?? 0} pictures`);
    console.log(`  default ${pack.defaults?.siteKit ?? '—'}  ·  variations ${ids(styleVariations)}`);
    for (const kit of siteKits) console.log(`  ${kit.id} (${kit.variation ?? 'base'})  ${kit.pages.map((p) => p.key).join(', ')}`);
    continue;
  }

  console.log(`themes/${pack.id}/components/${component}/`);
  const layouts = pageLayouts.filter((item) => has(item.tree));
  console.log(`  layouts ${ids(layouts)}  ·  patterns ${ids(patterns.filter((item) => has(item.tree)))}  ·  collection layouts ${ids(collectionLayouts.filter((item) => has(item.tree)))}`);
  for (const kit of siteKits) {
    const places = ['header', 'footer'].filter((part) => has(kit[part]));
    for (const page of kit.pages) {
      if (has(page.tree)) places.push(page.route);
      else if (layouts.some((layout) => layout.id === page.layout)) places.push(`${page.route} (${page.layout})`);
    }
    if (places.length) console.log(`  ${kit.id}  ${places.join('  ')}`);
  }
}
