<script>
	/**
	 * Stat, plain: a description list whose term says what is counted and whose description is the figure with its
	 * unit, then a footnote on where the figure comes from. Its tone is a modifier class for the theme to design, and it
	 * has nothing around it for the column, slot or design it is placed in. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '0',
		unit = '',
		label = 'What this figure measures',
		footnote = 'Where the figure comes from, or when it was measured.',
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
	/* Waypost: square, ruled and token-only. A block sits inside a column or slot, so it carries no section padding. */

	.stat {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
		min-width: 0;
		margin: 0;
	--stat-rule: var(--so-color-border);
	--stat-muted: var(--so-color-muted);
	--stat-accent: var(--so-color-brand);
	}
	.stat:where(.stat--tone-default) {
		padding: var(--so-space-lg);
		border: 1px solid var(--stat-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.stat:where(.stat--tone-muted) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--stat-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.stat:where(.stat--tone-inverse) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--stat-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--stat-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--stat-accent: var(--so-color-accent);
	}

	/* The label above the figure, as every Waypost fact reads; the figure in the display face. */
	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.stat__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--stat-muted);
	}
	.stat__reading {
		margin: 0;
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		column-gap: var(--so-space-xs);
	}
	.stat__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.stat__unit {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--stat-muted);
	}
	.stat__footnote {
		max-width: 32em;
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid var(--stat-rule);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--stat-muted);
	}
</style>
