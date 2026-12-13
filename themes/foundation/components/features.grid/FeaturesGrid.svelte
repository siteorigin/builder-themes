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
	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the page's outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	/**
	 * A picture of a photo's shape (from 4:3 to 5:2: a thumbnail or a screenshot) runs across the card at its own shape.
	 * Any other stands as a mark of one height in every card: a square app icon or logo, a portrait, a wordmark or
	 * banner far wider than tall, or one whose size is unknown.
	 */
	const landscape = (image) => Number(image?.width) >= Number(image?.height) * 1.3 && Number(image?.width) <= Number(image?.height) * 2.5;
	/** Among photographs an upright one is a photograph too, not a mark: it is cropped to the shape its neighbours have. */
	const upright = (image) => Number(image?.width) >= 320 && Number(image?.height) >= Number(image?.width) * 1.15 && Number(image?.height) <= Number(image?.width) * 2;
	const photographs = $derived(items.some((item) => landscape(item.image)));
	const cropped = (image) => photographs && upright(image);
	const wide = (image) => landscape(image) || cropped(image);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, so_o?.root, className]}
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
				{#each items as item (item.id)}
					<li class={['features__card', !has(item.image) && 'features__card--icon', so_o?.card, so_oi?.[item.id]?.card]}>
						<div class={['features__mark', has(item.image) && wide(item.image) && 'features__mark--wide']}>
							{#if has(item.image)}
								{#if wide(item.image)}
									<SoImage image={item.image} sizes="auto, (min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={['features__image', 'features__image--wide', cropped(item.image) && 'features__image--cropped', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								{:else}
									<SoImage image={item.image} sizes="auto, 4rem" class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								{/if}
							{:else}
								<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
							{/if}
						</div>
						<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
						<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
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
	.features {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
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
		max-width: 760px;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.features__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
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
		opacity: 0.78;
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
	.features__card:where(:not(.features__card--icon):has(.features__mark--wide)) {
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
	/* A card's own picture keeps its colours, untouched by the icon's tint, and never stretches: a mark stands 3rem tall
	   at its own width, and a wide picture runs the card's width at its own height. */
	:where(.features__mark) :global(.features__image) {
		width: auto;
		max-width: 100%;
		height: 3rem;
		object-fit: contain;
	}
	:where(.features__mark) :global(.features__image--wide) {
		width: 100%;
		height: auto;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	:where(.features__mark) :global(.features__image--cropped) {
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	/* Side by side, photographs of different shapes are cut to one, so the titles under them start on one line. */
	@media (min-width: 768px) {
		:where(.features__mark) :global(.features__image--wide) {
			aspect-ratio: 4 / 3;
			object-fit: cover;
		}
	}
	.features__title {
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
		opacity: 0.78;
	}
	:where(.features__card) :global(.features__link) {
		justify-content: start;
		width: fit-content;
		min-height: 44px;
		margin-block-start: var(--so-space-md);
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
		.features__card:where(.features__card--icon) {
			grid-template-columns: auto minmax(0, 1fr);
			column-gap: var(--so-space-sm);
		}
		:where(.features__card--icon) .features__text,
		:where(.features__card--icon) > :global(.features__link) {
			grid-column: 1 / -1;
		}
		:where(.features__card--icon) .features__mark {
			height: calc(1em * var(--so-text-h3-line-height));
			margin-block-end: 0;
		}
	}

	@media (min-width: 768px) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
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
			grid-template-columns: repeat(3, minmax(0, 1fr));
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
		:where(.features--layout-two-columns) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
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
	/* On a tablet three cards keep to one row of three; any other odd last card takes the whole row of two. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.features__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.features__card:where(:last-child:nth-child(odd):not(:nth-child(3))) {
			grid-column: 1 / -1;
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
