<script>
	/** A ruled list of specifications. Each value can point to its own reference. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Requirements',
		headingLevel = 'h3',
		items = [],
		gridColumns = 4,
		emptyValue = '—',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A range made of Arabic-Indic digits has no strong letters. Isolate
	// it explicitly so it still runs from the start of the range to the end.
	const range = (value) => /^\s*\p{Nd}[\p{Nd}:.,٫٬\s]*[–—-][\p{Nd}:.,٫٬\s]*\p{Nd}\s*$/u.test(value);
	const shown = (item) => so_editing || has(item.label) || has(item.value);
	const hasRows = $derived((items ?? []).some(shown));
</script>

{#if so_editing || hasRows || (headingLevel === 'h1' && has(heading))}
<div class={['facts', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if hasRows}
		<dl style:--facts-columns={gridColumns} class={['facts__list', so_o?.factsList]}>
			{#each items ?? [] as item (item.id)}
				{#if shown(item)}
					<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
						<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
						<dd class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
							{#if !has(item.value)}
								<span data-so-text={so_text?.('emptyValue')}>{has(emptyValue) ? emptyValue : '—'}</span>
							{:else if has(item.link)}
								<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" dir="auto">
									{#if range(item.value)}<bdo dir="ltr">{item.value}</bdo>{:else}{item.value}{/if}
								</SoLink>
							{:else}
								<span data-so-text={so_text?.('items.value', item.id)} dir="auto">
									{#if range(item.value)}<bdo dir="ltr">{item.value}</bdo>{:else}{item.value}{/if}
								</span>
							{/if}
						</dd>
					</div>
				{/if}
			{/each}
		</dl>
	{/if}
</div>
{/if}

<style>
	:where(.facts) {
		--facts-muted: var(--so-color-muted);
		--facts-line: var(--so-color-border);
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
		--facts-rule: var(--so-color-on-inverse);
	}

	.facts {
		container-type: inline-size;
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--facts-rule);
	}

	/* The two panels keep one continuous hairline around the facts. */
	.facts:where(.facts--tone-muted, .facts--tone-inverse) {
		padding: var(--so-space-lg);
		border: 1px solid var(--facts-line);
		border-radius: var(--so-radius-lg);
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
	.facts:where(.facts--tone-default:not(:has(> .facts__heading))) {
		border-block-start: 0;
		padding-block-start: 0;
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
	/* Follow the width of the column a customer put the list in. */
	@container (min-width: 30rem) {
		:where(.facts--layout-default) .facts__row {
			grid-template-columns: calc((100% - var(--so-space-md)) * var(--facts-label-split) / 12) minmax(0, 1fr);
			align-items: baseline;
			column-gap: var(--so-space-md);
		}
	}
	/* The last line shares the width between the remaining pairs. */
	:where(.facts--layout-grid) .facts__list {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
	}
	:where(.facts--layout-grid) .facts__row {
		flex: 1 1 max(min(100%, 16rem), calc((100% + var(--so-space-lg)) / var(--facts-columns) - var(--so-space-lg)));
		min-width: 0;
		align-content: start;
		padding-block: var(--so-space-md);
	}
	:where(.facts__value) :global(a) {
		display: inline-flex;
		align-items: center;
		min-height: max(44px, 2.75rem);
		min-width: min(100%, 2.75rem);
		max-width: 100%;
		margin-block: calc(-1 * var(--so-space-2xs));
	}
</style>
