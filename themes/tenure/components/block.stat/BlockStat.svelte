<script>
	/**
	 * Figure: a description list whose term says what is counted and whose description is the figure with its unit,
	 * shown figure first: a serif figure on a hairline, the label under it, then a small footnote on where the figure
	 * comes from. On paper it is set apart by the rule alone; linen and deep give it a ground of its own. A block: it
	 * goes inside a column, a grid cell or a component's slot.
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '12',
		unit = 'months',
		label = 'between full reviews of your plan',
		footnote = 'Sooner whenever your circumstances change.',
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
	:where(.stat) {
		--stat-rule: var(--so-color-border);
		--stat-figure: var(--so-color-brand);
		--stat-quiet: var(--so-color-muted);
	}
	.stat {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--stat-rule);
	}
	/* Paper paints the page's own ground under the block, so its links keep the page's colours inside a darker section. */
	:where(.stat--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.stat--tone-muted) {
		--stat-rule: transparent;
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.stat--tone-inverse) {
		--stat-rule: transparent;
		--stat-figure: currentColor;
		--stat-quiet: color-mix(in srgb, currentColor 80%, transparent);
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	/* The figure reads first; the term that names it follows. */
	.stat__reading {
		order: -1;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin: 0;
		color: var(--stat-figure);
	}
	.stat__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		font-weight: var(--so-text-stat-weight);
		line-height: var(--so-text-stat-line-height);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: lining-nums;
	}
	.stat__unit {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.stat__label {
		max-width: 24em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.stat__footnote {
		max-width: 34em;
		color: var(--stat-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
</style>
