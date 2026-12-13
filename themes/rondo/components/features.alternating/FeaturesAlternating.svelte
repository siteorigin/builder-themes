<script>
	/**
	 * Alternating rows: each feature a picture beside a display-size statement, the picture stepping left and right down the page
	 * (seven of twelve columns by default, or the split the owner sets) and every second one stopping a column short and square, with
	 * a lime tile carrying the row's count laid over its start corner. On a phone the picture follows the text.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'From the first workshop to launch day',
		headingLevel = 'h2',
		lead = 'Most projects take six to ten weeks from kickoff to handover. This is what happens along the way.',
		items = [],
		showNumbers = true,
		joinPrevious = false,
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

	const hasCopy = (item) => has(item.eyebrow) || has(item.title) || has(item.text) || (has(item.linkLabel) && (has(item.link) || so_editing === true));
	const rows = $derived(items.filter((item) => hasCopy(item) || has(item.image) || so_editing === true));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/**
	 * Each row's title sits one level below the section's heading (Heading 6 at most); with no heading shown, they
	 * take the level it would have had, so the page's outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	/**
	 * The width each picture is asked for. Mixed stands every third picture, from the second, in a tall frame: a wide
	 * picture cropped to it is drawn far wider than the frame on a phone, so the file asked for allows for the crop.
	 */
	const sizes = (index) => `(min-width: 1024px) 700px, (min-width: 768px) 100vw, ${variant_shape === 'mixed' && index % 3 === 1 ? '200vw' : '100vw'}`;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'alternating',
		'so-section',
		`alternating--tone-${variant_tone}`,
		`alternating--shape-${variant_shape}`,
		!showNumbers && variant_shape !== 'plates' && 'alternating--unnumbered',
		joinPrevious && !hasIntro && 'alternating--joined',
		so_o?.root,
		className
	]}
	hidden={!hasIntro && !rows.length && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
		<ul hidden={!rows.length} class={['alternating__rows', so_o?.rows]}>
			{#each items as item (item.id)}
				{@const index = rows.indexOf(item)}
				{@const pictured = has(item.image) || so_editing === true}
				{@const first = item.side === 'start' || (item.side === 'auto' && index % 2 === 1)}
				<li
					hidden={index < 0}
					class={[
						'alternating__row',
						!pictured && 'alternating__row--bare',
						!hasCopy(item) && 'alternating__row--picture',
						first && 'alternating__row--frame-start',
						so_o?.row, so_oi?.[item.id]?.row
					]}
				>
					<div hidden={!hasCopy(item)} class={['alternating__copy', so_o?.rowCopy, so_oi?.[item.id]?.rowCopy]}>
						{#if has(item.eyebrow)}<p data-so-text={so_text?.('items.eyebrow', item.id)} class="alternating__row-eyebrow">{item.eyebrow}</p>{/if}
						{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['alternating__title', so_o?.rowTitle, so_oi?.[item.id]?.rowTitle]}>{item.title}</svelte:element>{/if}
						{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['alternating__text', so_o?.rowText, so_oi?.[item.id]?.rowText]}>{@render prose(item.text)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['alternating__link', so_o?.rowAction, so_oi?.[item.id]?.rowAction]}>{item.linkLabel}</SoLink>
						{/if}
					</div>
					<!-- With no picture set the published row is its words under a rule: no empty frame. -->
					{#if pictured}
						<figure class={['alternating__frame', so_o?.rowFrame, so_oi?.[item.id]?.rowFrame]}>
							<SoImage
								image={item.image}
								sizes={!hasCopy(item) || (variant_shape === 'mixed' && index % 3 === 0) ? '100vw' : sizes(index)}
								fallbackAlt=""
								class={['alternating__picture', so_o?.rowImage, so_oi?.[item.id]?.rowImage]}
							/>
						</figure>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.alternating {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.alternating:where(.alternating--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.alternating:where(.alternating--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.alternating__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.alternating__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The eyebrow: a short line in the display face over the heading. */
	.alternating__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.alternating__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.alternating__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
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
		opacity: 0.78;
	}

	/* From desktop the statement runs across nine columns and the standfirst steps in from the far edge. */
	@media (min-width: 1024px) {
		.alternating__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
			row-gap: var(--so-space-xs);
		}
		.alternating__eyebrow,
		.alternating__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 9 / 12, 1));
		}
		.alternating__heading {
			max-width: none;
		}
		.alternating__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 5 / 12, 1) + 1) / -1;
			margin-block-start: var(--so-space-xs);
		}
	}

	/* The Rows part. Its split is how many of twelve columns each row's copy takes beside its picture from desktop up. */
	.alternating__rows {
		--alternating-plate-split: 4;
		--alternating-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		counter-reset: alternating;
	}
	/* Each row is its copy and its picture, with a lime tile (the row's own count) laid over the picture's start
	   corner; on a phone the picture follows the text. */
	.alternating__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		row-gap: var(--so-space-lg);
		counter-increment: alternating;
	}
	.alternating__row::before {
		content: counter(alternating, decimal-leading-zero);
		grid-row: 2;
		grid-column: 1;
		z-index: 1;
		align-self: start;
		justify-self: start;
		display: grid;
		place-items: center;
		min-width: 3.25rem;
		min-height: 3.25rem;
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: 1;
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
	}

	.alternating__copy {
		grid-row: 1;
		grid-column: 1;
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.alternating__row-eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.alternating--tone-inverse) .alternating__row-eyebrow {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	.alternating__title {
		max-width: 12em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.alternating__text {
		margin-block-start: var(--so-space-md);
		max-width: 30em;
		color: var(--so-color-muted);
		white-space: pre-line;
	}
	:where(.alternating--tone-inverse) .alternating__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:where(.alternating__copy) :global(.alternating__link) {
		justify-content: start;
		width: fit-content;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		margin-block-start: var(--so-space-xs);
		text-align: start;
	}

	/* The picture on a square ground that shows while it loads: no frame, no rounding. Every second row is a square, so the
	   pictures differ in width and shape down the page. */
	.alternating__frame {
		grid-row: 2;
		grid-column: 1;
		min-width: 0;
		overflow: clip;
		border-radius: 0;
		background: var(--so-color-surface-alt);
	}
	:where(.alternating--tone-muted) .alternating__frame {
		background: var(--so-color-background);
	}
	:where(.alternating--tone-inverse) .alternating__frame {
		background: color-mix(in srgb, currentColor 12%, transparent);
	}
	:where(.alternating__frame) :global(.alternating__picture) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.alternating__row:nth-child(even of :not([hidden]))) :global(.alternating__picture) {
		aspect-ratio: 1 / 1;
	}
	:where(.alternating--shape-square .alternating__frame) :global(.alternating__picture) {
		aspect-ratio: 1 / 1;
	}
	:where(.alternating--shape-wide .alternating__frame) :global(.alternating__picture) {
		aspect-ratio: 16 / 9;
	}

	@media (min-width: 768px) {
		.alternating__rows {
			gap: var(--so-space-section);
		}
		/* The tile overhangs the picture's corner into the margin. */
		.alternating__row::before {
			margin-block-start: calc(var(--so-space-md) * -1);
			margin-inline-start: calc(var(--so-space-md) * -1);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.alternating__row {
			row-gap: var(--so-space-xl);
		}
	}

	/* From desktop the row lies on the site's grid: the copy takes its share of twelve of its columns (five by default)
	   and the picture the rest, on the side the row chose, a grid gutter apart. The share is rounded once to whole
	   columns, never all of them, so on any column count the two fill one row. Every second row's picture stops a column
	   short of the page's edge, so the pictures step in and out down the page. */
	@media (min-width: 1024px) {
		.alternating__row {
			--alternating-columns: max(2, var(--so-grid-columns));
			--alternating-span: round(max(1, min(var(--alternating-columns) - 1, var(--alternating-columns) * var(--alternating-split) / 12)), 1);
			--alternating-line: calc(var(--alternating-span) + 1);
			grid-template-columns: repeat(var(--alternating-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--alternating-columns));
		}
		.alternating__row:where(.alternating__row--frame-start) {
			--alternating-line: calc(var(--alternating-columns) - var(--alternating-span) + 1);
		}
		.alternating__copy {
			grid-column: 1 / var(--alternating-line);
		}
		.alternating__frame,
		.alternating__row::before {
			grid-row: 1;
			grid-column: var(--alternating-line) / -1;
		}
		:where(.alternating__row:nth-child(even of :not([hidden]))) > .alternating__frame,
		.alternating__row:where(:nth-child(even of :not([hidden])))::before {
			grid-column: var(--alternating-line) / max(calc(var(--alternating-line) + 1), var(--alternating-columns));
		}
		:where(.alternating__row--frame-start) > .alternating__frame,
		.alternating__row:where(.alternating__row--frame-start)::before {
			grid-column: 1 / var(--alternating-line);
		}
		:where(.alternating__row--frame-start) > .alternating__copy {
			grid-column: var(--alternating-line) / -1;
		}
		:where(.alternating__row--frame-start:nth-child(even of :not([hidden]))) > .alternating__frame,
		.alternating__row:where(.alternating__row--frame-start:nth-child(even of :not([hidden])))::before {
			grid-column: min(2, calc(var(--alternating-line) - 1)) / var(--alternating-line);
		}
	}

	/* Mixed: each picture has a proportion of its own, a wide frame, a tall one, then a square, and over again. */
	:where(.alternating--shape-mixed .alternating__row:nth-child(3n + 1 of :not([hidden])) .alternating__frame) :global(.alternating__picture) {
		aspect-ratio: 21 / 9;
	}
	:where(.alternating--shape-mixed .alternating__row:nth-child(3n + 2 of :not([hidden])) .alternating__frame) :global(.alternating__picture) {
		aspect-ratio: 4 / 5;
	}
	:where(.alternating--shape-mixed .alternating__row:nth-child(3n of :not([hidden])) .alternating__frame) :global(.alternating__picture) {
		aspect-ratio: 1;
	}
	@media (min-width: 1024px) {
		/* The wide frame runs the page's width, its words on the line beneath. */
		.alternating__frame:where(.alternating--shape-mixed .alternating__row:nth-child(3n + 1 of :not([hidden])) > *),
		.alternating__row:where(.alternating--shape-mixed *):where(:nth-child(3n + 1 of :not([hidden])))::before {
			grid-row: 1;
			grid-column: 1 / -1;
		}
		.alternating__copy:where(.alternating--shape-mixed .alternating__row:nth-child(3n + 1 of :not([hidden])) > *) {
			grid-row: 2;
			grid-column: 1 / -1;
		}
		.alternating__copy:where(.alternating--shape-mixed .alternating__row:nth-child(3n + 1 of :not([hidden])) > *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			max-width: none;
		}
		.alternating__copy:where(.alternating--shape-mixed .alternating__row:nth-child(3n + 1 of :not([hidden])) > *) > * {
			grid-column: 2;
		}
		.alternating__row-eyebrow:where(.alternating--shape-mixed .alternating__row:nth-child(3n + 1 of :not([hidden])) *),
		.alternating__title:where(.alternating--shape-mixed .alternating__row:nth-child(3n + 1 of :not([hidden])) *) {
			grid-column: 1;
			grid-row: auto / span 2;
		}
	}

	/* Plates: pages of a specimen book. Each row opens under a rule with its number large in the margin, and its picture
	   stands on a sheet of the field colour that shows at its top and start and runs off the page. */
	.alternating__row:where(.alternating--shape-plates *) {
		align-items: start;
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	/* Straight after another section's rule the first plate needs no second one. */
	.alternating:where(.alternating--shape-plates.alternating--joined) {
		padding-block-start: 0;
	}
	.alternating__row:where(.alternating--shape-plates.alternating--joined .alternating__rows > *):where(:nth-child(1 of :not([hidden]))) {
		border-block-start: 0;
	}
	.alternating__row:where(.alternating--shape-plates *)::before {
		content: counter(alternating);
		grid-row: 1;
		grid-column: 1;
		justify-self: end;
		display: block;
		min-width: 0;
		min-height: 0;
		margin: 0;
		background: none;
		color: var(--so-color-brand);
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-h1-size);
		line-height: 0.86;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	.alternating__copy:where(.alternating--shape-plates *) {
		padding-inline-end: max(3.25rem, var(--so-text-h1-size));
	}
	.alternating__frame:where(.alternating--shape-plates *) {
		margin-inline-end: calc(-1 * var(--so-container-gutter));
		padding-block-start: var(--so-space-lg);
		padding-inline-start: var(--so-space-lg);
		background: var(--so-color-field, var(--so-color-brand));
	}
	:where(.alternating--shape-plates .alternating__row .alternating__frame) :global(.alternating__picture) {
		aspect-ratio: 3 / 2;
	}
	@media (min-width: 1024px) {
		:where(.alternating--shape-plates) .alternating__rows {
			container-type: inline-size;
		}
		.alternating__row:where(.alternating--shape-plates .alternating__row) {
			grid-template-columns: calc((100% - 2 * var(--so-space-xl)) / 6) calc((100% - 2 * var(--so-space-xl)) * var(--alternating-plate-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
			align-items: stretch;
		}
		.alternating__row:where(.alternating--shape-plates .alternating__row)::before {
			grid-row: 1;
			grid-column: 1;
			justify-self: start;
			font-size: min(calc(var(--so-text-display-size) * 2), 22cqi);
		}
		.alternating__copy:where(.alternating--shape-plates .alternating__row > *) {
			grid-row: 1;
			grid-column: 2;
			padding-inline-end: 0;
		}
		.alternating__text:where(.alternating--shape-plates *) {
			margin-block-start: auto;
			padding-block-start: var(--so-space-xl);
		}
		.alternating__frame:where(.alternating--shape-plates .alternating__row > *) {
			grid-row: 1;
			grid-column: 3;
			margin-block-start: calc(-1 * var(--so-space-md));
			margin-inline-end: calc(-1 * max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2));
			padding-block-start: var(--so-space-2xl);
			padding-inline-start: var(--so-space-2xl);
		}
	}

	:where(.alternating--shape-plates.alternating--tone-inverse) .alternating__row::before {
		color: var(--so-color-accent);
	}
	:where(.alternating--shape-natural .alternating__frame) :global(img.alternating__picture) {
		aspect-ratio: auto;
		max-height: max(32rem, 85svh);
		object-fit: contain;
	}
	:where(.alternating--unnumbered) .alternating__row::before {
		display: none;
	}

	/* A row with no picture: its words alone under a rule, the title at the start and the rest from the half-way column. */
	.alternating__row:where(.alternating__row--bare) {
		padding-block-start: var(--so-space-lg);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	/* Straight after another section's rule, with no heading of its own, the first row needs neither a second rule nor
	   the space a picture stood in. */
	.alternating:where(.alternating--joined:has(> .alternating__inner > .alternating__rows > .alternating__row--bare:nth-child(1 of :not([hidden])))) {
		padding-block-start: 0;
	}
	.alternating__row:where(.alternating--joined .alternating__rows > .alternating__row--bare:nth-child(1 of :not([hidden]))) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	.alternating__row:where(.alternating__row--bare)::before {
		display: none;
	}
	.alternating__row:where(.alternating__row--bare + .alternating__row--bare) {
		margin-block-start: calc(var(--so-space-xl) * -1);
	}
	@media (min-width: 1024px) {
		.alternating__copy:where(.alternating__row--bare > *) {
			grid-row: 1;
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			max-width: none;
		}
		.alternating__copy:where(.alternating__row--bare > *) > * {
			grid-column: 2;
		}
		.alternating__row-eyebrow:where(.alternating__row--bare *),
		.alternating__title:where(.alternating__row--bare *) {
			grid-column: 1;
			grid-row: auto / span 2;
		}
		.alternating__text:where(.alternating__row--bare *) {
			margin-block-start: 0;
		}
	}

	/* A missing picture leaves the title and notes at reading width. A print without copy
	   can use the page's full width, with no empty type column or number floating above it. */
	.alternating__copy:where(.alternating__row--bare > *) {
		padding-inline-end: 0;
	}
	.alternating__row:where(.alternating__row--picture)::before {
		display: none;
	}
	:where(.alternating__row--picture) .alternating__frame {
		grid-column: 1 / -1;
		grid-row: 1;
	}
	.alternating:where([hidden]),
	.alternating__row:where([hidden]),
	.alternating__rows:where([hidden]),
	.alternating__copy:where([hidden]) {
		display: none;
	}
</style>
