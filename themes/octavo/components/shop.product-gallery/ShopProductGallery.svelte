<script>
	/**
	 * Product gallery: the pictures of the product in the Product details section around it, the main one
	 * following the options chosen, then its thumbnails (unless they are turned off) to show another. Where the
	 * thumbnails sit (below or beside) is a modifier class for the theme to design. Outside that section it tells the
	 * editor where it belongs and shows visitors nothing.
	 * The move: one whole jacket in a hairline frame with square thumbnails, the pressed one outlined.
	 */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		imageShape = 'book',
		showThumbnails = true,
		variant_thumbnails = 'below',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, `product-gallery--shape-${imageShape}`, so_o?.root, className]} id={so_id}>
	{#if shop?.product && (shop.variant?.image || shop.product.featuredImage || shop.product.images.nodes.length)}
		<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
	{:else if !shop}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-gallery {
		--so-shop-gallery-ratio: 2 / 3;
		container-type: inline-size;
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

	.product-gallery:where(.product-gallery--shape-portrait) {
		--so-shop-gallery-ratio: 4 / 5;
	}
	.product-gallery:where(.product-gallery--shape-square) {
		--so-shop-gallery-ratio: 1;
	}
	.product-gallery:where(.product-gallery--shape-landscape) {
		--so-shop-gallery-ratio: 3 / 2;
	}
	.product-gallery:where(.product-gallery--shape-original) {
		--so-shop-gallery-ratio: auto;
	}
	.product-gallery :global(.shop-gallery) {
		max-inline-size: 100%;
	}
	.product-gallery :global(.shop-gallery__image) {
		max-block-size: 42rem;
		object-fit: cover;
	}
	.product-gallery:where(.product-gallery--shape-book, .product-gallery--shape-original) :global(.shop-gallery__image),
	.product-gallery:where(.product-gallery--shape-book, .product-gallery--shape-original) :global(.shop-gallery__thumbnail img) {
		object-fit: contain;
	}
	.product-gallery :global(.shop-gallery__thumbnail:focus-visible) {
		outline-color: currentColor;
	}
	.product-gallery :global(.shop-gallery__thumbnail) {
		background-color: var(--so-color-surface-alt);
	}

	.product-gallery {
		min-inline-size: 0;
		max-inline-size: 100%;
		inline-size: 100%;
		overflow-wrap: anywhere;
	}
	.product-gallery:where(:empty) {
		display: none;
	}

	@container (width < 25rem) {
		.product-gallery :global(.shop-gallery--beside) {
			flex-direction: column;
			align-items: stretch;
		}
		.product-gallery :global(.shop-gallery--beside .shop-gallery__thumbnails) {
			flex-direction: row;
		}
		.product-gallery :global(.shop-gallery--beside .shop-gallery__frame) {
			flex: none;
		}
	}
</style>
