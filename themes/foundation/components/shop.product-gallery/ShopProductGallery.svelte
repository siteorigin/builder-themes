<script>
	/**
	 * Product gallery: the pictures of the product around it.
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
	{#if shop}<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />{:else}<ShopHint needs="Product details" />{/if}
</div>

<style>
	.product-gallery {
		container: gallery / inline-size;
	}

	/* The runtime and this component each have a scoped class. Keep
	   the rules here local so a style set on the part still wins. */
	@scope (.product-gallery) {
		:scope:where(.product-gallery--shape-square) :global(:where(.shop-gallery__image)) {
			aspect-ratio: 1;
		}
		:scope:where(.product-gallery--shape-landscape) :global(:where(.shop-gallery__image)) {
			aspect-ratio: 4 / 3;
		}
		:scope:where(.product-gallery--shape-portrait) :global(:where(.shop-gallery__image)) {
			aspect-ratio: 4 / 5;
		}
		:scope:where(.product-gallery--shape-wide) :global(:where(.shop-gallery__image)) {
			aspect-ratio: 16 / 9;
		}
		:scope:where(.product-gallery--shape-original) :global(:where(.shop-gallery__image)) {
			aspect-ratio: auto;
		}
		:scope:where(.product-gallery--fit-contain) :global(:where(.shop-gallery__image)) {
			object-fit: contain;
		}

		:scope :global(:where(.shop-gallery__thumbnail:focus-visible)) {
			outline-color: currentColor;
		}
		:scope :global(:where(.shop-gallery__thumbnail)) {
			max-width: 100%;
		}
		:scope :global(:where(.shop-gallery__thumbnails)) {
			gap: var(--so-space-sm);
		}
		/* The width the gallery has, even in another component's column. */
		@container gallery (width < 24rem) {
			:scope :global(:where(.shop-gallery--beside)) {
				flex-direction: column;
				align-items: stretch;
			}
			:scope :global(:where(.shop-gallery--beside .shop-gallery__thumbnails)) {
				flex-direction: row;
			}
		}
	}
</style>
