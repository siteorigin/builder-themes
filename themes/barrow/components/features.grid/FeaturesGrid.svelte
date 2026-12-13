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
		heading = 'At the counter',
		headingLevel = 'h2',
		lead = 'Find the right fit, make an adjustment or keep a favourite piece in use.',
		items = [],
		variant_tone = 'default',
		variant_layout = 'default',
		variant_cards = 'default',
		symbols = 'icons',
		pictureMode = 'auto',
		wholeCard = false,
		so_eager = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = (item) => has(item.link) && (has(item.title) || has(item.linkLabel));
	const visible = (item) => has(item.title) || has(item.description) || action(item) || has(item.image);
	const entries = $derived(items.filter(visible));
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
		const shown = entries.filter((item) => has(item.image));
		if (!shown.length || variant_layout === 'routes') return false;
		if (variant_cards !== 'default' || pictureMode === 'wide') return true;
		if (pictureMode === 'mark') return false;
		return shown.filter((item) => wide(item.image)).length * 2 >= shown.length;
	});
	/** Frames needs a picture to frame: with none, the cards stand as they do in Pictures. */
	const cards = $derived(variant_cards === 'frames' && (!pictured || variant_layout === 'sticky-split') ? 'pictures' : variant_cards);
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
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['features__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length}
			<ul class={['features__grid', so_o?.grid, spaced && so_o?.spacedGrid]}>
				{#each items as item (item.id)}
					{#if visible(item)}
						{@const linked = action(item)}
						{@const useTitle = linked && !has(item.linkLabel)}
						{@const marked = has(item.image) || symbols === 'numbers' || (symbols === 'icons' && has(item.icon))}
						<li
							class={[
								'features__card', joined && 'features__card--joined', joined && 'so-surface',
								linked && wholeCard && 'features__card--linked', !marked && 'features__card--bare',
								so_o?.card, so_oi?.[item.id]?.card
							]}
						>
							{#if marked}
								<div class={['features__mark', framed && so_o?.cardFrame, framed && so_oi?.[item.id]?.cardFrame]}>
									{#if has(item.image)}
										<SoImage
											image={item.image} eager={so_eager}
											sizes={pictured ? 'auto, (min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw' : 'auto, 4rem'}
											class={[
												'features__image', pictured && 'features__image--wide', so_o?.cardImage, so_oi?.[item.id]?.cardImage,
												pictured && !framed && so_o?.wideImage, pictured && !framed && so_oi?.[item.id]?.wideImage
											]}
										/>
									{:else if symbols === 'numbers'}
										<span class="features__number" aria-hidden="true">{String(entries.indexOf(item) + 1).padStart(2, '0')}</span>
									{:else}
										<span class={['features__icon', so_o?.cardIcon, so_oi?.[item.id]?.cardIcon]}><SoIcon name={item.icon} class="features__symbol" /></span>
									{/if}
								</div>
							{/if}
							{#if has(item.title)}
								<svelte:element this={itemHeading} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>
									{#if useTitle}
										<SoLink data-so-text={so_text?.('items.title', item.id)} link={item.link} appearance="plain" class="features__title-link">{item.title}</SoLink>
									{:else}
										<span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>
									{/if}
								</svelte:element>
							{/if}
							{#if has(item.description)}
								<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
							{/if}
							{#if linked && !useTitle}
								<SoLink link={item.link} appearance="text" data-so-text={so_text?.('items.linkLabel', item.id)} class={['features__link', so_o?.action, so_oi?.[item.id]?.action]}>{item.linkLabel}</SoLink>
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
		container: feature-grid / inline-size;
		overflow-wrap: anywhere;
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
		gap: var(--so-space-xl);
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
		max-width: 48rem;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.features__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 39rem;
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
		opacity: 0.84;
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
		padding: var(--so-space-xl);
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
		overflow: hidden;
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
		border-radius: var(--so-radius-sm);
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

	@container feature-grid (min-width: 42rem) {
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Three cards are one row from a tablet up, never two and an empty corner. */
		:where(.features--layout-default) .features__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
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

	@container feature-grid (min-width: 60rem) {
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
		:where(.features--layout-sticky-split) .features__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	/* A single card is the whole panel, at any column count, rather than one cell beside empty ones; boxed, the panel
	   keeps the reading width, so its words are not a short line at the start of a wide empty box. */
	@container feature-grid (min-width: 42rem) {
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
		gap: var(--so-space-xl);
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
		opacity: 0.84;
	}
	:where(.features--tone-inverse.features--layout-routes) .features__mark {
		color: var(--so-color-accent);
	}
	.features__card:where(.features--layout-routes *) {
		position: relative;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		column-gap: var(--so-space-xs);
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
		min-width: 0;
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
		margin-block-start: var(--so-space-xs);
	}
	:where(.features--layout-routes .features__card) :global(.features__link) {
		grid-row: 3;
		grid-column: 2;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
	}
	@container feature-grid (min-width: 42rem) {
		.features__card:where(.features--layout-routes *) {
			padding: var(--so-space-xl) 0;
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
	@container feature-grid (42rem <= width < 60rem) {
		.features__grid:where(.features--layout-routes *):where(:has(> :last-child:nth-child(3))) {
			column-gap: var(--so-space-xl);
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
	@container feature-grid (min-width: 60rem) {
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
		gap: var(--so-space-xl) var(--so-space-product-gap, var(--so-space-xl));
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
		opacity: 0.84;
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
		overflow: visible;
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
		margin-inline: var(--so-container-gutter) var(--so-space-xs);
	}
	:where(.features--cards-frames:not(.features--layout-routes) .features__card:nth-child(even)) > :global(:not(.features__mark)) {
		margin-inline: var(--so-space-xs) var(--so-container-gutter);
	}
	@container feature-grid (min-width: 42rem) {
		.features__grid:where(.features--cards-frames:not(.features--layout-routes) *) {
			grid-template-columns: repeat(auto-fit, minmax(22%, 1fr));
		}
		:where(.features--cards-frames:not(.features--layout-routes) .features__card) > :global(:not(.features__mark)),
		:where(.features--cards-frames:not(.features--layout-routes) .features__card:nth-child(even)) > :global(:not(.features__mark)) {
			margin-inline: var(--so-container-gutter) var(--so-space-xs);
		}
	}
	/* Four tall pictures: the first and last can stand wider than the two between them, a main thing at each end and the
	   optional ones inside, all at one height. */
	.features__grid {
		--features-ends: 25;
		--features-edge: min(36, var(--features-ends));
	}
	@container feature-grid (42rem <= width < 60rem) {
		.features__grid {
			--features-edge: min(28, var(--features-ends));
		}
	}
	@container feature-grid (min-width: 42rem) {
		.features__grid:where(.features--cards-frames.features--layout-four-columns *):where(:has(> .features__card:nth-child(4):last-child)) {
			grid-template-columns: calc(var(--features-edge) * 1%) repeat(2, minmax(0, 1fr)) calc(var(--features-edge) * 1%);
		}
		.features__mark:where(.features--cards-frames.features--layout-four-columns .features__card:nth-child(4):last-child *, .features--cards-frames.features--layout-four-columns .features__card:first-child:nth-last-child(4) *) {
			aspect-ratio: calc(var(--features-edge) * 4 / 25) / 5;
		}
		.features__mark:where(.features--cards-frames.features--layout-four-columns .features__card:nth-child(2):nth-last-child(3) *, .features--cards-frames.features--layout-four-columns .features__card:nth-child(3):nth-last-child(2) *) {
			aspect-ratio: calc((50 - var(--features-edge)) * 4 / 25) / 5;
		}
	}
	:where(.features--tone-inverse.features--cards-frames) .features__text {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	:global(:where(html:not([data-so-editing]))) .features:where(:not(:has(.features__inner > *))) {
		display: none;
	}
	.features__icon {
		display: block;
		width: 1em;
		height: 1em;
	}
	:where(.features__icon) :global(.features__symbol) {
		width: 100%;
		height: 100%;
	}
	.features__number {
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
	}
	:where(.features--cards-frames:not(.features--layout-routes)) .features__mark {
		color: var(--so-color-brand);
	}
	:where(.features--tone-inverse.features--cards-pictures:not(.features--layout-routes)) .features__mark {
		color: var(--so-color-accent);
	}
	:where(.features:not(.features--layout-routes)) .features__title {
		grid-row: 2;
	}
	:where(.features:not(.features--layout-routes)) .features__text {
		grid-row: 3;
	}
	:where(.features:not(.features--layout-routes) .features__card) :global(.features__link) {
		grid-row: 4;
	}
	:where(.features--layout-routes) .features__card--bare {
		grid-template-columns: minmax(0, 1fr);
		column-gap: 0;
	}
	:where(.features--layout-routes .features__card--bare) .features__text,
	:where(.features--layout-routes .features__card--bare) .features__title,
	:where(.features--layout-routes .features__card--bare) :global(.features__link) {
		grid-column: 1;
	}
	:where(.features__title) :global(.features__title-link) {
		display: inline-block;
		min-width: 44px;
		min-height: 44px;
		align-content: center;
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	/* Keep the whole entry clickable on the site and leave every part selectable on the canvas. */
	.features__card--linked {
		isolation: isolate;
		position: relative;
	}
	:global(:where(html:not([data-so-editing]))) :where(.features__card--linked) :global(a)::before {
		content: '';
		position: absolute;
		z-index: 1;
		inset: 0;
	}
	:where(.features__card--linked) :global(a:where(:focus-visible)) {
		outline: none;
	}
	.features__card--linked:where(:has(:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -2px;
	}
	@media (hover: hover) {
		:where(.features__card--linked:hover) .features__title {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
		:where(.features__title) :global(a:where(.features__title-link:hover)) {
			text-decoration-thickness: 2px;
		}
	}

	/* Single entries, short shelves and pictures in a narrow column. */
	.features__grid:where(:has(> :only-child)) {
		grid-template-columns: minmax(0, 1fr);
	}
	@container feature-grid (min-width: 42rem) {
		.features__grid:where(:has(> :nth-child(2):last-child)):where(:not(.features--layout-sticky-split *)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.features--layout-default) .features__grid:where(:has(> :nth-child(4):last-child)):where(:not(.features--cards-frames *)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container feature-grid (width < 18rem) {
		.features__grid:where(.features--cards-frames *) {
			grid-template-columns: minmax(0, 1fr);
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
