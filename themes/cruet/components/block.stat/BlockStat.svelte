<script>
	/**
	 * Stat, Cruet's ledger figure: a hairline rectangle in which the label is a small tracked caption, the figure is set
	 * large in the display face in tabular lining numerals, and a dotted rule divides it from the footnote that says where
	 * it comes from. Its tone is a modifier class (paper, soft band or the dark brown).
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '7',
		unit = 'mornings',
		label = 'We open for breakfast',
		footnote = 'Counted from our own weekly hours.',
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
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.stat) {
		--stat-ground: var(--so-color-surface);
		--stat-ink: var(--so-color-text);
		--stat-quiet: var(--so-color-muted);
		--stat-edge: var(--so-color-border);
		--stat-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--stat-mark: var(--so-color-olive, var(--so-color-muted));
	}
	:where(.stat--tone-muted) {
		--stat-ground: var(--so-color-surface-alt);
	}
	:where(.stat--tone-inverse) {
		--stat-ground: var(--so-color-inverse);
		--stat-ink: var(--so-color-on-inverse);
		--stat-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--stat-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--stat-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--stat-mark: var(--so-color-accent);
	}
	.stat {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		padding: var(--so-space-lg);
		border: 1px solid var(--stat-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--stat-ground);
		color: var(--stat-ink);
	}
	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.stat__label {
		margin: 0;
		color: var(--stat-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		overflow-wrap: anywhere;
	}
	.stat__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-xs);
		margin: 0;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.stat__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		overflow-wrap: anywhere;
	}
	.stat__unit {
		color: var(--stat-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.stat__footnote {
		margin: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted var(--stat-rule);
		color: var(--stat-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	/* With no footnote the figure stands alone: no empty rule is drawn. */
</style>
