<script>
	/**
	 * Key facts: the practical detail (where, when, fees, access) as a description list on a hairline panel. Each fact
	 * is a ruled row, the label beside its value once the panel is wide enough, above it when narrow; "Labels above
	 * values" always stacks them and "Grid of pairs" sets the facts in columns. A value can link somewhere (a phone
	 * number, a map), and its line breaks are kept. An empty value shows a dash, so a row never reads as a gap.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Practical details',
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
		<dl class="facts__list">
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
	/* The panel is its own container, so a row stacks by the panel's width, not the screen's. */
	.facts {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.facts:where(.facts--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.facts:where(.facts--tone-inverse) {
		border-color: color-mix(in srgb, currentColor 18%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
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
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
	}
	/* A hairline across the top of every row. */
	.facts__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-2xs);
		min-height: 44px;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.facts__label {
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.facts--tone-inverse) .facts__label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.facts__value {
		margin: 0;
		white-space: pre-line;
		font-variant-numeric: tabular-nums;
	}

	/* A linked value is a 44 px target that takes no more room than its line. */
	:where(.facts__value) :global(a) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block: calc(-1 * var(--so-space-sm));
	}

	/* Beside: the label in a fixed column of its own once the panel is wide enough. */
	@container (min-width: 28rem) {
		:where(.facts--layout-default) .facts__row {
			grid-template-columns: minmax(6rem, 10rem) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: baseline;
		}
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
	}
	@container (min-width: 48rem) {
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
