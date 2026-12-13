<script>
	/**
	 * A framed product picture, followed by a row of thumbnails or a short rail beside it.
	 * When a variant changes the runtime shows its own picture again. Omit the mat if there is no picture.
	 */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { picture, productAround } from '../runtime/shop.svelte.js';

	let {
		showThumbnails = true,
		pictureShape = 'landscape',
		variant_thumbnails = 'below',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
	const images = $derived([shop?.variant?.image, ...(shop?.product?.images.nodes ?? []), shop?.product?.featuredImage]);
</script>

{#if !shop}
	<ShopHint needs="Product details" />
{:else if images.some((image) => picture(image))}
	<div class={['product-gallery', `product-gallery--${pictureShape}`, so_o?.root, className]} id={so_id}>
		<ShopGallery
			{showThumbnails}
			beside={variant_thumbnails === 'beside'}
			rootClass={so_o?.gallery}
			imageClass={so_o?.image}
			thumbnailsClass={so_o?.thumbnails}
			thumbnailClass={so_o?.thumbnail}
		/>
	</div>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the runtime scopes these controls, so the block class leads */
	.product-gallery {
		min-inline-size: 0;
		max-inline-size: 100%;
		container-type: inline-size;
		--so-shop-gallery-ratio: 4 / 3;
	}
	.product-gallery--square { --so-shop-gallery-ratio: 1; }
	.product-gallery--portrait { --so-shop-gallery-ratio: 4 / 5; }
	.product-gallery--wide { --so-shop-gallery-ratio: 16 / 9; }
	.product-gallery--whole :global(.shop-gallery__image) {
		object-fit: contain;
	}
	.product-gallery :global(.shop-gallery__image) {
		box-sizing: border-box;
		padding: min(var(--so-space-2xs), var(--so-space-mat, var(--so-space-2xs)));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
	}
	.product-gallery :global(.shop-gallery__thumbnail) {
		inline-size: 4.5rem;
		block-size: 3.375rem;
		border-radius: var(--so-radius-sm);
	}
	.product-gallery :global(.shop-gallery__thumbnail:focus-visible) {
		outline: 2px dashed currentColor;
		outline-offset: var(--so-space-2xs);
	}
	/* A long rail could grow far past the picture. Let it wrap below on a narrow mat or from six prints. */
	.product-gallery :global(.shop-gallery--beside) {
		flex-direction: column;
		align-items: stretch;
	}
	.product-gallery :global(.shop-gallery--beside .shop-gallery__frame) {
		flex: auto;
	}
	.product-gallery :global(.shop-gallery--beside .shop-gallery__thumbnails) {
		flex-direction: row;
	}
	@container (min-width: 27rem) {
		.product-gallery :global(.shop-gallery--beside:not(:has(li:nth-child(6)))) {
			flex-direction: row-reverse;
			align-items: flex-start;
		}
		.product-gallery :global(.shop-gallery--beside:not(:has(li:nth-child(6))) .shop-gallery__frame) {
			flex: 1;
		}
		.product-gallery :global(.shop-gallery--beside:not(:has(li:nth-child(6))) .shop-gallery__thumbnails) {
			flex-direction: column;
		}
	}
	@media (scripting: none), print {
		.product-gallery :global(.shop-gallery__thumbnails) {
			display: none;
		}
	}
</style>
