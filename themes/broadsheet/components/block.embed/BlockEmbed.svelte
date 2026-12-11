<script>
	/**
	 * Broadsheet's embed is a captioned figure: the embedded content across the column, square-cornered, and under it the
	 * caption line in the label face, small and quiet, as every picture in the theme has. On the page's own ground there
	 * is no edge or padding; the card and dark tones paint a ground and hold the figure inside it.
	 *
	 * The site's runtime EmbedFrame does the framing: it accepts only an HTTPS address, sandboxes the content at the
	 * chosen size and, unless the placement turns click-to-load off, loads it only once a visitor presses Show. With no
	 * address it can use, nothing shows to visitors; the editor keeps the empty frame and its note so one can be added.
	 */
	import { has } from '../runtime/util.js';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';
	import { parseEmbedUrl } from '../runtime/embed.js';

	let {
		url = '',
		title = 'Reading list for Issue 14',
		size = '16:9',
		height = 480,
		clickToLoad = true,
		caption = 'The books and reports behind this issue’s essays, kept in a shared document and added to as readers write in.',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's ground included; Edit keeps the frame and its
	// note, so the author has something to fill.
	const empty = $derived(!parseEmbedUrl(url));
</script>

<figure class={['embed-block', `embed-block--tone-${variant_tone}`, empty && `embed-block--empty`, so_editing && 'embed-block--editing', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<EmbedFrame {url} {title} {size} {height} {clickToLoad} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class="embed-block__caption">{caption}</figcaption>{/if}
</figure>

<style>
	.embed-block {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		min-width: 0;
		margin: 0;
		/* Plain paints nothing: the figure takes the column's own ground and ink, and its notes a quieter share of that
		   ink (about 7:1 on the page’s paper and on a soft ground); on a dark or brand section, its ink at full strength. */
		--embed-note: var(--so-surface-ink, color-mix(in srgb, currentColor 76%, transparent));
	}
	/* Plain carries the ink of the section around it, so its link and focus ring are the section's own. */
	.embed-block:where(.embed-block--tone-default) {
		--so-surface-ink: inherit;
	}
	/* Show is the theme's button (REVIEW.md D55): the section's ink with its ground's colour on it, the brand red under
	   the pointer; on the card the page's ink, on the dark tone the paper colour with the accent under the pointer. */
	.embed-block {
		--embed-mark: var(--so-surface-ink, var(--so-color-text));
		--embed-mark-on: var(--so-surface-ink-text, var(--so-color-background));
		--embed-mark-hover: var(--so-color-brand);
		--embed-mark-hover-on: var(--so-color-on-brand);
	}
	.embed-block:where(.embed-block--tone-card) {
		--embed-mark: var(--so-color-text);
		--embed-mark-on: var(--so-color-background);
	}
	.embed-block:where(.embed-block--tone-inverse) {
		--embed-mark: var(--so-color-on-inverse);
		--embed-mark-on: var(--so-color-inverse);
		--embed-mark-hover: var(--so-color-accent);
		--embed-mark-hover-on: var(--so-color-inverse);
	}
	.embed-block:where(.embed-block--tone-card) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		--embed-note: var(--so-color-muted);
	}
	.embed-block:where(.embed-block--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		color-scheme: dark;
		--embed-note: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* The caption line under the frame: the label face, small and quiet, as wide as the frame (REVIEW.md D4). */
	.embed-block__caption {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--embed-note);
		text-wrap: pretty;
	}

	/* Until the visitor loads the content (before the page's script runs, and while Show waits to be pressed), the frame
	   is only as tall as its words: Show and the content's name as a subheading, then the link to it, a small step
	   apart, on the column's edge on the page's own ground (a painted tone holds them a step inside its ground). The
	   shape the placement chose applies once the content loads. */
	/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed */
	:where(.embed-block) :global(.so-embed.so-embed.so-embed) {
		gap: var(--so-space-xs);
	}
	/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed; important, since the placement's shape is the frame's inline style */
	:where(.embed-block) :global(.so-embed__frame.so-embed__frame.so-embed__frame:has(> .so-embed__show)) {
		aspect-ratio: auto !important;
		height: auto !important;
		min-height: 0;
		border: 0;
		background: none;
		/* The runtime frame measures its own height for its short-frame rules, which held this frame at no height at all:
		   it measures its width only, so the panel is as tall as what it says (REVIEW.md D55). */
		container-type: inline-size !important;
	}
	/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed */
	:where(.embed-block) :global(.so-embed__show.so-embed__show.so-embed__show) {
		position: static;
		height: auto;
		overflow: visible;
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-start;
		gap: var(--so-space-xs) var(--so-space-sm);
		padding: 0;
		text-align: start;
	}
	/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed */
	:where(.embed-block) :global(.so-embed__icon.so-embed__icon.so-embed__icon) {
		display: none;
	}
	/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed */
	:where(.embed-block) :global(.so-embed__label.so-embed__label.so-embed__label) {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		text-transform: var(--so-text-button-transform, none);
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding-inline: var(--so-space-sm);
		border-radius: var(--so-radius-button);
		background-color: var(--embed-mark);
		color: var(--embed-mark-on);
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); the pointer's colour must outweigh the block's own label rule */
		:where(.embed-block) :global(.so-embed__label.so-embed__label.so-embed__label:where(button:hover *)) {
			background-color: var(--embed-mark-hover);
			color: var(--embed-mark-hover-on);
		}
	}
	@media (forced-colors: active) {
		:where(.embed-block) :global(.so-embed__label) {
			border: 1px solid ButtonText;
		}
	}
	/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed */
	:where(.embed-block) :global(.so-embed__title.so-embed__title.so-embed__title) {
		flex: 1 0 100%;
		order: -1;
		max-width: none;
		/* With the row's gap, twice the step from Show to the provider's line under it, so that line reads with the button. */
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed */
	:where(.embed-block) :global(.so-embed__note.so-embed__note.so-embed__note) {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		opacity: 1;
		color: var(--embed-note);
	}
	/* The link to the content as the theme's text action, with a mark that it leaves the site. */
	/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed */
	:where(.embed-block) :global(.so-embed__links.so-embed__links.so-embed__links) {
		font-size: inherit;
	}
	/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed */
	:where(.embed-block) :global(.so-embed__open.so-embed__open.so-embed__open) {
		min-height: 24px;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		text-transform: var(--so-text-button-transform, none);
		color: var(--so-surface-ink, var(--so-color-brand));
		text-decoration: none;
	}
	/* Until the content loads, the caption follows the link's target a short step after it. */
	.embed-block__caption:where(.embed-block:has(:global(.so-embed__show)) > *) {
		margin-block-start: var(--so-space-2xs);
	}
	/* The mark stands out of the flow in the room kept after the words, so the hover's line marks the words alone
	   (REVIEW.md D21). On paper the runtime prints the address there instead. */
	@media screen {
		:where(.embed-block) :global(.so-embed__open) {
			position: relative;
			padding-inline-end: 1.35em;
		}
		:where(.embed-block) :global(.so-embed__open)::after {
			position: absolute;
			inset-inline-end: 0;
		}
	}
	:where(.embed-block) :global(.so-embed__open)::after {
		content: '↗' / '';
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed */
		:where(.embed-block) :global(.so-embed__open.so-embed__open.so-embed__open:hover) {
			color: var(--so-surface-ink, var(--so-color-brand-strong));
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.2em;
		}
	}
	@media (any-pointer: coarse) {
		/* design-lint-allow selector-weight: the runtime EmbedFrame sets this at its own class and scope (two classes, and it loads after the block's styles); Embed's one part is its root, so nothing a placement styles is outweighed */
		:where(.embed-block) :global(.so-embed__open.so-embed__open.so-embed__open) {
			min-height: 44px;
		}
	}

	/* Nothing to show: nothing at all to visitors, where the editor keeps the frame and its note for the author.
	   Important, since a placement's own layout would otherwise bring the frame back. */
	.embed-block:where(.embed-block--empty:not(.embed-block--editing)) {
		display: none !important;
	}
</style>
