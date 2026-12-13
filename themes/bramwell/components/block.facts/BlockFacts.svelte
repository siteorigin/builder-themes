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
		showEmpty = true,
		emptyLabel = '—',
		columns = '3',
		note = '',
		so_editing = false,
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
	const shown = $derived((items ?? []).filter(item => so_editing || has(item.value) || (has(item.label) && showEmpty && has(emptyLabel))));
	const paired = $derived(shown.every(item => has(item.label)));
	const across = $derived(Math.min(columns === '4' ? 4 : columns === '2' ? 2 : 3, Math.max(1, shown.length)));
</script>

{#if shown.length || so_editing}
<div
	class={['facts', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]}
	style:--facts-columns={across}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if shown.length}
		<!-- A missing label leaves the remaining value intact and makes this a set of plain pairs. -->
		<svelte:element this={paired ? 'dl' : 'div'} class={['facts__list', so_o?.list]}>
			{#each items as item (item.id)}
				{#if shown.includes(item)}
					<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
						{#if has(item.label)}
							<svelte:element this={paired ? 'dt' : 'p'} data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</svelte:element>
						{/if}
						<svelte:element this={paired ? 'dd' : 'p'} class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
							{#if !has(item.value)}
								<span class="facts__empty">{emptyLabel}</span>
							{:else if has(item.link)}
								<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" class="facts__link"><bdi>{item.value}</bdi></SoLink>
							{:else}
								<bdi data-so-text={so_text?.('items.value', item.id)}>{item.value}</bdi>
							{/if}
						</svelte:element>
					</div>
				{/if}
			{/each}
		</svelte:element>
	{/if}
	{#if has(note)}
		<p data-so-text={so_text?.('note')} class={['facts__note', so_o?.note]}>{note}</p>
	{/if}
</div>
{/if}

<style>
	.facts {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-sm);
		container: facts / inline-size;
		overflow-wrap: anywhere;
		min-width: 0;
		width: 100%;
		padding: var(--so-space-md) min(8%, var(--so-space-lg)) var(--so-space-xs);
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
		--facts-share: 30;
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
			grid-template-columns: min(16rem, calc(var(--facts-share) * 1%)) minmax(0, 1fr);
			gap: 0 var(--so-space-lg);
		}
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(min(2, var(--facts-columns)), minmax(0, 1fr));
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
			grid-template-columns: repeat(min(3, var(--facts-columns)), minmax(0, 1fr));
		}
	}

	@container facts (min-width: 60rem) {
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(var(--facts-columns), minmax(0, 1fr));
		}
	}
	.facts__value:where(:only-child) {
		grid-column: 1 / -1;
	}
	:where(.facts--layout-grid) .facts__value:where(:only-child) {
		grid-row: 1 / -1;
	}
	.facts__note {
		max-width: 60ch;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
		margin-block-end: var(--so-space-sm);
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
	:where(.facts--tone-inverse) .facts__note,
	:where(.facts--tone-inverse) .facts__empty {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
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
	/* At stacked widths leave the label outside its following value’s touch target. */
	.facts__row:where(:has(:global(.facts__link))) {
		row-gap: var(--so-space-sm);
	}
	:where(.facts__value) :global(.facts__link) {
		display: block;
		width: fit-content;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		margin-block: min(0px, (1lh - 44px) / 2);
		padding-block: max(0px, (44px - 1lh) / 2);
		text-align: start;
	}
</style>
