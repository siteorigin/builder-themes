<script>
	/**
	 * Broadsheet's product gallery: the pictures of the product in the Product details section around it, the main one
	 * a captioned cover plate, square-cornered at 4:5, following the options chosen. Where there is room the plate takes
	 * the wide track and a narrow column beside it carries the caption (the picture's number, then its description in
	 * the italic serif, under a hairline), with the thumbnails at the same shape as an index of plates: Below sets that
	 * column at the plate's end and the thumbnails in a row under the plate; Beside sets it at the plate's start, the
	 * thumbnails a single strip in it under the caption, against the plate. In a narrow column the caption sits right
	 * under the plate and the thumbnails below it. Outside that section it tells the editor where it belongs and shows visitors nothing.
	 *
	 * The runtime draws the gallery square and its own rules weigh more than a block's, so the plate's 4:5 comes from a
	 * minimum height measured on the frame's own width, which the runtime leaves free. That is only a default: once the
	 * placement styles the Main image (its Aspect ratio, say), the minimum steps aside and the placement's own shape
	 * holds. The thumbnails' resting edge is drawn at 3:1 the same way, until the placement styles the Thumbnail.
	 *
	 * The caption follows the picture shown: it reads the same list the runtime's gallery builds, and the thumbnail
	 * pressed. It restates the picture's own description and number, which the picture and its thumbnail already give a
	 * screen reader, so it is hidden from one.
	 */
	import ShopGallery from '../runtime/ShopGallery.svelte';
	import ShopHint from '../runtime/ShopHint.svelte';
	import { picture, productAround } from '../runtime/shop.svelte.js';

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

	// The same pictures, in the same order, as the runtime's gallery shows.
	const product = $derived(shop?.product);
	const images = $derived.by(() => {
		if (!product) return [];
		const all = [shop.variant?.image, ...product.images.nodes, product.featuredImage].filter((i) => i && picture(i));
		const mine = product.images.nodes.filter((i) => picture(i));
		const extra = all.filter((i) => !mine.some((o) => o.url === i.url));
		return [...extra.filter((i, n) => extra.findIndex((x) => x.url === i.url) === n), ...mine];
	});
	const variantImage = $derived(shop?.variant?.image?.url ?? '');
	let picked = $state.raw('');
	$effect(() => {
		void shop?.variant?.id;
		picked = '';
	});
	const shown = $derived(images.find((i) => i.url === picked) ?? images.find((i) => i.url === variantImage) ?? images[0]);
	const number = $derived(String(images.indexOf(shown) + 1).padStart(2, '0'));

	/** A thumbnail pressed, by pointer or key, shows its picture: the caption follows it. */
	let layout = $state();
	function follow(event) {
		const item = event.target.closest?.('.shop-gallery__thumbnails > li');
		if (!item) return;
		const image = images[[...item.parentElement.children].indexOf(item)];
		if (image) picked = image.url;
	}
	$effect(() => {
		if (!layout) return;
		layout.addEventListener('click', follow);
		return () => layout.removeEventListener('click', follow);
	});
</script>

<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, !own('image') && 'product-gallery--plate', !own('thumbnail') && 'product-gallery--edged', so_o?.root, className]} id={so_id}>
	{#if shop}
		<div class="product-gallery__layout" bind:this={layout}>
			<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
			{#if shown}
				<p class="product-gallery__caption" aria-hidden="true">
					{#if showThumbnails && images.length > 1}<span class="product-gallery__number">{number}</span>{/if}
					<span class="product-gallery__words">{shown.altText || product.title}</span>
				</p>
			{/if}
		</div>
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/* The plate keeps a cover's size, with its column beside it, in a wide column, and fills a narrow one. */
	.product-gallery {
		container: product-gallery / inline-size;
		max-inline-size: calc(min(var(--so-container-reading), 32rem) + 12rem + var(--so-space-lg));
		min-width: 0;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	/*
	 * Narrow: the plate, at most a cover's 32rem, its caption right under it, then the thumbnails. The runtime's gallery
	 * box steps aside, so the plate, the thumbnails and the caption are laid out together; the Gallery's gap, both ways,
	 * reaches them at every width.
	 */
	.product-gallery__layout {
		display: grid;
		grid-template-columns: minmax(0, 32rem);
		gap: inherit;
	}
	/* design-lint-allow selector-weight: the runtime ShopGallery lays its box out as a flex column at two classes; a tag and two classes outweighs it by one element so its plate and thumbnails join the caption's grid */
	:where(.product-gallery__layout) :global(div.shop-gallery.shop-gallery) {
		display: contents;
	}
	:where(.product-gallery__layout) :global(.shop-gallery__frame) {
		grid-row: 1;
	}
	/* The caption's hairline keeps to the caption's own measure, a small space above the number. */
	.product-gallery__caption {
		grid-row: 2;
		justify-self: start;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-2xs);
		margin: 0;
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	:where(.product-gallery__layout) :global(.shop-gallery__thumbnails) {
		grid-row: 3;
	}
	/* In the narrow layout the thumbnails always run along a line, whatever side they take where there is room. */
	/* design-lint-allow selector-weight: the runtime turns Beside thumbnails into a column at two classes from 768px; a tag and two classes outweighs it so a narrow gallery keeps its thumbnails in a row */
	:where(.product-gallery__layout) :global(ul.shop-gallery__thumbnails.shop-gallery__thumbnails) {
		flex-direction: row;
	}
	/* The picture's number in the label face, tabular; its description in the italic serif, as a plate's caption is. */
	.product-gallery__number {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.product-gallery__words {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-style: italic;
		color: color-mix(in srgb, currentColor 80%, transparent);
		overflow-wrap: anywhere;
	}

	/*
	 * Once the 32rem plate, a rail and the gap between fit, the plate takes its 32rem track and the caption the rest
	 * beside it. Below, that rail is at the plate's end, the caption set down to the plate's foot so its number reads
	 * with the thumbnails in a row under the plate; Beside, it is at the plate's start and the thumbnails follow the
	 * caption in it.
	 */
	@container product-gallery (min-width: 41rem) {
		.product-gallery__layout {
			grid-template-columns: minmax(0, 32rem) minmax(0, 1fr);
			align-items: start;
		}
		.product-gallery__layout:where(.product-gallery--thumbnails-beside *) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 32rem);
			grid-template-rows: auto minmax(0, 1fr);
		}
		:where(.product-gallery__layout) :global(.shop-gallery__frame) {
			grid-column: 1;
			grid-row: 1;
		}
		:where(.product-gallery--thumbnails-beside) :global(.shop-gallery__frame) {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		.product-gallery__caption {
			grid-column: 2;
			grid-row: 1;
			justify-self: stretch;
			align-self: end;
		}
		.product-gallery__caption:where(.product-gallery--thumbnails-beside *) {
			grid-column: 1;
			align-self: start;
		}
		:where(.product-gallery__layout) :global(.shop-gallery__thumbnails) {
			grid-column: 1;
			grid-row: 2;
		}
		/* Beside, the thumbnails are a single strip against the plate. */
		/* design-lint-allow selector-weight: as above, a tag and two classes outweighs the runtime's two-class row */
		:where(.product-gallery--thumbnails-beside .product-gallery__layout) :global(ul.shop-gallery__thumbnails.shop-gallery__thumbnails) {
			flex-direction: column;
		}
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
