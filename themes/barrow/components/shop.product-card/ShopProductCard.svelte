<script>
	/**
	 * Product card: one product, as a card or large as a featured product.
	 */
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard, shopOn } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h3',
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'card',
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
</script>

<!-- With no store connected and no samples to show (a published site before its store is connected), the section
     draws nothing: no heading, control or note over an empty space. -->
{#if shopOn}
<section class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-feature__inner', so_o?.container]}>
		<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{#if card.value}
			<div class="product-feature__card"><ShopCard product={card.value} heading={headingLevel} featured={variant_layout === 'featured'} sample={card.sampled} {showVendor} {showBadge} quickAddOn={quickAdd} {quickAddLabel} cardClass={so_o?.card} imageClass={so_o?.cardImage} titleClass={so_o?.cardTitle} vendorClass={so_o?.cardVendor} priceClass={so_o?.cardPrice} badgeClass={so_o?.cardBadge} actionClass={so_o?.cardAction} /></div>
		{/if}
	</div>
</section>
{/if}

<style>
	.product-feature {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.product-feature:where(.product-feature--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-feature:where(.product-feature--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-feature__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The card's measure is on the card itself, so a width the owner gives the card takes its place. */
	:where(.product-feature--layout-card .product-feature__card) :global(.shop-card) {
		max-width: 22rem;
	}
</style>
