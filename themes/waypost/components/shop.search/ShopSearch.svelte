<script>
	/**
	 * A store search that follows typing. It shows either a shelf of matching products or a short list of
	 * links to products and collections. The runtime handles abandoned requests, Escape and restoring a query
	 * when a visitor returns from a product. Keep the status in place between requests.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, productHref, productSearch, picture, shopOn } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Search the shop',
		headingLevel = 'h2',
		lead = '',
		label = '',
		placeholder = '',
		hint = '',
		columns = 'three',
		showCount = true,
		pageSize = 12,
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		shape = 'portrait',
		fitPictures = false,
		variant_tone = 'default',
		variant_layout = 'results',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const text = visitorText();
	let live = $state(false);
	let input;
	const suggest = $derived(variant_layout === 'suggestions');
	const search = productSearch(() => ({ suggest, count: pageSize }));
	const found = $derived(suggest ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);
	const total = $derived(products.length + links.length);
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

	onMount(() => {
		if (!input) return;
		live = true;
		return rememberSearch(input, search.history);
	});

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
	const pictured = $derived(products.some((item) => picture(item.featuredImage)));
	const ratios = { portrait: '4 / 5', square: '1', landscape: '3 / 2' };
</script>

{#if shopOn || so_editing}
	<section
		class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, `shop-search--columns-${columns}`, !pictured && 'shop-search--text', fitPictures && 'shop-search--fit', so_o?.root, className]}
		style:--product-shape={ratios[shape]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['shop-search__inner', so_o?.container]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} id="{uid}-heading" data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if !live}
				<p class="shop-search__hint so-state-off" data-search-ignore>{text().searchUnavailable}</p>
			{/if}
			<form
				class={['shop-search__form', so_o?.form]}
				role="search"
				aria-labelledby={has(heading) ? uid + '-heading' : undefined}
				aria-label={has(heading) ? undefined : text().searchLandmark}
				data-search-ignore
				onsubmit={submit}
			>
				<label class={['shop-search__label', so_o?.label]} for="{uid}-q">{has(label) ? label : text().searchLabel}</label>
				<input
					class={['shop-search__field', so_o?.field]}
					id="{uid}-q"
					type="search"
					enterkeyhint="search"
					dir="auto"
					aria-describedby={has(hint) ? uid + '-hint' : undefined}
					maxlength="200"
					autocomplete="off"
					{placeholder}
					bind:this={input}
					bind:value={search.typed}
					onkeydown={keydown}
					aria-controls="{uid}-found"
				/>
				{#if has(hint)}<p id="{uid}-hint" data-so-text={so_text?.('hint')} class={['shop-search__hint', so_o?.hint]}>{hint}</p>{/if}
			</form>
			<div class="shop-search__found" id="{uid}-found" data-search-ignore>
				<p class={['shop-search__status', !showCount && 'so-visually-hidden']} role="status">{search.query.length >= 2 && found.status === 'ready' && total ? fill(total === 1 ? text().browseOne : text().browseMany, { count: total }) : ''}</p>
				{#if search.query.length >= 2}
					<ShopNote status={found.status} empty={!total} sampled={found.unreached} retry={found.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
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
										quickAddLabel={quickAddLabel?.trim()}
										cardClass={['shop-search__card', so_o?.card]}
										imageClass={['shop-search__image', so_o?.cardImage]}
										titleClass={['shop-search__title', so_o?.cardTitle]}
										vendorClass={['shop-search__vendor', so_o?.cardVendor]}
										priceClass={so_o?.cardPrice}
										badgeClass={['shop-search__badge', so_o?.cardBadge]}
										actionClass={['shop-search__action', so_o?.cardAction]}
									/>
								</li>
							{/each}
						</ul>
					{/if}
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.shop-search--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--shop-search-muted: var(--so-color-muted);
		--shop-search-rule: var(--so-color-border);
	}
	:where(.shop-search--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--shop-search-muted: var(--so-color-muted);
		--shop-search-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	:where(.shop-search--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--shop-search-muted: var(--so-color-on-inverse);
		--shop-search-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
	}

	.shop-search {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.shop-search__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.shop-search__heading {
		max-width: 22ch;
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

	/* Start with a single useful column when the available width or large type calls for one.
	   A short shelf uses only as many columns as there are items. */
	.shop-search__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
		margin: var(--so-space-md) 0 0;
		padding: 0;
		list-style: none;
	}
	@container (min-width: 20rem) {
		.shop-search__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 42rem) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	@container (min-width: 58rem) {
		:where(.shop-search--columns-four-columns) .shop-search__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.shop-search__grid:where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container (min-width: 42rem) {
		:where(.shop-search--columns-two-columns) .shop-search__grid,
		.shop-search__grid:where(:has(> :nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.shop-search__grid:where(:has(> :only-child)) {
		grid-template-columns: minmax(0, 28rem);
	}

	.shop-search__status,
	.shop-search__hint {
		color: var(--shop-search-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.shop-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-sm);
	}
	:global(:where(:root:not(.so-js))) .shop-search__form {
		display: none;
	}
	.shop-search__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--shop-search-muted);
	}
	.shop-search__field {
		min-width: 0;
		text-overflow: ellipsis;
		min-height: 48px;
		margin: 0;
		padding-block: 0;
		padding-inline: var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 55%, transparent);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
		/* design-lint-allow literal-font-size: at least 16px, so phones do not zoom in when the box is tapped */
		font-size: max(var(--so-text-body-size), 16px);
	}
	.shop-search__field::placeholder {
		color: var(--so-color-muted);
		opacity: 1;
	}
	.shop-search__suggestions {
		display: flex;
		flex-direction: column;
		max-width: var(--so-container-reading);
		margin: var(--so-space-sm) 0 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--shop-search-rule);
	}
	.shop-search__suggestions :where(li) {
		border-block-end: 1px solid var(--shop-search-rule);
	}
	:where(.shop-search__suggestions) a {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		.shop-search__suggestions :where(a:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	/* The runtime supplies scoped element defaults. Target each tag through one local class so part styles win. */
	/* Keep the store's own links and controls. Their target and line lengths follow the available space. */
	.shop-search__inner :global(:is(img, div):where(.shop-search__image)) {
		aspect-ratio: var(--product-shape, 4 / 5);
	}
	:where(.shop-search--fit) .shop-search__inner :global(:is(img, div):where(.shop-search__image)) {
		object-fit: contain;
		background: var(--so-color-surface);
	}
	:where(.shop-search__inner) :global(.shop-search__title) {
		max-width: 100%;
	}
	:where(.shop-search__inner) :global(.shop-search__title) :global(:where(a)) {
		display: flex;
		align-items: center;
		min-inline-size: 44px;
		min-block-size: 44px;
		overflow-wrap: anywhere;
	}
	.shop-search__inner :global(span:where(.shop-search__badge)) {
		max-inline-size: calc(100% - 2 * var(--so-space-xs));
		overflow-wrap: anywhere;
	}
	.shop-search__inner :global(p:where(.shop-search__vendor)) {
		max-inline-size: 100%;
		color: var(--shop-search-muted);
		overflow-wrap: anywhere;
	}
	.shop-search__inner :global(button:where(.shop-search__action)) {
		min-height: 44px;
		max-inline-size: 100%;
		white-space: normal;
	}
	.shop-search__inner :global(button:where(.shop-search__action:disabled)) {
		color: var(--shop-search-muted);
		cursor: default;
	}
	.shop-search__inner :global(article:where(.shop-search__card)) {
		border-block-start: 1px solid var(--shop-search-rule);
		padding-block-start: var(--so-space-sm);
		min-block-size: 100%;
	}
	.shop-search__inner :global(article:where(.shop-search__card)) > :global(:where(.shop-card__body)) {
		flex: auto;
	}
	.shop-search__inner :global(button:where(.shop-search__action)) {
		margin-block-start: auto;
	}

	/* A shop selling services or vouchers can have no pictures at all. Keep the sale or stock label in flow. */
	:where(.shop-search--text) .shop-search__inner :global(div:where(.shop-search__image)),
	:where(.shop-search--text) .shop-search__inner :global(div:where(.shop-card__frame:not(:has(.shop-search__badge)))) {
		display: none;
	}
	:where(.shop-search--text) .shop-search__inner :global(span:where(.shop-search__badge)) {
		display: inline-block;
		position: static;
	}
</style>
