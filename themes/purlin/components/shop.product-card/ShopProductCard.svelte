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
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's product feature: one product as the runtime's card in the house frame, a hairline above it, the picture
	 * squared and the price in Space Grotesk. The featured layout sets the picture and the copy side by side from
	 * tablet (the runtime's), with the title at heading size. The tokens the card reads are set here so its title takes
	 * the heading face and a badge is square, not a pill.
	 */
	:where(.product-feature--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.product-feature--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.product-feature--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.product-feature {
		align-content: center;
		--so-radius-pill: var(--so-radius-sm);
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-lead-size);
		--so-text-card-title-line-height: 1.25;
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		padding-block: var(--so-space-section);
	}
	.product-feature__inner {
		display: grid;
		gap: var(--so-space-sm);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The card's measure is on the card itself, so a width the owner gives the card takes its place. */
	:where(.product-feature--layout-card .product-feature__inner) :global(.shop-card) { max-width: 22rem; padding-block-start: var(--so-space-sm); border-block-start: 1px solid var(--so-color-border); }
	:where(.product-feature--tone-inverse .product-feature__inner) :global(.shop-card) { border-block-start-color: color-mix(in srgb, currentColor 22%, transparent); }
	:where(.product-feature__inner) :global(.shop-price) { font-family: var(--so-text-h3-family); letter-spacing: var(--so-text-h3-tracking); }
	:where(.product-feature__inner) :global(.shop-card__image) { border: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
	:where(.product-feature__inner) :global(.shop-card__badge) {
		font-family: var(--so-text-eyebrow-family);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
	}
</style>
