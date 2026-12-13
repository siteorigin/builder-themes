<script>
	import { has } from '../runtime/util.js';

	let {
		value = '14',
		unit = '',
		label = 'Guest rooms',
		footnote = 'In the main house, the loft and the gatehouse.',
		variant_size = 'display',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if has(value) || so_editing}
	<div class={['stat', variant_size === 'compact' && 'stat--compact', variant_tone === 'plain' ? 'stat--plain' : `stat--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<!-- A labelled measurement pairs a term and value. -->
		{#if has(label)}
			<dl class={['stat__figure', so_o?.figure]}>
				<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>
				<dd class="stat__reading">
					<span data-so-text={so_text?.('value')} dir="auto" class={['stat__value', so_o?.value]}>{value}</span>
					{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
				</dd>
			</dl>
		{:else}
			<p class={['stat__figure', 'stat__reading', so_o?.figure]}>
				<span data-so-text={so_text?.('value')} dir="auto" class={['stat__value', so_o?.value]}>{value}</span>
				{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
			</p>
		{/if}
		{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.stat {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
		margin: 0;
		--stat-rule: var(--so-color-border);
		--stat-muted: var(--so-color-muted);
	}
	.stat:where(.stat--plain) {
		--stat-rule: color-mix(in srgb, currentColor 26%, transparent);
		--stat-muted: currentColor;
		color: inherit;
	}
	.stat:where(.stat--tone-default) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border: 1px solid var(--stat-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.stat:where(.stat--tone-muted) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--stat-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.stat:where(.stat--tone-inverse) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--stat-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--stat-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
	}

	/* A measured figure in the display face, with its label above. */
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
	:where(.stat--compact) .stat__value {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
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
