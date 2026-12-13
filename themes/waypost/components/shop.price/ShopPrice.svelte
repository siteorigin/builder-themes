<script>
	/**
	 * The selected price and, on sale, the old price. A short note can give a unit or explain what is included.
	 */
	import { has } from '../runtime/util.js';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		note = '',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

{#if shop?.variant?.price || so_editing}
	<div class={['product-price', so_o?.root, className]} id={so_id}>
		{#if shop}
			<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
			{#if has(note)}<span class={['product-price__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</span>{/if}
		{:else}
			<ShopHint needs="Product details" />
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.product-price {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-sm);
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.product-price__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
</style>
