<script>
	/** Place pictures in reading order, alternating or on one side of the site's grid. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'From the first visit to the last cushion',
		headingLevel = 'h2',
		lead = 'Most projects take six to ten weeks from the first meeting to final drawings. This is what happens along the way.',
		items = [],
		variant_tone = 'default',
		variant_shape = 'default',
		variant_layout = 'default',
		pictureFrame = 'default',
		pictureFirst = false,
		linkStyle = 'text',
		so_editing = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each row's title sits one level below the section's heading (Heading 6 at most), so the page's outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	function alignment(side) {
		if (variant_layout === 'default') return side || 'auto';
		return variant_layout === 'alternate' ? 'auto' : variant_layout;
	}

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'alternating', 'so-section', `alternating--tone-${variant_tone}`, `alternating--shape-${variant_shape}`,
		`alternating--layout-${variant_layout}`, `alternating--mount-${pictureFrame}`, pictureFirst && 'alternating--picture-first',
		headingLevel === 'h1' && 'alternating--opening', !so_editing && 'alternating--site', so_o?.root, className
	]}
	hidden={!so_editing && !hasIntro && !has(items)}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['alternating__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['alternating__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="alternating__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['alternating__rows', so_o?.rows]}>
				{#each items as item (item.id)}
					{#if so_editing || has(item.image) || has(item.title) || has(item.eyebrow) || has(item.text) || (has(item.linkLabel) && has(item.link))}
						<li class={[
							'alternating__row',
							`alternating__row--frame-${alignment(item.side)}`,
							so_o?.row, so_oi?.[item.id]?.row
						]}>
							{#if has(item.title) || has(item.eyebrow) || has(item.text) || (has(item.linkLabel) && (has(item.link) || so_editing))}
								<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]} data-measure-role="section-copy">
									{#if has(item.eyebrow)}
										<p data-so-text={so_text?.('items.eyebrow', item.id)} class={['alternating__row-eyebrow', so_o?.rowEyebrow, so_oi?.[item.id]?.rowEyebrow]}>{item.eyebrow}</p>
									{/if}
									{#if has(item.title)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
									{/if}
									{#if has(item.text)}
										<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>
									{/if}
									{#if has(item.linkLabel) && (has(item.link) || so_editing)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance={linkStyle} class={['alternating__link', so_o?.rowLink, so_oi?.[item.id]?.rowLink]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if has(item.image) || so_editing}
								<figure class={['alternating__frame', so_o?.rowFrame, so_oi?.[item.id]?.rowFrame]}>
									<div class="alternating__crop">
										<SoImage image={item.image} sizes="auto, (min-width: 1024px) 700px, 100vw" fallbackAlt=""
											class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
									</div>
									{#if has(item.caption)}
										<figcaption class={['alternating__caption', so_o?.rowCaption, so_oi?.[item.id]?.rowCaption]} data-so-text={so_text?.('items.caption', item.id)}>{item.caption}</figcaption>
									{/if}
								</figure>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.alternating {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.alternating:where(.alternating--tone-muted) {
		--alternating-mat: var(--so-color-mat-soft, var(--so-color-mat, var(--so-color-surface-alt)));
		background: var(--so-color-surface-alt);
	}
	.alternating:where(.alternating--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.alternating:where(.alternating--site:not(:has(.alternating__intro, .alternating__row))),
	.alternating__rows:where(:empty) {
		display: none;
	}
	.alternating__inner {
		container: sequence / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* Opening a page, the first picture comes up close under the title. */
	:where(.alternating--opening) .alternating__inner {
		gap: var(--so-space-xl);
	}

	.alternating__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.alternating__eyebrow,
	.alternating__row-eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.alternating--tone-inverse) .alternating__eyebrow,
	:where(.alternating--tone-inverse) .alternating__row-eyebrow {
		color: var(--so-color-accent);
	}
	/* A section's title, set as every other section's is: the page title's size belongs to the page's introduction. */
	.alternating__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.alternating__lead {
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
	:where(.alternating--tone-inverse) .alternating__lead {
		color: var(--so-color-on-inverse);
	}

	/* The Rows part. Its split is how many of twelve columns each row's copy takes beside its picture from desktop up. */
	.alternating__rows {
		--alternating-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
	}
	.alternating__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		row-gap: var(--so-space-xl);
	}

	.alternating__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.alternating__row-eyebrow {
		margin-block-end: var(--so-space-xs);
	}
	.alternating__title {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.alternating__text {
		margin-block-start: var(--so-space-md);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		white-space: pre-line;
	}
	:where(.alternating--tone-inverse) .alternating__text {
		color: var(--so-color-on-inverse);
	}
	:where(.alternating__copy) :global(.alternating__link) {
		justify-content: start;
		width: fit-content;
		max-width: 100%;
		min-height: 44px;
		margin-block-start: var(--so-space-md);
		text-align: start;
	}

	/* Mount the first actual photograph. A text-only introduction or an
	   omitted row cannot take its place. The crop clips zooms before the credit. */
	.alternating__frame {
		min-width: 0;
	}
	:where(.alternating--mount-default) .alternating__frame:where(.alternating__row:nth-child(1 of :has(.alternating__frame)) > *),
	:where(.alternating--mount-all) .alternating__frame {
		padding: var(--so-space-mat, var(--so-space-xl));
		border: var(--so-border-mat, 0 solid transparent);
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: var(--alternating-mat, var(--so-color-mat, var(--so-color-surface-alt)));
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
		color: var(--so-color-text);
	}
	.alternating__crop {
		overflow: hidden;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		background: color-mix(in srgb, currentColor 4%, transparent);
	}
	:where(.alternating__crop) :global(.alternating__picture) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.alternating--shape-square .alternating__crop) :global(.alternating__picture) {
		aspect-ratio: 1;
	}
	:where(.alternating--shape-wide .alternating__crop) :global(.alternating__picture) {
		aspect-ratio: 16 / 9;
	}
	:where(.alternating--shape-portrait .alternating__crop) :global(.alternating__picture) {
		aspect-ratio: 4 / 5;
	}
	:where(.alternating--shape-natural .alternating__crop) :global(.alternating__picture) {
		aspect-ratio: auto;
		object-fit: contain;
	}
	.alternating__caption {
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	@media (min-width: 768px) {
		.alternating__rows {
			gap: var(--so-space-section);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.alternating__row {
			row-gap: var(--so-space-xl);
		}
	}

	/* From desktop the row lies on the site's grid: the copy takes its share of twelve of its columns (five by default)
	   and the picture the rest, on the side the row chose, a grid gutter apart, so both edges fall on the page's grid
	   lines. The copy's share is rounded once to whole columns, never all of them, and the picture takes the rest
	   beside it, so on any column count the two fill one row (a one-column site splits in halves). */
	@media (min-width: 1024px) {
		.alternating__lead {
			margin-block-start: var(--so-space-md);
		}
		.alternating__row {
			--alternating-columns: max(2, var(--so-grid-columns));
			--alternating-span: round(max(1, min(var(--alternating-columns) - 1, var(--alternating-columns) * var(--alternating-split) / 12)), 1);
			--alternating-line: calc(var(--alternating-span) + 1);
			grid-template-columns: repeat(var(--alternating-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		/* Count only the rows with a picture. Omitting one must not put its neighbours on the same side. */
		.alternating__row:where(.alternating__row--frame-auto:nth-child(even of :has(.alternating__frame))),
		.alternating__row:where(.alternating__row--frame-start) {
			--alternating-line: calc(var(--alternating-columns) - var(--alternating-span) + 1);
		}
		.alternating__copy {
			grid-column: 1 / var(--alternating-line);
		}
		.alternating__frame {
			grid-column: var(--alternating-line) / -1;
		}
		:where(.alternating__row--frame-auto:nth-child(even of :has(.alternating__frame))) > .alternating__frame,
		:where(.alternating__row--frame-start) > .alternating__frame {
			order: -1;
			grid-column: 1 / var(--alternating-line);
		}
		:where(.alternating__row--frame-auto:nth-child(even of :has(.alternating__frame))) > .alternating__copy,
		:where(.alternating__row--frame-start) > .alternating__copy {
			grid-column: var(--alternating-line) / -1;
		}
		/* The words stand a step further off the picture than a grid gutter. */
		.alternating__copy:where(.alternating__row--frame-auto:nth-child(even of :has(.alternating__frame)) > *),
		.alternating__copy:where(.alternating__row--frame-start > *) {
			padding-inline-start: var(--so-space-xl);
		}
	}

	/* A row with no picture is a ruled entry: from desktop its title to the start, its words beside it. */
	.alternating__row:where(:not(:has(.alternating__frame))) {
		--alternating-line: calc(var(--alternating-span) + 1);
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.alternating__rows:where(:not(:has(.alternating__frame))) {
		gap: var(--so-space-2xl);
	}
	@media (min-width: 1024px) {
		.alternating__copy:where(:only-child) {
			padding-inline: 0;
			display: grid;
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			grid-template-rows: auto auto 1fr;
		}
		:where(.alternating__copy:only-child) .alternating__row-eyebrow {
			grid-area: 1 / 1 / 2 / -1;
		}
		:where(.alternating__copy:only-child) .alternating__title {
			grid-area: 2 / 1 / 4 / var(--alternating-line);
			padding-inline-end: var(--so-space-xl);
		}
		:where(.alternating__copy:only-child) .alternating__text {
			grid-area: 2 / var(--alternating-line) / 3 / -1;
			margin-block-start: 0;
		}
		:where(.alternating__copy:only-child) :global(.alternating__link) {
			grid-area: 3 / var(--alternating-line) / 4 / -1;
		}
	}
	/* A row without a title has the whole measure for its text. */
	.alternating__copy:where(:only-child:not(:has(.alternating__title))),
	.alternating__copy:where(:only-child:not(:has(.alternating__text, .alternating__link))) {
		display: flex;
	}
	.alternating__frame:where(:only-child) {
		grid-column: 1 / -1;
	}

	/* In a narrow placement on a large page, avoid twelve tiny tracks.
	   A full-width tour uses the same order, with a reading column for the story. */
	@container sequence (width < 52rem) {
		.alternating__copy,
		.alternating__frame {
			grid-column: 1 / -1;
			order: 0;
		}
		.alternating__copy {
			display: flex;
			padding-inline: 0;
		}
		:where(.alternating--picture-first) .alternating__frame {
			order: -1;
		}
		:where(.alternating__copy:only-child) .alternating__text {
			margin-block-start: var(--so-space-md);
		}
		:where(.alternating__copy:only-child) .alternating__title {
			padding-inline-end: 0;
		}
	}
	:where(.alternating--layout-stack) .alternating__row:where(:has(.alternating__frame)) {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.alternating--layout-stack .alternating__row:has(.alternating__frame)) .alternating__copy {
		grid-column: 1 / -1;
		padding-inline: 0;
		width: 100%;
		max-width: var(--so-container-reading);
		justify-self: center;
	}
	:where(.alternating--layout-stack) .alternating__frame {
		grid-column: 1 / -1;
		order: 0;
	}
	:where(.alternating--layout-stack.alternating--picture-first) .alternating__frame {
		order: -1;
	}
	@media (max-width: 1023.98px) {
		:where(.alternating--picture-first) .alternating__frame {
			order: -1;
		}
	}
</style>
