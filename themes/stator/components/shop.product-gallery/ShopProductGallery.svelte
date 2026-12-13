<script>
	/** Pictures of the current product. Selecting an option brings its own picture to the front. */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { picture, productAround } from '../runtime/shop.svelte.js';

	let {
		pictureShape = 'landscape',
		pictureFit = 'contain',
		so_editing,
		variant_thumbnails = 'below',
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shop = productAround();
	const pictured = $derived(!!picture(shop?.variant?.image) || !!picture(shop?.product?.featuredImage) ||
		shop?.product?.images?.nodes?.some((image) => picture(image)));
</script>

{#if !shop || pictured || so_editing}
	<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, so_o?.root, className]}
		data-shape={pictureShape} data-fit={pictureFit} id={so_id}>
		{#if shop}
			<ShopGallery
				showThumbnails={variant_thumbnails !== 'none'}
				beside={variant_thumbnails === 'beside'}
				rootClass={so_o?.gallery}
				imageClass={so_o?.image}
				thumbnailsClass={so_o?.thumbnails}
				thumbnailClass={so_o?.thumbnail}
			/>
		{:else}
			<ShopHint needs="Product details" />
		{/if}
	</div>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	.product-gallery {
		min-width: 0;
	}
	/* A fixed frame keeps the controls still while visitors compare pictures of different shapes. */
	.product-gallery {
		container-type: inline-size;
		--gallery-ratio: 4 / 3;
		--gallery-fit: contain;
	}
	:where(.product-gallery)[data-shape='square'] { --gallery-ratio: 1; }
	:where(.product-gallery)[data-shape='portrait'] { --gallery-ratio: 4 / 5; }
	:where(.product-gallery)[data-fit='cover'] { --gallery-fit: cover; }
	.product-gallery :global(.shop-gallery) {
		gap: var(--so-space-md);
		flex-direction: column;
		align-items: stretch;
	}
	.product-gallery :global(.shop-gallery__frame) {
		flex: none;
		overflow: clip;
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
	}
	.product-gallery :global(.shop-gallery__image) {
		aspect-ratio: var(--gallery-ratio);
		border-radius: 0;
		background: var(--so-color-surface);
		object-fit: var(--gallery-fit);
		object-position: center;
	}
	.product-gallery :global(.shop-gallery__thumbnails) {
		flex-direction: row;
		gap: var(--so-space-xs);
	}
	.product-gallery :global(.shop-gallery__thumbnail) {
		width: 4rem;
		height: 3.25rem;
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
	}
	.product-gallery :global(.shop-gallery__thumbnail[aria-pressed='true']) {
		border: 2px solid var(--so-color-brand);
		padding: 2px;
		outline: 1px solid var(--so-surface-ink, var(--so-color-brand));
		outline-offset: 1px;
	}
	.product-gallery :global(.shop-gallery__thumbnail:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.product-gallery :global(.shop-gallery__thumbnail img) {
		object-fit: var(--gallery-fit);
		object-position: center;
	}
	/* Only a picture sets the height of the side rail. Extra thumbnails scroll inside it. */
	@container (min-width: 26rem) {
		.product-gallery :global(.shop-gallery--beside:has(.shop-gallery__thumbnails)) {
			display: grid;
			grid-template-columns: 5.25rem minmax(0, 1fr);
			gap: var(--so-space-xs);
		}
		.product-gallery :global(.shop-gallery--beside .shop-gallery__frame) {
			grid-column: 2;
			grid-row: 1;
		}
		.product-gallery :global(.shop-gallery--beside .shop-gallery__thumbnails) {
			grid-column: 1;
			grid-row: 1;
			height: 0;
			min-height: 100%;
			padding: 4px;
			overflow-y: auto;
			scrollbar-width: thin;
			scroll-padding-block: 4px;
			flex-direction: column;
			flex-wrap: nowrap;
		}
	}
	@media print {
		.product-gallery :global(.shop-gallery__thumbnails) { display: none; }
		.product-gallery :global(.shop-gallery--beside:has(.shop-gallery__thumbnails)) { display: block; }
	}
</style>
