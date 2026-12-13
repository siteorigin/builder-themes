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
		heading = 'Good to know',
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
	/* Waypost: square, ruled and token-only. A block sits inside a column or slot, so it carries no section padding. */

	.facts {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		margin: 0;
	--facts-rule: var(--so-color-border);
	--facts-muted: var(--so-color-muted);
	--facts-accent: var(--so-color-brand);
	}
	.facts:where(.facts--tone-default) {
		padding: var(--so-space-lg);
		border: 1px solid var(--facts-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.facts:where(.facts--tone-muted) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--facts-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.facts:where(.facts--tone-inverse) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--facts-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--facts-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--facts-accent: var(--so-color-accent);
	}

	.facts__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.facts__list {
		margin: 0;
		border-block-start: 1px solid var(--facts-rule);
	}
	.facts__list:where(.facts--layout-grid *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.facts__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
		border-block-end: 1px solid var(--facts-rule);
	}
	/* Label over value: the label small caps, the value larger, with tabular figures. */
	.facts__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--facts-muted);
	}
	.facts__value {
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	@media (max-width: 767.98px), (any-pointer: coarse) {
		:where(.facts__value) :global(.so-link) {
			display: inline-block;
			min-width: 44px;
			min-height: 44px;
			align-content: center;
			margin-block: min(0px, calc((1lh - 44px) / 2));
		}
	}
	@media (min-width: 480px) {
		/* Labels beside values: the label in a start column, the value after it. */
		:where(.facts--layout-default) .facts__row {
			grid-template-columns: minmax(7rem, 12rem) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: baseline;
		}
		/* A grid of pairs: label over value, as many columns as fit, each hung from the list's rule. */
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
			column-gap: var(--so-space-lg);
			border-block-start: 0;
		}
		:where(.facts--layout-grid) .facts__row {
			align-content: start;
			border-block-start: 1px solid var(--facts-rule);
			border-block-end: 0;
		}
	}
</style>
