<script>
	/**
	 * Broadsheet's embed, a captioned figure: the kicker, headline and italic standfirst take a narrow start rail, and the
	 * embedded content (a booking calendar, a player, a form) sits as a plate in the wide column beside it, its top level
	 * with the kicker, with the link to the content on its own site under it as its caption, in the label face. Below
	 * desktop the heading group stands over the figure; with no heading group the figure takes the whole width.
	 *
	 * The site's runtime frame is sandboxed and takes only the HTTPS address of the content, read from a pasted address or
	 * embed code. Unless the placement turns it off (`clickToLoad`), it loads only when a visitor presses Show. An empty or
	 * unusable address shows nothing: published, or in Preview, the figure then goes and the heading group keeps one
	 * column; Edit keeps the frame's note to the author.
	 */
	import SoRichText from '../runtime/RichText.svelte';
	import { parseEmbedUrl } from '../runtime/embed.js';
	import { has } from '../runtime/util.js';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';

	let {
		eyebrow = '',
		heading = 'The winter reading at Mercer Street Books',
		headingLevel = 'h2',
		details = [],
		lead = 'Ruth Ainsley, Daniel Reyes and Tomas Lindqvist read from their winter-issue essays in the back room of Mercer Street Books on 18 December at seven, with questions afterwards. Admission is free.',
		url = '',
		title = 'Booking for the winter reading at Mercer Street Books',
		size = 'fixed',
		height = 640,
		clickToLoad = true,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasHead = $derived(has(eyebrow) || has(heading) || has(lead) || has(details));
	const hasFrame = $derived(so_editing || !!parseEmbedUrl(url));
</script>

<section
	hidden={!hasHead && !hasFrame}
	class={['embed-section', 'so-section', `embed-section--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['embed-section__inner', so_o?.container]}>
		{#if hasHead}
			<div class={['embed-section__head', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['embed-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['embed-section__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(details)}<SoRichText data-so-text={so_text?.('details')} value={details} class={['embed-section__details', so_o?.details]} />{/if}
			</div>
		{/if}
		{#if hasFrame}
			<figure class={['embed-section__figure', so_o?.figure]}>
				<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-section__frame', so_o?.frame]} />
			</figure>
		{/if}
	</div>
</section>

<style>
	.embed-section {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.embed-section:where(.embed-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.embed-section:where(.embed-section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* One column on a phone and tablet: the heading group, then the figure,
	   `space.xl` apart: under the item tier (`space.2xl`), so the heading reads as its figure's own (REVIEW.md D1). */
	.embed-section__inner {
		--embed-section-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.embed-section__head {
		min-width: 0;
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.embed-section__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.embed-section--tone-inverse) .embed-section__eyebrow {
		color: var(--so-color-accent);
	}
	.embed-section__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst: italic, one step below the headline, on the reading measure. */
	.embed-section__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/*
	 * The figure: the frame as a plate, and everything it says (the Show button, the link to the content's own site) in
	 * the label face at caption size, so the line under the plate reads as its caption.
	 */
	.embed-section__figure {
		min-width: 0;
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	/*
	 * Before the content loads, the frame is a compact consent panel, not an empty slab in the chosen shape: Show in the
	 * button face, then the content's name and where it loads from at caption size, grouped close and set in from the
	 * frame's edge, with Open on directly beneath as the caption and the way round. The shape or height the author chose
	 * is given to the loaded content only. The runtime frame's own rules weigh two classes and more, and it gives the
	 * frame its shape in an inline style, so these few hold with !important.
	 */
	:where(.embed-section__figure) :global(.so-embed__frame:where(:has(> .so-embed__show))) {
		aspect-ratio: auto !important;
		height: auto !important;
		/* The runtime frame measures its own height for its short-frame rules, which stops a panel growing to its words:
		   it measures its width only, so the panel is as tall as what it says (REVIEW.md D55). */
		container-type: inline-size !important;
	}
	:where(.embed-section__figure) :global(.so-embed__show) {
		position: static !important;
		height: auto !important;
		align-items: flex-start !important;
		justify-content: flex-start !important;
		gap: var(--so-space-xs) !important;
		padding: var(--so-space-lg) !important;
		text-align: start !important;
	}
	/* With inline containment the panel needs an explicit measure. Give the one-column form the reading width. */
	:where(.embed-section__inner:not(:has(> .embed-section__head)) .embed-section__figure) :global(.so-embed__frame:where(:has(> .so-embed__show))) {
		inline-size: min(100%, var(--so-container-reading)) !important;
	}
	:where(.embed-section__inner:not(:has(> .embed-section__head)) .embed-section__figure) :global(.so-embed__show) {
		padding-inline: var(--so-space-sm) !important;
	}
	:where(.embed-section__figure) :global(.so-embed__icon) {
		display: none;
	}
	/*
	 * What the content is, then Show as a button in the theme's ink with the line saying where it loads from beside it,
	 * as a newspaper holds back what another site would load (REVIEW.md D55).
	 */
	:where(.embed-section__figure) {
		--embed-mark: var(--so-color-text);
		--embed-mark-on: var(--so-color-background);
		--embed-mark-hover: var(--so-color-brand);
		--embed-mark-hover-on: var(--so-color-on-brand);
	}
	:where(.embed-section--tone-inverse .embed-section__figure) {
		--embed-mark: var(--so-color-on-inverse);
		--embed-mark-on: var(--so-color-inverse);
		--embed-mark-hover: var(--so-color-accent);
		--embed-mark-hover-on: var(--so-color-inverse);
	}
	:where(.embed-section__figure) :global(.so-embed__show) {
		flex-direction: row !important;
		flex-wrap: wrap !important;
		align-items: center !important;
		column-gap: var(--so-space-md) !important;
	}
	/* The content's name takes its own line over Show, as wide as the panel. */
	:where(.embed-section__figure) :global(.so-embed__title) {
		flex: 1 0 100%;
		order: -1;
		max-width: none !important;
		text-wrap: pretty;
		/* With the row's gap, twice the step from Show to the provider's line under it, so that line reads with the button. */
		margin-block-end: var(--so-space-xs);
	}
	:where(.embed-section__figure) :global(.so-embed__label) {
		display: inline-flex !important;
		align-items: center;
		min-height: 44px;
		padding-inline: var(--so-space-md);
		border-radius: var(--so-radius-button);
		background-color: var(--embed-mark);
		color: var(--embed-mark-on) !important;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-button-weight) !important;
		letter-spacing: var(--so-text-button-tracking);
		text-transform: var(--so-text-button-transform, none);
	}
	/*
	 * Open on is the booking action, not a footnote: in the caption face at the button's weight, with a mark that says
	 * it goes elsewhere, its words just under the frame and its 44px hit area running on below them.
	 */
	:where(.embed-section__figure) :global(.so-embed) {
		gap: var(--so-space-xs) !important;
	}
	:where(.embed-section__figure) :global(.so-embed__links) {
		font-size: inherit !important;
	}
	:where(.embed-section__figure) :global(.so-embed__open) {
		align-items: flex-start !important;
		font-weight: var(--so-text-button-weight, var(--so-text-eyebrow-weight));
	}
	@media screen {
		/* The mark stands out of the flow in the room kept after the words, so the line marks the words alone
		   (REVIEW.md D21). */
		:where(.embed-section__figure) :global(.so-embed__open) {
			--embed-mark: 1.2em;
			position: relative;
			padding-inline-end: var(--embed-mark);
		}
		:where(.embed-section__figure) :global(.so-embed__open::after) {
			content: '\2197' / '';
			position: absolute;
			inset-inline-end: 0;
		}
		:where(.embed-section__figure) :global(.so-embed__open:where(:dir(rtl))::after) {
			content: '\2196' / '';
		}
	}
	/*
	 * Before the page's script runs, or without it, there is no Show: the content's name in the frame, and Open on as the
	 * one thing to do. It is then a compact button in the site's button face, ink on paper (reversed on the dark ground),
	 * set a little further from the frame, with its outbound mark. With Show there, Open on stays the quiet link above.
	 */
	:where(.embed-section__figure) :global(.so-embed:where(:has(.so-embed__show--waiting))) {
		gap: var(--so-space-sm) !important;
	}
	/* The panel's words and the button's start on one line: both set in by the same small space. */
	:where(.embed-section__figure) :global(.so-embed__show--waiting) {
		padding-inline: var(--so-space-sm) !important;
	}
	:where(.embed-section__figure) :global(.so-embed__open:where(.so-embed:has(.so-embed__show--waiting) *)) {
		align-items: center !important;
		min-height: 44px;
		padding-inline: var(--so-space-sm) calc(var(--so-space-sm) + var(--embed-mark, 0px));
		border-radius: var(--so-radius-button);
		background-color: var(--so-color-text);
		color: var(--so-color-background) !important;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-button-tracking);
		text-transform: var(--so-text-button-transform, none);
		text-decoration: none !important;
	}
	@media screen {
		:where(.embed-section__figure) :global(.so-embed__open:where(.so-embed:has(.so-embed__show--waiting) *)::after) {
			inset-inline-end: var(--so-space-sm);
		}
	}
	:where(.embed-section--tone-inverse .embed-section__figure) :global(.so-embed__open:where(.so-embed:has(.so-embed__show--waiting) *)) {
		background-color: var(--so-color-on-inverse);
		color: var(--so-color-inverse) !important;
	}
	@media (hover: hover) {
		:where(.embed-section__figure) :global(.so-embed__open:where(.so-embed:has(.so-embed__show--waiting) *):where(:hover)) {
			background-color: var(--so-color-brand);
			color: var(--so-color-on-brand) !important;
		}
		:where(.embed-section--tone-inverse .embed-section__figure) :global(.so-embed__open:where(.so-embed:has(.so-embed__show--waiting) *):where(:hover)) {
			background-color: var(--so-color-accent);
			color: var(--so-color-inverse) !important;
		}
	}
	:where(.embed-section__figure) :global(.so-embed__note) {
		max-width: 52ch;
		font-size: var(--so-text-small-size) !important;
		opacity: 1 !important;
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-inverse .embed-section__figure) :global(.so-embed__note) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	@media (hover: hover) {
		:where(.embed-section__figure) :global(.so-embed__open:where(:hover)) {
			color: var(--so-color-brand);
		}
		:where(.embed-section--tone-inverse .embed-section__figure) :global(.so-embed__open:where(:hover)) {
			color: var(--so-color-accent);
		}
		:where(.embed-section__figure) :global(.so-embed__label:where(button:hover *)) {
			background-color: var(--embed-mark-hover);
			color: var(--embed-mark-hover-on) !important;
		}
	}
	/* Show fills the frame, which clips: its ring is drawn inside the frame's edge, 2px in the focus colour (the
	   section's ink on the dark ground). */
	/* Broadsheet has no motion: each ring is there the moment its control takes focus. */
	:where(.embed-section__figure) :global(.so-embed__show),
	:where(.embed-section__figure) :global(.so-embed__open) {
		transition-property: none;
	}
	:where(.embed-section__figure) :global(.so-embed__show:where(:focus-visible)) {
		outline: 2px solid var(--so-color-focus) !important;
		outline-offset: -4px !important;
	}
	:where(.embed-section--tone-inverse .embed-section__figure) :global(.so-embed__show:where(:focus-visible)) {
		outline-color: var(--so-color-on-inverse) !important;
	}
	:where(.embed-section__figure) :global(.so-embed__open:where(:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
	}
	:where(.embed-section--tone-inverse .embed-section__figure) :global(.so-embed__open:where(:focus-visible)) {
		outline-color: var(--so-color-on-inverse);
	}
	@media (forced-colors: active) {
		:where(.embed-section__figure) :global(.so-embed__show:where(:focus-visible)),
		:where(.embed-section__figure) :global(.so-embed__open:where(:focus-visible)) {
			outline-color: Highlight !important;
		}
	}

	/* From desktop, align the introduction with the top of the figure. */
	@media (min-width: 1024px) {
		.embed-section__inner:where(:has(> .embed-section__head):has(> .embed-section__figure)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--embed-section-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
	}

	:where(.embed-section__head) :global(.embed-section__details) {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	:where(.embed-section__head) :global(.embed-section__details:where(:not(:first-child))) {
		margin-block-start: var(--so-space-md);
	}
	.embed-section__lead:where(:first-child) {
		margin-block-start: 0;
	}
	.embed-section__eyebrow:where(:only-child) {
		margin-block-end: 0;
	}
	/* Long provider names and translated labels still fit in a narrow column. */
	:where(.embed-section__figure) :global(.so-embed__label),
	:where(.embed-section__figure) :global(.so-embed__note),
	:where(.embed-section__figure) :global(.so-embed__title),
	:where(.embed-section__figure) :global(.so-embed__open) {
		box-sizing: border-box;
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	:where(.embed-section__figure) :global(.so-embed__open:where(:focus-visible)) {
		outline-offset: -2px;
	}
</style>
