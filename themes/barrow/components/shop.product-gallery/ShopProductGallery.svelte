<script>
	/** The picture follows the selection in Product details, even after viewing another thumbnail. */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showThumbnails = true,
		mat = 'var(--so-color-surface-alt)',
		variant_thumbnails = 'below',
		variant_frame = 'portrait',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();

	// Keep the full keyboard ring in view on a scrolling row or rail.
	function revealPicture(event) {
		if (event.target.matches('.shop-gallery__thumbnail:focus-visible')) {
			event.target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
		}
	}
</script>

<div
	class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, `product-gallery--frame-${variant_frame}`, so_o?.root, className]}
	id={so_id}
	onfocusin={revealPicture}
	style:--gallery-mat={variant_frame === 'whole' ? mat : undefined}
>
	{#if shop}
		<ShopGallery
			{showThumbnails}
			beside={showThumbnails && variant_thumbnails === 'beside'}
			rootClass={so_o?.gallery}
			imageClass={so_o?.image}
			thumbnailsClass={so_o?.thumbnails}
			thumbnailClass={so_o?.thumbnail}
		/>
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-gallery {
		--so-shop-gallery-ratio: 4 / 5;
		min-width: 0;
	}
	.product-gallery:where(.product-gallery--frame-square) {
		--so-shop-gallery-ratio: 1;
	}
	/* The whole object stays in the same frame as its neighbours, including after a change of colour. */
	.product-gallery:where(.product-gallery--frame-whole) {
		--gallery-fit: contain;
	}
	:where(.product-gallery--frame-whole) :global(.shop-gallery__image) {
		object-fit: contain;
		background: var(--gallery-mat);
	}
	.product-gallery:where(:has(:global(.shop-gallery__frame > div.shop-gallery__image))) {
		display: none;
	}
</style>
