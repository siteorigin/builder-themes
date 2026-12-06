/**
 * Scaffolding for new themes and components (`npm run new-theme`, `npm run new-component`). Each writes a small,
 * working starting point that follows the theme contract and docs/SVELTE.md, ready to be restyled and filled in.
 */
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PACK_ID_RE } from '@catalogue/pack';

/** The content kinds every theme folder holds, each with what goes there. */
export const CONTENT_FOLDERS: Record<string, string> = {
  layouts: 'Page layouts: whole pages of placed components an author starts a page from.',
  patterns: 'Patterns: small arrangements of components (a section or a few) an author inserts into a page.',
  kits: 'Site kits: complete demo websites (pages, navigation, collections and media) a new site starts from.',
  variations: 'Style variations: alternative sets of token values (colours, fonts, spacing) for the whole theme.',
  collections: "Collection layouts: the entry and archive layouts a site's collections (a blog, a portfolio) start with.",
  media: 'Sample media: the photos and other files the layouts, patterns and kits show, with their licences.'
};

/** A component ID: a family and a name, lowercase, such as `hero.split` or `shop.product-grid`. */
export const COMPONENT_ID_RE = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*\.[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

/** `features.grid` → `FeaturesGrid`. */
export const pascalCase = (id: string): string =>
  id
    .split(/[.-]/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('');

/** `studio-north` → `STUDIO_NORTH`, the prefix of a theme's exported constants. */
export const constantCase = (id: string): string => id.toUpperCase().replace(/-/g, '_');

const json = (value: unknown) => JSON.stringify(value, null, '\t') + '\n';

/** The files Foundation's tokens, base stylesheet, contrast pairs and fonts live in, copied as a new theme's start. */
const FROM_FOUNDATION = ['tokens.ts', 'base.css.ts', 'contrast.ts', 'fonts.ts'];

/**
 * Foundation's components a new theme starts with, copied as its own: every site has a shared header and footer, so
 * the Builder cannot make a site (nor `npm run capture` a page) on a theme without them.
 */
const SHELL = ['shell.header', 'shell.footer'];

/** The private themes' list in `themes/index.ts`, one theme a line, which a new theme joins at the end. */
const PRIVATE_LIST = /(^export const PRIVATE_THEMES: AuthoredPack\[\] = \[\n)([\s\S]*?)(^\];)/m;

/**
 * A new theme in `themes/<id>/`: its pack (Foundation's tokens, base stylesheet, contrast pairs and fonts to start
 * from, so it meets the theme contract from the first build), its own copies of Foundation's header and footer, the
 * content folders, and an entry in `themes/index.ts`'s private themes. Returns the files written.
 */
export function newTheme(root: string, id: string, name: string, opts: { license?: string; description?: string } = {}): string[] {
  if (!PACK_ID_RE.test(id)) throw new Error(`"${id}" is not a theme ID: lowercase letters, digits and hyphens, starting with a letter.`);
  if (!name.trim()) throw new Error('Give the theme a name.');
  const dir = join(root, 'themes', id);
  // The `/new-theme` skill writes the theme's brief before it scaffolds: a real folder holding only that (and the
  // Finder's .DS_Store) is a theme to start.
  if (existsSync(dir) && (lstatSync(dir).isSymbolicLink() || readdirSync(dir).some((f) => f !== 'BRIEF.md' && f !== '.DS_Store'))) throw new Error(`themes/${id} already exists.`);
  // `./<id>` must reach the new folder, not a module of the same name beside it (themes/bundled.ts).
  if (existsSync(`${dir}.ts`)) throw new Error(`"${id}" would clash with themes/${id}.ts: choose another ID.`);
  const index = join(root, 'themes', 'index.ts');
  const indexSource = readFileSync(index, 'utf8');
  if (!PRIVATE_LIST.test(indexSource)) throw new Error('themes/index.ts has no PRIVATE_THEMES list (one theme a line, `];` on a line of its own) to add the theme to.');
  const C = constantCase(id);
  const written: string[] = [];
  const write = (rel: string, content: string) => {
    const file = join(dir, rel);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, content);
    written.push(`themes/${id}/${rel}`);
  };

  const foundation = join(root, 'themes', 'foundation');
  for (const file of FROM_FOUNDATION) {
    const source = readFileSync(join(foundation, file), 'utf8').replaceAll('FOUNDATION_', `${C}_`);
    write(file, `/* Started from Foundation's ${file}: restyle it freely, within the theme contract (shared/core-contract.ts). */\n${source}`);
  }
  write(
    'pack.ts',
    `/** ${name}'s identity, tokens, base CSS and fonts. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { ${C}_TOKENS } from './tokens';
import { ${C}_BASE_CSS } from './base.css';
import { ${C}_CONTRAST_PAIRS } from './contrast';
import { ${C}_FONTS } from './fonts';

export const ${C} = createPack({
  id: ${JSON.stringify(id)},
  name: ${JSON.stringify(name)},
  version: '0.1.0',
  license: ${JSON.stringify(opts.license ?? 'MIT-0')},
  description: ${JSON.stringify(opts.description ?? `${name}, a theme for SiteOrigin Builder.`)},
  tokens: ${C}_TOKENS,
  contrastPairs: ${C}_CONTRAST_PAIRS,
  baseCss: ${C}_BASE_CSS,
  fonts: ${C}_FONTS,
  aiProfile: { guidance: [] }
});
`
  );
  write(
    'components.ts',
    `/** ${name}'s components, read from \`components/\` (see shared/components.ts). */
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { componentLoader } from '../../shared/components';
import { ${C} } from './pack';

export const { loadComponent, loadComponents } = componentLoader(${C}, join(dirname(fileURLToPath(import.meta.url)), 'components'));
`
  );
  write(
    'index.ts',
    `import type { AuthoredPack } from '@catalogue/pack';
import { ${C} } from './pack';
import { loadComponents } from './components';

/** ${name}: every component a real Svelte component, read from \`components/\`. */
export const ${C}_PACK: AuthoredPack = ${C}.define(loadComponents());
`
  );
  for (const componentId of SHELL) {
    cpSync(join(foundation, 'components', componentId), join(dir, 'components', componentId), { recursive: true });
    // Foundation's review cases show Foundation's sample pictures, which the new theme does not have.
    writeFileSync(join(dir, 'components', componentId, 'fixtures.json'), json({}));
    written.push(`themes/${id}/components/${componentId}/`);
  }
  write('components/order.json', json(SHELL));
  for (const [folder, about] of Object.entries(CONTENT_FOLDERS)) write(`${folder}/README.md`, `${about}\n`);

  const lines = indexSource.split('\n');
  const lastImport = lines.reduce((at, line, i) => (line.startsWith('import ') ? i : at), -1);
  lines.splice(lastImport + 1, 0, `import { ${C}_PACK } from './${id}';`);
  const registered = lines.join('\n').replace(PRIVATE_LIST, (_m, open: string, items: string, close: string) => `${open}${items}  ${C}_PACK,\n${close}`);
  writeFileSync(index, registered);
  written.push('themes/index.ts');
  return written;
}

/**
 * A new component in `themes/<theme>/components/<componentId>/`: a Svelte 5 stub following docs/SVELTE.md (a section
 * with a heading and text on a tone axis), its manifest, an empty fixtures file, and an entry at the end of the theme's
 * `components/order.json`. Returns the files written.
 */
export function newComponent(root: string, themeId: string, componentId: string): string[] {
  if (!COMPONENT_ID_RE.test(componentId)) throw new Error(`"${componentId}" is not a component ID: a family and a name, such as hero.split.`);
  const componentsDir = join(root, 'themes', themeId, 'components');
  const orderFile = join(componentsDir, 'order.json');
  if (!existsSync(orderFile)) throw new Error(`themes/${themeId} has no components/order.json: is "${themeId}" a theme with its own components?`);
  const dir = join(componentsDir, componentId);
  if (existsSync(dir)) throw new Error(`themes/${themeId}/components/${componentId} already exists.`);
  const order = JSON.parse(readFileSync(orderFile, 'utf8')) as string[];
  if (order.includes(componentId)) throw new Error(`themes/${themeId}/components/order.json already lists ${componentId}.`);

  const Name = pascalCase(componentId);
  const block = componentId.split('.')[0];
  const title = componentId.split('.').slice(1).join(' ').replace(/-/g, ' ');
  mkdirSync(dir, { recursive: true });
  const label = title[0].toUpperCase() + title.slice(1);
  writeFileSync(join(dir, `${Name}.svelte`), svelteStub(block, label));
  writeFileSync(join(dir, 'component.json'), json(manifestStub(componentId, label)));
  writeFileSync(join(dir, 'fixtures.json'), json({}));
  writeFileSync(orderFile, json([...order, componentId]));
  const rel = `themes/${themeId}/components`;
  return [`${rel}/${componentId}/${Name}.svelte`, `${rel}/${componentId}/component.json`, `${rel}/${componentId}/fixtures.json`, `${rel}/order.json`];
}

function svelteStub(block: string, name: string): string {
  return `<script>
	/**
	 * Describe the section here: what it shows, and how its layout changes from phone to desktop.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		heading = '${name}',
		headingLevel = 'h2',
		body = [],
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={['${block}', 'so-section', \`${block}--tone-\${variant_tone}\`, so_o?.root, className]} id={so_id}>
	<div class="${block}__inner">
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['${block}__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['${block}__body', so_o?.body]} />{/if}
	</div>
</section>

<style>
	.${block} {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.${block}:where(.${block}--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.${block}:where(.${block}--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.${block}__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.${block}__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}

	/* The text is SoRichText's element, so it is reached through :global() from the section's own scoped element. */
	:where(.${block}__inner) :global(.${block}__body) {
		max-width: var(--so-container-reading);
	}
</style>
`;
}

function manifestStub(componentId: string, name: string) {
  const levels = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((value, i) => ({ value, label: i === 0 ? 'Heading 1 (page title)' : `Heading ${i + 1}` }));
  return {
    componentId,
    contractVersion: 1,
    name,
    description: `${name}: describe what this section is for, in a sentence an author choosing it would read.`,
    category: 'content',
    tags: [],
    icon: 'type',
    properties: {
      heading: { type: 'string', label: 'Heading', default: name },
      headingLevel: {
        type: 'enum',
        label: 'Heading level',
        default: 'h2',
        options: levels,
        description: 'Where this heading sits in the page outline that screen readers navigate. Use Heading 1 for the page title only. It does not change how the heading looks.'
      },
      body: { type: 'richtext', label: 'Text', default: [], codeForm: 'blocks' }
    },
    parts: {
      root: { nodeId: 'root', label: 'Section', styleControls: ['paddingBlock', 'background'] },
      heading: { nodeId: 'heading', label: 'Heading', styleControls: ['textStyle', 'color'] },
      body: { nodeId: 'body', label: 'Text', styleControls: ['textStyle', 'color', 'maxWidth'] }
    },
    variantAxes: {
      tone: {
        label: 'Tone',
        prop: 'variant_tone',
        default: 'default',
        options: { default: { label: 'Default' }, muted: { label: 'Soft background' }, inverse: { label: 'Dark' } }
      }
    },
    examples: []
  };
}

