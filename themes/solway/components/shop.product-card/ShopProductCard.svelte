<script>
	/**
	 * One piece from the shop. Its title opens the product, and the same target covers the picture.
	 * A visit card sits on the picture’s edge. With no picture it becomes a slip of paper of its own.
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
		variant_picture = 'portrait',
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

{#if shopOn && card.status !== 'idle'}
	<section
		class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, so_o?.root, className]}
		data-picture={variant_picture}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['product-feature__inner', 'so-container', so_o?.container]}>
			<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
			{#if card.value}
				<div class="product-feature__item">
					<ShopCard
						product={card.value}
						heading={headingLevel}
						featured={variant_layout !== 'card'}
						sample={card.sampled}
						{showVendor}
						{showBadge}
						quickAddOn={quickAdd}
						quickAddLabel={quickAddLabel.trim()}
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
{/if}

<style>
	.product-feature {
		align-content: center;
		padding-block: var(--so-space-section);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
	}
	.product-feature:where(.product-feature--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.product-feature:where(.product-feature--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.product-feature:where(.product-feature--tone-opening) {
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--sx-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.product-feature__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-lg);
	}
	/* One target for the photograph, title and price. Quick add keeps its own focus and pointer target. */
	.product-feature__item {
		position: relative;
		min-width: 0;
		width: 100%;
	}
	.product-feature__item :global(article:where(.shop-card)) {
		height: 100%;
	}
	.product-feature__item :global(div:where(.shop-card__body)) {
		min-width: 0;
		flex-grow: 1;
	}
	.product-feature__item :global(:is(h1, h2, h3, h4, h5, h6):where(.shop-card__title)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.product-feature__item :global(a:where(.shop-card__link)) {
		display: block;
		align-content: center;
		min-width: 44px;
		min-height: 44px;
	}
	:global(:where(html:not([data-so-editing]))) .product-feature__item :global(a:where(.shop-card__link))::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.product-feature__item :global(button:where(.shop-card__add)) {
		position: relative;
		margin-block-start: auto;
		margin-block-end: 0;
	}
	.product-feature__item:where(:has(:global(.shop-card__add))) :global(span:where(.shop-price)) {
		margin-block-end: var(--so-space-sm);
	}
	.product-feature__item :global(span:where(.shop-card__badge)) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		border-radius: var(--so-radius-sm);
		font-size: var(--so-text-small-size);
	}
	:where(.product-feature[data-picture='square']) .product-feature__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	:where(.product-feature[data-picture='fit']) .product-feature__item :global(img:where(.shop-card__image)) {
		object-fit: contain;
	}
	/* Without a photograph the stock or sale notice becomes an ordinary label. */
	:where(.product-feature[data-picture='none']) .product-feature__item :global(img:where(.shop-card__image)),
	.product-feature__item :global(div:where(.shop-card__image)) {
		display: none;
	}
	:where(.product-feature[data-picture='none']) .product-feature__item :global(div:where(.shop-card__frame:not(:has(span)))),
	.product-feature__item :global(div:where(.shop-card__frame:not(:has(img, span)))) {
		display: none;
	}
	:where(.product-feature[data-picture='none']) .product-feature__item :global(span:where(.shop-card__badge)),
	.product-feature__item :global(div:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) {
		position: static;
		display: inline-block;
		padding: 0;
		color: var(--sx-quiet);
		background-color: transparent;
		max-width: 100%;
	}
	@media (hover: hover) {
		.product-feature__item :global(a:where(.shop-card__link:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.18em;
		}
	}
	.product-feature__item :global(a:where(.shop-card__link:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	:where(.product-feature--layout-card) .product-feature__inner {
		max-width: calc(23rem + 2 * var(--so-container-gutter));
	}
	.product-feature__item {
		justify-self: center;
		max-width: 58rem;
	}
	:where(.product-feature:not(.product-feature--layout-card)) .product-feature__item :global(:is(h1, h2, h3, h4, h5, h6):where(.shop-card__title)) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.product-feature:not(.product-feature--layout-card)) .product-feature__item :global(div:where(.shop-card__body)) {
		gap: var(--so-space-sm);
	}
	:where(.product-feature--layout-visit) .product-feature__item :global(article) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: center;
		gap: 0;
	}
	:where(.product-feature--layout-visit) .product-feature__item :global(div:where(.shop-card__body)) {
		/* Paper carries the light ground's button and focus colours in every look. */
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		z-index: 1;
		margin-inline: var(--so-space-sm);
		margin-block-start: calc(-1 * var(--so-space-xl));
		padding: var(--so-space-card-inset, var(--so-space-lg));
		border-radius: var(--so-radius-lg);
		background-color: var(--so-color-card, var(--so-color-surface));
		color: var(--so-color-text);
		border: var(--so-border-card, var(--so-border-default));
		box-shadow: var(--so-shadow-card, var(--so-shadow-md));
	}
	@media (min-width: 768px) {
		:where(.product-feature--layout-visit) .product-feature__item :global(article) {
			grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
		}
		:where(.product-feature--layout-visit) .product-feature__item :global(div:where(.shop-card__body)) {
			margin: 0;
			margin-inline-start: calc(-1 * var(--so-space-2xl));
		}
	}
	:where(.product-feature[data-picture='none']) .product-feature__item :global(article),
	.product-feature__item :global(article:where(:not(:has(img)))) {
		grid-template-columns: minmax(0, 1fr);
		max-width: 28rem;
		margin-inline: auto;
		gap: var(--so-space-xs);
	}
	:where(.product-feature[data-picture='none']) .product-feature__item :global(div:where(.shop-card__body)),
	.product-feature__item :global(article:where(:not(:has(img))) div:where(.shop-card__body)) {
		margin: 0;
	}
</style>
