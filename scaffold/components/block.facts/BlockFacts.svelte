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
		heading = 'Key facts',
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
		<dl class={['facts__list', so_o?.list]}>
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
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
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
</style>
