<script>
	/**
	 * Product gallery, plain: the pictures of the product in the Product details section around it, the main one
	 * following the options chosen, then its thumbnails (unless they are turned off) to show another. Where the
	 * thumbnails sit (below or beside) is a modifier class for the theme to design. Outside that section it tells the
	 * editor where it belongs and shows visitors nothing. It keeps the contract and carries no design: redesign it in
	 * the theme's own language.
	 */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showThumbnails = true,
		variant_thumbnails = 'below',
		imageShape = 'square',
		imageFit = 'cover',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, `product-gallery--shape-${imageShape}`, `product-gallery--fit-${imageFit}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
