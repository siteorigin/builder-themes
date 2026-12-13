<script>
	/**
	 * Numbered features share hairlines and subgrid rows, from the index to the optional link.
	 * A last feature on its own fills the row. Beside a pinned heading the cells stay compact.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Features',
		heading = 'Plan the work, assign it, see where it stands',
		headingLevel = 'h2',
		lead = 'Taskline keeps a team’s plans, owners and reviews in one place, so nobody has to ask where something is.',
		items,
		numbered = true,
		pictureFit = 'cover',
		so_editing = undefined,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const linked = (item) => has(item.linkLabel) && (so_editing || has(item.link));
	const shown = (item) => so_editing || has(item.title) || has(item.description) || has(item.image) || linked(item);
	const visible = $derived((items ?? []).filter(shown));
	const count = $derived(visible.length);
	const mixed = $derived(visible.some((item) => has(item.image)) && visible.some((item) => !has(item.image)));
	// A short list uses only the columns it needs. With no introduction there is nothing to pin.
	const layout = $derived.by(() => {
		if (variant_layout === 'sticky-split' && hasIntro) return 'sticky-split';
		if (variant_layout === 'two-columns' || count <= 2) return 'two-columns';
		if (variant_layout === 'four-columns' && count >= 4) return 'four-columns';
		return 'default';
	});
	const columns = $derived(layout === 'four-columns' ? 4 : layout === 'default' ? 3 : 2);
	const closesRow = (item) => item === visible.at(-1) && count % columns === 1;
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${layout}`, numbered && 'features--numbered', pictureFit === 'contain' && 'features--contain', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['features__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<div class={['features__title-column', so_o?.titleColumn]}><svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element></div>
				{/if}
				{#if has(lead)}<div class={['features__lead-column', so_o?.leadColumn]}><p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p></div>{/if}
			</div>
		{/if}
		{#if count}
			<ul class={['features__grid', mixed && 'features__grid--mixed', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if shown(item)}
						<li class={['features__card', has(item.image) && 'features__card--pictured', closesRow(item) && 'features__card--closing', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if has(item.image)}
								<SoImage image={item.image} sizes="auto, 100vw" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
							{:else if has(item.icon)}
								<span class="features__mark"><SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} /></span>
							{/if}
							{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>{/if}
							{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
							{#if linked(item)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['features__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * The move: a hairline-ruled grid, open at its edges. Cells share their rules instead of sitting in cards; a mono index
	 * and a small icon share the top line, the link is pinned to the foot, and the first column starts on the section's
	 * one start edge. Tones paint the ground and set the two ink tones the cells read.
	 */
	:where(.features) {
		--features-muted: var(--so-color-muted);
		--features-line: var(--so-color-border);
		/* Icons are marks, not actions: ink (the accent marker on dark), so the brand colour stays with what can be clicked or
		   chosen. */
		--features-mark: var(--so-color-text);
		--features-rule: var(--so-color-text);
	}
	:where(.features--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.features--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--features-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.features--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--features-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--features-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--features-mark: var(--so-color-accent);
		--features-rule: var(--so-color-on-inverse);
	}

	.features {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.features__inner {
		--features-split: 5;
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction: eyebrow over a heading, the lead beside the heading's last line from desktop up. */
	.features__title-column, .features__lead-column { display: contents; }
	.features__intro {
		--features-title-split: 7;
		display: grid;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.features__eyebrow {
		color: var(--features-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.features__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.features__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.features__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		color: var(--features-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@media (min-width: 1024px) {
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__intro {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--features-title-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__eyebrow {
			grid-column: 1 / -1;
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__lead-column {
			display: flow-root;
			grid-column: 2;
			align-self: end;
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__lead {
			margin-block-start: 0;
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__title-column {
			display: flow-root;
			grid-column: 1;
		}
	}

	/* A lead without a heading starts at the same edge as the grid. */
	:where(.features__intro:not(:has(.features__title-column))) .features__lead-column {
		grid-column: 1 / -1;
	}

	/* The grid: one strong rule above, a hairline at the foot, hairlines between the cells. */
	.features__grid {
		--features-ratio: 1.6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border-block-start: 1px solid var(--features-rule);
		border-block-end: 1px solid var(--features-line);
		counter-reset: feature;
	}
	.features__card {
		counter-increment: feature;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		/* Five rows laid on the grid's own, so indexes, pictures, titles, text and links line up across a row of cells. */
		grid-row: span 5;
		grid-template-rows: subgrid;
		min-width: 0;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--features-line);
	}
	.features__card:where(:first-child) {
		border-block-start: 0;
	}
	/* The index: the quiet technical voice. Alt text empty, so a screen reader hears the list's own order once. */
	:where(.features--numbered) .features__card::before {
		content: counter(feature, decimal-leading-zero);
		content: counter(feature, decimal-leading-zero) / '';
		align-self: center;
		color: var(--features-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-variant-numeric: tabular-nums;
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	.features__mark {
		grid-column: 2;
		grid-row: 1;
		display: flex;
		align-items: center;
	}
	:where(.features__mark) :global(.features__icon) {
		width: 1.375rem;
		height: 1.375rem;
		color: var(--features-mark);
	}
	:where(.features__card) :global(.features__image) {
		grid-column: 1 / -1;
		grid-row: 2;
		width: 100%;
		height: auto;
		aspect-ratio: var(--features-ratio);
		align-self: stretch;
		margin-block-start: var(--so-space-md);
		border: 1px solid var(--features-line);
		border-radius: var(--so-radius-md);
		object-fit: cover;
		object-position: top left;
	}
	:where(.features--contain .features__card) :global(.features__image) {
		object-fit: contain;
		object-position: center;
		background-color: var(--so-color-surface);
	}
	/* Do not reserve an empty picture row above an icon in a mixed set. */
	:where(.features__grid--mixed) .features__card:where(:not(.features__card--pictured)) {
		grid-template-rows: auto auto auto 1fr auto;
	}
	.features__title {
		grid-column: 1 / -1;
		grid-row: 3;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.features__text {
		grid-column: 1 / -1;
		grid-row: 4;
		max-width: 28em;
		margin-block-start: var(--so-space-xs);
		color: var(--features-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* Pinned to the foot of its cell, so links line up along a row whatever the copy's length. */
	:where(.features__card) :global(.features__link) {
		grid-column: 1 / -1;
		grid-row: 5;
		align-self: end;
		justify-self: start;
		margin-block-start: var(--so-space-md);
		/* The link's own transparent edge would indent it a pixel from the cell's start. */
		margin-inline-start: -1px;
	}
	/* A text link is a fingertip tall wherever the pointer is coarse. */
	@media (any-pointer: coarse) {
		:where(.features__card) :global(.features__link) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}

	/* Columns: one on a phone, two on a tablet, then the layout's own. Rules between columns, none outside. */
	@media (min-width: 768px) {
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__card:where(:nth-child(2)) {
			border-block-start: 0;
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__card:where(:nth-child(2n)) {
			padding-inline-start: var(--so-space-lg);
			border-inline-start: 1px solid var(--features-line);
		}
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__card:where(:nth-child(2n + 1)) {
			padding-inline-end: var(--so-space-lg);
		}
		/* An odd last card takes the whole row rather than sit beside an empty, half-ruled cell; its copy keeps a measure. */
		:where(.features--layout-default, .features--layout-two-columns, .features--layout-four-columns) .features__card:where(:nth-child(2n + 1):last-child) {
			grid-column: 1 / -1;
			padding-inline-end: 0;
		}
	}
	@media (min-width: 1024px) {
		:where(.features--layout-default) .features__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		/* Reset the tablet's pairing, then lay the layout's own. */
		:where(.features--layout-default, .features--layout-four-columns) .features__card:where(:nth-child(n)) {
			grid-column: auto;
			padding-inline: var(--so-space-lg);
			border-inline-start: 1px solid var(--features-line);
			border-block-start: 1px solid var(--features-line);
		}
		:where(.features--layout-default) .features__card:where(:nth-child(-n + 3)),
		:where(.features--layout-four-columns) .features__card:where(:nth-child(-n + 4)) {
			border-block-start: 0;
		}
		:where(.features--layout-default) .features__card:where(:nth-child(3n + 1)),
		:where(.features--layout-four-columns) .features__card:where(:nth-child(4n + 1)) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		/* The last column ends on the rules' end edge, as the first starts on their start edge. */
		:where(.features--layout-default) .features__card:where(:nth-child(3n)),
		:where(.features--layout-four-columns) .features__card:where(:nth-child(4n)) {
			padding-inline-end: 0;
		}
	}

	/* A short last row shares the end edge of the grid. With two of four
	   features remaining, each can use half. Otherwise the last takes the space. */
	@media (min-width: 1024px) {
		:where(.features--layout-default) .features__card:where(:nth-child(3n + 2):last-child),
		:where(.features--layout-four-columns) .features__card:where(:nth-child(4n + 3):last-child, :nth-child(4n + 2):last-child) {
			grid-column: span 2;
			padding-inline-end: 0;
		}
		:where(.features--layout-four-columns) .features__card:where(:nth-child(4n + 1):nth-last-child(2)) {
			grid-column: span 2;
		}
	}

	/* Heading pinned beside the cards: the Container's split, on twelve tracks from tablet up. */
	@media (min-width: 768px) {
		:where(.features--layout-sticky-split) .features__inner {
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			--features-line-at: calc(var(--features-span) + 1);
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.features--layout-sticky-split) .features__intro {
			grid-row: 1;
			grid-column: 1 / var(--features-line-at);
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-row: 1;
			grid-column: var(--features-line-at) / -1;
		}
	}
	@media (min-width: 1024px) {
		:where(.features--layout-sticky-split) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-sticky-split) .features__card:where(:nth-child(2)) {
			border-block-start: 0;
		}
		:where(.features--layout-sticky-split) .features__card:where(:nth-child(2n)) {
			padding-inline-start: var(--so-space-lg);
			border-inline-start: 1px solid var(--features-line);
		}
		:where(.features--layout-sticky-split) .features__card:where(:nth-child(2n + 1)) {
			padding-inline-end: var(--so-space-lg);
		}
	}

	/* Use a wide final cell as a short row with the explanation or picture beside the title. */
	@media (min-width: 1024px) {
		.features__card:where(.features__card--closing) {
			grid-column: 1 / -1;
			padding-inline-end: 0;
		}
		:where(.features:not(.features--layout-sticky-split)) .features__card--closing {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.features:not(.features--layout-sticky-split)) .features__card--closing:where(.features__card--pictured) {
			grid-template-rows: 1fr auto auto auto 1fr;
		}
		:where(.features:not(.features--layout-sticky-split)) .features__card--closing:where(.features__card--pictured)::before {
			align-self: end;
		}
		:where(.features:not(.features--layout-sticky-split) .features__card--closing.features__card--pictured) :global(.features__link) {
			align-self: start;
		}
		:where(.features:not(.features--layout-sticky-split) .features__card--closing) .features__title,
		:where(.features:not(.features--layout-sticky-split) .features__card--closing) :global(.features__link) {
			grid-column: 1;
		}
		:where(.features:not(.features--layout-sticky-split) .features__card--closing) .features__text {
			grid-column: 2;
			grid-row: 3 / 6;
			margin-block-start: var(--so-space-md);
		}
		:where(.features__card--closing) .features__mark { justify-self: end; }
		:where(.features:not(.features--layout-sticky-split) .features__card--closing.features__card--pictured) .features__text {
			grid-column: 1;
			grid-row: 4;
			margin-block-start: var(--so-space-xs);
		}
		:where(.features:not(.features--layout-sticky-split) .features__card--closing) :global(.features__image) {
			grid-column: 2;
			grid-row: 1 / 6;
			margin-block-start: 0;
			align-self: start;
		}
	}
</style>
