<script>
	/**
	 * Product card: one product, as a card or large as a featured product.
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
		imageShape = 'portrait',
		imageFit = 'cover',
		framed = false,
		align = 'center',
		variant_tone = 'default',
		variant_layout = 'card',
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
</script>

{#if so_editing || card.status !== 'idle'}
	<section
		class={[
			'product-feature',
			'so-section',
			`product-feature--tone-${variant_tone}`,
			`product-feature--layout-${variant_layout}`,
			`product-feature--shape-${imageShape}`,
			`product-feature--fit-${imageFit}`,
			`product-feature--align-${align}`,
			framed && 'product-feature--framed',
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['product-feature__inner', so_o?.container]}>
			<ShopNote
				status={card.status}
				sampled={card.unreached}
				retry={card.retry}
				loadingMessage={loadingMessage?.trim()}
				emptyMessage={emptyMessage?.trim()}
				errorMessage={errorMessage?.trim()}
				retryLabel={retryLabel?.trim()}
			/>
			{#if card.value}
				<div class="product-feature__card">
					<ShopCard
						product={card.value} heading={headingLevel} featured={variant_layout !== 'card'}
						sample={card.sampled} {showVendor} {showBadge}
						quickAddOn={quickAdd} quickAddLabel={quickAddLabel?.trim()}
						cardClass={[framed && 'so-surface', so_o?.card]}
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
		container: spotlight / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	:where(.product-feature--layout-card) .product-feature__card {
		display: flex;
	}
	:where(.product-feature--align-center) .product-feature__card {
		justify-content: center;
	}
	:where(.product-feature--align-end) .product-feature__card {
		justify-content: end;
	}

	/* The runtime and this component each have a scoped class. Keep
	   the rules here local so a style set on the part still wins. */
	@scope (.product-feature) {
		:scope:where(.product-feature--shape-square) :global(:where(.shop-card__image)) {
			aspect-ratio: 1;
		}
		:scope:where(.product-feature--shape-landscape) :global(:where(.shop-card__image)) {
			aspect-ratio: 4 / 3;
		}
		:scope:where(.product-feature--shape-portrait) :global(:where(.shop-card__image)) {
			aspect-ratio: 4 / 5;
		}
		:scope:where(.product-feature--shape-wide) :global(:where(.shop-card__image)) {
			aspect-ratio: 16 / 9;
		}
		:scope:where(.product-feature--shape-original) :global(:where(.shop-card__image)) {
			aspect-ratio: auto;
		}
		:scope:where(.product-feature--fit-contain) :global(:where(.shop-card__image)) {
			object-fit: contain;
		}

		:scope :global(:where(.shop-card)) {
			position: relative;
			isolation: isolate;
			height: 100%;
			overflow-wrap: anywhere;
		}
		:scope :global(:where(.shop-card__body)) {
			flex-grow: 1;
		}
		:scope :global(:where(.shop-card__title, .shop-price, .shop-card__vendor, .shop-card__add)) {
			max-width: 100%;
		}
		:scope :global(:where(.shop-card__badge)) {
			max-width: calc(100% - 2 * var(--so-space-xs));
		}
		/* Keep the sale or sold-out label even without a picture. */
		:scope :global(:where(.shop-card__frame:not(:has(img, .shop-card__badge)), div.shop-card__image)) {
			display: none;
		}
		:scope :global(:where(.shop-card__frame:not(:has(img)) .shop-card__badge)) {
			position: static;
			display: inline-block;
		}
		:scope :global(:where(.shop-card__link)) {
			display: block;
			align-content: center;
		}
		/* One keyboard stop for the title and its picture. The optional
		   purchase action has a separate target above this one. */
		:scope :global(:where(.shop-card__link))::after {
			content: '';
			position: absolute;
			inset: 0;
			z-index: 1;
		}
		:scope :global(:where(.shop-card__add)) {
			position: relative;
			z-index: 2;
			white-space: normal;
		}
		@media (max-width: 767.98px) {
			:scope :global(:where(.shop-card__link)) {
				min-height: 44px;
			}
		}
		@media (hover: hover) {
			/* design-lint-allow selector-weight: heavier than the theme's own hover of a plain link (.so-plain-link:hover), whose underline a name leaves out (REVIEW.md D12) */
			:scope :global(.shop-card__link:hover) {
				color: var(--so-color-brand);
				text-decoration: none;
			}
			/* design-lint-allow selector-weight: as heavy as the rule above, which it answers on a dark section */
			:scope:where(.product-feature--tone-inverse:not(.product-feature--framed)) :global(.shop-card__link:hover) {
				color: var(--so-color-accent);
			}
		}
		:scope:where(.product-feature--layout-card) :global(:where(.shop-card)) {
			width: 100%;
			max-width: 23rem;
		}
		:scope:where(.product-feature--framed) :global(:where(.shop-card)) {
			padding: var(--so-space-mat, var(--so-space-lg));
			border: var(--so-border-mat, 0 solid transparent);
			border-radius: var(--so-radius-frame, var(--so-radius-lg));
			box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
			background: var(--so-color-mat, var(--so-color-surface-alt));
			color: var(--so-color-text);
		}
		:scope:where(.product-feature--framed) :global(:where(.shop-card__body)) {
			padding: max(0px, calc(var(--so-space-lg) - var(--so-space-mat, 100vw)));
		}
		:scope:where(.product-feature--framed) :global(:where(.shop-card:not(:has(img)))) {
			padding: max(var(--so-space-mat, 0px), var(--so-space-lg));
		}
		:scope:where(.product-feature--framed) :global(:where(.shop-card:not(:has(img)) .shop-card__body)) {
			padding: 0;
		}
		:scope :global(:where(.shop-card--featured:not(:has(img)))) {
			max-width: var(--so-container-reading);
			margin-inline: auto;
		}
		:scope :global(:where(.shop-card--featured .shop-card__body)) {
			gap: var(--so-space-sm);
		}
		:scope :global(:where(.shop-card--featured)) {
			display: flex;
			gap: var(--so-space-lg);
			align-items: stretch;
		}
		@container spotlight (min-width: 43rem) {
			:scope :global(:where(.shop-card--featured:has(img))) {
				display: grid;
				align-items: center;
				grid-template-columns: repeat(2, minmax(0, 1fr));
				gap: var(--so-space-xl);
			}
			:scope:where(.product-feature--layout-reversed) :global(:where(.shop-card__frame:has(img))) {
				order: 1;
			}
		}
	}
</style>
