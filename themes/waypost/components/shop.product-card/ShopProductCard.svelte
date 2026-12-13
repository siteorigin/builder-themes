<script>
	/**
	 * One product by choice or by the page address. Centre a single card, align it with the page edge, or
	 * give it the full measure with the picture beside the details. Quick add stays separate from the title link.
	 */
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard, picture, shopOn } from '../runtime/shop.svelte.js';

	let {
		product = null,
		align = 'centre',
		headingLevel = 'h3',
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		shape = 'portrait',
		fitPictures = false,
		variant_tone = 'default',
		variant_layout = 'card',
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
	const pictured = $derived(!!picture(card.value?.featuredImage));
	const ratios = { portrait: '4 / 5', square: '1', landscape: '3 / 2' };
</script>

{#if shopOn || so_editing}
	<section
		class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, `product-feature--align-${align}`, !pictured && 'product-feature--text', fitPictures && 'product-feature--fit', so_o?.root, className]}
		style:--product-shape={ratios[shape]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-feature__inner', so_o?.container]}>
			<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
			{#if card.value}
				<ShopCard
					product={card.value}
					heading={headingLevel}
					featured={variant_layout === 'featured'}
					sample={card.sampled}
					{showVendor}
					{showBadge}
					quickAddOn={quickAdd}
					quickAddLabel={quickAddLabel?.trim()}
					cardClass={['product-feature__card', so_o?.card]}
					imageClass={['product-feature__image', so_o?.cardImage]}
					titleClass={['product-feature__title', so_o?.cardTitle]}
					vendorClass={['product-feature__vendor', so_o?.cardVendor]}
					priceClass={so_o?.cardPrice}
					badgeClass={['product-feature__badge', so_o?.cardBadge]}
					actionClass={['product-feature__action', so_o?.cardAction]}
				/>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.product-feature--tone-default) {
		--product-feature-muted: var(--so-color-muted);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-feature--tone-muted) {
		--product-feature-muted: var(--so-color-muted);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-feature--tone-inverse) {
		--product-feature-muted: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.product-feature {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.product-feature__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	:where(.product-feature--layout-card) .product-feature__inner {
		max-width: 28rem;
	}
	:where(.product-feature--layout-card.product-feature--align-start) .product-feature__inner {
		margin-inline-start: 0;
	}
	:where(.product-feature--layout-card.product-feature--align-end) .product-feature__inner {
		margin-inline-end: 0;
	}
	@container (width < 42rem) {
		:where(.product-feature--layout-featured) .product-feature__inner :global(article:where(.product-feature__card)) {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			gap: var(--so-space-sm);
		}
	}

	/* The runtime supplies scoped element defaults. Target each tag through one local class so part styles win. */
	/* Keep the store's own links and controls. Their target and line lengths follow the available space. */
	.product-feature__inner :global(:is(img, div):where(.product-feature__image)) {
		aspect-ratio: var(--product-shape, 4 / 5);
	}
	:where(.product-feature--fit) .product-feature__inner :global(:is(img, div):where(.product-feature__image)) {
		object-fit: contain;
		background: var(--so-color-surface);
	}
	:where(.product-feature__inner) :global(.product-feature__title) {
		max-width: 100%;
	}
	:where(.product-feature__inner) :global(.product-feature__title) :global(:where(a)) {
		display: flex;
		align-items: center;
		min-inline-size: 44px;
		min-block-size: 44px;
		overflow-wrap: anywhere;
	}
	.product-feature__inner :global(span:where(.product-feature__badge)) {
		max-inline-size: calc(100% - 2 * var(--so-space-xs));
		overflow-wrap: anywhere;
	}
	.product-feature__inner :global(p:where(.product-feature__vendor)) {
		max-inline-size: 100%;
		color: var(--product-feature-muted);
		overflow-wrap: anywhere;
	}
	.product-feature__inner :global(button:where(.product-feature__action)) {
		min-height: 44px;
		max-inline-size: 100%;
		white-space: normal;
	}
	.product-feature__inner :global(button:where(.product-feature__action:disabled)) {
		color: var(--product-feature-muted);
		cursor: default;
	}

	/* A shop selling services or vouchers can have no pictures at all. Keep the sale or stock label in flow. */
	:where(.product-feature--text) .product-feature__inner :global(div:where(.product-feature__image)),
	:where(.product-feature--text) .product-feature__inner :global(div:where(.shop-card__frame:not(:has(.product-feature__badge)))) {
		display: none;
	}
	:where(.product-feature--text) .product-feature__inner :global(span:where(.product-feature__badge)) {
		display: inline-block;
		position: static;
	}

	:where(.product-feature--text) .product-feature__inner :global(article:where(.product-feature__card)) {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
	}
	:where(.product-feature--text.product-feature--layout-featured) .product-feature__inner {
		max-width: var(--so-container-reading);
	}
</style>
