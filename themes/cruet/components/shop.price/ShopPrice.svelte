<script>
	/**
	 * Product price, Cruet's figure: the price of the options chosen in the Product details section around it, in the menu-item
	 * face with tabular lining numerals, and the regular price struck through beside it while they are on sale (unless
	 * that is turned off). Outside that section it tells the editor where it belongs and shows visitors nothing.
	 */
	import { has } from '../runtime/util.js';
	import { visitorText } from '../runtime/visitor-text.js';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		label = '',
		variant_layout = 'plain',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
	const text = visitorText();
</script>

{#if !shop}
	<ShopHint needs="Product details" />
{:else if shop.variant?.price}
	<div class={['product-price', `product-price--${variant_layout}`, so_o?.root, className]} id={so_id}>
		{#if variant_layout === 'line'}
			<span class={['product-price__label', so_o?.label]}>
				{#if has(label)}<span data-so-text={so_text?.('label')}>{label}</span>{:else}{text().shopPrice}{/if}
			</span>
		{/if}
		<ShopPrice money={shop.variant.price} compareAt={shop.variant.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
	</div>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the runtime scopes these controls, so the block class leads */
	.product-price {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-price :global(.shop-price) {
		min-inline-size: 0;
		max-inline-size: 100%;
		font-family: var(--so-text-menu-item-family, var(--so-text-body-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-body-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-body-line-height));
		font-variant-numeric: lining-nums tabular-nums;
	}
	.product-price :global(.shop-price__was) {
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	.product-price--line {
		inline-size: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-xs);
	}
	.product-price__label {
		flex: 1 1 8rem;
		display: flex;
		align-items: baseline;
		gap: var(--so-space-xs);
	}
	.product-price__label::after {
		content: '';
		flex: 1 1 auto;
		border-block-end: 1px dotted currentColor;
	}
</style>
