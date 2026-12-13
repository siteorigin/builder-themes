<script>
	/**
	 * Search as the visitor types. Enter submits immediately and Escape clears the box.
	 * The shop runtime cancels outdated queries and restores searches on Back.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, productHref, productSearch, shopOn } from '../runtime/shop.svelte.js';
	import { fill, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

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
		shape = 'portrait',
		fit = 'contain',
		phoneColumns = 'auto',
		buttonLabel = '',
		clearLabel = '',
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
	let live = $state(false);
	let empty = $state(false);
	let input;
	const suggest = $derived(variant_layout === 'suggestions');
	const search = productSearch(() => ({ suggest, count: pageSize }));
	const found = $derived(suggest ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);
	const total = $derived(products.length + links.length);
	const matched = $derived(suggest ? total : Math.max(total, Number(found.value?.totalCount) || 0));
	const count = $derived(matched > total ? `${total} / ${matched}` : total);
	const mixed = $derived(products.some((item) => item.featuredImage) && products.some((item) => !item.featuredImage));
	const rows = $derived(mixed || products.length === 1);
	const wide = $derived(products.some((item) => item.title.length > 48 || Number(item.priceRange?.minVariantPrice?.amount) >= 10000));
	const phone = $derived(phoneColumns === 'auto' ? wide ? 'one' : 'two' : phoneColumns);
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

	onMount(() => {
		if (!shopOn) return;
		live = true;
		return rememberSearch(input, search.history);
	});

	function clear() {
		empty = false;
		search.clear();
		input?.focus();
	}

	function submit(event) {
		event.preventDefault();
		empty = !search.typed.trim();
		search.submit();
	}
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || (!search.typed && !empty)) return;
		event.preventDefault();
		clear();
	}
</script>

{#if shopOn}
<section
	class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, `shop-search--shape-${shape}`, `shop-search--fit-${fit}`, `shop-search--phone-${phone}`, rows && 'shop-search--rows', so_o?.root, className]}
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
		{#if !live}
			<p class="so-state-off" lang={textLang('searchUnavailable')} dir="auto" data-search-ignore>{text().searchUnavailable}</p>
		{/if}
		<form class={['shop-search__form', so_o?.form]} role="search" aria-label={has(label) ? label : text().searchLandmark} onsubmit={submit} data-search-ignore>
			<label class={['shop-search__label', so_o?.label]} for={uid + '-q'} lang={has(label) ? undefined : textLang('searchLabel')} dir="auto">{has(label) ? label : text().searchLabel}</label>
			<div class={['shop-search__field', 'so-surface', so_o?.field]}>
				<div class="shop-search__entry">
					<input
						bind:this={input}
						id={uid + '-q'}
						class={['shop-search__input', so_o?.query]}
						type="search"
						dir="auto"
						maxlength="200"
						autocomplete="off"
						enterkeyhint="search"
						spellcheck="false"
						placeholder={placeholder || undefined}
						aria-controls={uid + '-found'}
						aria-describedby={uid + '-status'}
						bind:value={search.typed}
						onkeydown={keydown}
						oninput={() => (empty = false)}
					/>
					{#if search.typed}
						{@const clearName = has(clearLabel) ? clearLabel : text().searchClear}
						<button class="shop-search__clear" type="button" lang={has(clearLabel) ? undefined : textLang('searchClear')} aria-label={clearName} title={clearName} onclick={clear}>
							<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-width="2">
								<path d="M6 6l12 12M18 6 6 18" />
							</svg>
						</button>
					{/if}
				</div>
				<button class={['so-btn', 'so-btn--primary', 'shop-search__button', so_o?.submit]} type="submit" lang={has(buttonLabel) ? undefined : textLang('searchButton')}>{has(buttonLabel) ? buttonLabel : text().searchButton}</button>
			</div>
		</form>
		<div class="shop-search__found" id="{uid}-found" data-search-ignore>
			<p class={['shop-search__status', so_o?.status]} id={uid + '-status'} role="status" dir="auto">
				{#if empty}<span lang={textLang('searchEmpty')}>{text().searchEmpty}</span>
				{:else if search.query.length === 1}<span lang={textLang('searchShort')}>{text().searchShort}</span>
				{:else if found.status === 'ready' && total}
					<span lang={textLang(matched === 1 ? 'browseOne' : 'browseMany')}>{fill(matched === 1 ? text().browseOne : text().browseMany, { count })}</span>
				{/if}
			</p>
			{#if search.query.length >= 2}
				<ShopNote status={found.status} empty={!total} sampled={found.unreached} retry={found.retry} loadingMessage={loadingMessage.trim()} emptyMessage={emptyMessage.trim()} errorMessage={errorMessage.trim()} retryLabel={retryLabel.trim()} />
				{#if suggest && total}
					<ul class={['shop-search__suggestions', 'so-surface', so_o?.suggestions]}>
						{#each products as item (item.id)}
							<li>
								<a class={['shop-search__suggestion', so_o?.suggestion]} href={productHref(item.handle)}>
									<bdi>{item.title}</bdi>
									<span class={['shop-search__kind', so_o?.kind]} lang={textLang('shopProduct')}>{text().shopProduct}</span>
								</a>
							</li>
						{/each}
						{#each links as item (item.id)}
							<li>
								<a class={['shop-search__suggestion', so_o?.suggestion]} href={collectionHref(item.handle)}>
									<bdi>{item.title}</bdi>
									<span class={['shop-search__kind', so_o?.kind]} lang={textLang('shopCollection')}>{text().shopCollection}</span>
								</a>
							</li>
						{/each}
					</ul>
				{:else if products.length}
					<ul class={['shop-search__grid', so_o?.grid]}>
						{#each products as product (product.id)}
							<li class="so-surface">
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
	</div>
</section>
{/if}

<style>
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.shop-search {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		overflow-wrap: anywhere;
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.shop-search:where(.shop-search--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.shop-search:where(.shop-search--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.shop-search__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.shop-search--tone-inverse) .shop-search__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	/* Cards and controls inside this section: the card title in the heading face, control edges a step stronger than a hairline. */
	.shop-search__inner {
		--so-text-card-title-family: var(--so-text-h3-family);
		--so-text-card-title-size: var(--so-text-body-size);
		--so-text-card-title-line-height: var(--so-text-small-line-height);
		--so-text-card-title-weight: var(--so-text-h3-weight);
		--so-text-card-title-tracking: var(--so-text-h3-tracking);
		--so-color-control-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.shop-search__form {
		width: 100%;
		max-width: 60rem;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.shop-search__label {
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* One bar from edge to edge. The clear button stays inside the entry so typing never
	   pushes Search onto another line, even when the bar sits in a narrow column. */
	.shop-search__field {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		overflow: hidden;
		border: 2px solid var(--so-color-brand);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.shop-search--tone-inverse) .shop-search__field {
		border-color: var(--so-color-accent);
	}
	.shop-search__entry {
		display: flex;
		flex: 16 1 17rem;
		min-width: 0;
	}
	.shop-search__input {
		flex: 1 1 0;
		min-width: 0;
		min-height: max(3.5rem, 44px);
		padding: 0 var(--so-space-md);
		border: 0;
		border-radius: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--so-text-lead-size);
	}
	.shop-search__input::-webkit-search-cancel-button {
		display: none;
	}
	.shop-search__input::placeholder {
		color: var(--so-color-muted);
		opacity: 1;
	}
	.shop-search__clear {
		display: grid;
		place-items: center;
		flex: 0 0 max(44px, 3rem);
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		cursor: pointer;
	}
	.shop-search__button {
		flex: 1 1 auto;
		min-width: 0;
		min-height: max(3.5rem, 44px);
		margin: 0;
		padding-inline: var(--so-space-lg);
		border-radius: 0;
	}
	:where(.shop-search__field) :where(input, button):focus-visible {
		outline: 2px solid currentColor;
		outline-offset: -6px;
	}
	.shop-search__found {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.shop-search__found:where(:has(> :only-child:empty)) {
		position: absolute;
	}
	.shop-search__status {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.shop-search--tone-inverse) .shop-search__status {
		color: var(--so-color-on-inverse);
	}
	.shop-search__suggestions {
		overflow: hidden;
		width: 100%;
		max-width: 60rem;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.shop-search__suggestions) li:where(:not(:first-child)) {
		border-block-start: var(--so-border-default);
	}
	.shop-search__suggestion {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
		min-height: 44px;
		padding: var(--so-space-md);
		color: var(--so-color-brand);
		text-decoration: none;
	}
	.shop-search__kind {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.shop-search__suggestion:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -5px;
	}
	@media (hover: hover) {
		:where(.shop-search__suggestion:hover) bdi {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	.shop-search__inner {
		container-type: inline-size;
	}
	.shop-search__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-md);
	}
	:where(.shop-search__grid) > li {
		min-width: 0;
	}
	/* Count the room the grid has, including when the site owner narrows its container. */
	@container (max-width: 34rem) {
		:where(.shop-search--phone-one) .shop-search__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container (max-width: 19.99rem) {
		.shop-search__grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@container (min-width: 42rem) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-lg);
		}
	}


	/* The title opens the whole card. The separate order button stays above the link. */
	.shop-search :global(article:where(.shop-card)) {
		position: relative;
		height: 100%;
		gap: var(--so-space-md);
	}
	.shop-search :global(article:where(.shop-card)) {
		padding: var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	.shop-search :global(div:where(.shop-card__body)) {
		flex: 1;
		gap: var(--so-space-xs);
	}
	.shop-search :global(div:where(.shop-card__frame)) {
		min-width: 0;
	}
	/* A product without a picture leads with its name, retaining any stock badge. */
	.shop-search :global(div:where(.shop-card__image)),
	.shop-search :global(div:where(.shop-card__frame:not(:has(img, .shop-card__badge)))) {
		display: none;
	}
	.shop-search :global(:where(.shop-card__frame:not(:has(img))) span:where(.shop-card__badge)) {
		position: static;
		display: inline-block;
		border: var(--so-border-default);
	}
	.shop-search :global(span:where(.shop-card__badge)) {
		max-width: calc(100% - 2 * var(--so-space-xs));
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.shop-search--shape-square :global(img:where(.shop-card__image)) {
		aspect-ratio: 1;
	}
	.shop-search--shape-wide :global(img:where(.shop-card__image)) {
		aspect-ratio: 3 / 2;
	}
	.shop-search--fit-contain :global(img:where(.shop-card__image)) {
		object-fit: contain;
	}
	.shop-search :global(p:where(.shop-card__vendor, .shop-card__status)) {
		color: inherit;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.shop-search :global(a:where(.shop-card__link)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: 44px;
		padding-block: 0;
		overflow-wrap: anywhere;
	}
	.shop-search :global(a:where(.shop-card__link)::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	.shop-search :global(a:where(.shop-card__link:focus-visible)) {
		outline-color: currentColor;
	}
	.shop-search :global(button:where(.shop-card__add)) {
		position: relative;
		z-index: 1;
		margin-block-start: auto;
		width: 100%;
		padding-inline: var(--so-space-md);
	}
	.shop-search :global(button:where(.shop-card__add:focus-visible)) {
		outline-color: currentColor;
	}

	/* Each amount reads in its own direction, including its currency sign. */
	.shop-search :global(span:where(.shop-price__now)),
	.shop-search :global(s:where(.shop-price__was)) {
		unicode-bidi: isolate;
		direction: ltr;
	}
	.shop-search :global(s:where(.shop-price__was)) {
		color: inherit;
		font-size: var(--so-text-small-size);
	}
</style>
