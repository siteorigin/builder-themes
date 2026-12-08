<script>
	/**
	 * Broadsheet's product gallery: the pictures of the product in the Product details section around it, the main one
	 * a square-cornered plate at 4:5, a cover's shape, following the options chosen, then its thumbnails at the same
	 * shape (unless they are turned off) to show another, below it or beside it. Outside that section it tells the
	 * editor where it belongs and shows visitors nothing.
	 *
	 * The runtime draws the gallery square and its own rules weigh more than a block's, so the plate's 4:5 comes from a
	 * minimum height measured on the frame's own width, which the runtime leaves free. That is only a default: once the
	 * placement styles the Main image (its Aspect ratio, say), the minimum steps aside and the placement's own shape
	 * holds. The thumbnails' resting edge is drawn at 3:1 the same way, until the placement styles the Thumbnail.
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
	/** Whether the placement styles a part itself; the editor's own part markers do not count. */
	const own = (part) => /(^|\s)so-o-/.test(so_o?.[part] ?? '');
</script>

<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, !own('image') && 'product-gallery--plate', !own('thumbnail') && 'product-gallery--edged', so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/* The plate and its tray keep a cover's size in a wide column, and fill a narrow one. */
	.product-gallery {
		max-inline-size: min(var(--so-container-reading), 32rem);
		min-width: 0;
	}
	/*
	 * The plate at 4:5 by default: the frame measures its own width, and the picture is at least five quarters of it
	 * tall. A placement that styles the Main image keeps its own ratio, square or wide.
	 */
	:where(.product-gallery--plate) :global(.shop-gallery__frame) {
		container-type: inline-size;
	}
	:where(.product-gallery--plate) :global(.shop-gallery__image) {
		min-block-size: 125cqi;
	}
	/* The tray leaves room round each thumbnail, so the chosen and focus rings drawn outside it never touch the next. */
	:where(.product-gallery) :global(.shop-gallery__thumbnails > li) {
		padding: var(--so-space-2xs);
	}
	/* The thumbnails at the cover's shape; unstyled, a resting edge at 3:1 on paper and on ink, over the runtime's faint one. */
	:where(.product-gallery) :global(.shop-gallery__thumbnail) {
		min-block-size: 90px;
	}
	:where(.product-gallery--edged) :global(.shop-gallery__thumbnail) {
		outline: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		outline-offset: -1px;
	}
</style>
