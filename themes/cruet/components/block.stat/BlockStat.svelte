<script>
	/**
	 * Stat, Cruet's ledger figure: a hairline rectangle in which the label is a small tracked caption, the figure is set
	 * large in the display face in tabular lining numerals, and a dotted rule divides it from the footnote that says where
	 * it comes from. Its tone is a modifier class (paper, soft band or the dark brown).
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '48',
		unit = 'hours',
		label = 'Notice for large orders',
		footnote = 'For six loaves or more, please order two mornings ahead.',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// A range made of figures alone keeps its endpoints in order in either reading direction.
	const numericRange = $derived(/\p{Nd}.*[–—-].*\p{Nd}/u.test(value) && !/\p{L}/u.test(value));
</script>

<div
	class={['stat', `stat--tone-${variant_tone}`, `stat--layout-${variant_layout}`, so_o?.root, className]}
	hidden={!has(value) && !so_editing}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<figure class={['stat__figure', so_o?.figure]}>
		{#if has(label)}
			<figcaption data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</figcaption>
		{/if}
		<p class={['stat__reading', so_o?.reading]}>
			<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]} dir={numericRange ? 'ltr' : 'auto'}>{value}</span>
			{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
		</p>
	</figure>
	{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
</div>

<style>
	.stat:where(:not([hidden])) {
		display: flex;
	}
	.stat {
		--stat-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		flex-direction: column;
		min-inline-size: 0;
		gap: var(--so-space-sm);
		padding: var(--so-space-lg);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.stat:where(.stat--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.stat:where(.stat--tone-inverse) {
		--stat-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
	}
	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.stat__label {
		margin: 0;
		color: var(--so-color-muted);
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
		color: var(--so-color-muted);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		overflow-wrap: anywhere;
		line-height: var(--so-text-body-line-height);
	}
	.stat__footnote {
		margin: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted var(--stat-rule);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.stat--tone-inverse) .stat__label,
	:where(.stat--tone-inverse) .stat__unit,
	:where(.stat--tone-inverse) .stat__footnote {
		color: var(--so-color-on-inverse);
	}
	/* A shelf label between two notes, or a single line of figures in a wider space. */
	.stat--layout-centered {
		text-align: center;
	}
	:where(.stat--layout-centered) .stat__reading {
		justify-content: center;
	}
	:where(.stat--layout-line) .stat__figure {
		flex-flow: row wrap;
		align-items: center;
		column-gap: var(--so-space-lg);
	}
	:where(.stat--layout-line) .stat__label {
		flex: 1 1 min(100%, 12rem);
	}
	:where(.stat--layout-line) .stat__reading {
		max-inline-size: 100%;
	}
</style>
