<script lang="ts">
	import { setContext, untrack } from 'svelte';
	import Blocks from './parts/Blocks.svelte';
	import { SETTINGS, prepare, type PreparedContent, type RichTextSettings } from './prepare';
	import type { RichDensity, RichNode, RichRenderers } from './types';

	interface Props {
		/** The content tree: plain data, never HTML. */
		content: RichNode[];
		/** Shifts heading elements down so content headings sit under the page heading. */
		headingOffset?: 0 | 1 | 2;
		/** Snippets that replace the default output for one node type each. */
		renderers?: RichRenderers;
		/** rel on links that leave the site or open a new tab. */
		linkRel?: string;
		/** Called with each node the component does not support; those nodes render nothing. */
		onUnknownNode?: (node: unknown) => void;
		/** Vertical rhythm and size: spacious for articles, compact for descriptions and panels. */
		density?: RichDensity;
		/** Extra classes on the root, for width and placement. */
		class?: string;
	}

	let {
		content,
		headingOffset = 0,
		renderers,
		linkRel = 'noopener noreferrer',
		onUnknownNode,
		density = 'spacious',
		class: className
	}: Props = $props();

	setContext<RichTextSettings>(SETTINGS, {
		get renderers() {
			return renderers ?? {};
		},
		get headingOffset() {
			return headingOffset;
		},
		get linkRel() {
			return linkRel;
		},
		get density() {
			return density === 'compact' ? 'compact' : 'spacious';
		}
	});

	const prepared = $derived(prepare(content));
	const compact = $derived(density === 'compact');

	// Only Vite-style bundlers define import.meta.env; anywhere else the warning stays quiet.
	const DEV = (import.meta as { env?: { DEV?: boolean } }).env?.DEV === true;

	function report({ unknown, missingAlt }: PreparedContent) {
		for (const node of unknown) onUnknownNode?.(node);
		if (DEV) {
			for (const image of missingAlt) {
				console.warn(
					`rich-text-display: image "${image.src}" has no alt text. Describe it, or set decorative: true if it adds nothing the text does not say.`
				);
			}
		}
	}

	// The server reports once while rendering; the browser reports after mount and on each change.
	if (typeof window === 'undefined') report(untrack(() => prepared));
	$effect(() => {
		const current = prepared;
		untrack(() => report(current));
	});
</script>

{#if prepared.blocks.length}
	<div
		class={[
			'rich-text-display grid grid-cols-[minmax(0,30em)_minmax(0,1fr)] [overflow-wrap:anywhere] text-(--_ink)',
			compact
				? 'rich-text-display--compact text-sm leading-[1.6] tracking-normal'
				: 'text-base leading-[1.75] tracking-[-0.011em] rtl:tracking-normal',
			className
		]}
	>
		<Blocks blocks={prepared.blocks} />
	</div>
{/if}

<style>
	/*
	 * Public tokens: set --rich-text-display-* on the root or any ancestor. By default the text
	 * takes the surrounding colour and the rest are mixes of it, so the same content reads on a
	 * white page, a dark band or a tinted card without a change.
	 */
	.rich-text-display {
		--_accent: var(--rich-text-display-accent, currentColor);
		--_ink: var(--rich-text-display-ink, currentColor);
		--_muted: var(--rich-text-display-muted, color-mix(in srgb, currentColor 68%, transparent));
		--_hairline: var(
			--rich-text-display-hairline,
			color-mix(in srgb, currentColor 12%, transparent)
		);
		--_surface: var(--rich-text-display-surface, color-mix(in srgb, currentColor 4%, transparent));
		--_quote-border: var(--rich-text-display-quote-border, currentColor);
		/* The resting underline is a softer mix of the link colour; hover draws it in full. */
		--_link-line: color-mix(in srgb, var(--_accent) 40%, transparent);

		/* Vertical rhythm: four steps, closer inside a group than between groups. */
		--_flow-item: 0.5rem;
		--_flow-tight: 0.75rem;
		--_flow: 1.25rem;
		--_flow-section: 2.5rem;
	}

	.rich-text-display--compact {
		--_flow-item: 0.25rem;
		--_flow-tight: 0.5rem;
		--_flow: 0.75rem;
		--_flow-section: 1.5rem;
	}

	/*
	 * The rhythm is a relation between blocks, and some blocks are your override markup, so it
	 * sits in the components layer: a margin or column class on your own element still wins.
	 * Text sits in the reading column; images and code take col-span-full and step out past it.
	 * Headings take more space above than below, so each one belongs to what follows it.
	 */
	@layer components {
		.rich-text-display > :global(*) {
			grid-column: 1;
		}

		.rich-text-display > :global(* + *) {
			margin-block-start: var(--_flow);
		}

		.rich-text-display > :global(* + :is(figure, hr)),
		.rich-text-display > :global(:is(figure, hr) + *),
		.rich-text-display > :global(* + :is(h2, h3, h4, h5, h6)) {
			margin-block-start: var(--_flow-section);
		}

		.rich-text-display > :global(:is(h2, h3, h4, h5, h6) + *) {
			margin-block-start: var(--_flow-tight);
		}
	}

	/* Arabic letterforms run taller and deeper than Latin, so the text opens its leading. */
	.rich-text-display:lang(ar),
	.rich-text-display:lang(fa),
	.rich-text-display:lang(ur) {
		line-height: 1.9;
	}

	/*
	 * Chinese, Japanese and Korean: no Latin tracking, a little more leading, and lines that
	 * break at sensible points. Korean keeps its words whole; Japanese breaks at phrases.
	 */
	.rich-text-display:lang(zh),
	.rich-text-display:lang(ja),
	.rich-text-display:lang(ko),
	.rich-text-display:lang(zh) :global(:is(h2, h3, h4, h5, h6, blockquote)),
	.rich-text-display:lang(ja) :global(:is(h2, h3, h4, h5, h6, blockquote)),
	.rich-text-display:lang(ko) :global(:is(h2, h3, h4, h5, h6, blockquote)) {
		letter-spacing: 0;
		line-break: strict;
	}

	.rich-text-display:lang(zh),
	.rich-text-display:lang(ja),
	.rich-text-display:lang(ko) {
		line-height: 1.85;
	}

	.rich-text-display:lang(ko) {
		word-break: keep-all;
	}

	@supports (word-break: auto-phrase) {
		.rich-text-display:lang(ja) {
			word-break: auto-phrase;
		}
	}
</style>
