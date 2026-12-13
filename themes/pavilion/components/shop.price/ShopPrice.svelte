<script>
	/** A sale can show the former price alongside the price of the selected option. */
	import { has } from '../runtime/util.js';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround, shopOn } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		note = '',
		so_text,
		variant_size = 'lead',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

{#if shopOn && (shop || so_editing)}
<div class={['product-price', `product-price--size-${variant_size}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
		{#if shop.variant?.price && has(note)}<p data-so-text={so_text?.('note')} class={['product-price__note', so_o?.note]}>{note}</p>{/if}
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
{/if}

<style>
	.product-price {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.product-price:where(:empty) {
		display: none;
	}
	.product-price:where(.product-price--size-lead) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.product-price:where(.product-price--size-display) {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}

	/* Each amount reads in its own direction, including its currency sign. */
	.product-price :global(span:where(.shop-price__now)),
	.product-price :global(s:where(.shop-price__was)) {
		unicode-bidi: isolate;
		direction: ltr;
	}
	.product-price :global(s:where(.shop-price__was)) {
		color: inherit;
		font-size: var(--so-text-small-size);
	}
	.product-price__note {
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
</style>
