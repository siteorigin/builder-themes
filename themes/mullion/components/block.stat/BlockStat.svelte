<script>
	/** A single figure with its caption, its unit on the baseline and a source below it. */
	import { has } from '../runtime/util.js';

	let {
		value = '2',
		unit = 'weeks',
		label = 'From first visit to written proposal',
		footnote = 'Measured across our last eight commissions.',
		variant_tone = 'default',
		variant_size = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const shown = $derived(has(value) || has(label) || has(footnote));
	// Only a block that paints its own background starts a new colour scheme.
	const ground = $derived(variant_tone === 'default' ? 'plain' : `tone-${variant_tone}`);
</script>

<div hidden={!shown && !so_editing} class={['stat', `stat--${ground}`, `stat--size-${variant_size}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(label) || has(value)}
		<figure class={['stat__figure', so_o?.figure]}>
			{#if has(label)}
				<figcaption class="stat__caption">
					<span data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</span>
				</figcaption>
			{/if}
			{#if has(value)}
				<p class="stat__reading">
					<span dir="auto" data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{value}</span>
					{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
				</p>
			{/if}
		</figure>
	{/if}
	{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
</div>

<style>
	/* On the page's ground it takes the ground's ink (a dark section's too), its quieter text and rules mixed from it;
	   a tone with a ground of its own sets its own. */
	.stat:where(:not([hidden])) {
		display: flex;
	}
	.stat {
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--stat-rule);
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
		display: block;
		max-width: 24em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 0.78;
	}
	.stat__reading {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		column-gap: var(--so-space-xs);
		margin: 0;
	}
	.stat__value {
		min-width: 0;
		max-width: 100%;
		overflow-wrap: anywhere;
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums;
	}
	:where(.stat--size-compact) .stat__value {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.stat__unit {
		max-width: 100%;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		opacity: 0.78;
	}
	.stat__footnote {
		max-width: 28em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 0.78;
	}
</style>
