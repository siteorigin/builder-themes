<script>
	/**
	 * Services: ruled rows of a title and one line, not cards. One firm rule at the head, a hairline under each row; from
	 * desktop the mark, title and line share columns across the rows and the link ends each row. Two and four columns hang
	 * each item from its own rule; the pinned layout holds the heading in a rail beside the rows while they scroll. A picture
	 * uses a 3:2 frame. Icons use the quiet ink. On a line, the items stand along one measured
	 * line as dimensions do on a drawing, a tick at each, for stages that follow one another. With pictures, the line
	 * is the ground they stand on, running under all of them.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Services',
		heading = 'What we do',
		headingLevel = 'h2',
		lead = 'Small, considered projects for people who want to work with the person who designs them.',
		items = [],
		showIcons = true,
		so_editing,
		variant_tone = 'default',
		variant_fit = 'cover',
		variant_layout = 'default',
		so_text,
		so_eager = false,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	// What a picture needs to know about the width it is drawn at, by layout.
	const sizes = $derived(
		variant_layout === 'four-columns'
			? 'auto, (min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw'
			: variant_layout === 'two-columns'
				? 'auto, (min-width: 768px) 50vw, 100vw'
				: variant_layout === 'default'
					? 'auto, (min-width: 1024px) 112px, 100vw'
					: variant_layout === 'line'
						? 'auto, (min-width: 768px) 34vw, 100vw'
						: 'auto, (min-width: 1024px) 60vw, 100vw'
	);
	// A continuous baseline belongs under a complete run of pictures. Mixed rows keep their ticks above.
	const pictured = $derived(has(items) && items.every((item) => has(item.image)));
	const opening = $derived(so_eager && items?.find((item) => has(item.image)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// One level below the section, as the Builder writes it in the page outline.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--fit-${variant_fit}`, `features--layout-${variant_layout}`, so_editing && 'features--editing', so_o?.root, className]}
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
		{#if has(items)}
			<ul role="list" class={['features__grid', pictured && 'features__grid--pictured', so_o?.grid]}>
				{#each items as item (item.id)}
					<li class={['features__card', so_o?.card, so_oi?.[item.id]?.card]}>
						{#if has(item.image)}
							{@const width = item === opening ? sizes.replace(/^auto, /, '') : sizes}
							<div class={['features__frame', so_o?.imageFrame, so_oi?.[item.id]?.imageFrame]}>
								<SoImage image={item.image} eager={item === opening} sizes={variant_fit === 'contain' ? width : cropped(item.image, 3 / 2, width)} class={['features__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
							</div>
						{:else if showIcons && has(item.icon)}
							<SoIcon name={item.icon} class={['features__icon', so_o?.cardIcon]} />
						{/if}
						{#if has(item.title)}
							<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
						{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['features__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.features {
		container-type: inline-size;
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--features-quiet: var(--so-color-muted);
		--features-line: var(--so-color-border);
		--features-rule: var(--so-color-text);
		/* Words are read on the look's reading sheet, where it has one (the page's own ground otherwise). */
		background: var(--nested-ground, var(--so-color-sheet, var(--so-color-background)));
		color: var(--so-color-text);
	}
	.features:where(.features--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.features:where(.features--tone-inverse) {
		--features-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--features-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--features-rule: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.features__inner {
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
		min-width: 0;
	}
	.features__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--features-quiet);
	}
	.features__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.features__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--features-quiet);
	}

	/* The list: ruled rows, not cards. One firm rule at the head, a hairline under each row. */
	.features__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border-block-start: 1px solid var(--features-rule);
		min-width: 0;
		/* Nothing shows it in one column; an owner's two on a phone need it. */
		column-gap: var(--so-grid-gutter);
	}
	.features__card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--features-line);
		min-width: 0;
	}
	/* The mark: a small icon in the quiet ink, or a picture whole in a 3:2 slot. */
	:where(.features__card) :global(.features__icon) {
		width: 1.5em;
		height: 1.5em;
		color: var(--features-quiet);
	}
	/* The frame holds the shape and the picture takes it, so a height set on the picture itself still sizes both. */
	.features__frame {
		overflow: clip;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		width: 100%;
		height: max-content;
		aspect-ratio: 3 / 2;
		margin-block-end: var(--so-space-xs);
	}
	:where(.features__frame) :global(.features__image) {
		display: block;
		width: 100%;
		aspect-ratio: inherit;
		object-fit: cover;
	}
	:where(.features--fit-contain .features__frame) :global(.features__image) {
		object-fit: contain;
		background: var(--so-color-mat, var(--so-color-surface-alt));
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
		max-width: 32em;
		color: var(--features-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* A text link keeps a 44px target and gives the room back with a negative margin, so rows keep their rhythm. */
	:where(.features__card) :global(.features__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		margin-block: 0 calc(-1 * var(--so-space-xs));
	}

	/* Rows, from desktop: the mark, the title and the one line on a single row, their columns shared by every row
	   (each row takes the list's columns as its own), the link at the end. */
	@container (min-width: 58rem) {
		:where(.features--layout-default) .features__grid {
			grid-template-columns: auto minmax(0, 4fr) minmax(0, 6fr) fit-content(28%);
		}
		:where(.features--layout-default) .features__card {
			display: grid;
			grid-template-columns: subgrid;
			grid-column: 1 / -1;
			align-items: baseline;
			column-gap: 0;
		}
		:where(.features--layout-default) :global(.features__icon),
		:where(.features--layout-default) .features__frame {
			align-self: start;
			margin-block-end: 0;
			margin-inline-end: var(--so-grid-gutter);
		}
		:where(.features--layout-default) .features__frame {
			width: 7rem;
		}
		:where(.features--layout-default) .features__title,
		:where(.features--layout-default) .features__text {
			padding-inline-end: var(--so-grid-gutter);
		}
		/* Each part keeps its own column, so a row without a mark, a line or a link leaves that column empty rather
		   than shifting its other parts into the wrong ones. */
		:where(.features--layout-default) :global(.features__icon),
		:where(.features--layout-default) .features__frame {
			grid-column: 1;
		}
		:where(.features--layout-default) .features__title {
			grid-column: 2;
		}
		:where(.features--layout-default) .features__text {
			grid-column: 3;
		}
		:where(.features--layout-default) :global(.features__link) {
			grid-column: 4;
			justify-self: end;
		}
	}

	/* Two and four columns: each item hangs from its own hairline, so the columns read as short separate lists. */
	@container (min-width: 42rem) {
		:where(.features--layout-two-columns, .features--layout-four-columns) .features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			border-block-start: 0;
		}
		:where(.features--layout-two-columns, .features--layout-four-columns) .features__card {
			border-block-start: 1px solid var(--features-line);
			border-block-end: 0;
		}
	}
	@container (min-width: 58rem) {
		:where(.features--layout-four-columns) .features__grid:where(:has(.features__card:nth-child(3))) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	:where(.features--layout-two-columns, .features--layout-four-columns) .features__card:where(:only-child) {
		grid-column: 1 / -1;
		max-width: var(--so-container-reading);
	}

	/* The heading pinned beside the list: the heading takes its share of the site grid's columns and stays in view
	   while the rows scroll. The Container's split is how many of twelve columns that is. */
	.features__inner {
		--features-split: 5;
	}
	@container (min-width: 58rem) {
		:where(.features--layout-sticky-split) .features__inner:where(:has(.features__intro):has(.features__grid)) {
			--features-columns: max(2, var(--so-grid-columns));
			--features-span: round(max(1, min(var(--features-columns) - 1, var(--features-columns) * var(--features-split) / 12)), 1);
			--features-line-at: calc(var(--features-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--features-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.features--layout-sticky-split) .features__intro:where(:not(:only-child)) {
			grid-row: 1;
			grid-column: 1 / var(--features-line-at);
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.features--layout-sticky-split) .features__grid:where(:not(:only-child)) {
			grid-row: 1;
			grid-column: var(--features-line-at) / -1;
		}
	}

	/* On a line: one long rule with a tick where each stage begins and where the last one ends, as a drawing is
	   dimensioned. On a phone the line runs down the page. */
	.features__grid:where(.features--layout-line *) {
		gap: 0;
		border-block-start: 0;
	}
	.features__card:where(.features--layout-line *) {
		position: relative;
		padding-block: 0 var(--so-space-xl);
		padding-inline-start: var(--so-space-lg);
		border-block-end: 0;
		border-inline-start: 1px solid var(--features-rule);
	}
	.features__card:where(.features--layout-line *)::before,
	.features__card:where(.features--layout-line *):where(:last-child)::after {
		content: '';
		position: absolute;
		inset-inline-start: -0.5rem;
		inset-block-start: 0;
		width: 1rem;
		height: 1px;
		background: var(--features-rule);
		rotate: -45deg;
	}
	.features__card:where(.features--layout-line *):where(:last-child)::after {
		inset-block: auto 0;
	}
	@container (min-width: 42rem) {
		.features__grid:where(.features--layout-line *) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
			row-gap: var(--so-space-2xl);
		}
		.features__card:where(.features--layout-line *) {
			padding-block: var(--so-space-xl) 0;
			padding-inline: 0 var(--so-space-lg);
			border-inline-start: 0;
			border-block-start: 1px solid var(--features-rule);
		}
		.features__card:where(.features--layout-line *)::before,
		.features__card:where(.features--layout-line *):where(:last-child)::after {
			inset-block: -0.75rem auto;
			inset-inline-start: 0;
			width: 1px;
			height: 1.5rem;
			rotate: 45deg;
		}
		.features__card:where(.features--layout-line *):where(:last-child)::after {
			inset-inline: auto 0;
		}
	}

	/* With pictures, the line is the ground they stand on: it runs under them, edge to edge, and the words follow. */
	.features__card:where(.features--layout-line .features__grid--pictured *) {
		padding: 0 0 var(--so-space-xl);
		border: 0;
	}
	.features__card:where(.features--layout-line .features__grid--pictured *)::before,
	.features__card:where(.features--layout-line .features__grid--pictured *)::after {
		content: none;
	}
	.features__frame:where(.features--layout-line .features__grid--pictured *) {
		margin-block-end: var(--so-space-sm);
		border-block-end: 2px solid var(--features-rule);
	}
	@container (min-width: 42rem) {
		.features__card:where(.features--layout-line .features__grid--pictured *) {
			padding-block-end: 0;
		}
		:where(.features--layout-line .features__grid--pictured .features__card > :not(.features__frame)) {
			padding-inline-end: var(--so-space-lg);
		}
	}
	/* A cleared entry and a button without a destination leave no dividers on the published page. */
	:where(.features:not(.features--editing)) .features__card:where(:not(:has(.features__frame, .features__title, .features__text, :global(.features__link)))),
	:where(.features:not(.features--editing)) .features__grid:where(:not(:has(.features__frame, .features__title, .features__text, :global(.features__link)))),
	.features:where(:not(.features--editing):not(:has(.features__intro, .features__frame, .features__title, .features__text, :global(.features__link)))) {
		display: none;
	}
</style>
