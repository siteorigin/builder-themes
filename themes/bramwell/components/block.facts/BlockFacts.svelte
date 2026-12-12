<script>
	/**
	 * Key facts, Bramwell: a compact ruled panel. The heading sits over one ink rule, then label and value rows each
	 * under a hairline, tabular so figures and times line up; a value with a link is a plain link, an empty one a dash.
	 * Its layout puts labels beside values (default), above them (stacked) or sets the pairs in columns (grid).
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'An introductory conversation',
		headingLevel = 'h3',
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div class={['facts', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(items)}
		<dl class={['facts__list', variant_layout === 'grid' && so_o?.list]}>
			{#each items as item (item.id)}
				<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
					<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
					<!-- A value runs the way its own words do (dir="auto"): on a right-to-left page "09:00–17:00" or a phone number
					     reads as written, while an Arabic date still reads right to left. -->
					<dd class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
						{#if !has(item.value)}
							<span class="facts__empty">—</span>
						{:else if has(item.link)}
							<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" dir="auto" class="facts__link">{item.value}</SoLink>
						{:else}
							<span data-so-text={so_text?.('items.value', item.id)} dir="auto">{item.value}</span>
						{/if}
					</dd>
				</div>
			{/each}
		</dl>
	{/if}
</div>

<style>
	.facts {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-sm);
		container-type: inline-size;
		width: 100%;
		padding: var(--so-space-lg) var(--so-space-lg) var(--so-space-xs);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.facts:where(.facts--tone-muted) {
		border-color: transparent;
		background: var(--so-color-surface-alt);
	}
	.facts:where(.facts--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 14%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* One ink rule closes the heading; the rows under it are hairlines. */
	.facts__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.facts__list {
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid color-mix(in srgb, currentColor 80%, transparent);
	}
	.facts__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.facts--layout-default, .facts--layout-stacked) .facts__row:where(:last-child) {
		border-block-end: 0;
	}
	:where(.facts--layout-grid) .facts__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
	}

	/* From a medium panel the label sits beside its value; a grid's pairs share their lines across columns. */
	@container (min-width: 480px) {
		:where(.facts--layout-default) .facts__row {
			display: grid;
			grid-template-columns: minmax(7rem, 10rem) minmax(0, 1fr);
			gap: 0 var(--so-space-lg);
		}
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.facts--layout-grid) .facts__row {
			display: grid;
			grid-row: span 2;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			row-gap: var(--so-space-2xs);
		}
	}
	@container (min-width: 720px) {
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	.facts__label {
		min-width: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.facts--tone-inverse) .facts__label,
	:where(.facts--tone-inverse) .facts__empty {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	/* The cell keeps the page's direction so every value starts on one edge; each value's own words run as written (dir="auto"). */
	.facts__value {
		min-width: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
		white-space: pre-line;
	}
	.facts__empty {
		color: var(--so-color-muted);
	}
	:where(.facts__value) :global(.facts__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block: calc((1lh - 44px) / 2);
		text-align: start;
	}
</style>
