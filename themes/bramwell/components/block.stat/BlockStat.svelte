<script>
	/**
	 * Stat, Bramwell: one figure in a ruled panel. The label sits on its own line over a hairline, the figure below it
	 * in tabular numerals with its unit on the same baseline, and the footnote at the foot says where it comes from.
	 * Without a label the figure stands alone.
	 */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';

	let {
		value = '45',
		unit = 'minutes',
		label = 'First conversation',
		footnote = 'Allow a little longer if you’d like us to look over a document.',
		source = '',
		sourceLink,
		variant_layout = 'ledger',
		so_editing = false,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Leave room for grouping marks, signs and currency symbols in a narrow column.
	// This bounds the type, without measuring the rendered text or cutting off digits.
	const length = $derived(Math.max(4, [...String(value ?? '')].length));
</script>

{#if has(value) || so_editing}
<div
	class={['stat', `stat--tone-${variant_tone}`, `stat--layout-${variant_layout}`, so_o?.root, className]}
	style:--stat-length={length}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<!-- Only use a definition list when the reading has a term. -->
	<svelte:element this={has(label) ? 'dl' : 'div'} class={['stat__figure', so_o?.figure]}>
		{#if has(label)}
			<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>
		{/if}
		<svelte:element this={has(label) ? 'dd' : 'p'} class="stat__reading">
			<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}><bdi>{value}</bdi></span>
			{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
		</svelte:element>
	</svelte:element>
	{#if has(footnote) || has(source)}
		<div class="stat__notes">
			{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
			{#if has(source)}
				<p class={['stat__source', so_o?.source]}>
					{#if has(sourceLink)}
						<SoLink link={sourceLink} appearance="plain" data-so-text={so_text?.('source')} class="stat__link">{source}</SoLink>
					{:else}
						<span data-so-text={so_text?.('source')}>{source}</span>
					{/if}
				</p>
			{/if}
		</div>
	{/if}
</div>
{/if}

<style>
	.stat {
		container: stat / inline-size;
		min-width: 0;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		width: 100%;
		padding: var(--so-space-md) min(8%, var(--so-space-lg));
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.stat:where(.stat--tone-muted) {
		border-color: transparent;
		background: var(--so-color-surface-alt);
	}
	.stat:where(.stat--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 14%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	/* The label is a ruled row, as in a ledger: a hairline closes it, the figure hangs below. */
	.stat__label {
		padding-block-end: var(--so-space-sm);
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		text-wrap: pretty;
	}
	/* The reading can sit alongside the label when both fit. Keep longer amounts
	   together in the full width. */
	@container stat (min-width: 26rem) {
		:where(.stat--layout-row) .stat__figure:where(:has(.stat__label)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			align-items: baseline;
			padding-block-end: var(--so-space-sm);
			border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		}
		:where(.stat--layout-row) .stat__label {
			padding: 0;
			border: 0;
		}
		:where(.stat--layout-row) .stat__reading:where(:not(:only-child)) {
			justify-content: end;
			text-align: end;
			--stat-fit: 93cqi;
		}
	}
	.stat__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
	}
	.stat__value {
		--stat-scale: 1;
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-stat-family);
		font-size: clamp(var(--so-text-lead-size), var(--stat-fit, 142cqi) / var(--stat-length), var(--so-text-stat-size) * var(--stat-scale));
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.stat__unit {
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.stat__notes {
		margin-block-start: auto;
		display: grid;
		gap: var(--so-space-xs);
	}
	.stat__source,
	.stat__footnote {
		max-width: 34em;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.stat__source {
		color: var(--so-color-brand);
	}
	:where(.stat--tone-inverse) .stat__source {
		color: inherit;
	}
	:where(.stat__source) :global(.stat__link) {
		display: block;
		width: fit-content;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block-end: min(0px, (1lh - 44px) / 2);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	:where(.stat--tone-inverse) .stat__label,
	:where(.stat--tone-inverse) .stat__unit,
	:where(.stat--tone-inverse) .stat__footnote {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
</style>
