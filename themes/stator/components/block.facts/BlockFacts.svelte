<script>
	/**
	 * Key facts, plain: a heading, then a description list of labels and their values, a value linking somewhere when it
	 * has a link and showing a dash when it is empty. Its tone and layout (labels beside, above or in a grid) are
	 * modifier classes for the theme to design, and it has nothing around it for the column, slot or design it is placed
	 * in. It keeps the contract and carries no design: redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Requirements',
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
		<dl class={['facts__list', so_o?.factsList]}>
			{#each items as item (item.id)}
				<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
					<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
					<!-- A value runs the way its own words do (dir="auto"): on a right-to-left page "09:00–17:00" or a phone number
					     reads as written, while an Arabic date still reads right to left. -->
					<dd class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
						{#if !has(item.value)}
							—
						{:else if has(item.link)}
							<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" dir="auto">{item.value}</SoLink>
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
	:where(.facts) {
		--facts-muted: var(--so-color-muted);
		--facts-line: var(--so-color-border);
		--facts-mark: var(--so-color-brand);
		--facts-rule: var(--so-color-text);
	}
	:where(.facts--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.facts--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--facts-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.facts--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--facts-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--facts-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--facts-mark: var(--so-color-accent);
		--facts-rule: var(--so-color-on-inverse);
	}

	.facts__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.facts {
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--facts-rule);
	}

	/* On a soft or dark ground the block is a panel on it; on the page it is a ruled run with no box. The panel's edge
	   is one hairline all round: its rule holds the root's class, so it wins over the ruled run's darker top edge. */
	.facts:where(.facts--tone-muted, .facts--tone-inverse) {
		padding: var(--so-space-lg);
		border: 1px solid var(--facts-line);
		border-radius: var(--so-radius-lg);
		border-block-start-color: var(--facts-line);
	}

	:where(.facts--tone-muted, .facts--tone-inverse) {
		padding-block-start: var(--so-space-lg);
	}
	.facts__heading {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.facts__list {
		--facts-label-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
	}
	.facts__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--facts-line);
	}
	.facts__label {
		color: var(--facts-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
		overflow-wrap: anywhere;
	}
	.facts__value {
		margin: 0;
		min-width: 0;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		overflow-wrap: anywhere;
	}
	/* Labels beside values: from tablet up, a label column and the value. */
	@media (min-width: 480px) {
		:where(.facts--layout-default) .facts__row {
			grid-template-columns: calc((100% - var(--so-space-md)) * var(--facts-label-split) / 12) minmax(0, 1fr);
			align-items: baseline;
			column-gap: var(--so-space-md);
		}
	}
	/*
	 * A grid of pairs: a requirements sheet. Every pair is a cell hung from a hairline, the label above, the value in
	 * the body's own size, as many columns as the width holds.
	 */
	:where(.facts--layout-grid) .facts__list {
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
		column-gap: var(--so-space-lg);
	}
	:where(.facts--layout-grid) .facts__row {
		align-content: start;
		padding-block: var(--so-space-md) var(--so-space-lg);
	}
	@media (any-pointer: coarse) {
		:where(.facts__value) :global(a) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}
</style>
