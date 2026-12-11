<script>
	/**
	 * The practical facts: where, how long, in what form and how to reach us. Each fact is a line icon, a visible
	 * label and a value (a telephone number or an address is a real link when it has one), set in a quiet framed panel
	 * or as an open hairline list. A fact with no value is left out rather than shown with a dash, and with every
	 * fact gone only the heading remains. It is a block, not a section: it has nothing around it for the column, slot
	 * or design it is placed in.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'The practical details',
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
				{#if has(item.value)}
					<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
						{#if has(item.icon)}<span class={['facts__icon', so_o?.icon, so_oi?.[item.id]?.icon]} aria-hidden="true"><SoIcon name={item.icon} /></span>{/if}
						<div class="facts__text">
							{#if has(item.label)}<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>{/if}
							<!-- A value runs the way its own words do (dir="auto"): on a right-to-left page "09:00–17:00" or a phone number
							     reads as written, while an Arabic date still reads right to left. -->
							<dd class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
								{#if has(item.link)}
									<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" dir="auto" class="facts__link">{item.value}</SoLink>
								{:else}
									<span data-so-text={so_text?.('items.value', item.id)} dir="auto">{item.value}</span>
								{/if}
							</dd>
						</div>
					</div>
				{/if}
			{/each}
		</dl>
	{/if}
</div>

<style>
	/* The panel: a quiet frame on the theme's surface. The open list has none, until a tone gives it a ground. */
	.facts {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		color: var(--so-color-text);
	}
	.facts:where(.facts--layout-default, .facts--layout-grid) {
		padding: var(--so-space-lg);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
	}
	.facts:where(.facts--tone-muted) {
		padding: var(--so-space-lg);
		background: var(--so-color-surface-alt);
		border: 1px solid transparent;
		border-radius: var(--so-radius-md);
	}
	.facts:where(.facts--tone-inverse) {
		padding: var(--so-space-lg);
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		border: 1px solid transparent;
		border-radius: var(--so-radius-md);
	}
	.facts__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}

	/* The facts: each a row of icon and text, ruled off from the one before. */
	.facts__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
	}
	.facts__row {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		min-width: 0;
	}
	.facts__row:where(:first-child) {
		border-block-start: 0;
		padding-block-start: 0;
	}
	.facts__row:where(:last-child) {
		padding-block-end: 0;
	}
	/* The icon on the theme's accent-washed tile, as in the hero's practical strip: the same mark wherever practical
	   facts are listed. */
	.facts__icon {
		display: flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-accent) 45%, var(--so-color-surface));
		color: var(--so-color-brand-strong);
		font-size: 1.1em;
	}
	:where(.facts--tone-inverse) .facts__icon {
		background: color-mix(in srgb, var(--so-color-on-inverse) 12%, transparent);
		color: var(--so-color-accent);
	}
	.facts__text {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.facts__label {
		margin: 0;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.facts--tone-inverse) .facts__label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.facts__value {
		margin: 0;
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	:where(.facts__value) :global(.facts__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-block: calc(var(--so-space-sm) * -1);
	}

	/* The Grid layout: from tablet the facts sit two across with no rules between them, each its own cell. */
	@media (min-width: 768px) {
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-lg);
		}
		:where(.facts--layout-grid) .facts__row {
			padding-block: 0;
			border-block-start: 0;
		}
		/* An odd last fact takes the whole row rather than leaving half of it empty. */
		:where(.facts--layout-grid) .facts__row:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
</style>
