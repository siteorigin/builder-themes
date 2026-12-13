<script>
	/**
	 * Choosing a variant opens its picture. The thumbnails let a visitor see another view.
	 */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showThumbnails = true,
		frame = 'square',
		variant_thumbnails = 'below',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, so_o?.root, className]} id={so_id} data-frame={frame}>
	{#if shop}
		<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-gallery {
		min-width: 0;
		width: 100%;
	}
	.product-gallery :global(div:where(.shop-gallery:not(:has(img)))) {
		display: none;
	}
	.product-gallery:where([data-frame='portrait']) :global(img:where(.shop-gallery__image)) {
		aspect-ratio: 4 / 5;
	}
	.product-gallery:where([data-frame='fit']) :global(img:where(.shop-gallery__image)) {
		object-fit: contain;
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail)) {
		min-width: 44px;
		min-height: 44px;
		border-radius: var(--so-radius-sm);
		border-color: color-mix(in srgb, currentColor 46%, transparent);
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail[aria-pressed='true'])) {
		outline: 2px solid currentColor;
		outline-offset: 1px;
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.product-gallery :global(button:where(.shop-gallery__thumbnail:hover)) {
			border-color: currentColor;
		}
	}
</style>
