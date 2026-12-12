<script>
	/**
	 * Stat: one figure on a hairline panel. The label says what is counted, the figure sits large beneath it in
	 * tabular numerals with its unit on the same baseline, and a small note under a rule says where it comes from.
	 * Without a label the figure stands alone. The figure is content the owner supplies, never a claim the theme makes.
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '6',
		unit = 'weeks',
		label = 'Length of the course',
		footnote = 'A sample figure: replace it with your own, and say where it comes from.',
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
		gap: var(--so-space-sm);
		width: 100%;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.stat:where(.stat--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.stat:where(.stat--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.stat__label {
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		max-width: 28em;
	}
	:where(.stat--tone-inverse) .stat__label,
	:where(.stat--tone-inverse) .stat__footnote {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.stat__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		font-variant-numeric: tabular-nums;
	}
	.stat__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.stat__unit {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	/* The note sits under its own rule, so a figure and its source read as two things. */
	.stat__footnote {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
</style>
