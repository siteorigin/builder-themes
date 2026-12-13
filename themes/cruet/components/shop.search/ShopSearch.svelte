<script>
	/**
	 * Product search, Cruet's counter search: the heading hangs from the masthead's double rule over one hairline search box,
	 * and what it finds: products as the runtime's cards (a picture on a paper mat, the name, the price after it), or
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
	import { fill, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Search the shop',
		headingLevel = 'h2',
		lead = '',
		label = '',
		placeholder = '',
		buttonLabel = '',
		clearLabel = '',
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
		pictureShape = 'landscape',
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
	let input;
	let live = $state(false);
	let empty = $state(false);
	const suggest = $derived(variant_layout === 'suggestions');
	const search = productSearch(() => ({ suggest, count: pageSize }));
	const found = $derived(suggest ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);
	const total = $derived(products.length + links.length);
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);

	// Keep an empty, persistent status line so a change can be announced without moving focus.
	const hint = $derived(empty && !has(search.typed) ? 'searchEmpty' : search.query.length === 1 ? 'searchShort' : '');
	const countLabel = $derived(found.status === 'ready' && total ? total === 1 ? 'browseOne' : 'browseMany' : '');

	onMount(() => {
		live = true;
		if (input) return rememberSearch(input, search.history);
	});

	function submit(event) {
		event.preventDefault();
		empty = !has(search.typed);
		search.submit();
		if (empty || search.query.length < 2) input.focus();
	}
	function clear() {
		empty = false;
		search.clear();
		input.focus();
	}
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || (!search.typed && !empty)) return;
		event.preventDefault();
		clear();
	}
</script>

{#if shopOn || has(unavailableMessage)}
	<section
		class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, `shop-search--shape-${pictureShape}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['shop-search__inner', so_o?.container]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['shop-search__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} id={uid + '-heading'} data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if shopOn}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if !live}
					<p class={['shop-search__notice', 'so-state-off']} lang={textLang('searchUnavailable')} data-search-ignore>{text().searchUnavailable}</p>
				{/if}
				<form
					class={['shop-search__form', so_o?.form]}
					role="search"
					aria-labelledby={has(heading) ? uid + '-heading' : undefined}
					aria-label={has(heading) ? undefined : text().storeShop || text().shopProduct}
					data-search-ignore
					onsubmit={submit}
				>
					<label lang={has(label) ? undefined : textLang('searchLabel')} class={['shop-search__label', so_o?.label]} for={uid + '-q'}>{has(label) ? label : text().searchLabel}</label>
					<div class={['shop-search__field', so_o?.field]}>
						<div class="shop-search__entry">
							<input
								bind:this={input}
								id={uid + '-q'}
								class={['shop-search__input', so_o?.query]}
								type="search"
								name="q"
								autocomplete="off"
								dir="auto"
								enterkeyhint="search"
								spellcheck="false"
								placeholder={has(placeholder) ? placeholder : undefined}
								maxlength="200"
								aria-controls={uid + '-found'}
								aria-describedby={uid + '-status'}
								bind:value={search.typed}
								onkeydown={keydown}
								oninput={() => empty = false}
							/>
							<!-- Only while there is something to clear. Escape does the same from the keyboard. -->
							{#if search.typed}
								<button class="shop-search__clear" type="button" onclick={clear} lang={has(clearLabel) ? undefined : textLang('searchClear')} aria-label={has(clearLabel) ? clearLabel : text().searchClear}>
									<span aria-hidden="true">×</span>
								</button>
							{/if}
						</div>
						<button class={['so-btn', 'so-btn--primary', 'shop-search__button', so_o?.submit]} type="submit" lang={has(buttonLabel) ? undefined : textLang('searchButton')}>{has(buttonLabel) ? buttonLabel : text().searchButton}</button>
					</div>
				</form>
				<p
					class={['shop-search__status', so_o?.status]}
					id={uid + '-status'}
					role="status"
					lang={hint || countLabel ? textLang(hint || countLabel) : undefined}
					data-search-ignore
				>{#if hint}{text()[hint]}{:else if countLabel}{fill(text()[countLabel], { count: total })}{/if}</p>
				<div class={['shop-search__found', so_o?.results]} id={uid + '-found'} data-search-ignore>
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
								{#each products as item (item.id)}
									<li>
										<a href={productHref(item.handle)}>
											<bdi>{item.title}</bdi>
											<span class="shop-search__kind" lang={textLang('shopProduct')}>{text().shopProduct}</span>
										</a>
									</li>
								{/each}
								{#each links as item (item.id)}
									<li>
										<a href={collectionHref(item.handle)}>
											<bdi>{item.title}</bdi>
											<span class="shop-search__kind" lang={textLang('shopCollection')}>{text().shopCollection}</span>
										</a>
									</li>
								{/each}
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
	.shop-search__heading:where(:first-child) {
		padding-block-start: var(--so-space-md);
		border-block-start: 3px double var(--shop-search-ink);
	}
	.shop-search__lead {
		margin: 0;
		max-inline-size: 36em;
		color: var(--shop-search-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.shop-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.shop-search__kind,
	.shop-search__label {
		color: var(--shop-search-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* The field and both buttons share one edge. */
	.shop-search__field {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		min-block-size: 3.25rem;
		border: 1px solid var(--shop-search-field);
		border-radius: var(--so-radius-sm);
		background-color: var(--shop-search-ground);
	}
	.shop-search__field:where(:focus-within) {
		border-color: var(--shop-search-ink);
	}
	.shop-search__entry {
		display: flex;
		min-inline-size: 0;
		min-block-size: 3rem;
		/* A translated button can take a whole line. Let the box have any spare room. */
		flex: 100 1 12rem;
	}
	.shop-search__input {
		flex: 1 1 0;
		min-inline-size: 0;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 0;
		background: transparent;
		color: var(--shop-search-ink);
		font: inherit;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.shop-search__input:where(:focus-visible),
	.shop-search__clear:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -4px;
	}
	.shop-search__input::-webkit-search-cancel-button {
		appearance: none;
	}
	.shop-search__input::placeholder {
		color: var(--shop-search-quiet);
		opacity: 1;
	}
	.shop-search__clear {
		flex: none;
		min-inline-size: 2.75rem;
		min-block-size: 2.75rem;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--shop-search-quiet);
		font: inherit;
		font-size: var(--so-text-h3-size);
		line-height: 1;
		cursor: pointer;
	}
	@media (hover: hover) {
		.shop-search__clear:where(:hover) {
			color: var(--shop-search-ink);
		}
	}
	/* The search button follows the corners of the field. */
	.shop-search__button {
		flex: 1 1 auto;
		min-inline-size: 0;
		max-inline-size: 100%;
		min-block-size: 3rem;
		overflow-wrap: anywhere;
		border-start-start-radius: 0;
		border-end-start-radius: 0;
		border-start-end-radius: calc(var(--so-radius-sm) - 1px);
		border-end-end-radius: calc(var(--so-radius-sm) - 1px);
		box-shadow: none;
	}
	.shop-search__status {
		margin: 0;
		min-block-size: 1.5em;
		color: var(--shop-search-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.shop-search__status:where(:empty) {
		position: absolute;
		min-block-size: 0;
	}
	.shop-search__found:where(:not(:has(*))) {
		display: none;
	}
	.shop-search__notice {
		margin: 0;
	}
	@media (scripting: none), print {
		.shop-search__form {
			display: none;
		}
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
		flex-wrap: wrap;
		gap: var(--so-space-2xs) var(--so-space-md);
		justify-content: space-between;
		align-items: center;
		min-block-size: 2.75rem;
		color: inherit;
		font-family: var(--so-text-menu-item-family, var(--so-text-body-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-body-size));
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-menu-item-line-height, var(--so-text-body-line-height));
		padding-block: var(--so-space-xs);
		text-decoration: none;
	}
	@media (hover: hover) {
		:where(.shop-search__suggestions) a:hover {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	/* Columns follow the space they have, including when the shelf has been narrowed in the editor. */
	.shop-search__inner {
		min-inline-size: 0;
		container-type: inline-size;
	}
	.shop-search__grid {
		display: grid;
		grid-template-columns: repeat(var(--shelf-columns, 1), minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.shop-search__grid) > li {
		min-inline-size: 0;
	}
	@container (min-width: 30rem) {
		.shop-search__grid {
			--shelf-columns: 2;
		}
	}
	@container (min-width: 49rem) {
		.shop-search__grid {
			--shelf-columns: 3;
		}

	}
	/* A pair shares the row. A single print sits beside its title if there is room. */
	.shop-search__grid:where(:has(> :only-child)) {
		--shelf-columns: 1;
		inline-size: 100%;
		max-inline-size: 34rem;
	}
	@container (min-width: 30rem) {
		.shop-search__grid:where(:has(> :nth-child(2):last-child)) {
			--shelf-columns: 2;
		}
	}
	/* A card links from its picture as well as its name. The order button stays a separate target.
	   The runtime scopes its classes, so the section's class puts these rules ahead of those defaults. */
	/* design-lint-allow-component selector-weight: restyle the runtime shop card and keep placement styles ahead */
	.shop-search :global(.shop-card) {
		position: relative;
		isolation: isolate;
		block-size: 100%;
		overflow-wrap: anywhere;
	}
	.shop-search :global(.shop-card__image) {
		aspect-ratio: var(--shelf-shape, 4 / 3);
		padding: var(--so-space-mat, var(--so-space-xs));
		border: min(1px, var(--so-space-mat, 1px)) solid var(--shop-search-edge);
		border-radius: var(--so-radius-sm);
		background: var(--shop-search-ground);
	}
	/* A missing print in a pictured set still lines up with the others. */
	.shop-search :global(div.shop-card__image) {
		display: grid;
		place-items: center;
	}
	.shop-search :global(div.shop-card__image)::before {
		content: '';
		inline-size: 0.8em;
		aspect-ratio: 1;
		rotate: 45deg;
		background: var(--so-surface-ink, var(--so-color-brand));
	}
	.shop-search :global(.shop-card__badge) {
		inset-block-start: var(--so-space-sm);
		inset-inline-start: var(--so-space-sm);
		max-inline-size: calc(100% - 2 * var(--so-space-sm));
		padding: var(--so-space-2xs) var(--so-space-xs);
		border: 1px solid var(--so-color-text);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.shop-search :global(.shop-card__vendor),
	.shop-search :global(.shop-card__badge) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.shop-search :global(.shop-card__vendor),
	.shop-search :global(.shop-price__was) {
		color: var(--shop-search-quiet);
	}
	.shop-search :global(.shop-card__body) {
		flex: 1;
	}
	.shop-search :global(.shop-card__title),
	.shop-search :global(.shop-card__link),
	.shop-search :global(.shop-price) {
		min-inline-size: 0;
		max-inline-size: 100%;
	}
	.shop-search :global(.shop-card__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
	}
	.shop-search :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.shop-search :global(.shop-card__link:focus-visible)::after {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-2xs);
	}
	.shop-search :global(.shop-card__add) {
		position: relative;
		z-index: 2;
		margin-block-start: auto;
	}
	.shop-search :global(.shop-price) {
		padding-block-end: var(--so-space-xs);
	}
	.shop-search {
		--so-text-card-title-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		--so-text-card-title-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		--so-text-card-title-line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		--so-text-card-title-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		--so-text-card-title-tracking: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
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

	.shop-search--shape-square { --shelf-shape: 1; }
	.shop-search--shape-portrait { --shelf-shape: 4 / 5; }
	.shop-search--shape-wide { --shelf-shape: 16 / 9; }
	/* In a text-only list the badge still names sold-out items. */
	.shop-search--shape-none :global(.shop-card__image),
	.shop-search:where(:not(:has(:global(img.shop-card__image)))) :global(.shop-card__image),
	.shop-search--shape-none :global(.shop-card__frame:not(:has(.shop-card__badge))),
	.shop-search:where(:not(:has(:global(img.shop-card__image)))) :global(.shop-card__frame:not(:has(.shop-card__badge))) {
		display: none;
	}
	.shop-search--shape-none :global(.shop-card__badge),
	.shop-search:where(:not(:has(:global(img.shop-card__image)))) :global(.shop-card__badge) {
		position: static;
		display: inline-block;
		max-inline-size: 100%;
	}
	@container (min-width: 42rem) {
		:where(.shop-search:not(.shop-search--shape-none)) .shop-search__grid:where(:has(> :only-child):has(:global(img.shop-card__image))) {
			max-inline-size: var(--so-container-menu, var(--so-container-content));
		}
		:where(.shop-search:not(.shop-search--shape-none)) .shop-search__grid:where(:has(> :only-child):has(:global(img.shop-card__image))) :global(.shop-card) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: center;
			gap: var(--so-space-2xl);
		}
		:where(.shop-search:not(.shop-search--shape-none)) .shop-search__grid:where(:has(> :only-child)) :global(.shop-card__title) {
			font-size: var(--so-text-h3-size);
		}
	}
</style>
