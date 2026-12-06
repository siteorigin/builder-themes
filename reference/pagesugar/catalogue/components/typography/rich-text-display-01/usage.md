# Rich-text display

An article body from structured content. You pass an array of plain nodes; it renders them
through a fixed set of Svelte parts, one per node type, and never treats text as HTML. Use it
for blog posts, help articles, CMS pages and product descriptions.

```svelte
<script lang="ts">
	import RichText from '$lib/components/rich-text-display-01/RichText.svelte';
	import type { RichNode } from '$lib/components/rich-text-display-01/types';

	let { data } = $props();
	const content: RichNode[] = data.article.body;
</script>

<article class="mx-auto max-w-3xl px-4">
	<h1 class="text-4xl font-semibold tracking-tight">{data.article.title}</h1>
	<RichText {content} class="mt-10" />
</article>
```

## The node shape

```ts
type RichInline =
	| { type: 'text'; text: string; marks?: ('strong' | 'em' | 'code')[] }
	| { type: 'link'; href: string; children: RichInline[]; newTab?: boolean };

type RichBlock =
	| { type: 'paragraph'; children: RichInline[] }
	| { type: 'heading'; level?: 1 | 2 | 3 | 4 | 5 | 6; children: RichInline[]; id?: string }
	| { type: 'list'; ordered?: boolean; start?: number; children: RichListItem[] }
	| { type: 'quote'; children: (RichParagraph | RichInline)[]; attribution?: string; cite?: string }
	| {
			type: 'image';
			src: string;
			alt?: string;
			decorative?: boolean;
			caption?: string;
			width?: number;
			height?: number;
	  }
	| { type: 'code'; text: string; language?: string; caption?: string }
	| { type: 'rule' };

// A list item holds inline content, optionally followed by a nested list.
type RichListItem = { type: 'item'; children: (RichInline | RichList)[] };
```

`types.ts` has the exact types with comments. Anything else in the tree, or a node missing a
field it needs, is passed to `onUnknownNode` and renders nothing. Empty paragraphs and lists
are dropped quietly, so they never leave a gap.

## The layout

The root is a two-column grid. Text sits in the first column, `minmax(0, 30em)`, which holds
about 65 characters to the line at either density. Images and code blocks take
`col-span-full` and step out to the root's full width, so the article reads as set type with
framed media rather than a stack of blocks of equal width. Give the root a max width to decide
how far they step out; on a phone both columns are the screen.

Spacing is four steps, set as variables on the root: items in a list, a heading to its text,
one paragraph to the next, and the larger space before a heading and around figures and rules.
The rules target the root's direct children inside `@layer components`, so your override
markup gets the same rhythm, and a margin class on it still wins.

## Headings

A heading's level picks its size; `headingOffset` is added to pick its element. With the page
title as the `h1`, leave the offset at 0 and content level 2 renders as `h2`. Under a page that
already uses `h2` for the section, pass `headingOffset={1}`: the same node becomes an `h3` and
looks the same. A level 1 node is read as level 2, and nothing goes past `h6`.

## Overrides

Every node type can be replaced with a snippet. It receives the node and a context: `children`
renders the node's children the default way, `level` is the heading element's level, and
`href` is the link's href after the safety check.

```svelte
{#snippet code(node, { children })}
	<Highlighted language={node.language} code={node.text} class="col-span-full" />
{/snippet}

{#snippet heading(node, { children, level })}
	<svelte:element this={`h${level}`} id={node.id} class="text-2xl font-semibold">
		<a href={`#${node.id}`}>{@render children()}</a>
	</svelte:element>
{/snippet}

<RichText {content} renderers={{ code, heading }} />
```

## Links

Only `http`, `https`, `mailto` and `tel` URLs, relative paths and fragments become links. A
`javascript:` or `data:` href renders the link's text without a link. Absolute `http` and
`https` links, and links with `newTab`, get `rel="noopener noreferrer"` (change it with
`linkRel`). `newTab` also adds visually hidden "(opens in new tab)" text.

## Converting from Markdown or a CMS

No parser is bundled. A converter from mdast (the tree `remark` produces) is a few lines:

```ts
import type { RichBlock, RichInline } from '$lib/components/rich-text-display-01/types';

function inline(node: any, marks: ('strong' | 'em' | 'code')[] = []): RichInline[] {
	switch (node.type) {
		case 'text':
			return [{ type: 'text', text: node.value, marks }];
		case 'inlineCode':
			return [{ type: 'text', text: node.value, marks: [...marks, 'code'] }];
		case 'strong':
		case 'emphasis': {
			const mark = node.type === 'strong' ? 'strong' : 'em';
			return node.children.flatMap((child: any) => inline(child, [...marks, mark]));
		}
		case 'link':
			return [
				{
					type: 'link',
					href: node.url,
					children: node.children.flatMap((c: any) => inline(c, marks))
				}
			];
		default:
			return [];
	}
}
```

Blocks follow the same pattern: `paragraph`, `heading` (`depth` becomes `level`), `list` and
`listItem`, `blockquote`, `image`, `code` (`value` becomes `text`, `lang` becomes `language`)
and `thematicBreak` as `rule`. Portable Text maps the same way: `block` with a `style` becomes a
paragraph or heading, `listItem` blocks are grouped into lists, and `markDefs` become links.

## Colour

Every tone is a mix of the surrounding text colour: muted 68%, hairlines 12%, the code
surface 4%. On a dark band, set the band's text colour and leave the tokens alone:

```svelte
<section class="bg-zinc-950 text-zinc-50">
	<RichText {content} />
</section>
```

On a tinted page, set the text colour to your ink (a warm brown on cream) and the rest follows.
To tie links to your buttons, set `--rich-text-display-accent`.
