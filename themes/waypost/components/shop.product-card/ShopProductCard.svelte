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
	:where(.product-feature--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--product-feature-muted: var(--so-color-muted);
		--product-feature-accent: var(--so-color-brand);
		--product-feature-rule: var(--so-color-border);
	}
	:where(.product-feature--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--product-feature-muted: var(--so-color-muted);
		--product-feature-accent: var(--so-color-brand);
		--product-feature-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	:where(.product-feature--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--product-feature-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--product-feature-accent: var(--so-color-accent);
		--product-feature-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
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
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.product-feature__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--product-feature-accent);
	}
	.product-feature__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.product-feature__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--product-feature-muted);
	}

	:where(.product-feature--layout-card) .product-feature__inner {
		max-width: 28rem;
		margin-inline: 0;
	}
</style>
