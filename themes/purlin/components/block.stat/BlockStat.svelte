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
	/*
	 * Purlin's figure: a hairline across the top with a short brand tab at its start, the label small above, then one
	 * large Space Grotesk figure with its unit beside it and a footnote under. Static: no counting up.
	 */
	:where(.stat--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.stat--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.stat--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.stat {
		position: relative;
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--stat-rule, var(--so-color-border));
	}
	.stat:where(.stat--tone-muted, .stat--tone-inverse) { padding-inline: var(--so-space-md); }
	.stat:where(.stat--tone-inverse) { --stat-rule: color-mix(in srgb, currentColor 24%, transparent); --stat-tab: var(--so-color-accent); }
	.stat::before {
		content: '';
		position: absolute;
		inset-block-start: -1px;
		inset-inline-start: 0;
		width: 2.5rem;
		height: 3px;
		background: var(--stat-tab, var(--so-color-brand));
	}
	.stat__figure { display: grid; gap: var(--so-space-xs); margin: 0; }
	.stat__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.stat--tone-inverse) .stat__label { color: color-mix(in srgb, currentColor 80%, transparent); }
	.stat__reading { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: var(--so-space-xs); margin: 0; }
	.stat__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		font-weight: var(--so-text-stat-weight);
		line-height: var(--so-text-stat-line-height);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.stat__unit {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.stat--tone-inverse) .stat__unit { color: color-mix(in srgb, currentColor 80%, transparent); }
	.stat__footnote { max-width: 30em; margin: 0; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); text-wrap: pretty; }
	:where(.stat--tone-inverse) .stat__footnote { color: color-mix(in srgb, currentColor 72%, transparent); }
</style>
