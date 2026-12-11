<script>
	/**
	 * Product gallery: the pictures of the product in the Product details section around it, the main one
	 * following the options chosen, then its thumbnails (unless they are turned off) to show another. Where the
	 * thumbnails sit (below or beside) is a modifier class for the theme to design. Outside that section it tells the
	 * editor where it belongs and shows visitors nothing.
	 * The move: one 4:5 hairline-framed picture with square thumbnails, the pressed one outlined.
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
	.product-gallery {
		--so-shop-gallery-ratio: 4 / 5;
	}
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */
	.product-gallery :global(.shop-gallery__image) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
	}
	.product-gallery :global(.shop-gallery__thumbnail) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
	}
	.product-gallery :global(.shop-gallery__thumbnail[aria-pressed='true']) {
		border-color: currentColor;
	}
</style>
