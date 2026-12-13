<script>
	/**
	 * Broadsheet's dispatches: under a centred opening, each row sets its words beside a large picture in equal columns,
	 * the picture on the side the row chooses. A row's category stands over its title in the small print's grey, so the
	 * title reads first and the red stays with the label that opens a section (REVIEW.md D32). A row with no picture sets
	 * its title beside its text instead. On a phone the picture follows the words. The section's picture shape crops every
	 * picture alike.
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
	/** Published, or in Preview, a row with no picture is words alone; the editor keeps its frame so one can be added. */
	const pictured = (item) => so_editing || has(item.image);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['alternating', 'so-section', `alternating--tone-${variant_tone}`, `alternating--shape-${variant_shape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['alternating__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['alternating__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['alternating__lead', so_o?.lead]}>{lead}</p>{/if}
	{#if has(items)}
		<ul class={['alternating__rows', items.some(pictured) && 'alternating__rows--pictured', so_o?.rows]}>
			{#each items as item (item.id)}
				<li class={['alternating__row', pictured(item) ? `alternating__row--${item.side === 'start' ? 'start' : 'end'}` : 'alternating__row--plain', so_o?.row, so_oi?.[item.id]?.row]}>
					<div class={['alternating__copy', so_o?.copy, so_oi?.[item.id]?.copy]}>
						{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class="alternating__row-eyebrow">{item.eyebrow}</p>{/if}
						<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>
						{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="alternating__link">{item.linkLabel}</SoLink>
						{/if}
					</div>
					{#if pictured(item)}
						<SoImage image={item.image} sizes="auto, (min-width: 768px) 50vw, 100vw" fallbackAlt="" class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]} />
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	.alternating {
		padding-block: var(--so-space-section);
		/* A taller minimum height, set by the owner, centres the content; at its own height it changes nothing. */
		align-content: center;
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
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	/* A category that repeats down the rows is a detail of each: the small print's grey, never the red (REVIEW.md D32). */
	.alternating__row-eyebrow {
		margin-block-end: var(--so-space-md);
		color: var(--so-color-muted);
	}
	:where(.alternating--tone-inverse) .alternating__row-eyebrow {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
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

	/* The rows are parted by space, the first closer to the opening than the rows sit to each other, so the heading reads
	   as theirs (REVIEW.md D1). Their split is how many of twelve columns each row's words take beside its picture, from
	   tablet up, of what the gutter leaves; the picture takes the rest. */
	.alternating__rows {
		--alternating-split: 6;
		display: grid;
		row-gap: var(--so-space-2xl);
		margin: var(--so-space-xl) 0 0;
		padding: 0;
		list-style: none;
	}
	.alternating__row {
		display: grid;
		gap: var(--so-space-lg) var(--so-grid-gutter);
		min-width: 0;
	}
	.alternating__copy {
		display: grid;
		align-content: start;
		justify-items: start;
		min-width: 0;
	}
	/* A title large enough to take a label over it (REVIEW.md D25). */
	.alternating__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: pretty;
	}
	/* The copy on the reading measure, or its column where that is narrower (REVIEW.md D4). */
	.alternating__text {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	/* A text link stands alone here: at least 24 px tall, and 44 px on a touch screen, on any host. */
	:where(.alternating__copy) :global(.alternating__link) {
		min-block-size: 24px;
		margin-block-start: var(--so-space-md);
	}
	@media (pointer: coarse) {
		:where(.alternating__copy) :global(.alternating__link) {
			min-block-size: 44px;
		}
	}

	/* The picture: square-cornered, its shape the section's choice. */
	:where(.alternating__row) :global(.alternating__picture) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	:where(.alternating--shape-square .alternating__row) :global(.alternating__picture) {
		aspect-ratio: 1;
	}
	:where(.alternating--shape-wide .alternating__row) :global(.alternating__picture) {
		aspect-ratio: 2 / 1;
	}

	@media (min-width: 768px) {
		/* The opening stands on the masthead's axis, as every section's does from tablet width (REVIEW.md D11). */
		.alternating__eyebrow,
		.alternating__heading,
		.alternating__lead {
			margin-inline: auto;
			text-align: center;
		}
		.alternating__rows:where(.alternating__rows--pictured) {
			row-gap: var(--so-space-3xl);
			margin-block-start: var(--so-space-2xl);
		}
		/* The words and the picture side by side, in equal columns unless the rows' split says otherwise, the words
		   centred on the picture's height and keeping their share whichever side the picture takes. */
		.alternating__row:where(:not(.alternating__row--plain)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--alternating-split) / 12)) minmax(0, 1fr);
			align-items: center;
		}
		.alternating__row:where(.alternating__row--start) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--so-grid-gutter)) * var(--alternating-split) / 12));
		}
		:where(.alternating__row--start) :global(.alternating__picture) {
			order: -1;
		}
		/* With no picture the title takes the first column and the text the second, starting on one line. */
		.alternating__copy:where(.alternating__row--plain > *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: first baseline;
		}
		.alternating__row-eyebrow:where(.alternating__row--plain *) {
			grid-column: 1 / -1;
		}
		.alternating__title:where(.alternating__row--plain *) {
			grid-column: 1;
			grid-row-end: span 2;
		}
		.alternating__text:where(.alternating__row--plain *) {
			grid-column: 2;
			margin-block-start: 0;
		}
		:where(.alternating__row--plain .alternating__copy) :global(.alternating__link) {
			grid-column: 2;
		}
	}
</style>
