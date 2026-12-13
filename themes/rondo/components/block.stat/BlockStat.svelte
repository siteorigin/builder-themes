<script>
	/**
	 * Stat: one figure in display type under a heavy ink rule, its unit beside it in the label face, what it counts below
	 * it and a footnote at the foot saying where the number comes from. No card chrome on paper; the muted and dark tones
	 * are solid fields. The label comes first in the source, so a screen reader hears what is counted before the number;
	 * the figure is moved above it on screen.
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '6–10',
		unit = 'weeks',
		label = 'Sample figure: first call to launch',
		footnote = 'Illustrative only. Replace it with a timeline you can stand behind.',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div class={['stat', variant_tone !== 'default' && `stat--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<dl class={['stat__figure', so_o?.figure]}>
		{#if has(label)}<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>{/if}
		<dd class="stat__reading">
			<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{value}</span>
			{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
		</dd>
	</dl>
	{#if has(footnote)}
		<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>
	{/if}
</div>

<style>
	.stat {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-lg);
		width: 100%;
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
		/* A ruled block has no ground of its own. Keep the section's text and link colours. */
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.stat:where(.stat--tone-muted) {
		padding: var(--so-space-lg);
		border-block-start: 0;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.stat:where(.stat--tone-inverse) {
		padding: var(--so-space-lg);
		border-block-start: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The figure reads first on screen, its unit on the same baseline. */
	.stat__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		order: -1;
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
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.stat__label {
		max-width: 28em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	.stat__footnote {
		max-width: 34em;
		margin-block-start: auto;
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.stat--tone-inverse) .stat__label {
		color: var(--so-color-on-inverse);
	}
	:where(.stat--tone-inverse) .stat__unit,
	:where(.stat--tone-inverse) .stat__footnote {
		color: var(--so-color-on-inverse);
	}
</style>
