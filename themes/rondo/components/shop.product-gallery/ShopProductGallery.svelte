<script>
	/**
	 * Product gallery: the pictures of the product around it. Rondo: drawn
	 * by the Builder's shop pieces on the theme's tokens (square corners, ink edges, hairlines), so it needs no look of its own.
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
	{#if shop}<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />{:else}<ShopHint needs="Product details" />{/if}
</div>
