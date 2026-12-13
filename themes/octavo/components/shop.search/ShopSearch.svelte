<script>
	/**
	 * A search in the shop. Tab into suggestions or browse a shelf of matching editions.
	 * The store runtime handles typing, requests and cancellation. Back also restores the length of the shelf.
	 */
	import { onMount, tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, productHref, productSearch, shopOn } from '../runtime/shop.svelte.js';
	import { fill, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		heading = 'Search the catalogue',
		headingLevel = 'h2',
		lead = '',
		label = '',
		placeholder = '',
		buttonLabel = '',
		clearLabel = '',
		moreLabel = '',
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
		imageShape = 'book',
		mobileColumns = 'two',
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
	let results = $state();
	let live = $state(false);
	let extra = $state(0);
	let firstNew = $state(null);
	const batch = $derived(Math.min(48, Math.max(1, Math.round(Number(pageSize)) || 12)));
	const limit = $derived(Math.min(48, batch + extra));
	const suggest = $derived(variant_layout === 'suggestions');
	const search = productSearch(() => ({ suggest, count: limit }));
	const found = $derived(suggest ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);
	const total = $derived(products.length + links.length);
	const matches = $derived(suggest ? total : Math.max(total, found.value?.totalCount ?? 0));
	const more = $derived(!suggest && total < matches && total >= limit && limit < 48);
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

	onMount(() => {
		if (!input) return;
		live = true;
		return rememberSearch(input, {
			capture: () => ({ ...search.history.capture(), extra }),
			restore(kept) {
				extra = Math.min(48, Math.max(0, Number(kept?.extra) || 0));
				search.history.restore(kept);
			}
		});
	});

	// Keep the keyboard at the first new result when the list grows.
	function showMore() {
		firstNew = total;
		extra += batch;
	}
	$effect(() => {
		if (firstNew === null) return;
		if (found.status === 'error' || found.status === 'none') {
			firstNew = null;
		} else if (found.status === 'ready' && total > firstNew) {
			const index = firstNew;
			firstNew = null;
			tick().then(() => {
				if (document.activeElement === document.body || results?.contains(document.activeElement)) {
					results?.querySelectorAll('li a')[index]?.focus();
				}
			});
		}
	});

	function resetLimit() {
		extra = 0;
		firstNew = null;
	}
	function clear() {
		resetLimit();
		search.clear();
		input?.focus();
	}
	function submit(event) {
		event.preventDefault();
		search.submit();
	}
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || !search.typed) return;
		event.preventDefault();
		clear();
	}
</script>

