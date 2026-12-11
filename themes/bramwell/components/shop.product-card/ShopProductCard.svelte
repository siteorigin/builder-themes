<script>
	/**
	 * Product card, plain: one product from the store (the one chosen, else the one the page's address names) as the
	 * runtime's card: its picture, a sold-out or sale badge, its vendor, its title linked to its page, its price and an
	 * optional Quick add. While the store is read, or when it has no such product or cannot be reached, it says so, with
	 * a button to try again. Its options (tone, and a card or one featured large) are modifier classes for the theme to
	 * design. It keeps the contract and carries no design: redesign it in the theme's own language.
	 */
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard } from '../runtime/shop.svelte.js';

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

<section
	class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-feature__inner', so_o?.container]}>
		<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{#if card.value}
			<div class="product-feature__card">
			<ShopCard
				product={card.value}
				heading={headingLevel}
				featured={variant_layout === 'featured'}
				sample={card.sampled}
				{showVendor}
				{showBadge}
				quickAddOn={quickAdd}
				{quickAddLabel}
				cardClass={so_o?.card}
				imageClass={so_o?.cardImage}
				titleClass={so_o?.cardTitle}
				vendorClass={so_o?.cardVendor}
				priceClass={so_o?.cardPrice}
				badgeClass={so_o?.cardBadge}
				actionClass={so_o?.cardAction}
			/>
			</div>
		{/if}
	</div>
</section>

<style>
	/* The section: its tone paints the ground, and prices anywhere in it set in tabular figures. */
	.product-feature {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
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
