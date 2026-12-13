<script>
	/**
	 * A product with a short introduction. Beside a card it reads as a recommendation in the start rail,
	 * above a featured product as the heading of a plate. The title opens the product and the button
	 * follows the store's own rules for products with and without options.
	 */
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard } from '../runtime/shop.svelte.js';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		product = null,
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		imageShape = 'landscape',
		fitImage = true,
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'featured',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const card = productCard(() => ({ product }));
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const featured = $derived(variant_layout === 'featured');
</script>

<section
	class={[
		'product-feature', 'so-section',
		`product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`,
		`product-feature--image-${card.value?.featuredImage ? imageShape : 'none'}`, fitImage && 'product-feature--fit',
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['product-feature__inner', so_o?.container]}>
		<ShopNote
			status={card.status === 'idle' ? 'none' : card.status} sampled={card.unreached} retry={card.retry}
			loadingMessage={loadingMessage.trim()}
			emptyMessage={emptyMessage.trim() || (card.status === 'idle' ? text().shopUnavailable : '')}
			errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()}
		/>
		{#if card.value}
			<div class="product-feature__body">
				{#if has(eyebrow) || has(heading) || has(lead)}
					<div class={['product-feature__intro', so_o?.intro]}>
						{#if has(eyebrow) || has(heading)}
							<div class="product-feature__label">
								{#if has(eyebrow)}<p class={['product-feature__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
								{#if has(heading)}
									<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['product-feature__heading', so_o?.heading]}>{heading}</svelte:element>
								{/if}
							</div>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['product-feature__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				<div class="product-feature__item">
					<ShopCard
						product={card.value} heading={cardLevel} {featured}
						sample={card.sampled} {showVendor} {showBadge}
						quickAddOn={quickAdd} quickAddLabel={quickAddLabel.trim()}
						cardClass={so_o?.card} imageClass={so_o?.cardImage}
						titleClass={so_o?.cardTitle} vendorClass={so_o?.cardVendor}
						priceClass={so_o?.cardPrice} badgeClass={so_o?.cardBadge}
						actionClass={so_o?.cardAction}
					/>
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.product-feature {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
		align-content: center;
	}
	.product-feature:where(.product-feature--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-feature:where(.product-feature--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-feature :global(p:where(.shop-note__text--quiet)) {
		color: inherit;
	}
	.product-feature__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: product-feature / inline-size;
	}

	/* One rule across the heading and its explanation. A heading alone can use the whole line. */
	.product-feature__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm) var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.product-feature__label {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
	}
	.product-feature__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.product-feature__heading {
		max-width: 29ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.product-feature__lead {
		max-width: 52ch;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	:where(.product-feature--tone-inverse) .product-feature__eyebrow,
	:where(.product-feature--tone-inverse) .product-feature__lead {
		color: inherit;
	}
	@container product-feature (min-width: 46rem) {
		.product-feature__intro:where(:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		}
	}

	.product-feature__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	:where(.product-feature--layout-card) .product-feature__intro {
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
	}
	:where(.product-feature--layout-card) .product-feature__item {
		width: 100%;
		max-width: 25rem;
	}
	@container product-feature (min-width: 42rem) {
		:where(.product-feature--layout-card) .product-feature__body:where(:has(.product-feature__intro)) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
	}

	/* Give the picture the title's destination. Quick add and its status stay above the link.
	   The card, cropped image and previous price are real runtime parts on any host theme. */
	.product-feature__item {
		position: relative;
		display: flex;
		min-width: 0;
		isolation: isolate;
	}
	.product-feature__item :global(article:where(.shop-card)) {
		flex: 1;
		gap: var(--so-space-sm);
	}
	.product-feature__item :global(div:where(.shop-card__frame)) {
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	.product-feature__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 4 / 5;
	}
	:where(.product-feature--image-landscape) .product-feature__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 4 / 3;
	}
	:where(.product-feature--image-square) .product-feature__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	:where(.product-feature--fit) .product-feature__item :global(img:where(.shop-card__image)) {
		object-fit: contain;
	}
	.product-feature__item :global(span:where(.shop-card__badge)) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		border-radius: var(--so-radius-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
	}
	/* With no photograph the badge stays in the flow, and only when there is a badge. */
	:where(.product-feature--image-none) .product-feature__item :global(:where(.shop-card__image)),
	.product-feature__item :global(div:where(.shop-card__image)),
	:where(.product-feature--image-none) .product-feature__item :global(div:where(.shop-card__frame:not(:has(.shop-card__badge)))),
	.product-feature__item :global(div:where(.shop-card__frame:not(:has(img, .shop-card__badge)))) {
		display: none;
	}
	:where(.product-feature--image-none) .product-feature__item :global(span:where(.shop-card__badge)),
	.product-feature__item :global(:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) {
		position: static;
		display: inline-block;
	}
	.product-feature__item :global(div:where(.shop-card__body)) {
		flex: 1;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.product-feature__item :global(p:where(.shop-card__vendor)) {
		color: var(--so-color-brand);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.product-feature--tone-inverse) .product-feature__item :global(p:where(.shop-card__vendor)),
	.product-feature__item :global(p:where(.shop-card__status)),
	.product-feature__item :global(s:where(.shop-price__was)) {
		color: inherit;
	}
	.product-feature__item :global(a:where(.shop-card__link)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		overflow-wrap: anywhere;
		text-underline-offset: 0.2em;
	}
	.product-feature__item :global(a:where(.shop-card__link))::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.product-feature__item :global(a:where(.shop-card__link:focus-visible)) {
		outline: none;
		text-decoration: underline;
	}
	.product-feature__item :global(a:where(.shop-card__link:focus-visible))::after {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.product-feature__item :global(button:where(.shop-card__add)),
	.product-feature__item :global(p:where(.shop-card__status:not(.so-visually-hidden))) {
		position: relative;
		z-index: 2;
	}
	.product-feature__item :global(button:where(.shop-card__add)) {
		max-width: 100%;
		overflow-wrap: anywhere;
	}

	:where(.product-feature--layout-featured) .product-feature__item :global(div:where(.shop-card__body)) {
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-md);
	}
	:where(.product-feature--layout-featured) .product-feature__item :global(span:where(.shop-price)) {
		font-size: var(--so-text-lead-size);
	}
	.product-feature__item :global(a:where(.shop-card__link)) {
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 38%, transparent);
		text-decoration-thickness: 1px;
	}
	@media (hover: hover) {
		.product-feature__item :global(a:where(.shop-card__link:hover)) {
			text-decoration-color: currentColor;
		}
	}
	@container product-feature (min-width: 42rem) {
		.product-feature__item :global(article:where(.shop-card--featured)) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			align-items: center;
			gap: var(--so-space-xl);
		}
	}
	@container product-feature (width < 42rem) {
		.product-feature__item :global(article:where(.shop-card--featured)) {
			display: flex;
			align-items: stretch;
		}
	}
	:where(.product-feature--image-none) .product-feature__item :global(article:where(.shop-card--featured)) {
		display: flex;
		align-items: stretch;
		max-width: 42rem;
	}
</style>
