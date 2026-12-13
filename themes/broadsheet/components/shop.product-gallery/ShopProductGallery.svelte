<script>
	/**
	 * Broadsheet's product gallery: the pictures of the product in the Product details section around it, the main one
	 * a captioned cover plate, square-cornered at 4:5, following the options chosen. The caption (the picture's number,
	 * then its description in the italic serif, under a hairline) and the thumbnails, at the same shape as an index of
	 * plates, read as one folio: Below sets them under the plate on its start edge, the caption first and the thumbnails
	 * close beneath it; Beside, on a tablet or wider with room in the gallery, sets them as a rail at the plate's start, the
	 * thumbnails a single strip under the caption, against the plate. Without thumbnails, a wide Below sets the caption
	 * beside the plate's foot. On a phone the plate keeps the full width whichever is chosen. Outside that section it tells
	 * the editor where it belongs and shows visitors nothing.
	 *
	 * The runtime draws the gallery square and the thumbnails' edge faint, and its own rules weigh more than a block's,
	 * so the plate's 4:5 and the thumbnails' resting edge at 3:1 are set one element heavier than the runtime and one
	 * class lighter than a placement's own style for the part. Only the property a placement sets wins: an Aspect ratio
	 * on the Main image, a Border on the Thumbnail. Its corners, padding or background leave both defaults in place.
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
	/** The thumbnails show, so the caption numbers the picture and stands level with them. */
	const indexed = $derived(showThumbnails && images.length > 1);

	/** Beside moves the plate only when there is a strip of thumbnails to stand at its start. */
	const strip = $derived(variant_thumbnails === 'beside' && indexed);

	/**
	 * A thumbnail pressed, by pointer or key, shows its picture: the caption follows it. Only a press on the thumbnail
	 * itself counts; the clearance round it in the tray chooses nothing, as it does for the runtime.
	 */
	let layout = $state();
	function follow(event) {
		const item = event.target.closest?.('.shop-gallery__thumbnail')?.closest('.shop-gallery__thumbnails > li');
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

<div class={['product-gallery', `product-gallery--thumbnails-${variant_thumbnails}`, indexed && 'product-gallery--indexed', strip && 'product-gallery--strip-beside', so_o?.root, className]} id={so_id}>
	{#if shop}
		<div class={['product-gallery__layout', so_o?.layout]} bind:this={layout}>
			<ShopGallery {showThumbnails} beside={variant_thumbnails === 'beside'} imageClass={so_o?.image} thumbnailsClass={so_o?.thumbnails} thumbnailClass={so_o?.thumbnail} />
			{#if shown}
				<p class="product-gallery__caption" aria-hidden="true">
					{#if indexed}<span class="product-gallery__number">{number}</span>{/if}
					<span class={['product-gallery__words', so_o?.caption]}>{shown.altText || product.title}</span>
				</p>
			{/if}
		</div>
	{:else}
		<ShopHint needs="Product details" />
	{/if}
</div>

<style>
	/*
	 * The plate keeps a cover's size, with its column beside it, in a wide column, and fills a narrow one. The rows sit a
	 * small space apart, so the caption and the thumbnails under it read as one folio.
	 */
	.product-gallery {
		container: product-gallery / inline-size;
		max-inline-size: calc(min(var(--so-container-reading), 32rem) + 12rem + var(--so-space-lg));
		min-width: 0;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	/*
	 * Narrow: the plate, at most a cover's 32rem, its caption right under it, then the thumbnails, all on the plate's start
	 * edge. The runtime's gallery box steps aside, so the plate, the thumbnails and the caption are laid out together; the
	 * Gallery's gap, both ways, reaches them at every width.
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
	/* The caption's hairline keeps to the caption's own measure, the smallest space above the number and below it. */
	.product-gallery__caption {
		grid-row: 2;
		justify-self: start;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-2xs);
		margin: 0;
		padding-block-start: var(--so-space-2xs);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	:where(.product-gallery__layout) :global(.shop-gallery__thumbnails) {
		grid-row: 3;
	}
	/*
	 * In the narrow layout the thumbnails always run along a line, whatever side they take where there is room. The tray's
	 * clearance round each thumbnail sits outside the edge it shares with the plate and the caption, so the thumbnails'
	 * own edges line up with them and keep the row's small space below the caption.
	 */
	/* design-lint-allow selector-weight: the runtime turns Beside thumbnails into a column and sets the tray's margin at two classes; a tag and two classes outweighs it so a narrow gallery keeps its thumbnails in a row */
	:where(.product-gallery__layout) :global(ul.shop-gallery__thumbnails.shop-gallery__thumbnails) {
		flex-direction: row;
		margin-block-start: calc(-1 * var(--so-space-2xs));
		margin-inline-start: calc(-1 * var(--so-space-2xs));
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
	 * Below, once the 32rem plate, a rail and the gap between fit, the plate takes its 32rem track. With thumbnails to
	 * show, the caption and the thumbnails stay under it on its start edge, the folio over the index it numbers; without
	 * any, the caption takes the rest of the width beside the plate, set down to its foot.
	 */
	@container product-gallery (min-width: 41rem) {
		.product-gallery__layout {
			grid-template-columns: minmax(0, 32rem) minmax(0, 1fr);
			align-items: start;
		}
		:where(.product-gallery__layout) :global(.shop-gallery__frame) {
			grid-column: 1;
			grid-row: 1;
		}
		.product-gallery__caption {
			grid-column: 2;
			grid-row: 1;
			justify-self: stretch;
			align-self: end;
		}
		.product-gallery__caption:where(.product-gallery--indexed *) {
			grid-column: 1;
			grid-row: 2;
			justify-self: start;
			align-self: start;
		}
		:where(.product-gallery__layout) :global(.shop-gallery__thumbnails) {
			grid-column: 1;
			grid-row: 3;
		}
	}
	/*
	 * Beside, with a strip of thumbnails to show, the plate moves to the end and the rail at its start carries the caption
	 * and then the thumbnails in a single strip against it. It needs only the strip, the gap and a plate of 16rem, so it
	 * holds in a narrow slot too, the Product details' cover column among them, but only on a tablet or wider: on a phone
	 * the plate keeps the full width and the folio goes under it, as Below's does. Without a strip, the plate keeps the
	 * start as Below's does.
	 */
	@media (min-width: 768px) {
		@container product-gallery (min-width: 22.5rem) {
			.product-gallery__layout:where(.product-gallery--strip-beside *) {
				grid-template-columns: minmax(5rem, 1fr) minmax(0, 32rem);
				grid-template-rows: auto minmax(0, 1fr);
				align-items: start;
			}
			:where(.product-gallery--strip-beside) :global(.shop-gallery__frame) {
				grid-column: 2;
				grid-row: 1 / span 2;
			}
			.product-gallery__caption:where(.product-gallery--strip-beside *) {
				grid-column: 1;
				grid-row: 1;
				justify-self: stretch;
				align-self: start;
			}
			:where(.product-gallery--strip-beside) :global(.shop-gallery__thumbnails) {
				grid-column: 1;
				grid-row: 2;
			}
			/* design-lint-allow selector-weight: as above, a tag and two classes outweighs the runtime's two-class row */
			:where(.product-gallery--strip-beside .product-gallery__layout) :global(ul.shop-gallery__thumbnails.shop-gallery__thumbnails) {
				flex-direction: column;
			}
		}
	}

	/*
	 * The plate at 4:5 by default, one element heavier than the runtime's square and a class lighter than a placement's
	 * own Main image style, so only an Aspect ratio the placement sets changes its shape.
	 */
	/* design-lint-allow selector-weight: the runtime draws the picture square at two classes; a tag and two classes outweighs it by one element and still loses to the placement's own three-class Aspect ratio */
	:where(.product-gallery) :global(:is(img, div).shop-gallery__image.shop-gallery__image) {
		aspect-ratio: 4 / 5;
	}
	/* The tray leaves room round each thumbnail, so the chosen and focus rings drawn outside it never touch the next. */
	:where(.product-gallery) :global(.shop-gallery__thumbnails > li) {
		padding: var(--so-space-2xs);
	}
	/* The thumbnails at the cover's shape. */
	:where(.product-gallery) :global(.shop-gallery__thumbnail) {
		min-block-size: 90px;
	}
	/*
	 * The thumbnails' resting edge at 3:1 on paper and on ink, over the runtime's faint one: its colour only, one element
	 * heavier than the runtime and a class lighter than a placement's own Border, so corners, padding or a background
	 * leave it in place.
	 */
	/* design-lint-allow selector-weight: the runtime's faint edge is two classes; a tag and two classes outweighs it by one element and still loses to the placement's own three-class Border */
	:where(.product-gallery) :global(button.shop-gallery__thumbnail.shop-gallery__thumbnail) {
		border-color: color-mix(in srgb, currentColor 64%, transparent);
	}
</style>
