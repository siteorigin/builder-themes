<script>
	/**
	 * Embed, Cruet's widescreen on a mat: the embedded content (a map, a menu, a booking page) in its frame, sitting in a paper
	 * mat (a thin padded hairline in the card and dark tones; bare when plain), with the caption beneath it on a dotted
	 * rule. The compact slip opens to the chosen frame height. Its tone is a modifier class.
	 */
	import { has } from '../runtime/util.js';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';
	import { parseEmbedUrl } from '../runtime/embed.js';

	let {
		url = '',
		title = '',
		size = '16:9',
		height = 480,
		clickToLoad = true,
		prompt = 'frame',
		caption = '',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's box included; Edit keeps the box and its note.
	const empty = $derived(!parseEmbedUrl(url));
</script>

<figure hidden={empty && !so_editing} class={['embed-block', variant_tone !== 'default' && `embed-block--tone-${variant_tone}`, size === 'fixed' && 'embed-block--fixed', clickToLoad && prompt === 'slip' && 'embed-block--slip', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={so_o?.frame} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['embed-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.embed-block) {
		--embed-block-ink: currentColor;
		--embed-block-quiet: var(--so-surface-ink, var(--so-color-muted));
		--embed-block-edge: transparent;
		--embed-block-rule: color-mix(in srgb, currentColor 38%, transparent);
		--embed-block-mat: transparent;
		--embed-block-pad: 0px;
	}
	:where(.embed-block--tone-card) {
		--embed-block-mat: var(--so-color-surface);
		--embed-block-ink: var(--so-color-text);
		--embed-block-edge: var(--so-color-border);
		--embed-block-pad: var(--so-space-mat, var(--so-space-xs));
	}
	:where(.embed-block--tone-inverse) {
		--embed-block-mat: var(--so-color-inverse);
		--embed-block-pad: var(--so-space-mat, var(--so-space-xs));
		--embed-block-ink: var(--so-color-on-inverse);
		--embed-block-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--embed-block-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--embed-block-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
	}
	/* The figure is a paper mat around the embed (in the card and dark tones); plain, it is only the embed. */
	.embed-block:where(:not([hidden])) {
		min-inline-size: 0;
		inline-size: 100%;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
		padding: var(--embed-block-pad);
		border: 1px solid var(--embed-block-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--embed-block-mat);
		color: var(--embed-block-ink);
	}
	.embed-block__caption {
		margin: 0;
		padding: var(--so-space-xs) var(--so-space-2xs) var(--so-space-2xs);
		border-block-start: 1px dotted var(--embed-block-rule);
		color: var(--embed-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.embed-block:not(.embed-block--tone-card, .embed-block--tone-inverse)) .embed-block__caption {
		padding-inline: 0;
	}

	/* The provider's name and a long title must fit even in a short audio frame. Let the prompt size
	   itself until the visitor asks for the content, then use the host frame's own dimensions. */
	/* design-lint-allow-component selector-weight: the runtime frame and its scoped rules each carry two classes */
	.embed-block :global(.so-embed__frame:has(> .so-embed__show)) {
		container-type: inline-size;
		overflow: clip;
		min-block-size: auto;
		border-radius: var(--so-radius-sm);
	}
	.embed-block--fixed :global(.so-embed__frame:has(> .so-embed__show)) {
		min-block-size: min-content;
	}
	/* Before hydration, the title is in normal flow, including for visitors using only the link. */
	.embed-block :global(.so-embed__show--waiting) {
		position: static;
		block-size: auto;
		overflow: visible;
	}
	.embed-block :global(.so-embed__icon) {
		border-radius: var(--so-radius-sm);
	}
	.embed-block :global(.so-embed__label) {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
	}
	.embed-block :global(.so-embed__title) {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		text-wrap: balance;
	}
	.embed-block :global(.so-embed__links) {
		padding-inline: var(--so-space-sm);
	}
	.embed-block :global(.so-embed__open) {
		max-inline-size: 100%;
		font-weight: var(--so-text-button-weight);
	}
	/* A booking slip on a dotted rule. The frame opens in place and the direct link stays available. */
	.embed-block--slip :global(.so-embed__frame:has(> .so-embed__show)) {
		/* The runtime sets the chosen ratio inline. It applies again once the frame contains the embed. */
		aspect-ratio: auto !important;
		max-block-size: max-content;
		border: 0;
		border-block-end: 1px dotted currentColor;
		border-radius: 0;
		background: none;
	}
	.embed-block--fixed:where(:not(.embed-block--slip)) :global(.so-embed__show) {
		padding: var(--so-space-xs);
	}
	.embed-block--slip :global(.so-embed__show) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		justify-items: start;
		text-align: start;
		gap: var(--so-space-xs) var(--so-space-md);
		padding: var(--so-space-md);
	}
	.embed-block--slip :global(.so-embed__icon) {
		grid-row: 1 / 4;
		align-self: center;
		margin: 0;
	}
	.embed-block--slip :global(.so-embed__show--waiting),
	.embed-block--slip :global(.so-embed__show--editor) {
		grid-template-columns: minmax(0, 1fr);
	}
	@container (max-width: 18rem) {
		.embed-block :global(.so-embed__show) {
			display: flex;
			align-items: center;
			padding: var(--so-space-sm);
			text-align: center;
		}
		.embed-block :global(.so-embed__icon) {
			display: none;
		}
	}
	@media (hover: hover) {
		.embed-block :global(.so-embed__show:hover .so-embed__label) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media print {
		.embed-block :global(.so-embed__show) {
			display: block;
			padding: 0;
			text-align: start;
		}
		.embed-block :global(.so-embed__links) {
			padding: 0;
		}
	}
</style>
