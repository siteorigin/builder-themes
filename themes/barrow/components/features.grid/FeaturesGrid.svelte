<script>
	/**
	 * Services grid: cards in one bordered panel, ruled off from each other by hairlines, their icon, title, text and
	 * link lined up row by row across the panel. Options give two, three or four columns, or the heading pinned beside a
	 * single column of cards as they scroll past. A card's own picture (a logo, an app icon or a thumbnail) takes the
	 * icon's place in its own colours. Ruled routes drops the panel for Barrow's index of routes (the category directory's
	 * language): cards between two hairlines, each linked card one target, its link at the foot of every card's text.
	 * Frames sets tall pictures side by side from one edge of the screen to the other, as the product shelf does, each
	 * with its words under it: for one thing seen at several moments (an order packed, sent and returned).
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		items = [],
		variant_tone = 'default',
		variant_layout = 'default',
		variant_cards = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level when it shows none, so
	 * the page's outline skips none. */
	const level = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${has(heading) ? Math.min(level + 1, 6) : level}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	/**
	 * A picture of a photo's shape (from 4:3 to 5:2: a thumbnail or a screenshot) runs across the card at its own shape.
	 * Any other stands as a mark of one height in every card: a square app icon or logo, a portrait, a wordmark or
	 * banner far wider than tall, or one whose size is unknown.
	 */
	const wide = (image) => Number(image?.width) >= Number(image?.height) * 1.3 && Number(image?.width) <= Number(image?.height) * 2.5;
	/** One treatment for the whole grid: pictures across their cards when at least half of those shown are wide, else marks. */
	const pictured = $derived.by(() => {
		const shown = items.filter((item) => has(item.image));
		if (variant_cards !== 'default') return shown.length > 0;
		return shown.filter((item) => wide(item.image)).length * 2 >= shown.length;
	});
	/** Frames needs a picture to frame: with none, the cards stand as they do in Pictures. */
	const cards = $derived(variant_cards === 'frames' && !pictured ? 'pictures' : variant_cards);
	/** Which of the three grids it is: cards apart on the ground, pictures touching edge to edge, or joined in one panel. */
	const framed = $derived(variant_layout !== 'routes' && cards === 'frames');
	const spaced = $derived(variant_layout === 'routes' || cards === 'pictures');
	const joined = $derived(!framed && !spaced);
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, `features--cards-${cards}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['features__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['features__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="features__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['features__grid', so_o?.grid, spaced && so_o?.spacedGrid]}>
				{#each items as item (item.id)}
					<li class={['features__card', joined && 'features__card--joined', variant_layout !== 'routes' && variant_cards === 'default' && 'so-surface', has(item.linkLabel) && 'features__card--linked', so_o?.card, so_oi?.[item.id]?.card]}>
						<div class={['features__mark', framed && so_o?.cardFrame, framed && so_oi?.[item.id]?.cardFrame]}>
							{#if has(item.image)}
								{#if pictured}
									<SoImage image={item.image} sizes="auto, (min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={['features__image', 'features__image--wide', so_o?.cardImage, so_oi?.[item.id]?.cardImage, !framed && so_o?.wideImage, !framed && so_oi?.[item.id]?.wideImage]} />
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

	/* One light panel; each joined card draws the hairlines on its far sides and pulls the next one over them, so the
	   panel's own border is the only edge on the outside. */
	.features__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
	}
	/* The card's four rows line up with its neighbours' across the panel. */
	.features__card {
		display: grid;
		grid-row: span 4;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		padding: var(--so-space-lg);
		border-block-end: var(--so-border-default);
		border-inline-end: var(--so-border-default);
		color: var(--so-color-text);
	}
	.features__card--joined {
		margin-block-end: -1px;
		margin-inline-end: -1px;
	}
	.features__mark {
		display: flex;
		align-items: center;
		margin-block-end: var(--so-space-md);
		font-size: var(--so-text-h3-size);
		color: var(--so-color-brand);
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
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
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
	:where(.features__card) :global(.features__link) {
		justify-content: start;
		width: fit-content;
		min-height: 44px;
		margin-block-start: var(--so-space-md);
		text-align: start;
	}

	@media (min-width: 768px) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.features__card {
			padding: var(--so-space-xl);
		}
		/* Three cards are one row from a tablet up, never two and an empty corner. */
		:where(.features--layout-default) .features__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.features__card:where(.features--layout-default .features__grid:has(> :nth-child(3):last-child) > *) {
			padding: var(--so-space-lg);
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
		.features__lead {
			margin-block-start: var(--so-space-md);
		}
		:where(.features--layout-two-columns) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.features--layout-four-columns) .features__card {
			padding-inline: var(--so-space-lg);
		}
		:where(.features--layout-sticky-split) .features__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	/* A single card is the whole panel, at any column count, rather than one cell beside empty ones; boxed, the panel
	   keeps the reading width, so its words are not a short line at the start of a wide empty box. */
	@media (min-width: 768px) {
		.features__grid:where(:has(> :only-child)) {
			grid-template-columns: minmax(0, 1fr);
		}
		.features__grid:where(:has(> :only-child)):where(:not(.features--layout-routes *)) {
			max-width: var(--so-container-reading);
		}
	}

	/* Ruled routes: no panel and no boxes. The cards lie between two hairlines, ruled from each other row by row, a
	   gutter between columns: one column on a phone, two from 768 px (the last of an odd number across both), and up to
	   three from desktop. A card with a link is one target, its link stretched over the card, answering hover and press
	   on its title and a keyboard focus on the whole card. */
	/* The routes are an index like the category directory: the heading sits close over its rule. */
	.features__inner:where(.features--layout-routes *) {
		gap: var(--so-space-lg);
	}
	.features__grid:where(.features--layout-routes *) {
		--features-rule: var(--so-color-border);
		overflow: visible;
		column-gap: var(--so-space-xl);
		border: 0;
		border-block: 1px solid var(--features-rule);
		border-radius: 0;
		background: none;
	}
	:where(.features--tone-inverse) .features__grid:where(.features--layout-routes *) {
		--features-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	/* With no card of their own, the routes take the section's ink: on a dark section, its light text and accent. */
	:where(.features--tone-inverse.features--layout-routes) .features__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:where(.features--tone-inverse.features--layout-routes) .features__mark {
		color: var(--so-color-accent);
	}
	.features__card:where(.features--layout-routes *) {
		position: relative;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		margin: 0;
		padding: var(--so-space-md) 0;
		border: 0;
		background: none;
		color: inherit;
	}
	.features__card:where(.features--layout-routes .features__card + .features__card) {
		border-block-start: 1px solid var(--features-rule);
	}
	/* The icon holds the first column beside every row of the card's text. */
	:where(.features--layout-routes) .features__mark {
		grid-row: 1 / span 4;
		align-items: flex-start;
		margin: 0;
		padding-block-start: 0.1em;
	}
	:where(.features--layout-routes) .features__title,
	:where(.features--layout-routes) .features__text {
		grid-column: 2;
	}
	:where(.features--layout-routes) .features__title {
		grid-row: 1;
	}
	:where(.features--layout-routes) .features__text {
		grid-row: 2;
		margin-block-start: var(--so-space-2xs);
	}
	:where(.features--layout-routes .features__card) :global(.features__link) {
		grid-row: 3;
		grid-column: 2;
		min-height: 32px;
		margin-block-start: var(--so-space-2xs);
	}
	/* The overlay is the link's ::before: its ::after is the theme's arrow. */
	:where(.features--layout-routes .features__card) :global(.features__link)::before {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.features--layout-routes .features__card) :global(.features__link:where(:focus-visible)) {
		outline: none;
	}
	.features__card:where(.features--layout-routes .features__card--linked:has(:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
		border-radius: var(--so-radius-sm);
	}
	:where(.features--layout-routes .features__card--linked:active) .features__title {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.features--layout-routes .features__card--linked:hover) .features__title {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
	@media (min-width: 768px) {
		.features__card:where(.features--layout-routes *) {
			padding: var(--so-space-lg) 0;
		}
		.features__card:where(.features--layout-routes .features__card + .features__card) {
			border-block-start: 0;
		}
		.features__card:where(.features--layout-routes .features__card:nth-child(n + 3)) {
			border-block-start: 1px solid var(--features-rule);
		}
		.features__card:where(.features--layout-routes .features__card:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		/* Exactly three routes: one row of three, as the category directory has on a tablet, not two and one across. */
		.features__grid:where(.features--layout-routes *):where(:has(> :last-child:nth-child(3))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.features__card:where(.features--layout-routes .features__card:last-child:nth-child(3)) {
			grid-column: auto;
			border-block-start: 0;
		}
	}
	/* In those three narrower columns on a tablet, the icon sits above the words, which take the column's whole width. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.features__grid:where(.features--layout-routes *):where(:has(> :last-child:nth-child(3))) {
			column-gap: var(--so-space-lg);
		}
		.features__card:where(.features--layout-routes .features__grid:has(> :last-child:nth-child(3)) > *) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.features--layout-routes .features__grid:has(> :last-child:nth-child(3))) .features__mark {
			grid-row: auto;
			margin-block-end: var(--so-space-xs);
		}
		:where(.features--layout-routes .features__grid:has(> :last-child:nth-child(3))) .features__title,
		:where(.features--layout-routes .features__grid:has(> :last-child:nth-child(3))) .features__text,
		:where(.features--layout-routes .features__grid:has(> :last-child:nth-child(3)) .features__card) :global(.features__link) {
			grid-column: 1;
			grid-row: auto;
		}
	}
	@media (min-width: 1024px) {
		.features__card:where(.features--layout-routes .features__card:last-child:nth-child(odd)) {
			grid-column: auto;
		}
		.features__card:where(.features--layout-routes .features__card:nth-child(n + 3)) {
			border-block-start: 0;
		}
		.features__card:where(.features--layout-routes .features__card:nth-child(n + 4)) {
			border-block-start: 1px solid var(--features-rule);
		}
		/* Two routes share the row between them rather than leaving a third column empty. */
		.features__grid:where(.features--layout-routes *):where(:has(> :last-child:nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	/* Pictures, no panel: each card is its picture, with its words on the section's own ground. */
	.features__grid:where(.features--cards-pictures:not(.features--layout-routes) *) {
		gap: var(--so-space-xl) var(--so-space-product-gap, var(--so-space-lg));
		overflow: visible;
		border: 0;
		border-radius: 0;
		background: none;
	}
	.features__card:where(.features--cards-pictures:not(.features--layout-routes) *) {
		row-gap: 0;
		margin: 0;
		padding: 0;
		border: 0;
		color: inherit;
	}
	:where(.features--cards-pictures:not(.features--layout-routes) .features__mark) :global(.features__image--wide) {
		border-radius: var(--so-radius-picture, 0px);
	}
	:where(.features--tone-inverse.features--cards-pictures) .features__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Frames: the section runs to the screen's edges and the pictures touch, so a row shot on one ground reads as one long
	   picture. Two side by side on a phone, the whole row from a tablet up; the words keep the page's gutter. */
	.features:where(.features--cards-frames:not(.features--layout-routes)) {
		padding-block-start: 0;
		padding-inline: var(--so-space-campaign-inset, 0px);
	}
	.features__inner:where(.features--cards-frames:not(.features--layout-routes) *) {
		max-width: none;
		gap: var(--so-space-xl);
	}
	.features__intro:where(.features--cards-frames:not(.features--layout-routes) *) {
		padding-block-start: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.features__grid:where(.features--cards-frames:not(.features--layout-routes) *) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		row-gap: var(--so-space-xl);
		border: 0;
		border-radius: 0;
		background: none;
	}
	.features__card:where(.features--cards-frames:not(.features--layout-routes) *) {
		row-gap: 0;
		margin: 0;
		padding: 0;
		border: 0;
		color: inherit;
	}
	.features__mark:where(.features--cards-frames:not(.features--layout-routes) *) {
		justify-content: center;
		aspect-ratio: 4 / 5;
		margin-block-end: var(--so-space-md);
		background: var(--so-color-surface-alt);
	}
	:where(.features--cards-frames:not(.features--layout-routes) .features__mark) :global(.features__image--wide) {
		height: 100%;
		aspect-ratio: auto;
		border-radius: 0;
	}
	:where(.features--cards-frames:not(.features--layout-routes) .features__card) > :global(:not(.features__mark)) {
		margin-inline: var(--so-container-gutter) var(--so-space-sm);
	}
	:where(.features--cards-frames:not(.features--layout-routes) .features__card:nth-child(even)) > :global(:not(.features__mark)) {
		margin-inline: var(--so-space-sm) var(--so-container-gutter);
	}
	@media (min-width: 768px) {
		.features__grid:where(.features--cards-frames:not(.features--layout-routes) *) {
			grid-template-columns: repeat(auto-fit, minmax(22%, 1fr));
		}
		:where(.features--cards-frames:not(.features--layout-routes) .features__card) > :global(:not(.features__mark)),
		:where(.features--cards-frames:not(.features--layout-routes) .features__card:nth-child(even)) > :global(:not(.features__mark)) {
			margin-inline: var(--so-container-gutter) var(--so-space-sm);
		}
	}
	/* Four tall pictures: the first and last can stand wider than the two between them, a main thing at each end and the
	   optional ones inside, all at one height. */
	.features__grid {
		--features-ends: 25;
	}
	@media (min-width: 768px) {
		.features__grid:where(.features--cards-frames.features--layout-four-columns *):where(:has(> .features__card:nth-child(4):last-child)) {
			grid-template-columns: calc(var(--features-ends) * 1%) repeat(2, minmax(0, 1fr)) calc(var(--features-ends) * 1%);
		}
		.features__mark:where(.features--cards-frames.features--layout-four-columns .features__card:nth-child(4):last-child *, .features--cards-frames.features--layout-four-columns .features__card:first-child:nth-last-child(4) *) {
			aspect-ratio: calc(var(--features-ends) * 4 / 25) / 5;
		}
		.features__mark:where(.features--cards-frames.features--layout-four-columns .features__card:nth-child(2):nth-last-child(3) *, .features--cards-frames.features--layout-four-columns .features__card:nth-child(3):nth-last-child(2) *) {
			aspect-ratio: calc((50 - var(--features-ends)) * 4 / 25) / 5;
		}
	}
	:where(.features--tone-inverse.features--cards-frames) .features__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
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
