<script>
	/**
	 * FAQ: a short heading in a rail at the start, from desktop up, beside a ruled list of rows that each open to their
	 * formatted text (questions and answers, a syllabus, an itinerary). Each row is a native disclosure (`details` and
	 * `summary`), so it opens with the keyboard and reads correctly without any script. A hairline-drawn plus at the row's
	 * end becomes a minus while it is open.
	 *
	 * Three more arrangements. Beside a picture, an upright plate stands at the start and the heading and its rows beside
	 * it. Open columns and Wall labels show every answer, so nothing has to be opened: columns set short answers side by
	 * side under one rule, as notes are set on a drawing; labels set each on a card, two to a row, as beside a work.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Questions',
		headingLevel = 'h2',
		lead = 'For questions about your own project, write to the studio.',
		items,
		openFirst = false,
		singleOpen = false,
		structuredData = true,
		image = { src: null, alt: '' },
		imageFit = 'cover',
		caption = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_eager = false,
		so_editing,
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

	const shape = $derived(Number(image?.width) > 0 && Number(image?.height) > 0 ? image.width / image.height : 0.8);
	const group = $props.id();
	const complete = (item) => has(item.question) && has(item.answer);
	const first = $derived(items?.find(complete));
	const open = $derived(variant_layout === 'columns' || variant_layout === 'labels');
	const hasPicture = $derived(variant_layout === 'picture' && (has(image) || so_editing === true));
	// A cleared heading leaves its level to the items. Only the page title can be Heading 1.
	const sectionLevel = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${has(heading) ? Math.min(sectionLevel + 1, 6) : Math.max(sectionLevel, 2)}`);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, so_editing && 'faq--editing', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['faq__inner', hasPicture && 'faq__inner--picture', so_o?.container]}>
		{#if hasPicture}
			<figure class={['faq__picture', imageFit === 'contain' && 'faq__picture--whole', so_o?.picture]} style:--faq-shape={shape}>
				<div class="faq__frame">
					<SoImage {image} eager={so_eager} sizes={imageFit === 'contain' ? '(min-width: 1024px) 50vw, 100vw' : `${cropped(image, 4 / 5, '(min-width: 1024px) 50vw')}, ${cropped(image, 4 / 3, '100vw')}`} class={['faq__image', so_o?.image]} />
				</div>
				{#if has(image) && has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['faq__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		{/if}
		{#if hasIntro}
			<div class={['faq__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['faq__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['faq__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['faq__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if first}
			<div class={['faq__list', so_o?.list]}>
				{#each items as item (item.id)}
					{#if complete(item)}
						{#if open}
						<div class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
							<svelte:element this={itemHeading} data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</svelte:element>
							<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
								<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
							</div>
						</div>
						{:else}
						<details name={singleOpen ? group : undefined} open={openFirst && item.id === first.id} class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
							<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
								<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
								<span class="faq__toggle-icon" aria-hidden="true"></span>
							</summary>
							<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
								<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
							</div>
						</details>
						{/if}
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	.faq {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--faq-rule: var(--so-color-border);
		--faq-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* Words are read on the look's reading sheet, where it has one (the page's own ground otherwise). */
		background: var(--nested-ground, var(--so-color-sheet, var(--so-color-background)));
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.faq:where(.faq--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.faq:where(.faq--tone-inverse) {
		--faq-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--faq-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.faq:where(:not(.faq--editing):not(:has(.faq__intro, .faq__picture, .faq__list))) {
		display: none;
	}

	/* The Container part. Its split is how many of twelve columns the heading takes beside the questions from desktop
	   up. */
	.faq__inner {
		--faq-split: 4;
		--faq-picture-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* A short heading with its line beneath: a rail at the start from desktop up, above the list below. */
	.faq__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.faq__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--faq-muted);
	}
	.faq__heading {
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.faq__lead {
		max-width: 22em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--faq-muted);
	}

	/* Rows under one hairline, each ruled off below: rows, not boxes. */
	/* How far the labels hang from one another, as a percentage of their full step. */
	.faq__list {
		--faq-label-step: 100;
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid var(--faq-rule);
	}
	.faq__item {
		border-block-end: 1px solid var(--faq-rule);
	}
	.faq__summary {
		display: flex;
		min-height: 44px;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-lg);
		cursor: pointer;
		list-style: none;
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	.faq__question {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* A plus drawn from two hairlines, one line of the question tall so it stays level with the question's first line
	   however it wraps. Open, the upright one closes and it reads as a minus. */
	.faq__toggle-icon {
		position: relative;
		flex: none;
		width: 0.875rem;
		height: 1lh;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--faq-muted);
	}
	.faq__toggle-icon::before,
	.faq__toggle-icon::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		inset-block-start: 50%;
		height: 1px;
		background: currentColor;
	}
	.faq__toggle-icon::after {
		transform: rotate(90deg);
	}
	:where(.faq__item[open]) .faq__toggle-icon::after {
		transform: rotate(90deg) scaleX(0);
	}
	@media (prefers-reduced-motion: no-preference) {
		.faq__toggle-icon::after {
			transition: transform 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* Hover only where a click lands: the row's glyph takes the text's own colour. */
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__toggle-icon {
			color: inherit;
		}
	}
	/* An open row hands the answer the question's lower padding, so the answer sits close under its question. */
	:where(.faq__item[open]) > .faq__summary {
		padding-block-end: var(--so-space-xs);
	}
	.faq__answer {
		max-width: 34em;
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--faq-muted);
	}

	/* From desktop the heading takes its share of twelve beside the questions, which take the rest. */
	@media (min-width: 1024px) {
		.faq__inner {
			flex-direction: row;
			align-items: start;
			gap: var(--so-grid-gutter);
		}
		.faq__intro {
			flex: var(--faq-split) 1 0;
			min-width: 0;
		}
		.faq__list {
			flex: calc(12 - var(--faq-split)) 1 0;
			min-width: 0;
		}
	}

	/* The picture: an upright plate, its caption under it. On a phone and a tablet it follows the heading's width. */
	.faq__picture {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	:where(.faq__picture) :global(.faq__image) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	.faq__frame {
		overflow: clip;
	}
	.faq__picture:where(.faq__picture--whole) {
		width: min(100%, max(12rem, calc(var(--faq-shape) * 76svh)));
		margin-inline: auto;
	}
	:where(.faq__picture--whole) :global(.faq__image) {
		aspect-ratio: var(--faq-shape);
		max-height: 76svh;
		object-fit: contain;
		object-position: center;
		background-color: var(--so-color-mat, var(--so-color-surface-alt));
	}
	.faq__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--faq-muted);
	}

	/* Every answer open: no toggle, the question a title and its answer under it. */
	:where(.faq--layout-columns, .faq--layout-labels) .faq__answer {
		margin-block: var(--so-space-sm) 0;
	}
	:where(.faq--layout-columns, .faq--layout-labels) .faq__question {
		text-wrap: balance;
	}
	.faq__list:where(.faq--layout-columns *, .faq--layout-labels *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg) var(--so-grid-gutter);
		border-block-start: 0;
	}
	.faq__item:where(.faq--layout-columns *) {
		padding-block-start: var(--so-space-md);
		border-block: 1px solid currentColor;
		border-block-end: 0;
	}
	.faq__item:where(.faq--layout-labels *) {
		padding: var(--so-space-lg);
		border: 0;
		background: var(--so-color-surface);
	}
	.faq__item:where(.faq--layout-labels.faq--tone-inverse *) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
	}
	@media (min-width: 768px) {
		.faq__list:where(.faq--layout-columns *) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
		}
		.faq__list:where(.faq--layout-labels *):where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.faq__inner:where(.faq--layout-columns *) {
			flex-direction: column;
			gap: var(--so-space-lg);
		}
		.faq__intro:where(.faq--layout-columns *),
		.faq__list:where(.faq--layout-columns *) {
			flex: none;
			width: 100%;
		}
		/* Let the taller label set each row first. Lowering a column afterwards leaves the
		   same gap between its labels, even when a neighbouring answer is twice as long. */
		.faq__list:where(.faq--layout-labels *):where(:has(> :nth-child(2))) {
			--faq-drop: calc(var(--so-space-2xl) * var(--faq-label-step) / 100);
			align-items: start;
			padding-block-end: var(--faq-drop);
		}
		.faq__item:where(.faq--layout-labels *):where(:nth-child(even)) {
			position: relative;
			inset-block-start: var(--faq-drop);
		}
		/* Beside a picture: the plate on five columns, the heading and its rows on the other seven, the plate held in
		   view while a longer list passes it. */
		.faq__inner:where(.faq__inner--picture) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--faq-picture-split) / 12) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-2xl);
			row-gap: var(--so-space-lg);
		}
		.faq__picture {
			grid-row: 1 / span 2;
			position: sticky;
			inset-block-start: var(--so-space-lg);
		}
		:where(.faq__picture:not(.faq__picture--whole)) :global(.faq__image) {
			aspect-ratio: 4 / 5;
		}
		.faq__intro:where(.faq__inner--picture *),
		.faq__list:where(.faq__inner--picture *) {
			grid-column: 2;
		}
	}
</style>
