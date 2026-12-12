<script>
	/**
	 * Product search, plain: a heading and supporting copy, then a search box that searches the store as a visitor
	 * types, and what it finds: products as the runtime's cards, or with Suggestions as you type, plain links to products
	 * and collections after the box, so Tab reaches them. Escape clears the search, a search that is no longer the one
	 * typed is cancelled, and coming back from a product brings the search back. While the store is read, or when
	 * nothing is found or it cannot be reached, it says so, with a button to try again, and how many were found is
	 * announced. Its options (tone, and results or suggestions) are modifier classes for the theme to design. It keeps
	 * the contract and carries no design: redesign it in the theme's own language.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, productHref, productSearch } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Search our products',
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

	onMount(() => rememberSearch(input, search.history));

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

<section
	class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['shop-search__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class={['shop-search__intro', so_o?.intro]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<form class={['shop-search__form', so_o?.searchForm]} role="search" onsubmit={submit}>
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
		<div class="shop-search__found" id="{uid}-found">
			{#if search.query.length >= 2}
				<ShopNote status={found.status} empty={!total} sampled={found.unreached} retry={found.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
				{#if suggest && total}
					<ul class={['shop-search__suggestions', so_o?.suggestions]}>
						{#each products as item (item.id)}<li><a class={['shop-search__suggestion', so_o?.suggestionRow]} href={productHref(item.handle)}>{item.title}</a></li>{/each}
						{#each links as item (item.id)}<li><a class={['shop-search__suggestion', so_o?.suggestionRow]} href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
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
									{quickAddLabel}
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
	</div>
</section>

<style>
	/* design-lint-allow-component selector-weight: the runtime's shop pieces carry a scoped class of their own (a class and Svelte's hash), so restyling a piece's part takes this component's class beside the part's: it is not a copy of the theme's rule, and a placement's part classes still arrive after it */
	/* Tone options paint the ground from core tokens, at no specificity. */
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
	.shop-search {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.shop-search__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.shop-search__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.shop-search__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.shop-search__lead {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.shop-search--tone-inverse) .shop-search__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	/* The search box: a mono label above one strong-edged field. */
	.shop-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.shop-search__label {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.shop-search--tone-inverse) .shop-search__label {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
	}
	.shop-search__field {
		box-sizing: border-box;
		width: 100%;
		min-height: 3rem;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
		box-shadow: var(--so-shadow-sm);
	}
	.shop-search__field::placeholder {
		color: var(--so-color-muted);
	}
	.shop-search__field:where(:focus-visible) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.shop-search__found {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.shop-search__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@media (min-width: 560px) {
		.shop-search__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-lg);
		}
	}
	@media (min-width: 1024px) {
		.shop-search__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	/* Suggestions: a ruled list under the field, hung from a hairline. */
	.shop-search__suggestions {
		display: flex;
		flex-direction: column;
		max-width: var(--so-container-reading);
		margin: 0;
		padding: 0;
		list-style: none;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
		overflow: hidden;
	}
	.shop-search__suggestions > li + li {
		border-block-start: var(--so-border-default);
	}
	.shop-search__suggestion {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		padding: var(--so-space-xs) var(--so-space-md);
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.shop-search__suggestion:where(:hover) {
			background: var(--so-color-surface-alt);
		}
	}
	.shop-search__suggestion:where(:focus-visible) {
		outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -3px;
	}
	/* The runtime's card, drawn as one ruled panel: a picture on one ratio, then a mono vendor line, title and price. */
	.shop-search__grid :global(.shop-card) {
		position: relative;
		gap: 0;
		height: 100%;
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.shop-search__grid :global(.shop-card__frame) {
		border-block-end: var(--so-border-default);
	}
	.shop-search__grid :global(.shop-card__image) {
		aspect-ratio: 4 / 3;
		border-radius: 0;
		background: var(--so-color-surface-alt);
		object-position: top left;
	}
	/* No picture: a quiet frame with a mono label. */
	.shop-search__grid :global(.shop-card__image:where(div)) {
		display: grid;
		place-items: center;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shop-search__grid :global(.shop-card__image:where(div))::after {
		content: 'Image';
	}
	.shop-search__grid :global(.shop-card__badge) {
		inset-block-start: var(--so-space-xs);
		inset-inline-start: var(--so-space-xs);
		padding: 2px var(--so-space-xs);
		border: var(--so-border-default);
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
	.shop-search__grid :global(.shop-card__body) {
		flex: 1;
		align-items: stretch;
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
	}
	.shop-search__grid :global(.shop-card__vendor) {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shop-search__grid :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.shop-search__grid :global(.shop-card__link) {
		display: inline-flex;
		align-items: center;
		min-height: 1.5rem;
	}
	@media (max-width: 639px) {
		.shop-search__grid :global(.shop-card__link) {
			min-height: 2.75rem;
		}
	}
	@media (hover: hover) {
		.shop-search__grid :global(.shop-card__link:hover) {
			text-decoration-thickness: 1px;
		}
	}
	.shop-search__grid :global(.shop-price) {
		margin-block-start: auto;
		font-size: var(--so-text-body-size);
	}
	.shop-search__grid :global(.shop-price__now) {
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.shop-search__grid :global(.shop-price__was),
	.shop-search__grid :global(.shop-card__status) {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
	}
	.shop-search__grid :global(.shop-card__add) {
		justify-content: center;
		margin-block-start: var(--so-space-xs);
	}
	@media (hover: hover) {
		.shop-search__grid :global(.shop-card) {
			transition: border-color 0.15s ease;
		}
		.shop-search__grid :global(.shop-card:hover) {
			border-color: color-mix(in srgb, var(--so-color-text) 40%, var(--so-color-border));
		}
	}
	:where(.shop-search--tone-inverse) .shop-search__grid :global(.shop-card) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	:where(.shop-search--tone-inverse) .shop-search__grid :global(.shop-card__frame) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, transparent);
	}
	:where(.shop-search--tone-inverse) .shop-search__grid :global(.shop-card__image) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
	}
	:where(.shop-search--tone-inverse) .shop-search__grid :global(.shop-card__vendor),
	:where(.shop-search--tone-inverse) .shop-search__grid :global(.shop-price__was),
	:where(.shop-search--tone-inverse) .shop-search__grid :global(.shop-card__status) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
	}
</style>
