<script>
	/** A single measure. Keep a label before the value for speech, and a comparable bar on an explicit scale. */
	import { has } from '../runtime/util.js';

	let {
		value = '61',
		unit = 'cm',
		label = 'Chest width',
		footnote = 'Size M, measured flat under the arms.',
		variant_tone = 'default',
		variant_size = 'display',
		variant_mark = 'rule',
		maximum = 100,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const measured = $derived(variant_mark === 'bar' && /^\d+(?:\.\d+)?$/.test(value.trim()) && maximum > 0 && Number(value) <= maximum);
</script>

<div
	class={['stat', 'stat--tone-' + variant_tone, 'stat--size-' + variant_size, !measured && variant_mark !== 'plain' && 'stat--ruled', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(value)}
		<svelte:element this={has(label) ? 'dl' : 'div'} class={['stat__figure', so_o?.figure]}>
			{#if has(label)}<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>{/if}
			<svelte:element this={has(label) ? 'dd' : 'p'} class="stat__reading">
				<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{value}</span>
				{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
				{#if measured}
					<span class="stat__track" aria-hidden="true"><span class="stat__bar" style:width={Number(value) / maximum * 100 + '%'}></span></span>
				{/if}
			</svelte:element>
		</svelte:element>
		{#if has(footnote)}
			<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>
		{/if}
	{/if}
</div>

<style>
	.stat {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		padding: var(--so-space-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	:global(:where(html:not([data-so-editing]))) .stat:where(:not(:has(.stat__figure))) {
		display: none;
	}
	.stat:where(.stat--ruled) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
	}
	.stat:where(.stat--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.stat:where(.stat--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.stat__figure {
		display: flex;
		gap: var(--so-space-xs);
		flex-direction: column;
	}
	.stat__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs);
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
		unicode-bidi: isolate;
	}
	:where(.stat--size-compact) .stat__value {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.stat__unit {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.stat__label {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.stat__track {
		flex-basis: 100%;
		background: color-mix(in srgb, currentColor 14%, transparent);
	}
	.stat__bar {
		display: block;
		height: var(--so-space-xs);
		background: currentColor;
	}
	.stat__footnote {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		max-width: 42rem;
		margin-block-start: auto;
	}
	:where(.stat--tone-inverse) .stat__footnote {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
</style>
