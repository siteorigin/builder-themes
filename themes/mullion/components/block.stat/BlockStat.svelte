<script>
	/**
	 * Stat: one figure, small and exact. A rule above it, what is counted in the quiet ink, the figure in the statistic
	 * style with its unit beside it on the baseline, and a footnote on where the figure comes from. A figure with no label
	 * stands alone.
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '2',
		unit = 'weeks',
		label = 'From first visit to written proposal',
		footnote = 'A typical turnaround for a single project.',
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
	/* On the page's ground it takes the ground's ink (a dark section's too), its quieter text and rules mixed from it;
	   a tone with a ground of its own sets its own. */
	.stat {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--stat-rule);
		--stat-quiet: color-mix(in srgb, currentColor 70%, transparent);
		--stat-rule: currentColor;
	}
	/* A ground of its own gets room inside it; on the page's ground the figure hangs from its rule alone. */
	.stat:where(.stat--tone-muted) {
		color: var(--so-color-text);
		padding: var(--so-space-lg);
		border-block-start: 0;
		background: var(--so-color-surface-alt);
	}
	.stat:where(.stat--tone-inverse) {
		--stat-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--stat-rule: var(--so-color-on-inverse);
		padding: var(--so-space-lg);
		border-block-start: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	/* What is counted first, small, then the figure under it. */
	.stat__label {
		max-width: 24em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--stat-quiet);
	}
	.stat__reading {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		column-gap: var(--so-space-xs);
		margin: 0;
	}
	.stat__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
	}
	.stat__unit {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--stat-quiet);
	}
	.stat__footnote {
		max-width: 28em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--stat-quiet);
	}
</style>
