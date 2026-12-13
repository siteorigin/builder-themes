<script>
	/**
	 * Stat. The move: one large sans figure under a hairline, its label above it in muted small sans and its
	 * footnote below, so a row of them reads as a ruled table of figures. Tabular numerals; a unit sits on the
	 * baseline beside the figure, smaller and muted. No box, no icon.
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '4',
		unit = 'a year',
		unitPosition = 'after',
		label = 'Issues of Field Notes Quarterly',
		footnote = 'One for each season, on a single theme.',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if has(value) || so_editing}
	<div class={['stat', `stat--tone-${variant_tone}`, `stat--unit-${unitPosition}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<!-- A figure with a label is a term and its description. Without one, it stands alone. -->
		{#if has(label)}
			<dl class={['stat__figure', so_o?.figure]}>
				<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>
				<dd class="stat__reading">
					<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}><bdi>{value}</bdi></span>
					{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}><bdi>{unit}</bdi></span>{/if}
				</dd>
			</dl>
		{:else}
			<p class={['stat__figure', 'stat__reading', so_o?.figure]}>
				<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}><bdi>{value}</bdi></span>
				{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}><bdi>{unit}</bdi></span>{/if}
			</p>
		{/if}
		{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.stat) {
		--stat-muted: var(--so-color-muted);
	}
	.stat {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		border-block-start: var(--so-border-default);
		padding-block-start: var(--so-space-sm);
	}
	:where(.stat--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.stat--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		padding: var(--so-space-sm) var(--so-space-md) var(--so-space-md);
	}
	:where(.stat--tone-inverse) {
		--stat-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		padding: var(--so-space-sm) var(--so-space-md) var(--so-space-md);
	}
	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		margin: 0;
	}
	.stat__label {
		max-width: 32ch;
		color: var(--stat-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.stat__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin: 0;
		font-variant-numeric: tabular-nums lining-nums;
	}
	.stat__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.stat__unit {
		color: var(--stat-muted);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-small-weight);
	}
	.stat__footnote {
		max-width: 40ch;
		color: var(--stat-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	:where(.stat--unit-before) .stat__unit {
		order: -1;
	}
	:where(.stat--unit-below) .stat__unit {
		flex-basis: 100%;
		margin-block-start: var(--so-space-2xs);
	}
</style>
