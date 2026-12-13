<script>
	/**
	 * Embed: content from another site and an optional caption, in a figure for a column, a slot or a design to place.
	 * Plain sits on the page; Card is a white ruled panel; Dark is the inverse ground. Until a visitor presses Show the
	 * frame is a ruled surface that names the content and the site it will load from.
	 *
	 * The site's runtime EmbedFrame does the framing: it accepts only an HTTPS address, sandboxes the content at the
	 * chosen size and, unless the placement turns click-to-load off, loads it only once a visitor presses Show. With no
	 * address it can use, nothing shows.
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
		caption = '',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's box included; Edit keeps the box and its note.
	const ready = $derived(parseEmbedUrl(url));
</script>

{#if ready || so_editing}
<figure data-size={size} class={['embed-block', `embed-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-block__frame', so_o?.frame]} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['embed-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the runtime's own embed elements are styled by two-class rules (their class and Svelte's scope class), so reaching them from this block takes the block's class too; none of them is a part, and the block's own parts are one class. */
	.embed-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		margin: 0;
		overflow-wrap: anywhere;
	}
	/* Plain sits straight on the page; Card and Dark are one ruled panel, clipped to its corners. */
	.embed-block:where(.embed-block--tone-default) {
		color: var(--so-color-text);
	}
	.embed-block:where(.embed-block--tone-card, .embed-block--tone-inverse) {
		gap: 0;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-md));
	}
	.embed-block:where(.embed-block--tone-card) {
		border: var(--so-border-default);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.embed-block:where(.embed-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The runtime's box keeps its column's width and drops its own gap inside a panel, where the panel's rows are ruled. */
	.embed-block :global(.so-embed) {
		gap: var(--so-space-xs);
	}
	.embed-block:where(.embed-block--tone-card, .embed-block--tone-inverse) :global(.so-embed) {
		gap: 0;
	}

	/*
	 * The idle frame is the designed state: a surface ruled lightly like paper, with the content named on it and a real
	 * button to press, so nothing is fetched until a visitor asks and the box is never a blank rectangle. In a panel the
	 * frame runs to the edges over a hairline.
	 */
	.embed-block :global(.so-embed__frame) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		background-image: repeating-linear-gradient(to bottom, transparent 0 31px, color-mix(in srgb, currentColor 5%, transparent) 31px 32px);
	}
	.embed-block:where(.embed-block--tone-card, .embed-block--tone-inverse) :global(.so-embed__frame) {
		border-width: 0;
		border-block-end-width: 1px;
		border-radius: 0;
	}
	.embed-block:where(.embed-block--tone-inverse) :global(.so-embed__frame) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.embed-block :global(.so-embed__links) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.embed-block :global(.so-embed__open) {
		color: var(--so-color-brand);
		font-weight: var(--so-text-eyebrow-weight);
		max-width: 100%;
		min-height: 44px;
	}
	/* The requested height belongs to the loaded frame. Until then make room for the whole title and host. */
	.embed-block :global(.so-embed__frame:has(> .so-embed__show)) {
		box-sizing: content-box;
		width: auto;
		container-type: normal;
		overflow: clip;
		min-height: auto;
	}
	.embed-block:where([data-size="fixed"]) :global(.so-embed__frame:has(> .so-embed__show)) {
		min-height: min-content;
	}
	.embed-block :global(.so-embed__show) {
		--pavilion-action-hover: var(--so-color-brand-strong);
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
	}
	.embed-block:where(.embed-block--tone-inverse) :global(.so-embed__show) {
		--pavilion-action-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}
	/* A lime mark names the action on the dark board. */
	.embed-block :global(.so-embed__icon) {
		width: 2.25rem;
		height: 2.25rem;
		margin-block-end: 0;
		padding: 0;
		border-radius: 0;
		background: none;
		color: var(--so-color-brand);
	}
	.embed-block:where(.embed-block--tone-inverse) :global(.so-embed__icon) {
		color: var(--so-color-accent);
	}
	.embed-block :global(.so-embed__title) {
		order: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
	}
	.embed-block :global(.so-embed__note) {
		order: 2;
		max-width: 34em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-text);
		opacity: 1;
	}
	.embed-block:where(.embed-block--tone-inverse) :global(.so-embed__note) {
		color: var(--so-color-on-inverse);
	}
	/* The label is drawn as the theme's primary button: the whole frame is the one target, this is what it says. */
	.embed-block :global(.so-embed__label) {
		order: 3;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
		max-width: 100%;
		padding-inline: var(--so-space-md);
		border-radius: var(--so-radius-button);
		background: var(--pavilion-action-fill, var(--so-color-brand));
		color: var(--so-color-on-brand);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.embed-block :global(.so-embed__show:active .so-embed__label) {
		background: var(--so-color-brand-strong);
	}

	/* Beneath the frame: the address and the way to it, read as a plain row. */
	.embed-block:where(.embed-block--tone-card, .embed-block--tone-inverse) :global(.so-embed__links) {
		padding: var(--so-space-sm) var(--so-space-md);
	}

	/* The caption: small and muted, under the picture; inside a panel it takes the panel's inset. */
	.embed-block__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.embed-block--tone-card, .embed-block--tone-inverse) .embed-block__caption {
		padding: var(--so-space-sm) var(--so-space-md);
	}
	:where(.embed-block--tone-card) .embed-block__caption {
		border-block-start: var(--so-border-default);
	}
	:where(.embed-block--tone-inverse) .embed-block__caption {
		color: var(--so-color-on-inverse);
	}
	.embed-block:where(.embed-block--tone-inverse) :global(.so-embed__open) {
		color: var(--so-color-on-inverse);
	}
	.embed-block :global(.so-embed__open:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	.embed-block:where(.embed-block--tone-inverse) :global(.so-embed__label) {
		background: var(--pavilion-action-fill, var(--so-color-on-inverse));
		color: var(--so-color-inverse);
	}
	.embed-block:where(.embed-block--tone-inverse) :global(.so-embed__show:active .so-embed__label) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}
</style>
