<script>
	/** Pictures of the selected item. Changing variants selects the corresponding picture. */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { picture, productAround } from '../runtime/shop.svelte.js';

	let {
		showThumbnails = true,
		shape = 'standard',
		wholePicture = true,
		variant_thumbnails = 'below',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
	const hasPicture = $derived(shop?.product && [
		shop.variant?.image,
		shop.product.featuredImage,
		...shop.product.images.nodes
	].some((image) => image && picture(image)));
</script>

{#if hasPicture || so_editing}
<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, `product-gallery--shape-${shape}`, wholePicture && 'product-gallery--whole', so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
{/if}

<style>
	/*
	 * Purlin's gallery: a squared 4:3 frame with a hairline edge, thumbnails in a row (or a column beside it), each
	 * squared. The runtime reads the frame's shape from --so-shop-gallery-ratio.
	 */
	.product-gallery { container-type: inline-size; --so-shop-gallery-ratio: 4 / 3; min-width: 0; }
	:where(.product-gallery) :global(.shop-gallery__image) { border: 1px solid var(--so-color-border); }
	.product-gallery:where(.product-gallery--shape-square) { --so-shop-gallery-ratio: 1; }
	.product-gallery:where(.product-gallery--shape-portrait) { --so-shop-gallery-ratio: 4 / 5; }
	.product-gallery:where(.product-gallery--shape-wide) { --so-shop-gallery-ratio: 16 / 9; }
	.product-gallery:where(.product-gallery--whole) :global(img:where(.shop-gallery__image)) { object-fit: contain; }
	.product-gallery :global(button:where(.shop-gallery__thumbnail:focus-visible)) { outline-color: var(--so-surface-ink, currentColor); }
	@container (max-width: 22rem) {
		.product-gallery :global(div:where(.shop-gallery--beside)) { flex-direction: column; align-items: stretch; }
		.product-gallery :global(ul:where(.shop-gallery__thumbnails)) { flex-direction: row; }
	}
</style>
