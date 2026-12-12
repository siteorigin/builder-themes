<script>
	/**
	 * Product gallery, Cruet's 4:3 plate: the pictures of the product in the Product details section around it, the main one
	 * (4:3, on a thin paper mat) following the options chosen, then its thumbnails (unless they are turned off) to show
	 * another. Where the thumbnails sit (below or beside) is a modifier class. Outside that section it tells the editor
	 * where it belongs and shows visitors nothing.
	 */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showThumbnails = true,
		variant_thumbnails = 'below',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/* The runtime gallery reads its picture's ratio from this: the theme's one shape. */
	.product-gallery {
		--so-shop-gallery-ratio: 4 / 3;
	}
	/* design-lint-allow selector-weight: the runtime gallery's rules weigh two classes, so these repeat the class to match */
	:where(.product-gallery) :global(.shop-gallery__image.shop-gallery__image) {
		padding: min(var(--so-space-2xs), var(--so-space-mat, var(--so-space-2xs)));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
	}
	/* design-lint-allow selector-weight: matches the runtime gallery's weight */
	:where(.product-gallery) :global(.shop-gallery__thumbnail.shop-gallery__thumbnail) {
		inline-size: 4.5rem;
		block-size: 3.375rem;
		border-radius: var(--so-radius-sm);
	}
</style>
