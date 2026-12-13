<script>
	/**
	 * Product gallery: the pictures of the product in the Product details section around it, the main one following the
	 * options chosen, then its thumbnails (unless they are turned off) to show another. Where the thumbnails sit (below or
	 * beside) is a modifier class. Outside that section it tells the editor where it belongs and shows visitors nothing.
	 * Mullion draws the main picture on a portrait ratio with square corners and the thumbnails as small squares.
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

	/* The gallery's picture on a fixed portrait ratio with square corners, its thumbnails a row of small squares. */
	.product-gallery {
		--so-shop-gallery-ratio: 4 / 5;
	}
	/* design-lint-allow selector-weight: the runtime gallery's rules weigh a class and its scoping class, so these name the block too */
	.product-gallery :global(.shop-gallery__image) {
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
</style>
