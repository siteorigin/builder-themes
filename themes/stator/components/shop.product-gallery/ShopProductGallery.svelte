<script>
	/**
	 * Product gallery, plain: the pictures of the product in the Product details section around it, the main one
	 * following the options chosen, then its thumbnails (unless they are turned off) to show another. Where the
	 * thumbnails sit (below or beside) is a modifier class for the theme to design. Outside that section it tells the
	 * editor where it belongs and shows visitors nothing. It keeps the contract and carries no design: redesign it in
	 * the theme's own language.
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
</script>

<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, so_o?.root, className]} id={so_id}>
	{#if shop}
		<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} rootClass={so_o?.gallery} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	.product-gallery {
		min-width: 0;
	}
	/* The picture of the product sits in an interface frame: hairline edge, 12px corners, one ratio, cropped from the top left. */
	.product-gallery :global(.shop-gallery) {
		gap: var(--so-space-md);
	}
	.product-gallery :global(.shop-gallery__frame) {
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
	}
	.product-gallery :global(.shop-gallery__image) {
		aspect-ratio: 4 / 3;
		border-radius: 0;
		background: var(--so-color-surface-alt);
		object-position: top left;
	}
	.product-gallery :global(.shop-gallery__image:where(div)) {
		display: grid;
		place-items: center;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.product-gallery :global(.shop-gallery__image:where(div))::after {
		content: 'Image';
	}
	.product-gallery :global(.shop-gallery__thumbnails) {
		gap: var(--so-space-xs);
	}
	.product-gallery :global(.shop-gallery__thumbnail) {
		width: 4.5rem;
		height: 3.5rem;
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
	}
	.product-gallery :global(.shop-gallery__thumbnail[aria-pressed='true']) {
		border-color: var(--so-color-brand);
		outline: 1px solid var(--so-color-brand);
		outline-offset: 0;
	}
	.product-gallery :global(.shop-gallery__thumbnail:focus-visible) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.product-gallery :global(.shop-gallery__thumbnail img) {
		object-position: top left;
	}
</style>
