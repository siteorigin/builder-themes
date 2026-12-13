<script>
	/**
	 * Product card, Cruet's single plate: one product from the store (the one chosen, else the one the page's address names)
	 * as the runtime's card, its 4:3 picture on a thin paper mat with the name in the menu-item face and the price after
	 * it. Featured sets the picture beside the words in two columns. While the store is read, or when it has no such
	 * product or cannot be reached, it says so, with a button to try again. Its options (tone, and a card or one featured
	 * large) are modifier classes.
	 */
	import { has } from '../runtime/util.js';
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
		unavailableMessage = '',
		variant_tone = 'default',
		variant_layout = 'card',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
	// Samples belong in the editor. A disconnected section on the site needs a message or no space at all.
	const available = $derived(shopOn && card.status !== 'idle');
</script>

{#if available || has(unavailableMessage)}
	<section
		class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-feature__inner', so_o?.container]}>
			{#if available}
				<ShopNote
					status={card.status}
					sampled={card.unreached}
					retry={card.retry}
					loadingMessage={has(loadingMessage) ? loadingMessage : ''}
					emptyMessage={has(emptyMessage) ? emptyMessage : ''}
					errorMessage={has(errorMessage) ? errorMessage : ''}
					retryLabel={has(retryLabel) ? retryLabel : ''}
				/>
				{#if card.value}
					<ShopCard
						product={card.value}
						heading={headingLevel}
						featured={variant_layout === 'featured'}
						sample={card.sampled}
						{showVendor}
						{showBadge}
						quickAddOn={quickAdd}
						quickAddLabel={has(quickAddLabel) ? quickAddLabel : ''}
						cardClass={so_o?.card}
						imageClass={so_o?.cardImage}
						titleClass={so_o?.cardTitle}
						vendorClass={so_o?.cardVendor}
						priceClass={so_o?.cardPrice}
						badgeClass={so_o?.cardBadge}
						actionClass={so_o?.cardAction}
					/>
				{/if}
			{:else}
				<p data-so-text={so_text?.('unavailableMessage')} class={['product-feature__unavailable', so_o?.unavailable]}>{unavailableMessage}</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.product-feature) {
		--product-feature-ink: var(--so-color-text);
		--product-feature-quiet: var(--so-color-muted);
		--product-feature-edge: var(--so-color-border);
		--product-feature-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--product-feature-ground: var(--so-color-surface);
		--product-feature-field: color-mix(in srgb, var(--so-color-text) 62%, transparent);
	}
	:where(.product-feature--tone-muted) {
		--product-feature-ground: var(--so-color-surface);
	}
	:where(.product-feature--tone-inverse) {
		--product-feature-ink: var(--so-color-on-inverse);
		--product-feature-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--product-feature-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--product-feature-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--product-feature-ground: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--product-feature-field: color-mix(in srgb, var(--so-color-on-inverse) 60%, transparent);
	}
	/* The band: the tone's ground, the section's room, and an inner column kept to the page's width. */
	.product-feature {
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.product-feature--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.product-feature--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.product-feature--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-feature__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-menu, var(--so-container-content)));
		margin-inline: auto;
	}
	/* The cards: one 4:3 picture on a thin paper mat, the badge a ruled rectangle, the name in the menu-item face. The
	   runtime card's rules weigh two classes, so these repeat the class to match them, inside the section's own :where(). */
	/* design-lint-allow selector-weight: the runtime card's rules weigh two classes, so these repeat the class to match */
	:where(.product-feature) :global(.shop-card__image.shop-card__image) {
		aspect-ratio: 4 / 3;
		padding: min(var(--so-space-2xs), var(--so-space-mat, var(--so-space-2xs)));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--product-feature-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--product-feature-ground);
	}
	/* design-lint-allow selector-weight: matches the runtime card's weight */
	:where(.product-feature) :global(.shop-card__badge.shop-card__badge) {
		inset-block-start: calc(var(--so-space-2xs) + var(--so-space-xs));
		inset-inline-start: calc(var(--so-space-2xs) + var(--so-space-xs));
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: 1px solid var(--so-color-text);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* design-lint-allow selector-weight: matches the runtime card's weight */
	:where(.product-feature) :global(.shop-card__vendor.shop-card__vendor) {
		color: var(--product-feature-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* The runtime card reads these for its title, so the name is a menu line and the price follows it directly. */
	.product-feature {
		--so-text-card-title-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		--so-text-card-title-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		--so-text-card-title-line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		--so-text-card-title-weight: var(--so-text-menu-item-weight, 600);
		--so-text-card-title-tracking: var(--so-text-menu-item-tracking, normal);
	}
	/* A single card keeps a card's width on a wide page; the featured layout takes the whole column. */
	:where(.product-feature--layout-card) .product-feature__inner {
		max-inline-size: 24rem;
	}
	.product-feature__unavailable {
		max-inline-size: 38em;
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
</style>
