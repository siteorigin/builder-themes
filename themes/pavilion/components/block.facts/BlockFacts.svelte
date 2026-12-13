<script>
	/**
	 * Key facts for a column or a slot. A panel responds to its own width. A labelled list uses terms and
	 * definitions. A note without a label gets the whole row and the group becomes a simple list.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Practical details',
		headingLevel = 'h3',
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
	const rows = $derived((items ?? []).filter((item) => has(item.value)));
	const defined = $derived(rows.every((item) => has(item.label)));
	const three = $derived(rows.length % 3 === 0 || (rows.length > 4 && rows.length % 2 !== 0));
	const lines = (value) => String(value ?? '').split(/\r?\n/).filter((line) => line.trim());
	const clockRange = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet value(text)}
	{#each lines(text) as line, i (i)}
		{#if i > 0}<br />{/if}
		{#if clockRange.test(line)}
			{#each line.split(clockRange) as run, j (j)}{#if j % 2}<bdo dir="ltr">{run}</bdo>{:else}{run}{/if}{/each}
		{:else}
			<bdi>{line}</bdi>
		{/if}
	{/each}
{/snippet}

{#if rows.length || so_editing}
<div class={['facts', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if rows.length}
		<svelte:element this={defined ? 'dl' : 'ul'} class={['facts__list', three && 'facts__list--three', so_o?.list]}>
			{#each items as item (item.id)}
				{#if has(item.value)}
					<svelte:element this={defined ? 'div' : 'li'} class={['facts__row', item.emphasis === 'brand' && 'facts__row--brand', item.emphasis === 'accent' && 'facts__row--accent', so_o?.row, so_oi?.[item.id]?.row]}>
						{#if has(item.label)}
							<svelte:element this={defined ? 'dt' : 'p'} data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</svelte:element>
						{/if}
						<svelte:element this={defined ? 'dd' : 'div'} class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
							{#if has(item.link)}
								<SoLink link={item.link} appearance="link" class="facts__link"><span data-so-text={so_text?.('items.value', item.id)}>{@render value(item.value)}</span></SoLink>
							{:else}
								<span data-so-text={so_text?.('items.value', item.id)}>{@render value(item.value)}</span>
							{/if}
						</svelte:element>
					</svelte:element>
				{/if}
			{/each}
		</svelte:element>
	{/if}
</div>
{/if}

<style>
	/* The panel is its own container, so a row stacks by the panel's width, not the screen's. */
	.facts {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
		padding: min(7%, var(--so-space-lg));
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-md));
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
		--facts-share: 34;
		padding: 0;
		list-style: none;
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
		min-width: 0;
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
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}

	/* Keep a full touch area without pushing the next row down. */
	:where(.facts__value) :global(.facts__link) {
		display: inline-block;
		outline-color: currentColor;
		text-decoration-color: currentColor;
		font-variant-numeric: normal;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		vertical-align: top;
		padding-block-end: max(0px, (44px - 1lh) / 2);
		margin-block-end: min(0px, (1lh - 44px) / 2);
	}

	.facts__row:where(.facts__row--brand, .facts__row--accent) {
		padding-inline: var(--so-space-sm);
	}
	/* A marked row carries both colours, including the value when it is a link. */
	.facts__row:where(.facts__row--brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.facts__row:where(.facts__row--accent) {
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}
	.facts__label:where(.facts__row--brand *, .facts__row--accent *),
	:where(.facts__row--brand, .facts__row--accent) :global(.facts__link) {
		color: inherit;
	}

	/* The label shares a row only when there is room. A lone fact always keeps the full width. */
	@container (min-width: 28rem) {
		:where(.facts--layout-default) .facts__row:where(:has(> .facts__label)) {
			grid-template-columns: minmax(0, calc(var(--facts-share) * 1%)) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: baseline;
		}
		:where(.facts--layout-grid) .facts__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.facts--layout-grid) .facts__row:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@container (min-width: 48rem) {
		:where(.facts--layout-grid) .facts__list:where(.facts__list--three) {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.facts--layout-grid .facts__list--three) .facts__row {
			grid-column: span 2;
		}
		:where(.facts--layout-grid .facts__list--three) .facts__row:where(:nth-child(3n+1):last-child) {
			grid-column: 1 / -1;
		}
		:where(.facts--layout-grid .facts__list--three:has(> :nth-child(3n+2):last-child)) .facts__row:where(:nth-last-child(-n+2)) {
			grid-column: span 3;
		}
	}
</style>
