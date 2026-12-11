<script>
	/**
	 * Broadsheet's product price, set as a rate is in a listing: the format it is for as a small-caps label at the start
	 * (the options chosen in the Product details section around it, or the product's type when it has no choices) in a
	 * fixed track, then the price in the serif at heading size in tabular figures on the same baseline (the label above
	 * it where the price is narrow), and while it is on sale the regular price struck through after it in the label face
	 * (unless that is turned off). With neither options nor a type there is no label, and the price stands alone.
	 * Outside that section it tells the editor where it belongs and shows visitors nothing.
	 */
	import { has } from '../runtime/util.js';
	import ShopHint from '../runtime/ShopHint.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showCompareAt = true,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
	/** What the price is for: the options chosen, or the kind of thing it is. */
	const format = $derived(
		!shop?.product ? '' : shop.hasChoices ? shop.selected.map((s) => s.value).join(', ') : has(shop.product.productType) ? shop.product.productType : ''
	);
</script>

<div class={['product-price', so_o?.root, className]} id={so_id}>
	{#if shop}
		{@const labelled = has(format) && !!shop.variant?.price}
		<div class={['product-price__rate', labelled && 'product-price__rate--labelled']}>
			{#if labelled}<span class="product-price__format">{format}</span>{/if}
			<ShopPrice money={shop.variant?.price} compareAt={shop.variant?.compareAtPrice} {showCompareAt} compareClass={so_o?.compare} />
		</div>
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/*
	 * The Price part carries the type: the serif at the third heading's size, which the amount takes from it, so the
	 * part's own Text style reaches the figure. The price measures itself, so the label and the figure stand side by
	 * side once there is room for both, whatever the screen.
	 */
	.product-price {
		container-type: inline-size;
		inline-size: 100%;
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The label above the figure on a narrow column; beside it in a fixed track, so a longer format never moves it. */
	.product-price__rate {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xs) var(--so-space-md);
		align-items: baseline;
	}
	/*
	 * Beside it, the label keeps room for two lines, so a format that wraps never pushes what follows down; the first
	 * lines share a baseline. A longer one still grows.
	 */
	@container (min-width: 20rem) {
		.product-price__rate:where(.product-price__rate--labelled) {
			grid-template-columns: 9rem minmax(0, 1fr);
			align-items: first baseline;
		}
		.product-price__format {
			min-block-size: 2lh;
		}
	}
	.product-price__format {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: color-mix(in srgb, currentColor 80%, transparent);
	}
	/* The figure in the part's type, its figures tabular, so a price that changes with the options keeps its place. */
	:where(.product-price) :global(.shop-price) {
		font-variant-numeric: lining-nums tabular-nums;
	}
	/* The regular price after it, struck through, in the label face. */
	:where(.product-price) :global(.shop-price__was) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
</style>
