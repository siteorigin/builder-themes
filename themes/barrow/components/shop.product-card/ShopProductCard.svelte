<script>
	/** A single shelf ticket, a small entry or one product across the page. */
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { picture, productCard, shopOn } from '../runtime/shop.svelte.js';

	let {
		product = null,
		headingLevel = 'h3',
		wholePicture = false,
		mat = 'var(--so-color-surface-alt)',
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
		variant_spacing = 'default',
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const card = productCard(() => ({ product }));
	const featured = $derived(variant_layout === 'featured' || variant_layout === 'featured-end');
	const pictured = $derived(!!picture(card.value?.featuredImage));
</script>

<!-- With no store connected and no samples to show (a published site before its store is connected), the section
     draws nothing: no heading, control or note over an empty space. -->
{#if shopOn}
<section class={['product-feature', 'so-section', `product-feature--tone-${variant_tone}`, `product-feature--layout-${variant_layout}`, `product-feature--spacing-${variant_spacing}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['product-feature__inner', so_o?.container]}>
		<ShopNote status={card.status} sampled={card.unreached} retry={card.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
		{#if card.value}
			<div
				class={['product-feature__card', featured && 'product-feature__card--wide', !pictured && 'product-feature__card--unpictured']}
				style:--feature-mat={wholePicture ? mat : undefined}
				style:--feature-fit={wholePicture ? 'contain' : undefined}
			>
				<ShopCard
					product={card.value}
					heading={headingLevel}
					featured={featured && pictured}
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
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	/* In a story or beside a film this is one ticket, with the surrounding section providing the space. */
	.product-feature:where(.product-feature--spacing-compact) {
		padding: var(--so-space-md);
	}
	.product-feature:where(.product-feature--spacing-none) {
		padding: 0;
	}
	.product-feature:where(.product-feature--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.product-feature:where(.product-feature--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.product-feature__inner {
		--feature-share: 50;
		container: product / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.product-feature__card {
		--feature-gap: var(--so-space-sm);
		min-width: 0;
	}
	/* Keep the title link, sale price and action under the store's control. */
	.product-feature__card > :global(article) {
		position: relative;
		margin-inline: auto;
		gap: var(--feature-gap);
	}
	:where(.product-feature--layout-card .product-feature__card) > :global(.shop-card) {
		max-width: 22rem;
	}
	.product-feature__card :global(img:where(.shop-card__image)) {
		object-fit: var(--feature-fit, cover);
		background-color: var(--feature-mat, var(--so-color-picture-mat, var(--so-color-surface-alt)));
	}
	:where(.product-feature__card) :global(.shop-card__body) {
		overflow-wrap: anywhere;
	}
	/* On other site themes the title is still the only link over the photograph. */
	:where(.product-feature__card) :global(.shop-card__link) {
		--hit-space: max(0px, (44px - 1lh) / 2);
		display: inline-block;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		margin-block: calc(-1 * var(--hit-space));
		padding-block: var(--hit-space);
	}
	:where(.product-feature__card) :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.product-feature__card) :global(.shop-card__add) {
		position: relative;
		z-index: 1;
	}
	/* A tile has an inset in Cool goods. Keep that edge above the vendor as well as below the button. */
	:where(.product-feature--layout-row, .product-feature__card--unpictured) :global(.shop-card__body) {
		padding-block-start: var(--so-space-product-inset, 0px);
	}
	/* A small product can sit beside a paragraph or at the foot of a guide. */
	.product-feature__card:where(.product-feature--layout-row *) {
		--feature-gap: var(--so-space-md);
	}
	.product-feature__card:where(.product-feature--layout-row *) > :global(article) {
		display: grid;
		grid-template-columns: minmax(0, min(32%, 8rem)) minmax(0, 1fr);
		align-items: center;
		max-width: 36rem;
	}
	:where(.product-feature--layout-row) :global(.shop-card__badge) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		overflow-wrap: anywhere;
	}
	/* The picture stays above the ticket in a narrow column, even on a desktop. */
	.product-feature__card--wide {
		--feature-copy-gap: var(--so-space-xs);
		--feature-gap: var(--so-space-md);
	}
	.product-feature__card--wide > :global(article) {
		display: flex;
		align-items: stretch;
	}
	:where(.product-feature__card--wide) :global(.shop-card__body) {
		max-width: 30rem;
	}
	@container product (min-width: 42rem) {
		.product-feature__card--wide {
			--feature-gap: var(--so-space-xl);
			--feature-width: calc((100% - var(--feature-gap)) * var(--feature-share) / 100);
		}
		:where(.product-feature__card--wide) :global(.shop-card__body) {
			padding-block-start: var(--so-space-product-inset, 0px);
		}
		.product-feature__card--wide > :global(article) {
			display: grid;
			grid-template-columns: minmax(0, var(--feature-width)) minmax(0, 1fr);
			align-items: center;
		}
		.product-feature__card--wide:where(.product-feature--layout-featured-end *) > :global(article) {
			grid-template-columns: minmax(0, 1fr) minmax(0, var(--feature-width));
		}
		:where(.product-feature--layout-featured-end) :global(.shop-card__frame) {
			order: 1;
		}
		:where(.product-feature--layout-featured-end) :global(.shop-card__body) {
			justify-self: end;
			width: 100%;
		}
	}
	/* With no photograph there is no frame. Keep any availability badge above the name. */
	.product-feature__card--unpictured {
	}
	.product-feature__card--unpictured > :global(article) {
		display: flex;
		align-items: stretch;
		max-width: 32rem;
	}
	:where(.product-feature__card--unpictured) :global(.shop-card__frame:where(:not(:has(.shop-card__badge)))) {
		display: none;
	}
	:where(.product-feature__card--unpictured) :global(.shop-card__image) {
		max-height: 0;
	}
	:where(.product-feature__card--unpictured) :global(.shop-card__frame) {
		order: 0;
		min-height: calc(2 * var(--so-space-xs) + 2em);
	}
</style>
