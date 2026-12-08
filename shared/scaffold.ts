/**
 * Scaffolding for new themes and components (`npm run new-theme`, `npm run new-component`). A new theme starts from
 * Foundation's whole component set as plain templates (scaffold/README.md): every component ID with its contract and
 * review fixtures, rendered plainly, for the theme to redesign in its own language. A new component starts from a stub
 * that follows docs/SVELTE.md.
 */
import { cpSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PACK_ID_RE } from '@catalogue/pack';

/**
 * The content kinds every theme folder holds: what goes there, and the list its `index.ts` exports (`<THEME>_<list>`,
 * typed as the Builder's content types) for the theme's content.ts to gather. A new theme's lists start empty.
 */
export const CONTENT_FOLDERS: Record<string, { about: string; list: string; type: string; from: string }> = {
  layouts: { about: 'Page layouts: whole pages of placed components an author starts a page from.', list: 'LAYOUTS', type: 'PageLayout', from: '@catalogue/content' },
  patterns: { about: 'Patterns: small arrangements of components (a section or a few) an author inserts into a page.', list: 'PATTERNS', type: 'Pattern', from: '@catalogue/content' },
  kits: { about: 'Site kits: complete demo websites (pages, navigation, collections and media) a new site starts from.', list: 'KITS', type: 'SiteKit', from: '@catalogue/content' },
  variations: { about: 'Style variations: alternative sets of token values (colours, fonts, spacing) for the whole theme.', list: 'VARIATIONS', type: 'StyleVariation', from: '@catalogue/content' },
  collections: { about: "Collection layouts: the entry and archive layouts a site's collections (a blog, a portfolio) start with.", list: 'COLLECTION_LAYOUTS', type: 'CollectionLayout', from: '@catalogue/content' },
  media: { about: 'Sample media: the photos and other files the layouts, patterns and kits show, with their licences.', list: 'MEDIA', type: 'PackMediaSource', from: '@catalogue/pack' }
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
 * The plain templates a new theme's components start from, one folder for each of Foundation's component IDs
 * (scaffold/README.md). Never Foundation's own components: a theme handed finished components restyles them, where it
 * should redesign them.
 */
export const TEMPLATES_DIR = join('scaffold', 'components');

/** The in-progress themes' list in `themes/index.ts`, one theme a line, which a new theme joins at the end. */
const IN_PROGRESS_LIST = /(^export const IN_PROGRESS_THEMES: AuthoredPack\[\] = \[\n)([\s\S]*?)(^\];)/m;

/**
 * A new theme in `themes/<id>/`: its pack (Foundation's tokens, base stylesheet, contrast pairs and fonts to start
 * from, so it meets the theme contract from the first build), every one of Foundation's component IDs from its plain
 * template, in Foundation's order, its content, defaults and assistant examples wired into the pack (all empty), and an
 * entry in `themes/index.ts`'s themes in progress. Returns the files written.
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
  if (!IN_PROGRESS_LIST.test(indexSource)) throw new Error('themes/index.ts has no IN_PROGRESS_THEMES list (one theme a line, `];` on a line of its own) to add the theme to.');
  const foundation = join(root, 'themes', 'foundation');
  const order = JSON.parse(readFileSync(join(foundation, 'components', 'order.json'), 'utf8')) as string[];
  const templates = join(root, TEMPLATES_DIR);
  // A template is its three files, all there: a folder missing one would scaffold a theme that cannot load.
  const complete = (componentId: string) => [`${pascalCase(componentId)}.svelte`, 'component.json', 'fixtures.json'].every((f) => existsSync(join(templates, componentId, f)));
  const untemplated = order.filter((componentId) => !complete(componentId));
  if (untemplated.length) throw new Error(`${TEMPLATES_DIR} has no complete plain template (its Svelte file, component.json and fixtures.json) for ${untemplated.join(', ')}, which Foundation has: add one (scaffold/README.md) before scaffolding a theme.`);
  const C = constantCase(id);
  const written: string[] = [];
  const write = (rel: string, content: string) => {
    const file = join(dir, rel);
    mkdirSync(join(file, '..'), { recursive: true });
    writeFileSync(file, content);
    written.push(`themes/${id}/${rel}`);
  };

  for (const file of FROM_FOUNDATION) {
    const source = readFileSync(join(foundation, file), 'utf8').replaceAll('FOUNDATION_', `${C}_`);
    write(file, `/* Started from Foundation's ${file}: restyle it freely, within the theme contract (shared/core-contract.ts). */\n${source}`);
  }
  write(
    'pack.ts',
    `/** ${name}'s identity, tokens, base CSS, fonts, content and assistant profile. Its component modules are written with these helpers. */
import { createPack } from '@catalogue/dsl';
import { ${C}_TOKENS } from './tokens';
import { ${C}_BASE_CSS } from './base.css';
import { ${C}_CONTRAST_PAIRS } from './contrast';
import { ${C}_FONTS } from './fonts';
import { ${C}_EXAMPLES } from './ai-examples';
import { ${C}_CONTENT } from './content';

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
  ...${C}_CONTENT,
  aiProfile: {
    examples: ${C}_EXAMPLES,
    // How the site assistant should use the theme: its rhythm of tones, how pages begin and end, how long copy runs.
    guidance: []
  }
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
  write('content.ts', contentModule(name, C));
  write('defaults.ts', defaultsModule(name));
  write('ai-examples.ts', examplesModule(name, C));
  for (const [folder, { about, list, type, from }] of Object.entries(CONTENT_FOLDERS)) {
    write(`${folder}/README.md`, `${about}\n`);
    write(`${folder}/index.ts`, `/** ${name}'s ${about[0].toLowerCase()}${about.slice(1, about.indexOf(':'))}: none yet (docs/CONTENT.md). */\nimport type { ${type} } from '${from}';\n\nexport const ${C}_${list}: ${type}[] = [];\n`);
  }
  for (const componentId of order) {
    cpSync(join(templates, componentId), join(dir, 'components', componentId), { recursive: true });
    written.push(`themes/${id}/components/${componentId}/`);
  }
  write('components/order.json', json(order));

  const lines = indexSource.split('\n');
  const lastImport = lines.reduce((at, line, i) => (line.startsWith('import ') ? i : at), -1);
  lines.splice(lastImport + 1, 0, `import { ${C}_PACK } from './${id}';`);
  const registered = lines.join('\n').replace(IN_PROGRESS_LIST, (_m, open: string, items: string, close: string) => `${open}${items}  ${C}_PACK,\n${close}`);
  writeFileSync(index, registered);
  written.push('themes/index.ts');
  return written;
}

