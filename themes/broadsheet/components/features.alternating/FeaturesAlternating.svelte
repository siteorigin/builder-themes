<script>
	/**
	 * Broadsheet's dispatches: after the section's introduction, each row is a numbered dispatch. From desktop its start
	 * rail holds the number in the label face and the title in the headline face; the eyebrow, copy, link and figure
	 * take the wide column beside it, parted by a column rule, the same side every row. A row's picture side puts its
	 * figure above the copy or under it. The section's picture shape crops every figure alike.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Three dispatches from the winter issue',
		headingLevel = 'h2',
		lead = 'Shorter pieces from the field, each written where it happened.',
		items,
		variant_tone = 'default',
		variant_shape = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each row's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['alternating', 'so-section', `alternating--tone-${variant_tone}`, `alternating--shape-${variant_shape}`, so_editing && 'alternating--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="alternating__eyebrow">{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class="alternating__lead">{lead}</p>{/if}
	{#if has(items)}
		<ul class={['alternating__rows', so_o?.rows]}>
			{#each items as item (item.id)}
				<li class="alternating__row">
					{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class="alternating__row-eyebrow">{item.eyebrow}</p>{/if}
					<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
					{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
					{#if has(item.linkLabel)}
						<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
					{/if}
					<SoImage image={item.image} sizes="auto, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.alternating {
		counter-reset: alternating-row;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.alternating:where(.alternating--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.alternating:where(.alternating--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.alternating__eyebrow,
	.alternating__row-eyebrow {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.alternating__row-eyebrow {
		color: var(--so-color-muted);
	}
	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.alternating__eyebrow {
		margin-block-end: var(--so-space-lg);
	}
	:where(.alternating--tone-inverse) .alternating__eyebrow {
		color: var(--so-color-accent);
	}
	/* The heading no wider than 1.2 times the standfirst under it (REVIEW.md D5). */
	.alternating__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: pretty;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.alternating__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-style: italic;
		text-wrap: pretty;
	}

	/* A series of dispatches, one under another, parted by space; the first `space.xl` under the opening, closer than the
	   rows sit to each other, so the heading reads as theirs (REVIEW.md D1). */
	.alternating__rows {
		display: grid;
		row-gap: var(--so-space-2xl);
		margin: var(--so-space-xl) 0 0;
		padding: 0;
		list-style: none;
	}
	.alternating__row {
		--alternating-rule: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		counter-increment: alternating-row;
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	/* The rail: the dispatch's number in the label face, then its title in the headline face. */
	.alternating__title {
		max-width: 16em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}
	.alternating__title::before {
		content: counter(alternating-row, decimal-leading-zero);
		display: block;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-brand);
		font-variant-numeric: tabular-nums;
	}
	:where(.alternating--tone-inverse) .alternating__title::before {
		color: var(--so-color-accent);
	}
	/* Below desktop, a dispatch with a section label carries its number on the label's line, so two labels don't stack. */
	@media (max-width: 1023.98px) {
		.alternating__row-eyebrow::before {
			content: counter(alternating-row, decimal-leading-zero);
			margin-inline-end: var(--so-space-sm);
			color: var(--so-color-brand);
			font-variant-numeric: tabular-nums;
		}
		:where(.alternating--tone-inverse) .alternating__row-eyebrow::before {
			color: var(--so-color-accent);
		}
		.alternating__title:where(.alternating__row-eyebrow + *)::before {
			content: none;
		}
	}
	/* The copy on the reading measure, or its column where that is narrower (REVIEW.md D4). */
	.alternating__text {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	:where(.alternating__row) :global(.alternating__link) {
		margin-block-start: var(--so-space-sm);
	}
	:where(.alternating--tone-inverse) .alternating__row-eyebrow {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* The figure: square-cornered, its shape the section's choice, under the copy or above it. */
	:where(.alternating__row) :global(.alternating__picture) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:where(.alternating--shape-square .alternating__row) :global(.alternating__picture) {
		aspect-ratio: 1;
		max-width: 28rem;
	}
	:where(.alternating--shape-wide .alternating__row) :global(.alternating__picture) {
		aspect-ratio: 2 / 1;
	}
	:where(.alternating__row) :global(.alternating__picture) {
		margin-block-start: var(--so-space-lg);
	}
	/* Published, or in Preview, with no picture the empty frame goes; the editor keeps it so one can be added. */
	:where(.alternating:not(.alternating--editing) .alternating__row) :global(.so-img--placeholder) {
		display: none;
	}

	/* From desktop the rail holds the number and title at the start; the eyebrow, copy and figure take the wide column
	 * beside it, parted by a column rule. */
	@media (min-width: 1024px) {
		.alternating__row {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2.4fr);
			grid-template-rows: auto auto auto auto 1fr;
			column-gap: calc(var(--so-grid-gutter) / 2);
			align-items: start;
		}
		/* The column rule runs the full height of the row, whatever the row holds. */
		.alternating__row::after {
			content: '';
			grid-column: 2;
			grid-row: 1 / -1;
			align-self: stretch;
			border-inline-start: var(--alternating-rule);
			pointer-events: none;
		}
		.alternating__row > :where(*) {
			grid-column: 2;
			margin-inline-start: calc(var(--so-grid-gutter) / 2);
		}
		.alternating__row-eyebrow {
			grid-row: 1;
			margin-block: 0 var(--so-space-sm);
		}
		.alternating__title {
			grid-column: 1;
			grid-row: 1 / -1;
			margin-inline-start: 0;
		}
		.alternating__text {
			grid-row: 2;
			margin-block: 0;
		}
		:where(.alternating__row) :global(.alternating__link) {
			grid-row: 3;
			grid-column: 2;
			justify-self: start;
			margin-inline-start: var(--so-space-xl);
		}
		:where(.alternating__row) :global(.alternating__picture) {
			grid-row: 4;
			grid-column: 2;
			width: calc(100% - var(--so-space-xl));
			margin-inline-start: var(--so-space-xl);
		}
	}
	/* A text link stands alone here: at least 24 px tall, and 44 px on a touch screen, on any host. */
	:where(.alternating__row) :global(.alternating__link) {
		min-block-size: 24px;
	}
	@media (pointer: coarse) {
		:where(.alternating__row) :global(.alternating__link) {
			min-block-size: 44px;
		}
	}
	@media (max-width: 1023.98px) {
		.alternating__rows {
			row-gap: var(--so-space-2xl);
		}
	}
</style>
