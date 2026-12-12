<script>
	/**
	 * Key facts: a card of label and value pairs (opening hours, fees, what to bring) as a description list. Each pair
	 * is a hairline row, the label beside its value once the card is wide enough; stacked puts every label above its
	 * value, and grid sets the pairs out in columns. A value can link somewhere, such as a phone number or a map.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Key facts',
		headingLevel = 'h3',
		items = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div class={['facts', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(items)}
		<!-- A part only as a grid: the other layouts have one column, with no gap between columns to set. -->
		<dl class={['facts__list', variant_layout === 'grid' && so_o?.list]}>
			{#each items as item (item.id)}
				<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
					<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
					<dd class="facts__value-cell">
						{#if !has(item.value)}
							<span class="facts__empty">—</span>
						{:else if has(item.link)}
							<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" class={['facts__value-link', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</SoLink>
						{:else}
							<span data-so-text={so_text?.('items.value', item.id)} class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</span>
						{/if}
					</dd>
				</div>
			{/each}
		</dl>
	{/if}
</div>

<style>
	.facts {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.facts:where(.facts--tone-muted) {
		border: 0;
		background: var(--so-color-surface-alt);
	}
	.facts:where(.facts--tone-inverse) {
		border: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.facts__heading {
		max-width: 32em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}

	/* Rows ruled off by hairlines, closed by one below the last. */
	.facts__list {
		display: flex;
		flex-direction: column;
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.facts__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	/* Grid: pairs in columns, each under its own hairline, with no closing rule. */
	:where(.facts--layout-grid) .facts__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
		border-block-end: 0;
	}

	/* From a medium card the label sits beside its value; a grid's pairs share their rows' lines across columns. */
	@container (min-width: 480px) {
		:where(.facts--layout-default) .facts__row {
			display: grid;
			grid-template-columns: 10rem minmax(0, 1fr);
			gap: 0 var(--so-space-lg);
		}
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.facts--layout-grid) .facts__row {
			display: grid;
			grid-row: span 2;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			row-gap: var(--so-space-2xs);
		}
	}
	@container (min-width: 720px) {
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	.facts__label {
		min-width: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	/* A value runs the way its own words do, not the page: on a right-to-left page "1,250 R", "TOUR-42", "09:00–17:00"
	   and a phone number read as written, while an Arabic date still reads right to left. The cell keeps the page's
	   direction, so every value starts on the same edge. */
	.facts__value-cell {
		min-width: 0;
		max-width: 30em;
	}
	.facts__value {
		min-width: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-variant-numeric: tabular-nums;
		white-space: pre-line;
		unicode-bidi: plaintext;
	}
	/* Padded to a comfortable target without moving the line. */
	:where(.facts__value-cell) :global(.facts__value-link) {
		min-width: 0;
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-align: start;
		font-variant-numeric: tabular-nums;
		white-space: pre-line;
		unicode-bidi: plaintext;
	}
	.facts__empty {
		color: var(--so-color-muted);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	:where(.facts--tone-inverse) .facts__label,
	:where(.facts--tone-inverse) .facts__empty {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* Barrow's facts are a spec sheet, not a card: on the page's own ground they are hairline rows with the label in a
	   narrow column beside its value, from a column as narrow as a product page's buy column. Short facts (a size, a
	   finish, an origin) take one line each; a long one (an ingredient list) wraps in its own column. The muted and
	   dark tones stay panels. */
	.facts:where(.facts--tone-default) {
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		color: inherit;
	}
	.facts__heading {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.facts--tone-inverse) .facts__heading {
		color: inherit;
	}
	/* A heading set as a section title (an h1 or h2) is in the ground's ink, not the small label's muted one. */
	.facts__heading:where(h1, h2) {
		color: inherit;
	}
	.facts {
		gap: var(--so-space-sm);
	}
	.facts__list {
		border-block-end-color: var(--so-color-border);
	}
	.facts__row {
		border-block-start-color: var(--so-color-border);
	}
	:where(.facts--tone-inverse) .facts__list,
	:where(.facts--tone-inverse) .facts__row {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
	}
	.facts__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	@container (min-width: 320px) {
		:where(.facts--layout-default) .facts__row {
			display: grid;
			grid-template-columns: min(8.5rem, 32%) minmax(0, 1fr);
			gap: 0 var(--so-space-md);
		}
	}
	/* In a phone's column the label rail narrows, so a long value (an ingredient list) keeps most of the width. */
	@container (min-width: 320px) and (max-width: 439.98px) {
		:where(.facts--layout-default) .facts__row {
			grid-template-columns: min(6.5rem, 28%) minmax(0, 1fr);
			gap: 0 var(--so-space-sm);
		}
	}
	/* Words, not figures in a column: proportional numerals, so a hyphen in "hand-oiled" sits tight to its letters.
	   Numbers that are compared row by row belong in a table. */
	.facts__value,
	:where(.facts__value-cell) :global(.facts__value-link) {
		font-variant-numeric: normal;
	}
	/* With no ground of its own, the default sheet takes its ink from the ground it sits on: its labels, rules and links
	   are drawn from the inherited text colour, so on a dark product page they stay readable. On a light ground the
	   labels come out within a shade of the muted text colour. Last, so it wins over the generic heading and rule colours
	   above. */
	:where(.facts--tone-default) .facts__label,
	:where(.facts--tone-default) .facts__heading:where(:not(h1, h2)),
	:where(.facts--tone-default) .facts__empty {
		color: color-mix(in srgb, currentColor 74%, transparent);
	}
	:where(.facts--tone-default) .facts__list,
	:where(.facts--tone-default) .facts__row {
		border-color: color-mix(in srgb, currentColor 15%, transparent);
	}
	:where(.facts--tone-default .facts__value-cell) :global(.facts__value-link) {
		color: inherit;
		font-weight: var(--so-text-h3-weight);
	}
	/* A linked value keeps its underline (a link among plain values needs a cue besides weight), drawn faint at rest
	   and full on hover and focus, so a sheet of links reads as a sheet of values. */
	:where(.facts__value-cell) :global(.facts__value-link) {
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
		text-decoration-color: color-mix(in srgb, currentColor 35%, transparent);
	}
	:where(.facts__value-cell) :global(.facts__value-link:where(:focus-visible)) {
		text-decoration-color: currentColor;
	}
	@media (hover: hover) {
		:where(.facts__value-cell) :global(.facts__value-link:where(:hover)) {
			text-decoration-color: currentColor;
		}
	}
</style>
