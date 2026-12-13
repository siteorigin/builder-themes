<script>
	/**
	 * Services grid, plain: an eyebrow, a heading and supporting copy, then a list of cards, each with its own picture
	 * or an icon, a title, a description and an optional link. Its layout options (two, three or four columns, or the
	 * heading beside the cards) are modifier classes for the theme to design. It keeps the contract and carries no
	 * design: redesign it in the theme's own language.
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

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="features__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<div class={['features__title-column', so_o?.titleColumn]}><svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element></div>
				{/if}
				{#if has(lead)}<div class={['features__lead-column', so_o?.leadColumn]}><p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p></div>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['features__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					<li class={['features__card', so_o?.card, so_oi?.[item.id]?.card]}>
						{#if has(item.image)}
							<SoImage image={item.image} sizes="auto, 100vw" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
						{:else}
							<span class="features__mark"><SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} /></span>
						{/if}
						<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="features__link">{item.linkLabel}</SoLink>
						{/if}
					</li>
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

	/* The grid: one strong rule above, a hairline at the foot, hairlines between the cells. */
	.features__grid {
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
	.features__card::before {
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
		aspect-ratio: 16 / 10;
		align-self: stretch;
		margin-block-start: var(--so-space-md);
		border: 1px solid var(--features-line);
		border-radius: var(--so-radius-md);
		object-fit: cover;
		object-position: top left;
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
</style>
