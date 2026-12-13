<script>
	/**
	 * The main picture follows the chosen product option. Thumbnails beside it drop below when the column
	 * gets narrow. Keep the whole object in view unless the owner asks for a crop.
	 */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { picture, productAround } from '../runtime/shop.svelte.js';

	let {
		showThumbnails = true,
		shape = 'square',
		fitPictures = true,
		variant_thumbnails = 'below',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
	const ratios = { square: '1', landscape: '3 / 2', portrait: '4 / 5' };
	const pictured = $derived([shop?.variant?.image, shop?.product?.featuredImage, ...(shop?.product?.images?.nodes ?? [])].some((image) => picture(image)));
</script>

{#if (shop && pictured) || so_editing}
	<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, fitPictures && 'product-gallery--fit', so_o?.root, className]} id={so_id} style:--product-shape={ratios[shape]}>
		{#if shop}
			<ShopGallery
				{showThumbnails}
				beside={variant_thumbnails === 'beside'}
				rootClass={['product-gallery__gallery', so_o?.gallery]}
				imageClass={['product-gallery__image', so_o?.image]}
				thumbnailsClass={['product-gallery__thumbs', so_o?.thumbnails]}
				thumbnailClass={['product-gallery__thumb', so_o?.thumbnail]}
			/>
		{:else}
			<ShopHint needs="Product details" />
		{/if}
	</div>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.product-gallery {
		min-inline-size: 0;
		container-type: inline-size;
	}

	.product-gallery :global(img:where(.product-gallery__image)) {
		aspect-ratio: var(--product-shape, 1);
	}
	.product-gallery:where(.product-gallery--fit) :global(img:where(.product-gallery__image)) {
		object-fit: contain;
		background: var(--so-color-surface);
	}
	.product-gallery :global(button:where(.product-gallery__thumb)) {
		min-width: 44px;
		min-height: 44px;
	}
	.product-gallery :global(button:where(.product-gallery__thumb:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	@container (width < 23rem) {
		.product-gallery :global(div:where(.product-gallery__gallery)) {
			flex-direction: column;
			align-items: stretch;
		}
		.product-gallery :global(ul:where(.product-gallery__thumbs)) {
			flex-direction: row;
		}
	}
</style>
