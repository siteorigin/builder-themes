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
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
				<ShopCard
					product={card.value}
					heading={headingLevel}
					featured={variant_layout !== 'card'}
					sample={card.sampled}
					{showVendor}
					{showBadge}
					quickAddOn={quickAdd}
					quickAddLabel={quickAddLabel?.trim()}
					cardClass={[framed && 'so-surface', so_o?.card]}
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
{/if}

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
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
</style>