/** A new theme's content.ts: its content folders' lists gathered for the pack, every one empty to start with. */
function contentModule(name: string, C: string): string {
  return `/**
 * ${name}'s content beside its components (the Builder's catalogue/content.ts): page layouts, patterns, site kits,
 * style variations, collection layouts and the sample pictures they show, each kind in its own folder. All empty to
 * start with; docs/CONTENT.md says how each is written.
 */
import type { PackMediaSource } from '@catalogue/pack';
import type { ThemeContent } from '@catalogue/content';
import { ${C}_LAYOUTS } from './layouts';
import { ${C}_PATTERNS } from './patterns';
import { ${C}_KITS } from './kits';
import { ${C}_VARIATIONS } from './variations';
import { ${C}_COLLECTION_LAYOUTS } from './collections';
import { ${C}_MEDIA } from './media';

export const ${C}_CONTENT: Omit<ThemeContent, 'media'> & { media: PackMediaSource[] } = {
  pageLayouts: ${C}_LAYOUTS,
  patterns: ${C}_PATTERNS,
  siteKits: ${C}_KITS,
  styleVariations: ${C}_VARIATIONS,
  collectionLayouts: ${C}_COLLECTION_LAYOUTS,
  media: ${C}_MEDIA,
  // What a new project or collection starts with when nobody chooses: the site kit New project selects first and the
  // entry layout a new blog starts with, once the theme has them.
  defaults: {}
};
`;
}

/** A new theme's defaults.ts: the helper its layouts and patterns restate a component's own list items with. */
function defaultsModule(name: string): string {
  return `/**
 * A list's own default items, read from one of ${name}'s component manifests and changed where content needs them to
 * be: content gives a list whole, so a layout that only links the plans' buttons restates the plans this way rather
 * than copying their sample text. (Read from the manifest file, not the loaded components, which import the pack.)
 */
import { fileURLToPath } from 'node:url';
import { readJson } from '../../shared/components';

type Item = Record<string, unknown>;

export function defaultItems(componentId: string, prop: string, change: (item: Item, index: number) => Item): Item[] {
  const manifest = readJson(fileURLToPath(new URL(\`./components/\${componentId}/component.json\`, import.meta.url))) as { properties?: Record<string, { default?: unknown }> } | null;
  const items = manifest?.properties?.[prop]?.default;
  if (!Array.isArray(items)) throw new Error(\`\${componentId} has no list "\${prop}" with default items.\`);
  // Placed lists get new item IDs.
  return (items as Item[]).map(({ id: _id, ...item }, i) => ({ ...item, ...change(item, i) }));
}
`;
}

/** A new theme's ai-examples.ts: the site assistant's examples, none until the components are designed. */
function examplesModule(name: string, C: string): string {
  return `/**
 * ${name}'s examples for the site assistant: one of its components filled in for one kind of request, found by the
 * words in it. Each names a component of this theme, its props as the inspector would hold them, and the variant
 * options it suits. Write them as the components are designed, for kinds of site other than the theme's own house
 * business (docs/DESIGN.md, "Other kinds of site"), and with no invented proof.
 */
import type { AiExample } from '@catalogue/pack';

export const ${C}_EXAMPLES: AiExample[] = [];
`;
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

