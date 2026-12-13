<script>
	/**
	 * One product, backed by a block of colour that carries no words. The picture and title open the
	 * product page, with a separate Quick add. A studio can place a note below, for instance an edition
	 * size or a link to framing advice.
	 */
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { productCard } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h3',
		showPanel = true,
		panelColor = 'var(--so-color-brand)',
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
		slot_note = undefined,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
</script>

<section class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, showPanel && 'product-feature--panel', so_editing && 'product-feature--editing', so_o?.root, className]} id={so_id} style:--product-panel={panelColor} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-feature__inner', so_o?.container]}>
		<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
		{#if card.value}
			<div class="product-feature__card">
				<ShopCard
					product={card.value} heading={headingLevel} featured={variant_layout === 'featured'}
					sample={card.sampled} {showVendor} {showBadge}
					quickAddOn={quickAdd} quickAddLabel={quickAddLabel.trim()}
					cardClass={so_o?.card} imageClass={so_o?.cardImage} titleClass={so_o?.cardTitle}
					vendorClass={so_o?.cardVendor} priceClass={so_o?.cardPrice}
					badgeClass={so_o?.cardBadge} actionClass={so_o?.cardAction}
				/>
			</div>
			{#if slot_note}<div class={['product-feature__note', so_o?.note]}>{@render slot_note()}</div>{/if}
		{/if}
	</div>
</section>

<style>
	.product-feature {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
		overflow-x: clip;
	}
	.product-feature:where(.product-feature--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-feature:where(.product-feature--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-feature__inner {
		container: product-feature / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The title stays the product's only link. Its target includes the picture, with the
	   separate Quick add button above it. The store still supplies every name, price and state. */
	.product-feature__card {
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-h3-size);
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-line-height: var(--so-text-h3-line-height);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		--so-text-card-title-transform: var(--so-text-h3-transform, none);
		min-inline-size: 0;
	}
	:where(.product-feature__card) :global(.shop-card) {
		position: relative;
		isolation: isolate;
	}
	.product-feature__card :global(img:where(.shop-card__image)),
	.product-feature__card :global(div:where(.shop-card__image)) {
		border-radius: 0;
	}
	.product-feature__card :global(span:where(.shop-card__badge)) {
		border-radius: 0;
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
		max-inline-size: calc(100% - 2 * var(--so-space-xs));
		overflow-wrap: anywhere;
	}
	:where(.product-feature__card) :global(.shop-card__body) {
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		padding-block-start: var(--so-space-xs);
	}
	:where(.product-feature__card) :global(.shop-card__link) {
		display: block;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		align-content: center;
		overflow-wrap: anywhere;
	}
	:where(.product-feature:not(.product-feature--editing) .product-feature__card) :global(.shop-card__link)::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.product-feature__card) :global(.shop-card__add) {
		position: relative;
		z-index: 2;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	:where(.product-feature__card) :global(.shop-card__add:where(:disabled)) {
		border-style: dashed;
		cursor: default;
	}
	:where(.product-feature__card) :global(.shop-price) {
		max-inline-size: 100%;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		:where(.product-feature__card) :global(.shop-card__link:where(:hover)) {
			text-decoration-thickness: 0.08em;
		}
	}
	@media (hover: none) {
		:where(.product-feature__card) :global(.shop-card__link) {
			text-decoration: underline;
			text-underline-offset: 0.16em;
			text-decoration-thickness: 0.055em;
		}
	}
	:where(.product-feature:not(.product-feature--editing) .product-feature__card) :global(.shop-card__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.product-feature__card) :global(.shop-card__link:where(:focus-visible))::before {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	/* The compact card is a print in the middle of the page. Measure the backing field from the
	   centre of the frame so it still runs to the page edge when the card width changes. */
	:where(.product-feature--layout-card .product-feature__card) :global(.shop-card) {
		max-width: 26rem;
		margin-inline: auto;
	}
	:where(.product-feature--panel .product-feature__card) :global(.shop-card__frame)::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: 32% 0;
		pointer-events: none;
		inset-inline: calc(50% - 50vi);
		clip-path: polygon(0 55%, 50% 55%, 50% 0, 100% 0, 100% 100%, 0 100%);
		background: var(--product-panel);
	}
	:where(.product-feature--panel.product-feature--layout-featured .product-feature__card) :global(.shop-card__frame)::before {
		clip-path: none;
		inset-inline: -100vi 28%;
	}
	:where(.product-feature--panel.product-feature--layout-featured .product-feature__card) :global(.shop-card__frame) {
		padding-block-end: min(6cqi, var(--so-space-step, var(--so-space-2xl)));
	}
	:where(:global([dir='rtl']) .product-feature--panel.product-feature--layout-card .product-feature__card) :global(.shop-card__frame)::before {
		transform: scaleX(-1);
	}
	.product-feature__note {
		width: 100%;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	.product-feature__note:where(.product-feature--layout-card *) {
		max-width: 26rem;
	}
	@container product-feature (max-width: 29.99rem) {
		:where(.product-feature--layout-card.product-feature--panel .product-feature__card) :global(.shop-card__frame) {
			padding-block-end: min(6cqi, var(--so-space-step, var(--so-space-2xl)));
		}
		:where(.product-feature--layout-card.product-feature--panel .product-feature__card) :global(.shop-card__frame)::before {
			inset-inline: 28% -100vi;
			clip-path: none;
		}
	}
</style>