{#if shopOn}
	<section
		class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, mobileColumns === 'one' && 'shop-search--single', `shop-search--shape-${imageShape}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['shop-search__inner', so_o?.container]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} id="{uid}-heading" data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if !live}
				<p class={['shop-search__unavailable', 'so-state-off']} data-search-ignore lang={textLang('searchUnavailable')}>{text().searchUnavailable}</p>
			{/if}
			<form
				class={['shop-search__form', so_o?.form]}
				hidden={!live}
				role="search"
				aria-labelledby={has(heading) ? uid + '-heading' : undefined}
				aria-label={has(heading) ? undefined : label?.trim() || text().searchLabel}
				data-search-ignore
				onsubmit={submit}
			>
				<label class={['shop-search__label', so_o?.label]} for="{uid}-q">{label?.trim() || text().searchLabel}</label>
				<div class="shop-search__controls">
					<input
						class={['shop-search__field', so_o?.field]}
						id="{uid}-q"
						type="search"
						enterkeyhint="search"
						autocomplete="off"
						minlength="2"
						maxlength="200"
						required
						disabled={!live}
						placeholder={placeholder?.trim() || undefined}
						bind:this={input}
						bind:value={search.typed}
						oninput={resetLimit}
						onkeydown={keydown}
						aria-controls="{uid}-found"
					/>
					<button type="submit" disabled={!live} class={['so-btn', 'so-btn--primary', so_o?.submit]}>{buttonLabel?.trim() || text().searchButton}</button>
				</div>
				<div class="shop-search__tools">
					<p class={['shop-search__count', !showCount && 'so-visually-hidden', so_o?.count]} role="status">
						{#if search.query.length >= 2 && found.status === 'ready' && total}
							{fill(matches === 1 ? text().browseOne : text().browseMany, { count: matches })}
							{#if total < matches}<span aria-hidden="true"> · </span><bdi>1–{total}</bdi>{/if}
						{/if}
					</p>
					{#if search.typed}
						<button type="button" class={['so-btn', 'so-btn--text', 'shop-search__clear', so_o?.clear]} onclick={clear}>{clearLabel?.trim() || text().searchClear}</button>
					{/if}
				</div>
			</form>
			<div class="shop-search__found" id="{uid}-found" bind:this={results} data-search-ignore>
				{#if search.query.length >= 2}
					<ShopNote status={found.status} empty={!total} sampled={found.unreached} retry={found.retry} {loadingMessage} {emptyMessage} {errorMessage} {retryLabel} />
					{#if suggest && total}
						<ul role="list" class={['shop-search__suggestions', so_o?.suggestions]}>
							{#each products as item (item.id)}<li><a href={productHref(item.handle)}>{item.title}</a></li>{/each}
							{#each links as item (item.id)}<li><a href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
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
					{#if more}
						<button type="button" class={['so-btn', 'so-btn--secondary', 'shop-search__more', so_o?.more]} onclick={showMore} disabled={found.status !== 'ready'}>
							{moreLabel?.trim() || text().browseMore}
						</button>
					{/if}
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.shop-search) {
		--shop-search-muted: var(--so-color-muted);
	}
	.shop-search {
		container-type: inline-size;
		overflow-wrap: anywhere;
		--shop-search-ratio: 2 / 3;
		--shop-search-fit: contain;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* Each tone paints its ground at no specificity (the base stylesheet reads the tone class to colour links and buttons for it). */
	:where(.shop-search--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.shop-search--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.shop-search--tone-inverse) {
		--shop-search-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.shop-search:where(.shop-search--shape-portrait, .shop-search--shape-square, .shop-search--shape-landscape) {
		--shop-search-fit: cover;
	}
	.shop-search:where(.shop-search--shape-portrait) {
		--shop-search-ratio: 4 / 5;
	}
	.shop-search:where(.shop-search--shape-square) {
		--shop-search-ratio: 1;
	}
	.shop-search:where(.shop-search--shape-landscape) {
		--shop-search-ratio: 3 / 2;
	}
	.shop-search__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The heading hangs from a hairline. */
	.shop-search__heading {
		padding-block-start: var(--so-space-sm);
		border-block-start: var(--so-border-default);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.shop-search__lead {
		max-width: var(--so-container-reading);
		color: var(--shop-search-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.shop-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.shop-search__form:where([hidden]) {
		display: none;
	}
	.shop-search__label {
		color: var(--shop-search-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* The box is its own light surface on every tone. */
	.shop-search__field {
		flex: 1 1 15rem;
		min-inline-size: min(100%, 12rem);
		max-inline-size: 100%;
		min-block-size: 2.75rem;
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 1px solid var(--so-color-muted);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
	}
	.shop-search__field:where(:focus) {
		border: var(--so-border-strong);
	}
	/* Suggestions are plain ruled links after the box, so Tab reaches them. */
	.shop-search__suggestions {
		max-width: var(--so-container-reading);
		padding-inline: var(--so-space-sm);
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.shop-search__suggestions li + li {
		border-block-start: var(--so-border-default);
	}
	.shop-search__suggestions a {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
	}
	@media (hover: hover) {
		.shop-search__field:where(:hover) {
			border: var(--so-border-strong);
		}
		.shop-search__suggestions a:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	/* The runtime's card is drawn by a component of the site runtime, so it is reached through :global. */
	/* design-lint-allow-component selector-weight: the runtime's shop pieces (card, price, options, gallery, purchase, filters) are drawn
	   by components of the site runtime, so they are reached through :global; their own rules weigh two classes (theirs and Svelte's
	   scope), so the skin that restyles them weighs three. A placement's styles on a part are important and still win. */

	/* An unillustrated volume gets a numbered plate. Only the title is read aloud. */
	.shop-search__grid {
		counter-reset: volume;
	}
	.shop-search__grid > li {
		counter-increment: volume;
	}
	.shop-search :global(div.shop-card__image) {
		display: grid;
		place-items: center;
		color: var(--so-color-text);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		font-variant-numeric: tabular-nums;
	}
	.shop-search :global(div.shop-card__image)::before {
		content: counter(volume, decimal-leading-zero) / "";
		border-block: var(--so-border-strong);
	}
	.shop-search :global(.shop-card) {
		block-size: 100%;
	}
	.shop-search :global(.shop-card__body) {
		flex: 1;
	}
	.shop-search :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		line-height: var(--so-text-h3-line-height);
	}
	@container (min-width: 46rem) {
		.shop-search :global(.shop-card__title) {
			font-size: var(--so-text-h3-size);
		}
	}
	.shop-search :global(.shop-price) {
		padding-block-end: var(--so-space-xs);
	}
	.shop-search :global(.shop-card__add) {
		margin-block-start: auto;
	}

	.shop-search :global(.shop-card) {
		position: relative;
		isolation: isolate;
	}
	.shop-search :global(.shop-card__frame) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	/* Sale or stock sits on the rule below the jacket, clear of its lettering. */
	.shop-search :global(.shop-card__image) {
		grid-area: 1 / 1;
		aspect-ratio: var(--shop-search-ratio);
		block-size: auto;
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		object-fit: var(--shop-search-fit);
		background: var(--so-color-surface-alt);
	}
	.shop-search :global(.shop-card__badge) {
		grid-area: 2 / 1;
		position: static;
		justify-self: start;
		max-inline-size: 100%;
		padding: var(--so-space-2xs) var(--so-space-xs);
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
	.shop-search:where(.shop-search--shape-text) :global(.shop-card__image),
	.shop-search:where(.shop-search--shape-text) :global(.shop-card__frame:not(:has(.shop-card__badge))) {
		display: none;
	}
	.shop-search:where(.shop-search--shape-text) :global(.shop-card__frame) {
		gap: 0;
	}
	.shop-search :global(.shop-card__vendor) {
		color: var(--shop-search-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shop-search :global(.shop-card__status) {
		color: var(--shop-search-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.shop-search :global(.shop-card__link) {
		display: block;
		min-block-size: 2.75rem;
		padding-block: var(--so-space-xs);
		margin-block: calc(-1 * var(--so-space-xs));
	}
	.shop-search :global(.shop-card__link)::after {
		content: "";
		position: absolute;
		inset: 0;
	}
	.shop-search :global(.shop-card:has(.shop-card__link:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	.shop-search :global(.shop-card__link:focus-visible) {
		outline: none;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.shop-search :global(.shop-card__add) {
		position: relative;
		max-inline-size: 100%;
		white-space: normal;
	}
	.shop-search :global(.shop-price) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.shop-search :global(.shop-price__was) {
		color: var(--shop-search-muted);
	}

	/* Two paperbacks when they fit, or one wider plate at the editor's choice. */
	.shop-search__grid {
		display: grid;
		grid-template-columns: repeat(var(--shop-search-columns, 1), minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
		list-style: none;
		padding: 0;
		margin: 0;
	}
	.shop-search__grid > li {
		min-inline-size: 0;
	}
	.shop-search__grid > :where(li:only-child) {
		max-inline-size: 24rem;
	}
	@container (min-width: 21rem) {
		:where(.shop-search:not(.shop-search--single)) .shop-search__grid {
			--shop-search-columns: 2;
		}
	}
	@container (min-width: 36rem) {
		.shop-search__grid {
			--shop-search-columns: 2;
		}
	}
	@container (min-width: 46rem) {
		.shop-search__grid {
			--shop-search-columns: 3;
		}
	}

	/* Match the caption line across the shelf whenever at least one book carries a badge. */
	.shop-search__grid:where(:has(:global(.shop-card__badge))) :global(.shop-card__frame)::after {
		content: "";
		grid-area: 2 / 1;
		min-block-size: calc(var(--so-text-eyebrow-size) * var(--so-text-eyebrow-line-height) + 2 * var(--so-space-2xs) + 2px);
	}
	.shop-search__grid:where(:has(:global(.shop-card__badge))) :global(.shop-card__frame)::before {
		content: "";
		grid-area: 2 / 1;
		align-self: center;
		border-block-start: var(--so-border-default);
	}

	.shop-search__controls,
	.shop-search__tools {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	.shop-search__controls > :where(button) {
		flex-grow: 1;
		white-space: normal;
	}
	.shop-search__field::placeholder {
		color: var(--so-color-muted);
		opacity: 1;
	}
	.shop-search__field::-webkit-search-cancel-button {
		display: none;
	}
	.shop-search__tools {
		align-items: center;
	}
	.shop-search__count {
		color: var(--shop-search-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.shop-search__clear {
		min-block-size: 2.75rem;
		margin-inline-start: auto;
	}
	.shop-search__more {
		margin-block-start: var(--so-space-lg);
	}
	.shop-search__found:where(:empty),
	.shop-search__tools:where(:not(:has(button))) {
		display: none;
	}
	.shop-search__suggestions a:where(:focus-visible) {
		outline-color: currentColor;
	}
</style>
