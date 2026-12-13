<script>
	/**
	 * Embed, a booking card on a paper mat: an introduction, then content from another site (a reservation
	 * calendar, an audio player, a newsletter form) in the site's runtime frame, set in the same 1px-edged margin as
	 * Cruet's pictures. The slip keeps the button and link together until the frame opens.
	 *
	 * The frame is sandboxed and takes only the HTTPS address of the content, read from a pasted address or embed code.
	 * Unless the placement turns it off (`clickToLoad`), it loads only when a visitor presses Show. An empty or unusable
	 * address shows nothing.
	 */
	import { has } from '../runtime/util.js';
	import { parseEmbedUrl } from '../runtime/embed.js';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';

	let {
		eyebrow = 'Reservations',
		heading = 'Reserve a table',
		headingLevel = 'h2',
		lead = 'Choose a date and a time, then tell us how many seats you need.',
		url = '',
		title = 'Reserve a table',
		size = '16:9',
		height = 480,
		clickToLoad = true,
		prompt = 'frame',
		variant_tone = 'default',
		variant_layout = 'stacked',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const usable = $derived(parseEmbedUrl(url));
</script>

<!-- Keep the page title while an author chooses an address. -->
{#if usable || so_editing || (headingLevel === 'h1' && has(heading))}
	<section
		class={['embed-section', 'so-section', `embed-section--layout-${variant_layout}`, `embed-section--tone-${variant_tone}`, size === 'fixed' && 'embed-section--fixed', clickToLoad && prompt === 'slip' && 'embed-section--slip', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['embed-section__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['embed-section__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['embed-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['embed-section__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if usable || so_editing}
				<div class={['embed-section__media', so_o?.media]}>
					<div class={['embed-section__mat', so_o?.mat]}>
						<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
					</div>
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	:where(.embed-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.embed-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.embed-section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.embed-section {
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.embed-section__inner {
		--embed-section-split: 4;
		inline-size: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The introduction, unruled: the masthead rule is kept for a page's key heads. */
	.embed-section__intro {
		min-inline-size: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.embed-section__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.embed-section__heading {
		text-wrap: balance;
		max-inline-size: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.embed-section__lead {
		max-inline-size: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		text-wrap: balance;
	}
	:where(.embed-section--tone-inverse) .embed-section__lead {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/*
	 * The mat. The runtime frame rounds itself to the large radius and draws its own hairline: here the mat's small
	 * one, so the frame's edge is the mat's inner border. Its icon (a brand disc elsewhere) takes the same small corner.
	 */
	.embed-section__media {
		min-inline-size: 0;
	}
	.embed-section__mat {
		--so-radius-lg: var(--so-radius-sm);
		min-inline-size: 0;
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-md);
	}
	:where(.embed-section--tone-inverse) .embed-section__mat {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.embed-section--tone-inverse) .embed-section__eyebrow {
		color: var(--so-color-accent);
	}
	/* Without an introduction or its companion, the one remaining part keeps the whole row. */
	@media (min-width: 960px) {
		:where(.embed-section--layout-beside) .embed-section__inner:where(:has(.embed-section__intro + .embed-section__media)) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--embed-section-split) / 12) minmax(0, 1fr);
			align-items: start;
		}
	}

	/* The provider's name and a long title must fit even in a short audio frame. Let the prompt size
	   itself until the visitor asks for the content, then use the host frame's own dimensions. */
	/* design-lint-allow-component selector-weight: the runtime frame and its scoped rules each carry two classes */
	.embed-section :global(.so-embed__frame:has(> .so-embed__show)) {
		container-type: inline-size;
		overflow: clip;
		min-block-size: auto;
		border-radius: var(--so-radius-sm);
	}
	.embed-section--fixed :global(.so-embed__frame:has(> .so-embed__show)) {
		min-block-size: min-content;
	}
	/* Before hydration, the title is in normal flow, including for visitors using only the link. */
	.embed-section :global(.so-embed__show--waiting) {
		position: static;
		block-size: auto;
		overflow: visible;
	}
	.embed-section :global(.so-embed__icon) {
		border-radius: var(--so-radius-sm);
	}
	.embed-section :global(.so-embed__label) {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
	}
	.embed-section :global(.so-embed__title) {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		text-wrap: balance;
	}
	.embed-section :global(.so-embed__links) {
		padding-inline: var(--so-space-sm);
	}
	.embed-section :global(.so-embed__open) {
		max-inline-size: 100%;
		font-weight: var(--so-text-button-weight);
	}
	/* A booking slip on a dotted rule. The frame opens in place and the direct link stays available. */
	.embed-section--slip :global(.so-embed__frame:has(> .so-embed__show)) {
		/* The runtime sets the chosen ratio inline. It applies again once the frame contains the embed. */
		aspect-ratio: auto !important;
		max-block-size: max-content;
		border: 0;
		border-block-end: 1px dotted currentColor;
		border-radius: 0;
		background: none;
	}
	.embed-section--fixed:where(:not(.embed-section--slip)) :global(.so-embed__show) {
		padding: var(--so-space-xs);
	}
	.embed-section--slip :global(.so-embed__show) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		justify-items: start;
		text-align: start;
		gap: var(--so-space-xs) var(--so-space-md);
		padding: var(--so-space-md);
	}
	.embed-section--slip :global(.so-embed__icon) {
		grid-row: 1 / 4;
		align-self: center;
		margin: 0;
	}
	.embed-section--slip :global(.so-embed__show--waiting),
	.embed-section--slip :global(.so-embed__show--editor) {
		grid-template-columns: minmax(0, 1fr);
	}
	@container (max-width: 18rem) {
		.embed-section :global(.so-embed__show) {
			display: flex;
			align-items: center;
			padding: var(--so-space-sm);
			text-align: center;
		}
		.embed-section :global(.so-embed__icon) {
			display: none;
		}
	}
	@media (hover: hover) {
		.embed-section :global(.so-embed__show:hover .so-embed__label) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media print {
		.embed-section :global(.so-embed__show) {
			display: block;
			padding: 0;
			text-align: start;
		}
		.embed-section :global(.so-embed__links) {
			padding: 0;
		}
	}
</style>
