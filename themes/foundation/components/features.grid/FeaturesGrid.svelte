<script>
	/**
	 * Services grid: open columns on the section's own ground, each hung from one hairline, their icon, title, text and
	 * link lined up row by row across the grid. Options give two, three or four columns, or the heading pinned beside a
	 * single column of cards as they scroll past. A card's own picture (a logo, an app icon or a thumbnail) takes the
	 * icon's place in its own colours.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'What we do',
		heading = 'Services shaped around your project',
		headingLevel = 'h2',
		lead = 'Take one service on its own or the whole project from first visit to handover. Every stage has a fixed fee, agreed before work begins.',
		items = [],
		visual = 'default',
		imageShape = 'default',
		linkStyle = 'text',
		so_editing = false,
		so_eager = false,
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
	const pictures = $derived(visual === 'default' || visual === 'marks' || visual === 'pictures');
	const icons = $derived(visual === 'default' || visual === 'icons');
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	hidden={!so_editing && !hasIntro && !has(items)}
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, `features--shape-${imageShape}`, `features--visual-${visual}`, `features--${so_editing ? 'editing' : 'site'}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				<div class={['features__intro-split', so_o?.introSplit]}>
					{#if has(eyebrow) || has(heading)}
						<div class={['features__intro-title', so_o?.introHeading]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="features__eyebrow">{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
						</div>
					{/if}
					{#if has(lead)}
						<div class={['features__intro-copy', so_o?.introCopy]}>
							<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>
						</div>
					{/if}
				</div>
			</div>
		{/if}
		{#if has(items)}
			<ul class={['features__grid', so_o?.grid]}>
				{#each items as item, i (item.id)}
					{#if so_editing || has(item.title) || has(item.description) || (pictures && has(item.image)) || (has(item.linkLabel) && has(item.link))}
						<li class={['features__card', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if pictures && has(item.image)}
								<div class={['features__frame', so_o?.cardFrame, so_oi?.[item.id]?.cardFrame]}>
									<SoImage
										image={item.image}
										eager={so_eager && i === 0}
										sizes={visual === 'marks' ? 'auto, 10rem' : 'auto, (min-width: 768px) 50vw, 100vw'}
										class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]}
									/>
								</div>
							{:else if icons && has(item.icon)}
								<div class="features__mark">
									<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
								</div>
							{/if}
							{#if has(item.title)}
								<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
							{/if}
							{#if has(item.description)}
								<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
							{/if}
							{#if has(item.linkLabel) && (has(item.link) || so_editing)}
								<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance={linkStyle} class={['features__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.features {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
		overflow-wrap: anywhere;
	}
	.features--site:where(:has(.features__grid:only-child:empty)),
	.features__grid:where(:empty) {
		display: none;
	}
	.features:where(.features--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.features:where(.features--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part. Its split is how many of twelve columns the pinned heading takes beside the cards in the
	   sticky-split layout. */
	.features__inner {
		--features-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.features__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The heading and the supporting text, stacked as the intro spaces them. Above a row of cards on a desktop they sit
	   side by side: the split is how many of twelve columns the heading takes. */
	.features__intro-split {
		--features-intro-split: 7;
		display: flex;
		flex-direction: column;
		row-gap: inherit;
	}
	.features__intro-title {
		display: flex;
		flex-direction: column;
		row-gap: inherit;
		min-width: 0;
	}
	.features__intro-copy {
		min-width: 0;
	}
	.features__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.features--tone-inverse) .features__eyebrow {
		color: var(--so-color-accent);
	}
	.features__heading {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.features__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.features--tone-inverse) .features__lead {
		color: var(--so-color-on-inverse);
	}

	/* No panel and no fill: the services read as the columns of one printed page. */
	.features__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-2xl);
	}
	/* The card's four rows line up with its neighbours' across the panel. */
	.features__card {
		display: grid;
		min-width: 0;
		grid-row: span 4;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	/* In one column there is no neighbour to line up with, so each card is as tall as its words. */
	@media (max-width: 767.98px) {
		.features__card {
			grid-row: auto;
			grid-template-rows: none;
		}
	}
	/* A wide picture is edge enough: no line over it. */
	:where(.features:not(.features--visual-marks)) .features__card:where(:has(.features__frame)) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	.features__mark {
		display: flex;
		align-items: center;
		margin-block-end: var(--so-space-md);
		font-size: var(--so-text-h3-size);
		color: var(--so-color-brand);
	}
	:where(.features--tone-inverse) .features__mark {
		color: var(--so-color-accent);
	}
	/* Use the chosen crop for every photograph. A separate treatment
	   preserves the proportions and colour of logos and small marks. */
	.features__frame {
		min-width: 0;
		overflow: hidden;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		margin-block-end: var(--so-space-md);
	}
	:where(.features__frame) :global(.features__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	:where(.features--shape-square .features__frame) :global(.features__image) {
		aspect-ratio: 1;
	}
	:where(.features--shape-wide .features__frame) :global(.features__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.features--shape-portrait .features__frame) :global(.features__image) {
		aspect-ratio: 4 / 5;
	}
	:where(.features--visual-marks) .features__frame {
		width: fit-content;
		max-width: 100%;
		border-radius: 0;
	}
	:where(.features--visual-marks .features__frame) :global(.features__image) {
		width: auto;
		max-width: 100%;
		height: 3rem;
		aspect-ratio: auto;
		object-fit: contain;
	}
	.features__title {
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.features__text {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		color: var(--so-color-muted);
	}
	:where(.features--tone-inverse) .features__text {
		color: var(--so-color-on-inverse);
	}
	:where(.features__card) :global(.features__link) {
		justify-content: start;
		width: fit-content;
		min-height: 44px;
		margin-block-start: var(--so-space-md);
		align-self: start;
		text-align: start;
	}

	/* On a phone an icon stands beside its title and the description runs under both. */
	@media (max-width: 767.98px) {
		.features__inner {
			gap: var(--so-space-xl);
		}
		.features__grid {
			row-gap: var(--so-space-lg);
		}
		.features__card:where(:has(.features__mark + .features__title)) {
			grid-template-columns: minmax(0, max-content) minmax(0, 1fr);
			column-gap: var(--so-space-sm);
		}
		:where(.features__card:has(.features__mark)) .features__text,
		:where(.features__card:has(.features__mark)) > :global(.features__link) {
			grid-column: 1 / -1;
		}
		:where(.features__card:has(.features__mark)) .features__mark {
			height: calc(1em * var(--so-text-h3-line-height));
			margin-block-end: 0;
		}
	}

	@media (min-width: 768px) {
		.features__grid {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(15rem, (100% - var(--so-space-2xl)) / 2)), 1fr));
		}

		/* When a neighbour has no label or icon the other rows stay on
		   their shared baselines. */
		.features__title {
			grid-row: 2;
		}
		.features__text {
			grid-row: 3;
		}
		:where(.features__card) :global(.features__link) {
			grid-row: 4;
		}
		.features__card:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}

		/* Pinned: the heading stays in view beside one column of cards while they scroll past. They lie on the site's
		   grid, the heading taking its share of twelve of its columns (five by default) and the cards the rest, a grid gutter apart, so both
		   edges fall on the page's grid lines. The heading's share is rounded to whole columns, never all of them, and
		   the cards start on the line after it, so on any column count the two fill one row (a one-column site splits in
		   halves). */
		:where(.features--layout-sticky-split) .features__inner {
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			--features-line: calc(var(--features-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.features--layout-sticky-split) .features__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + 1.5rem);
			align-self: start;
			grid-column: 1 / var(--features-line);
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-column: var(--features-line) / -1;
			grid-template-columns: minmax(0, 1fr);
		}
		/* With the heading cleared, the cards take the whole row. */
		:where(.features--layout-sticky-split) .features__grid:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	@media (min-width: 1024px) {
		.features__grid {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(15rem, (100% - 2 * var(--so-space-2xl)) / 3)), 1fr));
		}
		/* The title and its lead share one line of the page, the title at the start and the lead over the last columns,
		   resting on the title's foot. */
		:where(.features:not(.features--layout-sticky-split)) .features__intro-split {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--features-intro-split) / 12) minmax(0, 1fr);
			align-items: end;
			column-gap: var(--so-space-2xl);
		}
		:where(.features:not(.features--layout-sticky-split)) .features__intro-copy {
			grid-column: 2;
		}
		:where(.features:not(.features--layout-sticky-split)) .features__intro-copy:where(:only-child),
		:where(.features:not(.features--layout-sticky-split)) .features__intro-title:where(:only-child) {
			grid-column: 1 / -1;
		}
		/* Alone, the heading keeps a little more room over the cards. */
		:where(.features:not(.features--layout-sticky-split)) .features__intro-title:where(:only-child:has(> :only-child)) {
			padding-block-end: var(--so-space-xs);
		}
		:where(.features:not(.features--layout-sticky-split)) .features__lead {
			margin-block: 0 0.4em;
		}
		:where(.features--layout-sticky-split) .features__lead {
			margin-block-start: var(--so-space-md);
		}
		.features__card:where(:last-child:nth-child(odd)) {
			grid-column: auto;
		}
		:where(.features--layout-two-columns) .features__grid {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(15rem, (100% - var(--so-space-2xl)) / 2)), 1fr));
		}
		:where(.features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(12rem, (100% - 3 * var(--so-space-xl)) / 4)), 1fr));
		}
		:where(.features--layout-four-columns) .features__grid {
			column-gap: var(--so-space-xl);
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.features--layout-two-columns) .features__card:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	/* A single service and each ledger row use the same site columns as
	   the pinned introduction. Without a photo, the title takes its place. */
	:where(.features--layout-ledger) .features__grid,
	.features__grid:where(:has(> :only-child)) {
		grid-template-columns: minmax(0, 1fr);
	}
	@media (min-width: 1024px) {
		:where(.features--layout-default, .features--layout-four-columns) .features__grid:where(:has(> :nth-child(2):last-child)) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(15rem, (100% - var(--so-space-2xl)) / 2)), 1fr));
		}
		:where(.features--layout-four-columns) .features__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(15rem, (100% - 2 * var(--so-space-2xl)) / 3)), 1fr));
		}
	}
	@media (min-width: 768px) {
		:where(.features--layout-ledger) .features__card,
		:where(.features:not(.features--layout-sticky-split)) .features__card:where(:only-child) {
			--service-columns: max(2, var(--so-grid-columns));
			--service-span: round(max(1, min(var(--service-columns) - 1, var(--service-columns) * var(--features-split) / 12)), 1);
			--service-line: calc(var(--service-span) + 1);
			grid-row: auto;
			grid-template-rows: auto;
			grid-template-columns: repeat(var(--service-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
			padding-block-start: var(--so-space-lg);
			border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		}
		:where(.features--layout-ledger .features__card, .features:not(.features--layout-sticky-split) .features__card:only-child) .features__mark {
			grid-column: 1 / var(--service-line);
		}
		:where(.features--layout-ledger .features__card, .features:not(.features--layout-sticky-split) .features__card:only-child) .features__title {
			grid-column: 1 / var(--service-line);
			grid-row: 2;
		}
		:where(.features--layout-ledger .features__card, .features:not(.features--layout-sticky-split) .features__card:only-child) .features__text {
			grid-row: 2;
			grid-column: var(--service-line) / -1;
			margin-block-start: 0;
		}
		:where(.features--layout-ledger .features__card, .features:not(.features--layout-sticky-split) .features__card:only-child) :global(.features__link) {
			grid-row: 3;
			grid-column: var(--service-line) / -1;
		}
		:where(.features--layout-ledger .features__card, .features:not(.features--layout-sticky-split) .features__card:only-child) .features__frame {
			grid-column: 1 / var(--service-line);
			grid-row: 1 / 4;
			align-self: center;
			margin-block-end: 0;
		}
		:where(.features--layout-ledger .features__card, .features:not(.features--layout-sticky-split) .features__card:only-child) :where(.features__frame) + .features__title {
			grid-column: var(--service-line) / -1;
			grid-row: 1;
			align-self: end;
			padding-block-end: var(--so-space-xs);
		}
		:where(.features--layout-ledger) .features__card:where(:has(.features__frame)),
		:where(.features:not(.features--layout-sticky-split)) .features__card:where(:only-child):where(:has(.features__frame)) {
			grid-template-rows: 1fr auto 1fr;
		}
		:where(.features--layout-ledger, .features__grid:has(> :only-child)) .features__title:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.features--layout-ledger) .features__frame {
			max-width: 18rem;
		}
	}
	/* Printed, the pinned heading takes its place above the cards. */
	@media print {
		:where(.features--layout-sticky-split) .features__inner {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.features--layout-sticky-split) .features__intro {
			position: static;
			grid-column: 1 / -1;
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-column: 1 / -1;
		}
	}
</style>
