<script>
	/**
	 * One search box above the product plates, or a ruled list of suggestions. A product and a collection
	 * can share a name, so each suggestion names its kind. The store waits for a pause in typing and
	 * remembers the visitor's search when they come back. A browse link works without scripts.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopPrice from '../runtime/ShopPrice.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, picture, productHref, productSearch } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Find a product',
		headingLevel = 'h2',
		lead = '',
		label = '',
		placeholder = '',
		pageSize = 12,
		searchLabel = '',
		showCount = true,
		showThumbnails = true,
		showPrice = true,
		browseLabel = '',
		browseLink = null,
		so_editing = false,
		showVendor = false,
		showBadge = true,
		quickAdd = false,
		quickAddLabel = '',
		imageShape = 'portrait',
		fitImage = true,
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
	let live = $state(false);
	const suggest = $derived(variant_layout === 'suggestions');
	const search = productSearch(() => ({ suggest, count: pageSize }));
	const found = $derived(suggest ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);
	const total = $derived(products.length + links.length);
	const covers = $derived(imageShape !== 'none' && products.some(item => item.featuredImage));
	const browse = $derived(has(browseLabel) && (has(browseLink) || so_editing));
	const count = $derived(!suggest && found.value?.totalCount > total ? total + ' / ' + found.value.totalCount : total);
	const matches = $derived(fill(count === 1 ? text().browseOne : text().browseMany, { count }));
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

	onMount(() => {
		live = true;
		return rememberSearch(input, search.history);
	});

	function clear() {
		search.clear();
		input.focus();
	}

	function submit(event) {
		event.preventDefault();
		search.submit();
		if (search.typed.trim().length < 2) input.focus();
	}
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || !search.typed) return;
		event.preventDefault();
		search.clear();
	}
</script>

<section
	class={[
		'shop-search', 'so-section',
		`shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`,
		`shop-search--image-${imageShape}`, fitImage && 'shop-search--fit',
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['shop-search__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['shop-search__intro', so_o?.intro]}>
				{#if has(eyebrow) || has(heading)}
					<div class="shop-search__label">
						{#if has(eyebrow)}<p class={['shop-search__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<form
			class={['shop-search__form', so_o?.form]} role="search"
			aria-label={has(heading) ? heading : label.trim() || text().searchLabel}
			onsubmit={submit} data-search-ignore
		>
			<label class={['shop-search__label', so_o?.label]} for="{uid}-q" data-so-text={so_text?.('label')}>
				{label.trim() || text().searchLabel}
			</label>
			<div class="shop-search__row">
				<div class="shop-search__box">
					<input
						class={['shop-search__field', so_o?.field]} id="{uid}-q"
						type="search" autocomplete="off" enterkeyhint="search"
						spellcheck="false" maxlength="200" placeholder={placeholder || undefined}
						bind:this={input} bind:value={search.typed} onkeydown={keydown}
						aria-controls="{uid}-found" aria-describedby="{uid}-status"
						disabled={!live && !so_editing}
					/>
					{#if search.typed}
						<button type="button" class="shop-search__clear" aria-label={text().searchClear} onclick={clear}>
							<SoIcon name="x" />
						</button>
					{/if}
				</div>
				<button
					type="submit" class={['shop-search__submit', 'so-btn', 'so-btn--primary', so_o?.submit]}
					data-so-text={so_text?.('searchLabel')} disabled={!live && !so_editing}
				>{searchLabel.trim() || text().searchButton}</button>
			</div>
			{#if !live && !so_editing}
				<p class="so-state-off">{text().searchUnavailable}</p>
			{/if}
			<p class={['shop-search__status', !showCount && !!total && 'so-visually-hidden']} id="{uid}-status" role="status">
				{#if search.typed.length && search.typed.trim().length < 2}
					{text().searchShort}
				{:else if search.query && found.status === 'ready' && total}
					{matches}
				{/if}
			</p>
		</form>
		<div class="shop-search__found" id="{uid}-found" data-search-ignore>
			{#if search.query.length >= 2}
				<ShopNote
					status={found.status === 'idle' ? 'none' : found.status} empty={!total} sampled={found.unreached} retry={found.retry}
					loadingMessage={loadingMessage.trim()}
					emptyMessage={emptyMessage.trim() || (found.status === 'idle' ? text().shopUnavailable : '')}
					errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()}
				/>
				{#if suggest && total}
					<ul class={['shop-search__suggestions', so_o?.suggestions]}>
						{#each products as item (item.id)}
							{@render suggestion(item, true)}
						{/each}
						{#each links as item (item.id)}
							{@render suggestion(item, false)}
						{/each}
					</ul>
				{:else if products.length}
					<ul class={['shop-search__grid', so_o?.grid]}>
						{#each products as product (product.id)}
							<li class={['shop-search__item', covers && !product.featuredImage && 'shop-search__item--numbered']}>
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
		</div>
		{#if browse}
			<SoLink data-so-text={so_text?.('browseLabel')} class={['shop-search__browse', so_o?.browse]} link={browseLink} appearance="link">{browseLabel}</SoLink>
		{/if}
	</div>
</section>

{#snippet suggestion(item, product)}
	{@const photo = showThumbnails && picture(product ? item.featuredImage : item.image, '64px')}
	{@const price = item.priceRange?.minVariantPrice}
	{@const from = !!item.priceRange?.maxVariantPrice && price?.amount !== item.priceRange.maxVariantPrice.amount}
	<li>
		<a class={['shop-search__link', so_o?.suggestion]} href={product ? productHref(item.handle) : collectionHref(item.handle)}>
			{#if photo}<img class="shop-search__thumb" {...photo} alt="" loading="lazy" decoding="async" />{/if}
			<span class="shop-search__name">
				<span class="shop-search__kind">{product ? text().shopProduct : text().shopCollection}</span>
				<span class="shop-search__title">{item.title}</span>
			</span>
			{#if product && showPrice && price}<ShopPrice money={price} {from} />{/if}
		</a>
	</li>
{/snippet}

<style>
	.shop-search {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
		align-content: center;
	}
	.shop-search:where(.shop-search--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.shop-search:where(.shop-search--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.shop-search :global(p:where(.shop-note__text--quiet)) {
		color: inherit;
	}
	.shop-search__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: shop-search / inline-size;
	}

	/* One rule across the heading and its explanation. A heading alone can use the whole line. */
	.shop-search__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm) var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid currentColor;
	}
	.shop-search__label {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
	}
	.shop-search__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.shop-search__heading {
		max-width: 29ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.shop-search__lead {
		max-width: 52ch;
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	:where(.shop-search--tone-inverse) .shop-search__eyebrow,
	:where(.shop-search--tone-inverse) .shop-search__lead {
		color: inherit;
	}
	@container shop-search (min-width: 46rem) {
		.shop-search__intro:where(:has(> :nth-child(2))) {
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		}
	}

	.shop-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 42rem;
	}
	.shop-search__label {
		font-weight: var(--so-text-button-weight);
	}
	.shop-search__row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	.shop-search__box {
		position: relative;
		flex: 1 1 14rem;
		min-width: 0;
	}
	.shop-search__field {
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		min-height: 48px;
		padding: var(--so-space-sm) var(--so-space-md);
		padding-inline-end: calc(44px + var(--so-space-xs));
		border: 1px solid color-mix(in srgb, currentColor 62%, transparent);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
	}
	:where(.shop-search--tone-inverse) .shop-search__field {
		background: var(--so-color-inverse);
		color: inherit;
	}
	.shop-search__field::placeholder {
		color: inherit;
		opacity: 0.9;
	}
	.shop-search__field::-webkit-search-cancel-button {
		appearance: none;
	}
	.shop-search__clear {
		position: absolute;
		inset-block: 0;
		inset-inline-end: 0;
		display: grid;
		place-items: center;
		min-width: 44px;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--so-color-text);
		font: inherit;
		cursor: pointer;
	}
	:where(.shop-search--tone-inverse) .shop-search__clear {
		color: inherit;
	}
	.shop-search__clear:where(:focus-visible) {
		outline-offset: -4px;
	}
	@container shop-search (width < 23rem) {
		.shop-search__submit {
			width: 100%;
			justify-content: center;
		}
	}
	.shop-search__status {
		min-height: 1.5em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.shop-search__found {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.shop-search__found:where(:empty) {
		display: none;
	}
	:where(.shop-search__inner) :global(.shop-search__browse) {
		display: inline-flex;
		align-items: center;
		align-self: start;
		min-height: 44px;
	}
	.shop-search__suggestions {
		display: flex;
		flex-direction: column;
		max-width: 42rem;
		margin: 0;
		padding: 0;
		border-block-start: 1px solid currentColor;
		list-style: none;
	}
	.shop-search__link {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		align-items: center;
		min-height: 44px;
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		padding-block: var(--so-space-sm);
		color: inherit;
		text-decoration: none;
	}
	.shop-search__thumb {
		width: 3.5rem;
		height: 3.5rem;
		object-fit: contain;
		background: var(--so-color-surface-alt);
	}
	.shop-search__name {
		display: grid;
		flex: 1 1 9rem;
		gap: var(--so-space-xs);
	}
	.shop-search__kind {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.shop-search--tone-inverse) .shop-search__kind {
		color: inherit;
	}
	:where(.shop-search__link:focus-visible) .shop-search__title {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.shop-search__link:hover) .shop-search__title {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
		.shop-search__field:where(:hover) {
			border-color: currentColor;
		}
		.shop-search__clear:where(:hover) {
			background: color-mix(in srgb, currentColor 8%, transparent);
		}
	}

	.shop-search__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	@container shop-search (min-width: 22rem) {
		.shop-search__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container shop-search (min-width: 46rem) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}

	/* Give the picture the title's destination. Quick add and its status stay above the link.
	   The card, cropped image and previous price are real runtime parts on any host theme. */
	.shop-search__item {
		position: relative;
		display: flex;
		min-width: 0;
		isolation: isolate;
	}
	.shop-search__item :global(article:where(.shop-card)) {
		flex: 1;
		gap: var(--so-space-sm);
	}
	.shop-search__item :global(div:where(.shop-card__frame)) {
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	.shop-search__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 4 / 5;
	}
	:where(.shop-search--image-landscape) .shop-search__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 4 / 3;
	}
	:where(.shop-search--image-square) .shop-search__item :global(img:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	:where(.shop-search--fit) .shop-search__item :global(img:where(.shop-card__image)) {
		object-fit: contain;
	}
	.shop-search__item :global(span:where(.shop-card__badge)) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		border-radius: var(--so-radius-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
	}
	/* With no photograph the badge stays in the flow, and only when there is a badge. */
	:where(.shop-search--image-none) .shop-search__item :global(img:where(.shop-card__image)),
	.shop-search__item :global(div:where(.shop-card__image)),
	:where(.shop-search--image-none) .shop-search__item :global(div:where(.shop-card__frame:not(:has(.shop-card__badge)))),
	.shop-search__item :global(div:where(.shop-card__frame:not(:has(img, .shop-card__badge)))) {
		display: none;
	}
	:where(.shop-search--image-none) .shop-search__item :global(span:where(.shop-card__badge)),
	.shop-search__item :global(:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) {
		position: static;
		display: inline-block;
	}
	.shop-search__item :global(div:where(.shop-card__body)) {
		flex: 1;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.shop-search__item :global(p:where(.shop-card__vendor)) {
		color: var(--so-color-brand);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.shop-search--tone-inverse) .shop-search__item :global(p:where(.shop-card__vendor)),
	.shop-search__item :global(p:where(.shop-card__status)),
	.shop-search__item :global(s:where(.shop-price__was)) {
		color: inherit;
	}
	.shop-search__item :global(a:where(.shop-card__link)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		overflow-wrap: anywhere;
		text-underline-offset: 0.2em;
	}
	.shop-search__item :global(a:where(.shop-card__link))::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.shop-search__item :global(a:where(.shop-card__link:focus-visible)) {
		outline: none;
		text-decoration: underline;
	}
	.shop-search__item :global(a:where(.shop-card__link:focus-visible))::after {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.shop-search__item :global(button:where(.shop-card__add)),
	.shop-search__item :global(p:where(.shop-card__status:not(.so-visually-hidden))) {
		position: relative;
		z-index: 2;
	}
	.shop-search__item :global(button:where(.shop-card__add)) {
		max-width: 100%;
		overflow-wrap: anywhere;
		width: 100%;
		justify-content: center;
		margin-block-start: auto;
	}
	.shop-search__item :global(span:where(.shop-price)) {
		padding-block-end: var(--so-space-xs);
	}

	.shop-search__grid {
		counter-reset: catalogue-item;
	}
	.shop-search__item {
		counter-increment: catalogue-item;
	}
	.shop-search__item:where(.shop-search__item--numbered) :global(div:where(.shop-card__frame)) {
		display: block;
		container-type: inline-size;
	}
	.shop-search__item:where(.shop-search__item--numbered) :global(div:where(.shop-card__image)) {
		display: grid;
		place-items: center;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		font-size: min(26cqi, var(--so-text-display-size));
		font-weight: var(--so-text-h2-weight);
		line-height: 1;
	}
	.shop-search__item:where(.shop-search__item--numbered) :global(div:where(.shop-card__image))::before {
		content: counter(catalogue-item, decimal-leading-zero);
	}
	:where(.shop-search--tone-inverse) .shop-search__item:where(.shop-search__item--numbered) :global(div:where(.shop-card__image)) {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.shop-search--image-landscape) .shop-search__item:where(.shop-search__item--numbered) :global(div:where(.shop-card__image)) {
		aspect-ratio: 4 / 3;
	}
	:where(.shop-search--image-square) .shop-search__item:where(.shop-search__item--numbered) :global(div:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	.shop-search__item:where(.shop-search__item--numbered) :global(span:where(.shop-card__badge)) {
		position: absolute;
	}
</style>
