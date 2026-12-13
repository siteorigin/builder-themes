<script>
	/** Choosing an option returns the gallery to its matching picture. */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { productAround, shopOn } from '../runtime/shop.svelte.js';

	let {
		showThumbnails = true,
		variant_thumbnails = 'below',
		fit = 'contain',
		variant_frame = 'square',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
	const hasPictures = $derived(shop?.variant?.image || shop?.product?.featuredImage || shop?.product?.images?.nodes?.length);
</script>

{#if shopOn && (hasPictures || so_editing)}
<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, `product-gallery--fit-${fit}`, `product-gallery--frame-${variant_frame}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
{/if}

<style>
	.product-gallery {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.product-gallery:where(:empty) {
		display: none;
	}

	.product-gallery :global(:is(img, div):where(.shop-gallery__image)) {
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
	}
	.product-gallery--fit-contain :global(:is(img, div):where(.shop-gallery__image)) {
		object-fit: contain;
	}
	.product-gallery--frame-portrait :global(:is(img, div):where(.shop-gallery__image)) {
		aspect-ratio: 4 / 5;
	}
	.product-gallery--frame-wide :global(:is(img, div):where(.shop-gallery__image)) {
		aspect-ratio: 4 / 3;
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail)) {
		min-width: 44px;
		min-height: 44px;
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail[aria-pressed='true'])) {
		border: 2px solid currentColor;
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.product-gallery :global(button:where(.shop-gallery__thumbnail:hover)) {
			border-color: currentColor;
		}
	}
</style>
