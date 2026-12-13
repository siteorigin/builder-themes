<script>
	/**
	 * Product search: a heading and supporting copy, then a search box that searches the store as a visitor types, and
	 * what it finds: products as the runtime's cards, or with Suggestions as you type, links to products and
	 * collections after the box, so Tab reaches them. Escape clears the search, a search that is no longer the one
	 * typed is cancelled, and coming back from a product brings the search back. While the store is read, or when
	 * nothing is found or it cannot be reached, it says so, with a button to try again, and how many were found is
	 * announced. Its options (tone, and results or suggestions) are modifier classes. Mullion sets the box on a hairline
	 * edge with its label above, the suggestions as ruled rows and the results as the shop's cards without chrome.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, productHref, productSearch, shopOn } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Search the shop',
		headingLevel = 'h2',
		lead = '',
		label = '',
		placeholder = '',
		pageSize = 12,
		pictureFit = 'cover',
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
	// A cleared heading leaves its level to the items. Only the page title can be Heading 1.
	const sectionLevel = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const cardLevel = $derived(`h${has(heading) ? Math.min(sectionLevel + 1, 6) : Math.max(sectionLevel, 2)}`);

	onMount(() => input && rememberSearch(input, search.history));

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

{#if shopOn}
	<section
		class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--fit-${pictureFit}`, `shop-search--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['shop-search__inner', so_o?.container]}>
			{#if has(heading) || has(lead)}
				<div class="shop-search__intro">
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<form class={['shop-search__form', so_o?.searchForm]} role="search" onsubmit={submit}>
				<label data-so-text={so_text?.('label')} class={['shop-search__label', so_o?.label]} for="{uid}-q">{label || text().searchLabel}</label>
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
						<ul role="list" class={['shop-search__suggestions', so_o?.suggestions]}>
							{#each products as item (item.id)}<li><a class="shop-search__link" href={productHref(item.handle)}>{item.title}</a></li>{/each}
							{#each links as item (item.id)}<li><a class="shop-search__link" href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
						</ul>
					{:else if products.length}
						<ul role="list" class={['shop-search__grid', so_o?.grid]}>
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
{/if}

<style>
	.shop-search {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--shop-search-rule: var(--so-color-border);
		--shop-search-muted: var(--so-color-muted);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.shop-search:where(.shop-search--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.shop-search:where(.shop-search--tone-inverse) {
		--shop-search-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--shop-search-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.shop-search__inner {
		container: catalogue / inline-size;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* A title in the first columns, its description in the later ones, over what follows. */
	.shop-search__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.shop-search__heading {
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.shop-search__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--shop-search-muted);
	}
	@container catalogue (min-width: 40rem) {
		.shop-search__intro:where(:has(.shop-search__heading)) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.shop-search__heading {
			grid-column: 1 / 8;
		}
		:where(.shop-search__intro:has(.shop-search__heading)) .shop-search__lead {
			grid-column: 8 / -1;
			grid-row: 1;
			align-self: end;
		}
	}

	/* The runtime's card, drawn without chrome: the picture on a fixed ratio, then the name and the price as its caption.
	   The runtime's own rules weigh a class and its scoping class, so each one changed here is written one step heavier. */
	:where(.shop-search) :global(.shop-card) {
		gap: var(--so-space-sm);
	}
	/* design-lint-allow selector-weight: the runtime card's rules weigh a class and the scoping class; these name the section too, so they win */
	.shop-search :global(.shop-card__image) {
		aspect-ratio: 4 / 5;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	/* design-lint-allow selector-weight: as above: a square label, not the runtime's pill */
	.shop-search :global(.shop-card__badge) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		padding-block: var(--so-space-2xs);
		padding-inline: var(--so-space-xs);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* design-lint-allow selector-weight: as above: the name in body type, the weight of a caption */
	.shop-search :global(.shop-card__title) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* design-lint-allow selector-weight: as above: the vendor and the add status in small muted type */
	.shop-search :global(.shop-card__vendor),
	.shop-search :global(.shop-card__status) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--shop-search-muted);
	}
	:where(.shop-search) :global(.shop-card__body) {
		gap: 0;
	}
	:where(.shop-search) :global(.shop-price) {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--shop-search-muted);
	}
	/* design-lint-allow selector-weight: the runtime sets a heavier weight on the current price */
	.shop-search :global(.shop-price__now) {
		font-weight: var(--so-text-body-weight);
	}
	:where(.shop-search) :global(.shop-card__add) {
		position: relative;
		margin-block-start: var(--so-space-sm);
	}
	/* The name's link stretches over the whole card, so the picture and the caption are one target; Quick add stays above it. */
	:where(.shop-search) :global(.shop-card) {
		position: relative;
	}
	:where(.shop-search) :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	.shop-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 36rem;
	}
	.shop-search__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--shop-search-muted);
	}
	.shop-search__field {
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		min-height: 48px;
		padding-block: var(--so-space-sm);
		padding-inline: var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 60%, transparent);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
		/* design-lint-allow literal-font-size: a field never drops below 16px, or phones zoom the page when it is focused */
		font-size: max(var(--so-text-body-size), 16px);
	}
	.shop-search__field::placeholder {
		color: var(--so-color-muted);
		opacity: 1;
	}
	.shop-search__field:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.shop-search__found {
		min-width: 0;
	}
	.shop-search__found:where(:not(:has(> :global(*)))) {
		display: none;
	}
	.shop-search__found:where(:has(> :global(*))) {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}

	/* The suggestions as ruled rows: a hairline under each, the name a fingertip tall. */
	.shop-search__suggestions {
		display: flex;
		flex-direction: column;
		max-width: 36rem;
		margin: 0;
		padding: 0;
		border-block-start: 1px solid var(--shop-search-rule);
		list-style: none;
	}
	.shop-search__suggestions > li {
		border-block-end: 1px solid var(--shop-search-rule);
	}
	.shop-search__link {
		display: block;
		min-height: 44px;
		padding-block: var(--so-space-sm);
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.shop-search__link:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	.shop-search__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* Two across only when both pictures and their labels have enough room.
	   The count follows the space available inside a column or a full section. */
	@container catalogue (min-width: 20rem) {
		.shop-search__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container catalogue (min-width: 40rem) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	.shop-search__grid > li {
		min-width: 0;
	}
	.shop-search__grid > li:where(:only-child) {
		grid-column: 1 / -1;
		width: min(100%, 24rem);
	}
	/* design-lint-allow selector-weight: the runtime image sets cover on a scoped class */
	.shop-search--fit-contain :global(.shop-card__image) {
		object-fit: contain;
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	/* Prices already use the caption ink. Avoid applying the runtime's fade twice. */
	/* design-lint-allow selector-weight: the runtime puts colour on the old price's scoped class */
	.shop-search :global(.shop-price__was) {
		color: inherit;
	}
	:where(.shop-search) :global(.shop-price),
	:where(.shop-search) :global(.shop-card__add) {
		min-width: 0;
		max-width: 100%;
	}
	:where(.shop-search) :global(.shop-card__link:where(:focus-visible))::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* No product picture leaves a rule and the caption, with any badge still in flow. */
	:where(.shop-search) :global(.shop-card:where(:not(:has(img)))) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--shop-search-rule);
	}
	:where(.shop-search) :global(.shop-card__frame:where(:not(:has(img, span)))) {
		display: none;
	}
	:where(.shop-search) :global(.shop-card__frame:where(:not(:has(img)))) {
		grid-column: 1 / -1;
	}
	/* design-lint-allow selector-weight: the runtime draws a blank picture and a positioned label */
	.shop-search :global(div.shop-card__image) {
		display: none;
	}
	/* design-lint-allow selector-weight: release the runtime's positioned badge when the picture is absent */
	.shop-search :global(.shop-card__badge:where(div + span)) {
		position: static;
		display: inline-block;
		padding: 0;
		color: inherit;
		background: transparent;
	}
</style>
