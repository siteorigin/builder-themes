<script>
	/**
	 * Product search, Cruet's counter search: the heading hangs from the masthead's double rule over one hairline search box,
	 * and what it finds: products as the runtime's cards (a 4:3 picture on a paper mat, the name, the price after it), or
	 * with Suggestions as you type, a plain ruled list of links to products and collections after the box, so Tab
	 * reaches them. Escape clears the search, a search that is no longer the one typed is cancelled, and coming back from
	 * a product brings the search back. While the store is read, or when nothing is found or it cannot be reached, it says
	 * so, with a button to try again, and how many were found is announced. Its options (tone, and results or
	 * suggestions) are modifier classes.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, productHref, productSearch, shopOn } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Search the shop',
		headingLevel = 'h2',
		lead = '',
		label = '',
		placeholder = '',
		pageSize = 12,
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
		variant_layout = 'results',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const text = visitorText();
	let input;
	const suggest = $derived(variant_layout === 'suggestions');
	const search = productSearch(() => ({ suggest, count: pageSize }));
	const found = $derived(suggest ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);
	const total = $derived(products.length + links.length);
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

	onMount(() => input ? rememberSearch(input, search.history) : undefined);

	function submit(event) {
		event.preventDefault();
		search.submit();
	}
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || !search.typed) return;
		event.preventDefault();
		search.clear();
	}
</script>

{#if shopOn || has(unavailableMessage)}
	<section
		class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['shop-search__inner', so_o?.container]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['shop-search__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if shopOn}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
				<form class={['shop-search__form', so_o?.form]} role="search" onsubmit={submit}>
					<label class="shop-search__label" for="{uid}-q">{label || text().searchLabel}</label>
					<input
						class={['shop-search__field', so_o?.field]}
						id="{uid}-q"
						type="search"
						autocomplete="off"
						{placeholder}
						bind:this={input}
						bind:value={search.typed}
						onkeydown={keydown}
						aria-controls="{uid}-found"
					/>
				</form>
				<div class={['shop-search__found', so_o?.results]} id="{uid}-found">
					{#if search.query.length >= 2}
						<ShopNote
							status={found.status}
							empty={!total}
							sampled={found.unreached}
							retry={found.retry}
							loadingMessage={has(loadingMessage) ? loadingMessage : ''}
							emptyMessage={has(emptyMessage) ? emptyMessage : ''}
							errorMessage={has(errorMessage) ? errorMessage : ''}
							retryLabel={has(retryLabel) ? retryLabel : ''}
						/>
						{#if suggest && total}
							<ul class={['shop-search__suggestions', so_o?.suggestions]}>
								{#each products as item (item.id)}<li><a href={productHref(item.handle)}>{item.title}</a></li>{/each}
								{#each links as item (item.id)}<li><a href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
							</ul>
						{:else if products.length}
							<ul class={['shop-search__grid', so_o?.grid]}>
								{#each products as product (product.id)}
									<li>
										<ShopCard
											{product}
											heading={cardLevel}
											sample={found.sampled}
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
									</li>
								{/each}
							</ul>
						{/if}
						<p class="so-visually-hidden" role="status">{found.status === 'ready' && total ? fill(total === 1 ? text().browseOne : text().browseMany, { count: total }) : ''}</p>
					{/if}
				</div>
			{:else}
				<p data-so-text={so_text?.('unavailableMessage')} class={['shop-search__unavailable', so_o?.unavailable]}>{unavailableMessage}</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.shop-search) {
		--shop-search-ink: var(--so-color-text);
		--shop-search-quiet: var(--so-color-muted);
		--shop-search-edge: var(--so-color-border);
		--shop-search-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--shop-search-ground: var(--so-color-surface);
		--shop-search-field: color-mix(in srgb, var(--so-color-text) 62%, transparent);
	}
	:where(.shop-search--tone-muted) {
		--shop-search-ground: var(--so-color-surface);
	}
	:where(.shop-search--tone-inverse) {
		--shop-search-ink: var(--so-color-on-inverse);
		--shop-search-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--shop-search-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--shop-search-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--shop-search-ground: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--shop-search-field: color-mix(in srgb, var(--so-color-on-inverse) 60%, transparent);
	}
	/* The band: the tone's ground, the section's room, and an inner column kept to the page's width. */
	.shop-search {
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.shop-search--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.shop-search--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.shop-search--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.shop-search__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-menu, var(--so-container-content)));
		margin-inline: auto;
	}
	/* The section head hangs from the masthead's double rule: eyebrow, heading and a line of lead. */
	.shop-search__eyebrow {
		margin: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 3px double var(--shop-search-ink);
		color: var(--shop-search-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shop-search__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:where(.shop-search__eyebrow) + .shop-search__heading {
		margin-block-start: calc(-1 * var(--so-space-xs));
	}
	.shop-search__heading:where(:first-child) {
		padding-block-start: var(--so-space-md);
		border-block-start: 3px double var(--shop-search-ink);
	}
	.shop-search__lead {
		margin: 0;
		max-inline-size: 60ch;
		color: var(--shop-search-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.shop-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.shop-search__label {
		color: var(--shop-search-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shop-search__field {
		box-sizing: border-box;
		inline-size: 100%;
		min-block-size: 3.25rem;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid var(--shop-search-field);
		border-radius: var(--so-radius-sm);
		background-color: var(--shop-search-ground);
		color: var(--shop-search-ink);
		font: inherit;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.shop-search__field::placeholder {
		color: var(--shop-search-quiet);
		opacity: 1;
	}
	.shop-search__field:where(:focus) {
		border-color: var(--shop-search-ink);
	}
	.shop-search__found {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	/* Suggestions: a ruled list of plain links, each a 44px line. */
	.shop-search__suggestions {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--shop-search-rule);
	}
	:where(.shop-search__suggestions) li {
		border-block-end: 1px dotted var(--shop-search-rule);
	}
	:where(.shop-search__suggestions) a {
		display: flex;
		align-items: center;
		min-block-size: 2.75rem;
		color: inherit;
		font-family: var(--so-text-menu-item-family, var(--so-text-body-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-body-size));
		font-weight: var(--so-text-menu-item-weight, 600);
		text-decoration: none;
	}
	@media (hover: hover) {
		:where(.shop-search__suggestions) a:hover {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.shop-search__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 520px) {
		.shop-search__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 900px) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	/* The cards: one 4:3 picture on a thin paper mat, the badge a ruled rectangle, the name in the menu-item face. The
	   runtime card's rules weigh two classes, so these repeat the class to match them, inside the section's own :where(). */
	/* design-lint-allow selector-weight: the runtime card's rules weigh two classes, so these repeat the class to match */
	:where(.shop-search) :global(.shop-card__image.shop-card__image) {
		aspect-ratio: 4 / 3;
		padding: min(var(--so-space-2xs), var(--so-space-mat, var(--so-space-2xs)));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--shop-search-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--shop-search-ground);
	}
	/* design-lint-allow selector-weight: matches the runtime card's weight */
	:where(.shop-search) :global(.shop-card__badge.shop-card__badge) {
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
	:where(.shop-search) :global(.shop-card__vendor.shop-card__vendor) {
		color: var(--shop-search-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* The runtime card reads these for its title, so the name is a menu line and the price follows it directly. */
	.shop-search {
		--so-text-card-title-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		--so-text-card-title-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		--so-text-card-title-line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		--so-text-card-title-weight: var(--so-text-menu-item-weight, 600);
		--so-text-card-title-tracking: var(--so-text-menu-item-tracking, normal);
	}
	.shop-search__unavailable {
		max-inline-size: 38em;
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
</style>
