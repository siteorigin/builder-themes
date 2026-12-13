<script>
	/**
	 * Ruled rows. The move: each feature is a row on its own hairline, a number and label hanging in the margin
	 * column, the copy and a framed picture sharing what is left, the picture on whichever side the row says. The
	 * strong rule above the first row anchors the list; nothing is a card.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'Three habits that shape every engagement',
		headingLevel = 'h2',
		lead = 'The way we work does not change with the size of the project. These are the habits clients notice first.',
		items = [],
		variant_tone = 'default',
		variant_shape = 'default',
		variant_order = 'custom',
		so_text,
		so_oi,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each row's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const hasAction = (item) => has(item.linkLabel) && (has(item.link) || so_editing);
	const rows = $derived(items.filter((item) =>
		so_editing || has(item.title) || has(item.text) || has(item.eyebrow) || has(item.image) || hasAction(item)
	));
	// A text-only row leaves the sequence of pictures on either side intact.
	const pictures = $derived(rows.filter((item) => has(item.image)));
	function startsWithPicture(item) {
		if (variant_order === 'custom') return item.side === 'start';
		const position = pictures.indexOf(item);
		return position >= 0 && (position % 2 === 0) === (variant_order === 'picture-first');
	}
	const pad = (n) => String(n).padStart(2, '0');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || has(rows) || so_editing}
<section
	class={['alternating', 'so-section', `alternating--tone-${variant_tone}`, `alternating--shape-${variant_shape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['alternating__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['alternating__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['alternating__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(rows)}
			<ul class={['alternating__rows', so_o?.rows]}>
				{#each items as item (item.id)}
					{#if rows.includes(item)}
						{@const pictureFirst = startsWithPicture(item)}
						<!-- The editor keeps the empty frame for choosing a picture. -->
						{@const pictured = has(item.image) || so_editing}
						<li class={['alternating__row', `alternating__row--side-${pictureFirst ? 'start' : 'end'}`, !pictured && 'alternating__row--text', so_o?.row, so_oi?.[item.id]?.row]}>
							<div class="alternating__label">
								<span class="alternating__num" aria-hidden="true">{pad(rows.indexOf(item) + 1)}</span>
								{#if has(item.eyebrow)}
									<p data-so-text={so_text?.('items.eyebrow', item.id)} class={['alternating__row-eyebrow', so_o?.rowEyebrow, so_oi?.[item.id]?.rowEyebrow]}>{item.eyebrow}</p>
								{/if}
							</div>
							{#if has(item.title) || has(item.text) || hasAction(item)}
								<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
									{#if has(item.title)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
									{/if}
									{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
									{#if hasAction(item)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if pictured}
								<div class={['alternating__frame', item.image?.height > item.image?.width && 'alternating__frame--portrait']}>
									<SoImage image={item.image} sizes="auto, (min-width: 1024px) 60vw, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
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
	/* Each tone paints its ground at no specificity. */
	:where(.alternating--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.alternating--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.alternating--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.alternating {
		--alternating-quiet: var(--so-color-muted);
		--alternating-rule: color-mix(in srgb, currentColor 14%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.alternating:where(.alternating--tone-inverse) {
		--alternating-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	:where(.alternating--shape-default) {
		--alternating-shape: 3 / 2;
	}
	:where(.alternating--shape-square) {
		--alternating-shape: 1 / 1;
	}
	:where(.alternating--shape-wide) {
		--alternating-shape: 2 / 1;
	}

	.alternating__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* On a phone the content starts a step closer to its heading, as the theme's other lists do; the full step from a tablet. */
	@media (min-width: 768px) {
		.alternating__inner {
			gap: var(--so-space-2xl);
		}
	}
	.alternating__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.alternating__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.alternating--tone-inverse) .alternating__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.alternating__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.alternating__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--alternating-quiet);
	}

	/* The Rows part. Its split is how many of twelve columns each row's copy takes beside its picture, from tablet up. */
	.alternating__rows {
		--alternating-split: 5;
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid currentColor;
	}
	/* A row: its label, then its copy and picture. The picture follows the copy on a phone whichever side it takes. */
	.alternating__row {
		display: flex;
		flex-direction: column;
		/* On a phone the number and label stay close to the title they name; the picture keeps a full step below. */
		row-gap: var(--so-space-md);
		padding-block: var(--so-space-xl);
		border-block-end: 1px solid var(--alternating-rule);
	}
	@container (width < 42rem) {
		.alternating__frame {
			margin-block-start: var(--so-space-xs);
		}
	}
	.alternating__label {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-md);
	}
	.alternating__num,
	.alternating__row-eyebrow {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--alternating-quiet);
	}
	.alternating__num {
		font-variant-numeric: tabular-nums;
	}
	.alternating__row-eyebrow {
		max-width: 12em;
	}
	.alternating__copy {
		min-width: 0;
	}
	.alternating__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.alternating__text {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		color: var(--alternating-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.alternating__copy) :global(.alternating__link) {
		justify-content: start;
		width: fit-content;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
	}
	/* The picture: a framed print of one shape (the Picture shape option), never stretched. */
	.alternating__frame {
		order: 3;
		overflow: clip;
		min-width: 0;
	}
	:where(.alternating__frame--portrait) :global(.alternating__picture) {
		object-position: 50% 18%;
	}
	:where(.alternating--shape-wide .alternating__frame--portrait) :global(.alternating__picture) {
		object-position: 50% 25%;
	}
	:where(.alternating__frame) :global(.alternating__picture) {
		width: 100%;
		min-width: 0;
		height: auto;
		aspect-ratio: var(--alternating-shape);
		border: 1px solid var(--alternating-rule);
		border-radius: var(--so-radius-lg);
		object-fit: cover;
	}

	@container (min-width: 42rem) {
		.alternating__row {
			row-gap: var(--so-space-lg);
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: var(--so-space-2xl);
			padding-block: var(--so-space-xl);
		}
		.alternating__label {
			flex: 0 0 100%;
		}
		.alternating__copy {
			align-self: start;
			order: 2;
			flex: var(--alternating-split) 1 0;
		}
		.alternating__frame {
			flex: calc(12 - var(--alternating-split)) 1 0;
			align-self: start;
		}
		/* A picture before the copy takes the start side. */
		:where(.alternating__row--side-start) .alternating__frame {
			order: 1;
		}
		/* With no picture beside it, the copy takes the whole row. */
		:where(.alternating__row--text) .alternating__copy {
			flex: 1 1 100%;
		}
	}
	/* From desktop the number and label hang in a column of their own, ahead of the copy and picture. */
	@container (min-width: 57rem) {
		.alternating__label {
			flex: 0 0 7rem;
			flex-direction: column;
			align-items: flex-start;
			gap: var(--so-space-xs);
			align-self: flex-start;
		}
		.alternating__row {
			flex-wrap: nowrap;
		}
		/* A row with no picture reads as an index row on the site's grid, the same lines every ruled list in the theme
		   hangs from: the title in the four-column rail with its number and label under it, the words from the rail's
		   line to the end, so the rules never run on past an empty half. */
		.alternating__row:where(.alternating__row--text) {
			--alternating-columns: max(2, var(--so-grid-columns));
			--alternating-line: calc(round(max(1, var(--alternating-columns) / 3), 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--alternating-columns), minmax(0, 1fr));
			/* The words' extra height goes to the second row, so the label sits just under its title however long they run. */
			grid-template-rows: auto 1fr;
			align-items: start;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
		}
		:where(.alternating__row--text) .alternating__copy {
			display: contents;
		}
		:where(.alternating__row--text) .alternating__title {
			grid-column: 1 / var(--alternating-line);
			grid-row: 1;
		}
		:where(.alternating__row--text) .alternating__label {
			grid-column: 1 / var(--alternating-line);
			grid-row: 2;
			flex-direction: row;
			align-items: baseline;
		}
		:where(.alternating__row--text:not(:has(.alternating__title))) .alternating__label {
			grid-row: 1;
		}
		:where(.alternating__row--text) .alternating__row-eyebrow {
			max-width: none;
		}
		:where(.alternating__row--text) .alternating__text,
		:where(.alternating__row--text .alternating__copy) > :global(.alternating__link) {
			grid-column: var(--alternating-line) / -1;
		}
		:where(.alternating__row--text) .alternating__text {
			grid-row: 1 / span 2;
			margin-block-start: 0;
			/* With no picture the words are the row's content, set in ink as an index row's are. */
			color: inherit;
		}
	}
</style>
