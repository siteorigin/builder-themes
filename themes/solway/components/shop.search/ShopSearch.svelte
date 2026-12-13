<script>
	/**
	 * The store searches as a visitor types. A short list of links lets Tab reach the suggestions in order.
	 * Results can also be shown as full product cards with price and stock. Escape clears either view.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, picture, productHref, productSearch, shopOn } from '../runtime/shop.svelte.js';
	import { fill, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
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
		variant_picture = 'portrait',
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
	const textLang = visitorTextLang();
	let input = $state();
	const suggest = $derived(variant_layout === 'suggestions');
	const search = productSearch(() => ({ suggest, count: pageSize }));
	const found = $derived(suggest ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);
	const total = $derived(products.length + links.length);
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. Cards never become page titles. */
	const cardLevel = $derived((has(heading) || headingLevel === 'h1') ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

	onMount(() => shopOn ? rememberSearch(input, search.history) : undefined);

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
		class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, so_o?.root, className]}
		data-picture={variant_picture}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['shop-search__inner', 'so-container', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['shop-search__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['shop-search__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} id="{uid}-title" data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<p class="shop-search__off so-state-off" data-search-ignore lang={textLang('searchUnavailable')} dir="auto">{text().searchUnavailable}</p>
			<form class={['shop-search__form', so_o?.form]} role="search" aria-labelledby={has(heading) ? uid + '-title' : uid + '-label'} data-search-ignore onsubmit={submit}>
				<label class={['shop-search__label', so_o?.label]} lang={has(label) ? undefined : textLang('searchLabel')} id="{uid}-label" for="{uid}-q">{has(label) ? label : text().searchLabel}</label>
				<input
					class={['shop-search__field', so_o?.field]}
					id="{uid}-q"
					type="search"
					enterkeyhint="search"
					maxlength="200"
					dir="auto"
					autocomplete="off"
					{placeholder}
					bind:this={input}
					bind:value={search.typed}
					onkeydown={keydown}
					aria-controls="{uid}-found"
				/>
			</form>
			<div class="shop-search__found" id="{uid}-found" data-search-ignore>
				{#if search.query.length >= 2}
					<ShopNote status={found.status} empty={!total} sampled={found.unreached} retry={found.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
					{#if suggest && total}
						<ul class={['shop-search__suggestions', so_o?.suggestions]}>
							{#each [...products, ...links] as item (item.id)}
								{@const image = variant_picture === 'none' ? null : picture(item.featuredImage ?? item.image, '64px')}
								<li>
									<a class={['shop-search__choice', so_o?.choice]} href={products.includes(item) ? productHref(item.handle) : collectionHref(item.handle)}>
										{#if image}<img class="shop-search__picture" {...image} alt="" loading="lazy" decoding="async" />{/if}
										<span>{item.title}</span>
									</a>
								</li>
							{/each}
						</ul>
					{:else if products.length}
						<ul class={['shop-search__grid', so_o?.grid]}>
							{#each products as product (product.id)}
								<li class="shop-search__item">
									<ShopCard
										{product}
										heading={cardLevel}
										sample={found.sampled}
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
								</li>
							{/each}
						</ul>
					{/if}
				{/if}
				<p class="so-visually-hidden" role="status">{found.status === 'ready' && total ? fill(total === 1 ? text().browseOne : text().browseMany, { count: total }) : ''}</p>
			</div>
		</div>
	</section>
{/if}

<style>
	.shop-search {
		align-content: center;
		padding-block: var(--so-space-section);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
	}
	.shop-search:where(.shop-search--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.shop-search:where(.shop-search--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.shop-search:where(.shop-search--tone-opening) {
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--sx-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		--sx-rule: color-mix(in srgb, currentColor 24%, transparent);
	}
	.shop-search__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-lg);
	}
	.shop-search__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.shop-search__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.shop-search__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.shop-search__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		color: var(--sx-quiet);
	}
	.shop-search__grid {
		display: grid;
		width: 100%;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	@media (min-width: 34rem) {
		.shop-search__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	.shop-search__grid:where(:has(> li:only-child)) {
		max-width: 25rem;
		grid-template-columns: minmax(0, 1fr);
	}
	.shop-search__grid:where(:has(> li:nth-child(2):last-child)) {
		max-width: 52rem;
	}
	@media (min-width: 768px) {
		.shop-search__grid:where(:has(> li:nth-child(2):last-child)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	:where(.shop-search--layout-list) .shop-search__grid {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		max-width: var(--so-container-reading);
		border-block-start: 1px solid var(--sx-rule);
	}
	:where(.shop-search--layout-list) .shop-search__item {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
	}
	/* One target for the photograph, title and price. Quick add keeps its own focus and pointer target. */
	.shop-search__item {
		position: relative;
		min-width: 0;
		width: 100%;
	}
	.shop-search__item :global(article:where(.shop-card)) {
		height: 100%;
	}
	.shop-search__item :global(div:where(.shop-card__body)) {
		min-width: 0;
		flex-grow: 1;
	}
	.shop-search__item :global(:is(h1, h2, h3, h4, h5, h6):where(.shop-card__title)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.shop-search__item :global(a:where(.shop-card__link)) {
		display: block;
		align-content: center;
		min-width: 44px;
		min-height: 44px;
	}
	:global(:where(html:not([data-so-editing]))) .shop-search__item :global(a:where(.shop-card__link))::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.shop-search__item :global(button:where(.shop-card__add)) {
		position: relative;
		margin-block-start: auto;
		margin-block-end: 0;
	}
	.shop-search__item:where(:has(:global(.shop-card__add))) :global(span:where(.shop-price)) {
		margin-block-end: var(--so-space-sm);
	}
	.shop-search__item :global(span:where(.shop-card__badge)) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		border-radius: var(--so-radius-sm);
		font-size: var(--so-text-small-size);
	}
	:where(.shop-search[data-picture='square']) .shop-search__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	:where(.shop-search[data-picture='fit']) .shop-search__item :global(img:where(.shop-card__image)) {
		object-fit: contain;
	}
	/* Without a photograph the stock or sale notice becomes an ordinary label. */
	:where(.shop-search[data-picture='none']) .shop-search__item :global(img:where(.shop-card__image)),
	.shop-search__item :global(div:where(.shop-card__image)) {
		display: none;
	}
	:where(.shop-search[data-picture='none']) .shop-search__item :global(div:where(.shop-card__frame:not(:has(span)))),
	.shop-search__item :global(div:where(.shop-card__frame:not(:has(img, span)))) {
		display: none;
	}
	:where(.shop-search[data-picture='none']) .shop-search__item :global(span:where(.shop-card__badge)),
	.shop-search__item :global(div:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) {
		position: static;
		display: inline-block;
		padding: 0;
		color: var(--sx-quiet);
		background-color: transparent;
		max-width: 100%;
	}
	@media (hover: hover) {
		.shop-search__item :global(a:where(.shop-card__link:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.18em;
		}
	}
	.shop-search__item :global(a:where(.shop-card__link:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	:where(.shop-search--layout-list) .shop-search__item :global(article:where(.shop-card)) {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: var(--so-space-md);
	}
	:where(.shop-search--layout-list) .shop-search__item :global(div:where(.shop-card__frame)) {
		flex: 0 0 clamp(5rem, 27%, 10rem);
	}
	:where(.shop-search--layout-list) .shop-search__item :global(span:where(.shop-card__badge)) {
		position: static;
		display: block;
		max-width: 100%;
		margin-block-start: var(--so-space-xs);
		padding: 0;
		background: transparent;
		color: var(--sx-quiet);
	}
	:where(.shop-search--layout-list[data-picture='none']) .shop-search__item :global(article:where(.shop-card)),
	:where(.shop-search--layout-list) .shop-search__item :global(article:where(.shop-card:not(:has(img)))) {
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
	}
	:where(.shop-search--layout-list[data-picture='none']) .shop-search__item :global(div:where(.shop-card__frame)),
	:where(.shop-search--layout-list) .shop-search__item :global(div:where(.shop-card__frame:not(:has(img)))) {
		flex-basis: auto;
	}
	:where(.shop-search--layout-list) .shop-search__item :global(button:where(.shop-card__add)) {
		padding-inline: var(--so-space-sm);
	}
	/* A lone missing photograph in a row of covers gets a text panel of the same height. */
	@media (min-width: 34rem) {
		:where(.shop-search:not(.shop-search--layout-list) .shop-search__grid:has(:global(img))) .shop-search__item:where(:not(:has(:global(img)))) :global(article) {
			height: 100%;
			align-content: center;
			justify-content: center;
			padding: var(--so-space-lg);
			border-block: 1px solid var(--sx-rule);
			background: color-mix(in srgb, currentColor 4%, transparent);
		}
		:where(.shop-search:not(.shop-search--layout-list) .shop-search__grid:has(:global(img))) .shop-search__item:where(:not(:has(:global(img)))) :global(div:where(.shop-card__body)) {
			flex-grow: 0;
		}
	}
	.shop-search__form,
	.shop-search__suggestions,
	.shop-search__off {
		width: 100%;
		max-width: var(--so-container-reading);
	}
	:where(:global(:root:not(.so-js))) .shop-search__form {
		display: none;
	}
	.shop-search__label {
		display: block;
		margin-block-end: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
	}
	.shop-search__field {
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		min-height: max(44px, 3rem);
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 66%, transparent);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
	}
	.shop-search__field::placeholder {
		color: var(--so-color-muted);
		opacity: 1;
	}
	.shop-search__found {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		gap: var(--so-space-md);
	}
	.shop-search__found:where(:not(:has(> :not(.so-visually-hidden)))) {
		position: absolute;
		width: 1px;
	}
	.shop-search__suggestions {
		display: grid;
		border-block-start: 1px solid var(--sx-rule);
	}
	.shop-search__choice {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
		min-height: max(44px, 3rem);
		padding-block: var(--so-space-xs);
		border-block-end: 1px solid var(--sx-rule);
		color: inherit;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 44%, transparent);
		text-underline-offset: 0.18em;
	}
	@media (hover: hover) {
		.shop-search__choice:where(:hover) {
			text-decoration-color: currentColor;
		}
	}
	.shop-search__picture {
		width: 3.5rem;
		flex: none;
		height: auto;
		border-radius: var(--so-radius-sm);
		aspect-ratio: 1;
		object-fit: cover;
	}
	:where(.shop-search[data-picture='portrait']) .shop-search__picture {
		aspect-ratio: 4 / 5;
	}
	:where(.shop-search[data-picture='fit']) .shop-search__picture {
		object-fit: contain;
	}
	@media print {
		.shop-search__form,
		.shop-search__off {
			display: none;
		}
	}
</style>
