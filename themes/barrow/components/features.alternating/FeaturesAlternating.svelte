<script>
	/** A run of photographs and stories. Count the pictures, so a text-only row does not interrupt their rhythm. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Back in use',
		headingLevel = 'h2',
		lead = 'A loose button is a good place to start mending.',
		items = [],
		variant_tone = 'default',
		variant_shape = 'default',
		variant_layout = 'inset',
		phoneOrder = 'copy',
		so_eager = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const linked = (item) => has(item.linkLabel) && has(item.link);
	const words = (item) => has(item.title) || has(item.text) || has(item.eyebrow) || linked(item);
	const pictured = $derived(items.filter((item) => has(item.image)));
	const first = (item) => item.side === 'start' || (item.side !== 'end' && pictured.indexOf(item) % 2 === 0);
	/** Each row's title sits one level below the section's heading (Heading 6 at most), or at the heading's own level
	 * when the section shows none, so the page's outline skips none. */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'alternating',
		'so-section',
		`alternating--tone-${variant_tone}`,
		`alternating--shape-${variant_shape}`,
		'alternating--layout-' + variant_layout,
		phoneOrder === 'picture' && 'alternating--picture-first',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['alternating__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['alternating__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['alternating__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['alternating__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['alternating__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if pictured.length || items.some(words)}
			<ul class={['alternating__rows', so_o?.rows]}>
				{#each items as item (item.id)}
					{#if words(item) || has(item.image)}
						<li class={['alternating__row', first(item) && 'alternating__row--frame-start', !words(item) && 'alternating__row--picture-only', !has(item.image) && 'alternating__row--no-picture', so_o?.row, so_oi?.[item.id]?.row]}>
							<div class="alternating__side">
								<div class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
									{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class={['alternating__row-eyebrow', so_o?.rowEyebrow, so_oi?.[item.id]?.rowEyebrow]}>{item.eyebrow}</p>{/if}
									{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>{/if}
									{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
									{#if linked(item)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['alternating__link', so_o?.action, so_oi?.[item.id]?.action]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							</div>
							<figure class={['alternating__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
								<SoImage
									image={item.image} eager={so_eager}
									sizes="auto, (min-width: 768px) 66vw, 100vw"
									fallbackAlt=""
									class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]}
								/>
							</figure>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.alternating {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.alternating:where(.alternating--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.alternating:where(.alternating--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .alternating:where(:not(:has(.alternating__inner > *))) {
		display: none;
	}
	.alternating__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: stories / inline-size;
	}
	.alternating__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.alternating__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.alternating--tone-inverse) .alternating__eyebrow {
		color: var(--so-color-accent);
	}
	.alternating__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.alternating__lead {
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
		opacity: 0.84;
	}
	/* The Rows part. Its split is how many of twelve columns each row's copy takes beside its picture from desktop up. */
	.alternating__rows {
		--alternating-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	.alternating__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		row-gap: var(--so-space-lg);
	}

	/* The copy's place in the row, and in it the Row copy part, which a maximum width narrows. */
	.alternating__side {
		min-width: 0;
	}
	.alternating__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.alternating__row-eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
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
		opacity: 0.84;
	}
	:where(.alternating__copy) :global(.alternating__link) {
		justify-content: start;
		width: fit-content;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
		text-align: start;
	}

	/* The picture sits in a faint frame of the text colour, which shows while it loads and round a transparent one. */
	.alternating__frame {
		min-width: 0;
		overflow: clip;
		border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
		border-radius: var(--so-radius-picture, var(--so-radius-lg));
		background: color-mix(in srgb, currentColor 4%, transparent);
	}
	:where(.alternating__frame) :global(.alternating__picture) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.alternating--shape-square .alternating__frame) :global(.alternating__picture) {
		aspect-ratio: 1 / 1;
	}
	:where(.alternating--shape-wide .alternating__frame) :global(.alternating__picture) {
		aspect-ratio: 16 / 9;
	}

	@container stories (min-width: 42rem) {
		.alternating__rows {
			gap: var(--so-space-section);
		}
	}
	@container stories (42rem <= width < 52rem) {
		.alternating__row {
			row-gap: var(--so-space-xl);
		}
	}

	/* From desktop the row lies on the site's grid: the copy takes its share of twelve of its columns (five by default)
	   and the picture the rest, on the side the row chose, a grid gutter apart, so both edges fall on the page's grid
	   lines. The copy's share is rounded once to whole columns, never all of them, and the picture takes the rest
	   beside it, so on any column count the two fill one row (a one-column site splits in halves). */
	@container stories (min-width: 52rem) {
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
		.alternating__row:where(.alternating__row--frame-start) {
			--alternating-line: calc(var(--alternating-columns) - var(--alternating-span) + 1);
		}
		.alternating__side {
			grid-column: 1 / var(--alternating-line);
		}
		.alternating__frame {
			grid-column: var(--alternating-line) / -1;
		}
		:where(.alternating__row--frame-start) > .alternating__frame {
			order: -1;
			grid-column: 1 / var(--alternating-line);
		}
		:where(.alternating__row--frame-start) > .alternating__side {
			grid-column: var(--alternating-line) / -1;
		}
	}

	/* On the published site a row with no picture is its words alone, in a reading column at the start edge, rather than
	   an empty frame; in the editor the frame stays, to take one. */
	:global(:where(html:not([data-so-editing]))) :where(.alternating__row--no-picture) > .alternating__frame {
		display: none;
	}
	/* A list with no pictures at all is a short run of related entries: a block's gap apart, not a section's. */
	:global(:where(html:not([data-so-editing]))) .alternating__rows:where(:not(:has(.alternating__row:not(.alternating__row--no-picture)))) {
		gap: var(--so-space-xl);
	}
	@container stories (min-width: 52rem) {
		:global(:where(html:not([data-so-editing]))) :where(.alternating__row--no-picture) > .alternating__side {
			grid-column: 1 / -1;
		}
		:global(:where(html:not([data-so-editing]))) :where(.alternating__row--no-picture) .alternating__copy {
			max-width: var(--so-container-reading);
		}
	}

	:where(.alternating--tone-inverse) .alternating__row-eyebrow {
		color: var(--so-color-accent);
	}
	:where(.alternating--tone-inverse) :global(.alternating__link) {
		color: var(--so-color-on-inverse);
	}
	:where(.alternating--shape-portrait .alternating__frame) :global(.alternating__picture) {
		aspect-ratio: 4 / 5;
	}
	:global(:where(html:not([data-so-editing]))) :where(.alternating__row--picture-only) > .alternating__side {
		display: none;
	}
	:where(.alternating__row--picture-only) > .alternating__frame {
		grid-column: 1 / -1;
	}
	@container stories (width < 52rem) {
		:where(.alternating--picture-first) .alternating__frame {
			order: -1;
		}
	}

	/* Two runs of pictures meet on the centre line when the copy occupies six columns. */
	.alternating:where(.alternating--layout-edge) {
		padding: 0;
	}
	:where(.alternating--layout-edge) .alternating__inner {
		max-width: none;
		gap: 0;
	}
	:where(.alternating--layout-edge) .alternating__intro,
	:where(.alternating--layout-edge) .alternating__side {
		padding-block: var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
	}
	:where(.alternating--layout-edge) .alternating__rows,
	:where(.alternating--layout-edge) .alternating__row {
		gap: 0;
	}
	:where(.alternating--layout-edge) .alternating__frame {
		border: 0;
		border-radius: 0;
	}
	:where(.alternating--layout-edge .alternating__row--no-picture) .alternating__side {
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	@container stories (min-width: 52rem) {
		:where(.alternating--layout-edge) .alternating__side {
			padding-block: var(--so-space-section);
			padding-inline: max(var(--so-container-gutter), 8%);
		}
		:where(.alternating--layout-edge) .alternating__frame {
			align-self: stretch;
		}
		:where(.alternating--layout-edge .alternating__frame) :global(.alternating__picture) {
			min-height: 100%;
		}
	}
</style>
