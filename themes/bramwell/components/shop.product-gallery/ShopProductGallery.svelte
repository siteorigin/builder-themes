<script>
	/**
	 * The plate and its proofs. The selected variant and the thumbnail buttons share the store's gallery.
	 * A drawing fits in full by default. A linked caption can open the specification or a larger drawing.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { picture, productAround } from '../runtime/shop.svelte.js';

	let {
		showThumbnails = true,
		variant_thumbnails = 'below',
		fitImage = true,
		caption = '',
		captionLink = null,
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
	const hasPictures = $derived([shop?.variant?.image, shop?.product?.featuredImage, ...(shop?.product?.images?.nodes ?? [])].some(image => picture(image)));
</script>

{#if !shop || hasPictures || so_editing}
<div class={['product-gallery', fitImage && 'product-gallery--fit', `product-gallery--thumbnails-${variant_thumbnails}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		{#if hasPictures}
			<ShopGallery
				{showThumbnails} beside={variant_thumbnails === 'beside'}
				rootClass={so_o?.gallery} imageClass={so_o?.image}
				thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail}
			/>
			{#if has(caption)}
				<p class={['product-gallery__caption', so_o?.caption]}>
					<SoLink link={captionLink} appearance="link" data-so-text={so_text?.('caption')}>{caption}</SoLink>
				</p>
			{/if}
		{/if}
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>
{/if}

<style>
	.product-gallery:where(:empty) {
		display: none;
	}
	.product-gallery {
		min-width: 0;
		container: product-images / inline-size;
	}
	.product-gallery__caption {
		padding-block-start: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.product-gallery__caption) :global(a) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	/* Keep drawings and labels intact, including in the thumbnail strip. */
	.product-gallery :global(div:where(.shop-gallery__frame)) {
		overflow: clip;
	}
	.product-gallery:where(.product-gallery--fit) :global(img:where(.shop-gallery__image)),
	.product-gallery:where(.product-gallery--fit) :global(button:where(.shop-gallery__thumbnail) img) {
		object-fit: contain;
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail)) {
		min-width: 44px;
		min-height: 44px;
		border-color: color-mix(in srgb, currentColor 24%, transparent);
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail[aria-pressed="true"])) {
		border-color: currentColor;
	}
	.product-gallery :global(button:where(.shop-gallery__thumbnail:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 4px;
	}
	@container product-images (width < 20rem) {
		.product-gallery :global(div:where(.shop-gallery--beside)) {
			flex-direction: column;
			align-items: stretch;
		}
		.product-gallery :global(ul:where(.shop-gallery__thumbnails)) {
			flex-direction: row;
			width: 100%;
		}
	}
</style>
