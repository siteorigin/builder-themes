<script>
	/**
	 * Features as one ruled panel of columns: an eyebrow, a heading and supporting copy, then a white panel divided by
	 * hairlines into cells, each with an icon (or a small picture), a title, a description and an optional text link.
	 * Two, three or four columns, or the heading pinned beside a two-column panel. A phone stacks the cells as ruled
	 * rows; a last row that does not fill the panel shares it out equally among its cells, so no cell is left empty, and a
	 * cell that would be left alone in it takes a pair with the one before instead. A single
	 * feature is a panel of one cell at a reading width, at the start, rather than a cell stretched across the band.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What we do',
		headingLevel = 'h2',
		lead = 'Drop in for a meal, join a weekly group or give a few hours to help at Millbrook Community Hall.',
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();

	/**
	 * Each card's title sits one level below the section's heading (Heading 6 at most), or at the heading's own level
	 * when the section has no heading, so the outline skips none.
	 */
	// Count only published cells when sharing the last row. In Edit, empty items stay available to fill.
	const visible = (item) => !!so_editing || has(item.title) || has(item.description) || has(item.image) || (has(item.linkLabel) && has(item.link));
	const cards = $derived((items ?? []).filter(visible));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	/** A section with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasIntro || cards.length > 0 || !!so_editing);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if shown}
<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['features__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if cards.length > 0}
			<ul role="list" class={['features__grid', cards.length === 1 && 'features__grid--single', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if visible(item)}
						<li class={['features__card', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if has(item.image)}
								<div class="features__frame">
									<SoImage image={item.image} sizes="auto, 100vw" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								</div>
							{:else}
								<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
							{/if}
							{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>{/if}
							{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
							<!-- A link shows only with both its words and somewhere to go: a label whose link was cleared is left out. -->
							{#if has(item.linkLabel) && has(item.link)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['features__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The band: its own ground, from the core tokens. The panel's lines are the 1px gaps between its cells. */
	.features {
		align-content: center;
		--features-cell: var(--so-color-surface);
		--features-rule: var(--so-color-border);
		--features-label: var(--so-surface-ink, var(--so-color-brand));
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.features:where(.features--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.features:where(.features--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--features-cell: color-mix(in srgb, var(--so-color-on-inverse) 5%, var(--so-color-inverse));
		--features-rule: color-mix(in srgb, var(--so-color-on-inverse) 20%, var(--so-color-inverse));
		--features-label: var(--so-color-accent);
	}

	/* The Container's split, in the sticky-split layout: how many of twelve columns the heading takes. */
	.features__inner {
		--features-split: 5;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The eyebrow close over the heading, the lead a step further, as the theme's other section intros. */
	.features__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 44em;
	}
	.features__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--features-label);
	}
	.features__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		max-width: 22em;
	}
	.features__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.features__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:where(.features--tone-inverse) .features__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/* The panel: one hairline round it, one between every pair of cells. */
	.features__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1px;
		background: var(--features-rule);
		border: 1px solid var(--features-rule);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		overflow: hidden;
		min-width: 0;
	}
	.features__card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		--features-pad: var(--so-space-lg);
		min-width: 0;
		padding: var(--features-pad);
		overflow: clip;
		background: var(--features-cell);
	}
	:where(.features__card) :global(.features__icon) {
		font-size: var(--so-text-lead-size);
		color: var(--features-label);
	}
	.features__frame {
		overflow: hidden;
		/* Out to the cell's edges, as in the theme's boards. */
		width: calc(100% + 2 * var(--features-pad));
		max-width: none;
		margin-block: calc(-1 * var(--features-pad)) var(--so-space-sm);
		margin-inline: calc(-1 * var(--features-pad));
	}
	.features__frame:where(:only-child) {
		margin-block-end: calc(-1 * var(--features-pad));
	}
	:where(.features__frame) :global(.features__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: 0;
	}
	/* No picture chosen: a quiet frame, not an empty box. */
	:where(.features__card) :global(.features__image:where(.so-img--placeholder)) {
		min-height: 0;
		background: var(--so-color-surface-alt);
		border: 1px solid var(--features-rule);
		color: var(--so-color-muted);
	}
	/* On the dark ground the frame is a step lighter than its cell, never a pale box on it. */
	:where(.features--tone-inverse .features__card) :global(.features__image:where(.so-img--placeholder)) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	.features__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.features__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:where(.features--tone-inverse) .features__text {
		color: var(--so-color-on-inverse);
	}
	/* The text link follows its own copy a step after it, so a short cell beside a long one never leaves its link
	   stranded at the foot of the row, far from the words it belongs to; the cells stay level, any spare height below. */
	:where(.features__card) :global(.features__link) {
		min-height: 44px;
		padding-block: var(--so-space-xs);
		margin-block-end: calc(-1 * var(--so-space-xs));
	}

	/* Two columns from 640px; a last cell alone in its row stretches across it. */
	@media (min-width: 640px) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.features__card {
			--features-pad: var(--so-space-xl);
		}
		:where(.features--layout-two-columns, .features--layout-sticky-split) .features__card:where(:last-child:nth-child(odd)) {
			grid-column: span 2;
		}
	}
	@media (min-width: 640px) and (max-width: 1023.98px) {
		:where(.features--layout-default) .features__card:where(:last-child:nth-child(odd)) {
			grid-column: span 2;
		}
	}
	@media (min-width: 640px) and (max-width: 1199.98px) {
		:where(.features--layout-four-columns) .features__card:where(:last-child:nth-child(odd)) {
			grid-column: span 2;
		}
	}

	/*
	 * Three columns from 1024px, each four of twelve tracks, so the cells of a last row that does not fill the panel
	 * share it equally: two left over take half each, and one left over turns the last four cells into two pairs
	 * (seven as three, two and two) rather than one cell stretched across the panel.
	 */
	@media (min-width: 1024px) {
		:where(.features--layout-default) .features__grid {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.features--layout-default) .features__card {
			grid-column: span 4;
		}
		:where(.features--layout-default) .features__card:where(
			:nth-child(3n + 1):nth-last-child(2),
			:last-child:nth-child(3n + 2),
			:nth-child(3n + 1):nth-last-child(4),
			:nth-child(3n + 2):nth-last-child(3),
			:nth-child(3n + 3):nth-last-child(2),
			:last-child:nth-child(3n + 4)
		) {
			grid-column: span 6;
		}
	}

	/*
	 * Four columns from 1200px, when a cell still has room for a sentence: each three of twelve tracks, so a last row of
	 * three takes a third each and of two half each, and one left over turns the last five cells into a row of three
	 * and a pair (five as three and two, nine as four, three and two).
	 */
	@media (min-width: 1200px) {
		:where(.features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__card {
			grid-column: span 3;
		}
		:where(.features--layout-four-columns) .features__card:where(
			:nth-child(4n + 1):nth-last-child(3),
			:nth-child(4n + 2):nth-last-child(2),
			:last-child:nth-child(4n + 3),
			:nth-child(4n + 1):nth-last-child(5),
			:nth-child(4n + 2):nth-last-child(4),
			:nth-child(4n + 3):nth-last-child(3)
		) {
			grid-column: span 4;
		}
		:where(.features--layout-four-columns) .features__card:where(
			:nth-child(4n + 1):nth-last-child(2),
			:last-child:nth-child(4n + 2),
			:nth-child(4n + 4):nth-last-child(2),
			:last-child:nth-child(4n + 5)
		) {
			grid-column: span 6;
		}
	}

	/* Sticky split: the heading stays beside the panel while it is read, on the site's twelve columns. */
	@media (min-width: 1024px) {
		:where(.features--layout-sticky-split) .features__inner {
			display: grid;
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.features--layout-sticky-split .features__inner) > .features__intro {
			grid-column: span var(--features-span);
			max-width: none;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			min-width: 0;
		}
		:where(.features--layout-sticky-split .features__inner) > .features__grid {
			grid-column: span calc(var(--features-columns) - var(--features-span));
		}
	}

	/* One feature: one cell at a reading width, at the start of the band, whatever the layout's columns. */
	.features__grid:where(.features__grid--single) {
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		max-width: var(--so-container-reading);
	}
	:where(.features__grid--single) .features__card {
		grid-column: auto;
	}
	/* Beside a pinned heading it fills the columns the heading leaves, however many those are. */
	@media (min-width: 1024px) {
		.features__grid:where(.features--layout-sticky-split .features__intro + .features__grid--single) {
			max-width: none;
		}
	}
</style>
