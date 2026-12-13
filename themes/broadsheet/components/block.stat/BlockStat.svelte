<script>
	/**
	 * Broadsheet's stat is one line of a ledger: the figure in the headline face with its unit in small capitals after
	 * it, and beside it, on the figure's baseline, the sentence that says what it counts; the footnote on its source sits
	 * under them in small print. In a narrow column the sentence drops under the figure. The label comes first in the
	 * source, so a screen reader hears what is counted before the number; the figure is moved to the start on screen.
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '6',
		unit = 'essays',
		label = 'Per issue, 4,000–9,000 words each',
		footnote = 'Counted from the fourteen issues in the archive, with eight to ten shorter dispatches besides.',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A figure that is only a range of numbers ("4,000–9,000") reads left to right on any page, so a right-to-left page
	// never shows its end first.
	const RANGE = /^[\p{Nd}.,\u066b\u066c\s\u00a0\u202f]+[–—-][\p{Nd}.,\u066b\u066c\s\u00a0\u202f]+$/u;
	const sign = $derived(has(value) && has(unit) && !/\p{L}/u.test(unit));
	const range = $derived(typeof value === 'string' && RANGE.test(value.trim()));
</script>

<div class={['stat', `stat--tone-${variant_tone}`, sign && 'stat--signed', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<!-- A figure with a label is a term and its description; without one, the figure stands alone. The value and unit
	     carry their own text markers in both cases. -->
	{#if has(label)}
		<dl class={['stat__figure', so_o?.figure]}>
			<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>
			<dd class="stat__reading">
				<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{#if range}<bdo dir="ltr">{value}</bdo>{:else if has(value)}{value}{:else}—{/if}</span>
				{#if has(value) && has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
			</dd>
		</dl>
	{:else if has(value)}
		<p class={['stat__figure', 'stat__reading', so_o?.figure]}>
			<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{#if range}<bdo dir="ltr">{value}</bdo>{:else}{value}{/if}</span>
			{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
		</p>
	{/if}
	{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
</div>

<style>
	/*
	 * On the page's own ground the stat has no edge or padding, so it shares the column's start edge; the soft and dark
	 * tones paint a ground and hold the line inside it. The root measures its own width, so the line folds in a narrow
	 * column whatever the screen.
	 */
	.stat {
		container-type: inline-size;
		min-inline-size: 0;
		overflow-wrap: anywhere;
		width: 100%;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.stat:where(.stat--tone-muted) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-surface-alt);
	}
	.stat:where(.stat--tone-inverse) {
		padding: var(--so-space-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The figure and its unit, then the sentence on their baseline when it keeps about eighteen characters' room beside
	   them; when the figure takes that room, the sentence drops under it. */
	.stat__figure {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-lg);
		margin: 0;
	}
	.stat__reading {
		display: flex;
		flex: 0 1 auto;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		min-width: 0;
		order: -1;
		margin: 0;
	}
	.stat__value,
	:where(.stat--signed) .stat__unit {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	/* The unit in small capitals after the figure, as the ledger sets it. */
	.stat__reading:where(.stat--signed *) {
		flex-wrap: nowrap;
		column-gap: 0;
	}
	:where(.stat:not(.stat--signed)) .stat__unit {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	.stat__label {
		flex: 1 1 18ch;
		min-width: 0;
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: balance;
	}
	/* The source note is small print, on the block's reading measure and no narrower cap (REVIEW.md D4, D8). */
	.stat__footnote {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	.stat__footnote:where(:only-child) {
		margin-block-start: 0;
	}
	/* In a narrow block the sentence takes a line of its own under the figure, whatever its length. */
	@container (width < 24rem) {
		.stat__label {
			flex-basis: 100%;
		}
	}
	:where(.stat--tone-inverse:not(.stat--signed)) .stat__unit,
	:where(.stat--tone-inverse) .stat__footnote {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
</style>
