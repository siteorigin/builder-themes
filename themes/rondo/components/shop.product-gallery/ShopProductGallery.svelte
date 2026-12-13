<script>
	/** A square-edged plate and a strip of smaller views. The chosen finish determines the first view. */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { productAround } from '../runtime/shop.svelte.js';

	let {
		showThumbnails = true,
		fitImage = false,
		variant_thumbnails = 'below',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
</script>

<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, fitImage && 'product-gallery--fit', so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopGallery
			{showThumbnails} beside={variant_thumbnails === 'beside'}
			rootClass={so_o?.gallery} imageClass={so_o?.image}
			thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail}
		/>
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	.product-gallery {
		min-inline-size: 0;
		overflow-wrap: anywhere;
		container: edition / inline-size;
	}
	.product-gallery :global(img:where(.shop-gallery__image)),
	.product-gallery :global(div:where(.shop-gallery__image)),
	.product-gallery :global(button:where(.shop-gallery__thumbnail)) {
		border-radius: 0;
	}
	.product-gallery:where(.product-gallery--fit) :global(img:where(.shop-gallery__image)) {
		object-fit: contain;
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail)) {
		border: var(--so-space-rule, 2px) solid transparent;
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail[aria-pressed='true'])) {
		outline: none;
		border-color: currentColor;
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail:focus-visible)) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.product-gallery :global(button:where(.shop-gallery__thumbnail:hover)) {
			border-color: currentColor;
		}
	}
	/* A gallery inside a narrow column cannot fit a side rail, even at a desktop viewport. */
	@container edition (max-width: 23.99rem) {
		.product-gallery :global(div:where(.shop-gallery--beside)) {
			flex-direction: column;
			align-items: stretch;
		}
		.product-gallery :global(div:where(.shop-gallery--beside) div:where(.shop-gallery__frame)) {
			flex: none;
		}
		.product-gallery :global(ul:where(.shop-gallery__thumbnails)) {
			flex-flow: row wrap;
		}
		.product-gallery :global(button:where(.shop-gallery__thumbnail)) {
			width: clamp(48px, 19cqi, 72px);
			height: clamp(48px, 19cqi, 72px);
		}
	}
</style>
