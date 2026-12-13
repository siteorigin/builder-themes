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
		variant_fit = 'cover',
		pictureShape = 'upright',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-gallery', `product-gallery--fit-${variant_fit}`, `product-gallery--shape-${pictureShape}`, `product-gallery--thumbnails-${variant_thumbnails}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>

	/* The gallery's picture in its chosen frame with square corners, its thumbnails a row of small squares. */
	.product-gallery {
		--so-shop-gallery-ratio: 4 / 5;
		container: product-pictures / inline-size;
		width: 100%;
	}
	/* design-lint-allow selector-weight: the runtime gallery's rules weigh a class and its scoping class, so these name the block too */
	.product-gallery :global(.shop-gallery__image) {
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	.product-gallery--shape-square {
		--so-shop-gallery-ratio: 1;
	}
	.product-gallery--shape-landscape {
		--so-shop-gallery-ratio: 4 / 3;
	}
	/* design-lint-allow selector-weight: the runtime sets cover on the main picture and each thumbnail */
	.product-gallery--fit-contain :global(.shop-gallery__image),
	.product-gallery--fit-contain :global(.shop-gallery__thumbnail img) {
		object-fit: contain;
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	/* design-lint-allow selector-weight: the runtime uses the page focus colour even on a dark section */
	.product-gallery :global(.shop-gallery__thumbnail:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	/* One scrollable strip in a narrow column. Leave the ring and the
	   end of the next thumbnail visible, with room to move by keyboard. */
	@container product-pictures (width < 32rem) {
		/* design-lint-allow selector-weight: bring the runtime's side rail below a narrow picture */
		.product-gallery :global(.shop-gallery--beside) {
			flex-direction: column;
			align-items: stretch;
		}
		/* design-lint-allow selector-weight: keep thumbnails in one row against the runtime's wrap and side rail */
		.product-gallery :global(.shop-gallery__thumbnails) {
			flex-direction: row;
			flex-wrap: nowrap;
			overflow-x: auto;
			max-width: 100%;
			padding: var(--so-space-xs);
			scroll-padding-inline: var(--so-space-xs);
			scroll-snap-type: x proximity;
		}
		:where(.product-gallery) :global(.shop-gallery__thumbnails li) {
			flex: none;
			scroll-snap-align: start;
		}
	}
	:global(:where(html:not([data-so-editing]))) .product-gallery:where(:not(:has(:global(img)))) {
		display: none;
	}
</style>
