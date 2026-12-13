<script>
	/**
	 * Key facts, Octavo: a ruled fact sheet.
	 * The one strong move: labels in small muted sans beside serif values, one hairline between every pair, set under
	 * one rule and a sans heading like the details panel of a book or a programme. The layout puts the labels beside
	 * the values, above them, or in a grid of pairs; the tone paints a ground only for Soft background and Dark. It has
	 * nothing around it for the column, slot or design it is placed in.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Edition details',
		headingLevel = 'h3',
		missingValue = '—',
		note = '',
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const listed = (item) => has(item.label) && (has(item.value) || has(missingValue));
	const filled = $derived(Array.isArray(items) && items.some(listed));
</script>

{#if has(heading) || filled || has(note) || so_editing}
	<div class={['facts', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if filled}
			<dl class={['facts__list', so_o?.list]}>
				{#each items as item (item.id)}
					{#if listed(item)}
						<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
							<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
							<!-- A value runs the way its own words do (dir="auto"): on a right-to-left page "09:00–17:00" or a phone number
							     reads as written, while an Arabic date still reads right to left. -->
							<dd class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
								{#if !has(item.value)}
									{missingValue}
								{:else if has(item.link)}
									<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" dir="auto">{item.value}</SoLink>
								{:else}
									<span data-so-text={so_text?.('items.value', item.id)} dir="auto">{item.value}</span>
								{/if}
							</dd>
						</div>
					{/if}
				{/each}
			</dl>
		{/if}
		{#if has(note)}
			<p data-so-text={so_text?.('note')} class={['facts__note', so_o?.note]}>{note}</p>
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/*
	 * Each tone paints its ground from the core tokens, so the base stylesheet's link and button colours for that ground
	 * hold. The plain tone's is the page's own, so on a page it shows nothing but its rule; Soft background and Dark add padding.
	 */
	:where(.facts--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.facts--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.facts--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.facts {
		container-type: inline-size;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-md);
		padding-inline: 0;
		border-block-start: 1px solid currentColor;
	}
	.facts:where(.facts--tone-muted, .facts--tone-inverse) {
		padding: var(--so-space-lg);
		border-block-start-color: transparent;
	}
	.facts__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}

	/* The labels' share of each row, in fifths: two beside the value's three, and never narrower than a short word. */
	.facts__list {
		--facts-label-share: 2;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.facts__row {
		display: grid;
		grid-template-columns: minmax(0, clamp(4rem, calc((100% - var(--so-space-md)) * var(--facts-label-share) / 5), 60%)) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: baseline;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.facts__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.facts--tone-inverse) .facts__label {
		color: inherit;
	}
	.facts__value {
		min-inline-size: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-variant-numeric: tabular-nums;
	}

	/* A linked value keeps a fingertip's height by borrowing the row's own padding, so rows stay the same height. */
	:where(.facts__value) :global(.so-link) {
		display: inline-block;
		max-inline-size: 100%;
		min-inline-size: min(100%, 2.75rem);
		min-block-size: 2.75rem;
		align-content: center;
		padding-block: var(--so-space-sm);
		margin-block: calc(-1 * var(--so-space-sm));
	}

	/* Labels above their values. */
	:where(.facts--layout-stacked) .facts__row {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
	}
	/* A grid of pairs: as many columns as fit, each pair labelled above its value. */
	:where(.facts--layout-grid) .facts__list {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
		column-gap: var(--so-space-lg);
	}
	:where(.facts--layout-grid) .facts__row {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
	}

	.facts__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		max-inline-size: 42em;
		color: var(--so-color-muted);
	}
	:where(.facts--tone-inverse) .facts__note {
		color: inherit;
	}
	@container (width < 19rem) {
		.facts__row {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-2xs);
		}
	}
</style>
