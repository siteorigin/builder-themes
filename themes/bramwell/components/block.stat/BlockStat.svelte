<script>
	/**
	 * Stat, Bramwell: one figure in a ruled panel. The label sits on its own line over a hairline, the figure below it
	 * in tabular numerals with its unit on the same baseline, and the footnote at the foot says where it comes from.
	 * Without a label the figure stands alone.
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '45',
		unit = 'minutes',
		label = 'First conversation',
		footnote = 'No charge, and no obligation to continue.',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div class={['stat', `stat--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<!-- A figure with a label is a term and its description; without one, the figure stands alone. The value and unit
	     are written out in each (not a snippet), so the assistant finds their text from a selected part. -->
	{#if has(label)}
		<dl class={['stat__figure', so_o?.figure]}>
			<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>
			<dd class="stat__reading">
				<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{value}</span>
				{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
			</dd>
		</dl>
	{:else}
		<p class={['stat__figure', 'stat__reading', so_o?.figure]}>
			<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{value}</span>
			{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
		</p>
	{/if}
	{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
</div>

<style>
	.stat {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		width: 100%;
		padding: var(--so-space-md) var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.stat:where(.stat--tone-muted) {
		border-color: transparent;
		background: var(--so-color-surface-alt);
	}
	.stat:where(.stat--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 14%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	/* The label is a ruled row, as in a ledger: a hairline closes it, the figure hangs below. */
	.stat__label {
		padding-block-end: var(--so-space-sm);
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		text-wrap: pretty;
	}
	.stat__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
	}
	.stat__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.stat__unit {
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.stat__footnote {
		max-width: 34em;
		margin-block-start: auto;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.stat--tone-inverse) .stat__label,
	:where(.stat--tone-inverse) .stat__unit,
	:where(.stat--tone-inverse) .stat__footnote {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
</style>
