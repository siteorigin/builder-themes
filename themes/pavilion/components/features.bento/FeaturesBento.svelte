<script>
	/**
	 * Feature bento: one ruled panel with a featured cell (a picture over its text, or a typographic cell on a dark
	 * ground when it has no picture) beside a two-column set of ruled text cells, each with a title, a description,
	 * an optional text link and an optional picture. The featured cell leads the list, and sits at the start or the
	 * end side on wide screens, beside two rows of text cells at most; any more run four across beneath it, a last row
	 * that does not fill the panel sharing it equally. Tablets put
	 * it across the top; a phone stacks everything as ruled rows.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A busy building',
		headingLevel = 'h2',
		lead = 'Come in for a cup of tea and see what’s on at Millbrook Community Hall this week.',
		includeFeatured = true,
		featured = {
			title: 'The community café',
			description: 'Take a seat by the window on weekday mornings. There’s tea in the pot and a volunteer at the counter if you’d like a chat.',
			image: { src: null, alt: '' },
			linkLabel: '',
			link: null
		},
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();

	// Count only published cells when sharing the last row. In Edit, empty items stay available to fill.
	const visible = (item) => !!so_editing || has(item.title) || has(item.description) || has(item.image) || (has(item.linkLabel) && has(item.link));
	const cards = $derived((items ?? []).filter(visible));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * The featured cell is left off the published page when its title, text, link and picture are all cleared; the
	 * editor keeps it, to be filled. Without it the text cells run four across from the top.
	 */
	/** A link shows only with both its words and somewhere to go: a label whose link was cleared is left out. */
	const featuredLink = $derived(has(featured?.linkLabel) && has(featured?.link));
	const hasFeatured = $derived(has(featured?.title) || has(featured?.description) || featuredLink || has(featured?.image));
	const showFeatured = $derived(includeFeatured && (hasFeatured || !!so_editing));
	/** A section with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasIntro || showFeatured || cards.length > 0 || !!so_editing);
	/**
	 * How many text cells sit beside the featured one on wide screens: two rows of two, or one row when there are five,
	 * so the other three share a row beneath rather than one of them running alone across the panel.
	 */
	const besideCount = (n) => (n === 5 ? 2 : 4);
	const isBeside = (i, n) => showFeatured && i < besideCount(n);
	/** The rows of text cells beside the featured one on wide screens, two cells to a row. */
	const cardRows = $derived(Math.min(besideCount(cards.length) / 2, Math.max(1, Math.ceil(cards.length / 2))));
	/**
	 * How many of the twelve wide-screen tracks a text cell takes. The first four (two of five) sit two to a row beside
	 * the featured cell (three tracks each, the featured cell taking the other six), the rest four to a row beneath it. A cell left
	 * alone beside the featured one widens to fill its row; beneath, a last row that does not fill the panel shares it
	 * equally (three a third each, two half each), and one left over turns the last five cells into a row of three and
	 * a pair rather than one cell stretched across the panel. A single cell beneath stays across the row.
	 */
	const wideSpan = (i, n) => {
		const beside = showFeatured ? besideCount(n) : 0;
		if (i < beside) return i === n - 1 && i % 2 === 0 ? 6 : 3;
		const rest = n - beside;
		const lastRow = rest % 4 || 4;
		const j = i - beside;
		if (lastRow === 1 && rest > 1) {
			if (j >= rest - 2) return 6;
			return j >= rest - 5 ? 4 : 3;
		}
		if (j < rest - lastRow) return 3;
		return 12 / lastRow;
	};
	/**
	 * Each card's title sits one level below the section's heading (Heading 6 at most), or at the heading's own level
	 * when the section has no heading, so the outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if shown}
<section
	class={['bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['bento__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['bento__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['bento__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if showFeatured || cards.length > 0}
			<ul role="list" class={['bento__grid', !showFeatured && 'bento__grid--plain', (cards.length + Number(showFeatured) === 1) && 'bento__grid--single', so_o?.grid]} style:--bento-rows={cardRows}>
				{#if showFeatured}
					<li class={['bento__featured', !has(featured?.image) && 'bento__featured--type', so_o?.featured]}>
						{#if has(featured?.title) || has(featured?.description) || featuredLink}
							<div class={['bento__body', so_o?.featuredBody]}>
								{#if has(featured?.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('featured.title')} class={['bento__title', so_o?.featuredTitle]}>{featured.title}</svelte:element>{/if}
								{#if has(featured?.description)}<p data-so-text={so_text?.('featured.description')} class={['bento__text', so_o?.featuredText]}>{@render prose(featured.description)}</p>{/if}
								{#if featuredLink}
									<SoLink data-so-text={so_text?.('featured.linkLabel')} link={featured.link} appearance="text" class={['bento__link', so_o?.featuredLink]}>{featured.linkLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if has(featured?.image)}
							<div class="bento__featured-frame">
								<SoImage image={featured.image} eager={so_eager} sizes="auto, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
							</div>
						{/if}
					</li>
				{/if}
				{#each items as item (item.id)}
					{#if visible(item)}
						{@const i = cards.indexOf(item)}
						<li class={['bento__card', `bento__card--span-${wideSpan(i, cards.length)}`, isBeside(i, cards.length) && 'bento__card--beside', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if so_editing || has(item.title) || has(item.description) || (has(item.linkLabel) && has(item.link))}
								<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
									{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>{/if}
									{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
									{#if has(item.linkLabel) && has(item.link)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['bento__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if has(item.image)}
								<div class="bento__card-frame">
									<SoImage image={item.image} sizes="auto, 100vw" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								</div>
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
	/* The band, and the panel's lines (the 1px gaps between cells) and cells, opaque on every tone. */
	.bento {
		align-content: center;
		--bento-cell: var(--so-color-surface);
		--bento-rule: var(--so-color-border);
		--bento-label: var(--so-surface-ink, var(--so-color-brand));
		/* The typographic featured cell: a dark ground of its own on a light band, a lifted one on a dark band. */
		--bento-type-ground: var(--so-color-inverse);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.bento:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.bento:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--bento-cell: color-mix(in srgb, var(--so-color-on-inverse) 5%, var(--so-color-inverse));
		--bento-rule: color-mix(in srgb, var(--so-color-on-inverse) 20%, var(--so-color-inverse));
		--bento-label: var(--so-color-accent);
		--bento-type-ground: color-mix(in srgb, var(--so-color-on-inverse) 13%, var(--so-color-inverse));
	}

	.bento__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The eyebrow close over the heading, the lead a step further, as the theme's other section intros. */
	.bento__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 44em;
	}
	.bento__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--bento-label);
	}
	.bento__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		max-width: 22em;
	}
	.bento__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.bento__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:where(.bento--tone-inverse) .bento__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/* One panel: the featured cell and the text cells, ruled by the gaps between them. */
	.bento__grid {
		--bento-featured-share: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1px;
		background: var(--bento-rule);
		border: 1px solid var(--bento-rule);
		border-radius: var(--so-radius-md);
		overflow: hidden;
		min-width: 0;
	}
	.bento__featured,
	.bento__card {
		display: flex;
		flex-direction: column;
		min-width: 0;
		background: var(--bento-cell);
	}
	.bento__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		flex: 1;
		padding: var(--so-space-lg);
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.bento__text {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--so-color-muted);
		max-width: 32em;
	}
	:where(.bento--tone-inverse) .bento__text {
		color: var(--so-color-on-inverse);
	}
	/* The text link follows its own copy a step after it, as in the featured cell, so a short cell beside a long one
	   never leaves its link stranded at the foot of the row; the cells stay level, any spare height below. */
	:where(.bento__body) :global(.bento__link) {
		min-height: 44px;
		padding-block: var(--so-space-xs);
		margin-block-end: calc(-1 * var(--so-space-xs));
	}

	/* Pictures run to the cell's edges, above the text. */
	.bento__featured-frame,
	.bento__card-frame {
		order: -1;
		overflow: hidden;
	}
	:where(.bento__featured) :global(.bento__featured-image),
	:where(.bento__card) :global(.bento__card-image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.bento__card) :global(.bento__card-image) {
		aspect-ratio: 16 / 9;
	}
	:where(.bento__card) :global(.bento__card-image:where(.so-img--placeholder)) {
		min-height: 0;
		border: 0;
		border-block-end: 1px solid var(--bento-rule);
		background: var(--so-color-surface-alt);
		color: var(--so-color-muted);
	}
	/* On the dark ground the frame is a step lighter than its cell, never a pale box on it. */
	:where(.bento--tone-inverse .bento__card) :global(.bento__card-image:where(.so-img--placeholder)) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}

	/* The typographic featured cell: no picture, so the statement itself is the cell. Its links and focus follow the dark ground. */
	.bento__featured:where(.bento__featured--type) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: var(--so-color-on-inverse);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		background: var(--bento-type-ground);
		color: var(--so-color-on-inverse);
	}
	/* The statement reads from the top of the cell with its link a step after its words (as every cell's link), so a
	   cell that runs beside two tall rows never holds a block of empty dark ground between the copy and its link. */
	:where(.bento__featured--type) .bento__body {
		padding: var(--so-space-lg);
	}
	:where(.bento__featured--type) .bento__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	:where(.bento__featured--type) .bento__text {
		color: var(--so-color-on-inverse);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	/* From 640px the text cells go two to a row, and a last one alone in its row takes the whole row. The featured
	   cell runs across the top. */
	@media (min-width: 640px) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.bento__featured {
			grid-column: 1 / -1;
		}
		.bento__card:where(:last-child:nth-child(even)) {
			grid-column: span 2;
		}
		/* No featured cell: the text cells start the list, so the one left alone is an odd one. */
		:where(.bento__grid--plain) .bento__card:where(:last-child:nth-child(even)) {
			grid-column: auto;
		}
		:where(.bento__grid--plain) .bento__card:where(:last-child:nth-child(odd)) {
			grid-column: span 2;
		}
		.bento__body {
			padding: var(--so-space-xl);
		}
		:where(.bento__featured--type) .bento__body {
			padding: var(--so-space-xl);
		}
		:where(.bento__featured) :global(.bento__featured-image) {
			aspect-ratio: 16 / 9;
		}
	}

	/*
	 * Wide: twelve tracks, so a last row of any length can share the panel equally, each of them halved where the
	 * featured cell takes an odd share, so the two cells beside it can halve what it leaves. The featured cell takes the panel's share and every
	 * row beside it; the text cells beneath take a quarter each unless their row is shared (wideSpan, above).
	 */
	@media (min-width: 1024px) {
		.bento__grid {
			--bento-parts: calc(1 + mod(var(--bento-featured-share), 2));
			--bento-line: calc(var(--bento-parts) * var(--bento-featured-share) + 1);
			grid-template-columns: repeat(calc(12 * var(--bento-parts)), minmax(0, 1fr));
		}
		.bento__featured {
			grid-column: 1 / var(--bento-line);
			grid-row: 1 / span var(--bento-rows);
		}
		:where(.bento--layout-featured-end) .bento__featured {
			grid-column: calc(12 * var(--bento-parts) + 2 - var(--bento-line)) / -1;
		}
		.bento__card {
			grid-column: span calc(3 * var(--bento-parts));
		}
		.bento__card:where(.bento__card--span-4) {
			grid-column: span calc(4 * var(--bento-parts));
		}
		.bento__card:where(.bento__card--span-6) {
			grid-column: span calc(6 * var(--bento-parts));
		}
		.bento__card:where(.bento__card--beside) {
			grid-column: span calc(var(--bento-parts) * (12 - var(--bento-featured-share)) / 2);
		}
		.bento__card:where(.bento__card--beside.bento__card--span-6) {
			grid-column: span calc(var(--bento-parts) * (12 - var(--bento-featured-share)));
		}
		.bento__card:where(.bento__card--span-12) {
			grid-column: 1 / -1;
		}
		/* The picture fills whatever height the rows beside it give, cropped, from a floor of its own; it takes only
		   its minimum height into the row sizing, so a tall picture never stretches the rows. */
		:where(.bento__featured) :global(.bento__featured-image) {
			aspect-ratio: auto;
			height: 100%;
			min-height: 18rem;
			contain: size;
		}
		.bento__featured-frame {
			display: grid;
			flex: 1 0 auto;
		}
		/* Beside a picture the words take their own height, so the picture has all the rest of the cell. */
		:where(.bento__featured:not(.bento__featured--type)) .bento__body {
			flex: 0 0 auto;
			padding: var(--so-space-xl);
		}
		:where(.bento__featured--type) .bento__body {
			padding: var(--so-space-2xl);
		}
	}

	/* A feature by itself still fills its panel. A lone standard card shares that measure. */
	.bento__grid:where(.bento__grid--single) {
		max-width: var(--so-container-reading);
		width: 100%;
	}
	:where(.bento__grid--single) .bento__featured {
		grid-column: 1 / -1;
	}
</style>
