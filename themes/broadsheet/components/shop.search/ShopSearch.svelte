<script>
	/**
	 * Broadsheet's product search, set as an index line: from desktop the heading and an italic standfirst stand in a
	 * narrow start rail, and beside them, level with their foot, the search box as the page's one field on the reading
	 * measure: its label a small-caps kicker above it, what is typed set large in the serif, and the Search button joined
	 * to its end (Enter does the same). On smaller screens, and with no heading or standfirst, the box sits under them on
	 * the start edge. Searching starts at two characters; with one typed, or a shorter search sent, a small line under the box
	 * asks for a word, and a sent one keeps the focus in the box and is announced. It
	 * searches the store as a visitor types; what it says (reading, nothing found, how many, in a small quiet line) stays close under the box,
	 * and what it finds follows across the whole measure: products as covers at 4:5, the title
	 * in the serif and the price in small caps beneath, or with Suggestions as you type, a compact index of plain links
	 * to products and collections after the box, one hairline between rows, so Tab reaches them. Escape, in the box or
	 * on a suggestion, returns to the box and clears the search, a search that is no longer the one typed is cancelled, and coming back from a product brings the search
	 * back. While the store is read, or when nothing is found or it cannot be reached, it says so, with a button to try
	 * again, and how many were found is announced.
	 *
	 * The runtime's card draws each product and its own rules weigh more than a section's, so the card styles add only
	 * what it leaves to the theme (faces, tracking, the hover) and steer the tokens it reads.
	 */
	import { onMount, tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopCard from '../runtime/ShopCard.svelte';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { rememberSearch } from '../runtime/search-history.js';
	import { collectionHref, productHref, productSearch } from '../runtime/shop.svelte.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Search the shop',
		headingLevel = 'h2',
		lead = 'Find a back issue by its title or its issue number, or search the shop for a writer.',
		label = '',
		placeholder = 'Issue 14',
		pageSize = 12,
		showVendor = false,
		showBadge = true,
		pictureFit = 'crop',
		quickAdd = false,
		quickAddLabel = '',
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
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
	let input;
	const suggest = $derived(variant_layout === 'suggestions');
	const search = productSearch(() => ({ suggest, count: pageSize }));
	const found = $derived(suggest ? search.suggestions : search.results);
	const products = $derived(found.value?.products ?? found.value?.nodes ?? []);
	const links = $derived(found.value?.collections ?? []);
	const total = $derived(products.length + links.length);
	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level without one. */
	const cardLevel = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	/** One character typed: too few to search for, so the box says so. */
	const short = $derived(search.typed.trim().length === 1);
	/** Searched for with fewer than two characters: the box says so too, until the words change. */
	let asked = $state(false);
	$effect(() => {
		void search.typed;
		asked = false;
	});
	const hinted = $derived(short || asked);
	const example = $derived(has(placeholder) && placeholder.trim().length > 20);
	const prompt = $derived(short ? text().searchShort : text().searchEmpty);
	/** How many were found, in the site's words, once a search's results are ready. */
	const counted = $derived(search.query.length >= 2 && found.status === 'ready' && total ? fill(total === 1 ? text().browseOne : text().browseMany, { count: total }) : '');

	onMount(() => rememberSearch(input, search.history));

	async function submit(event) {
		event.preventDefault();
		if (search.typed.trim().length < 2) {
			asked = true;
			await tick();
			input?.focus();
			return;
		}
		search.submit();
	}
	/**
	 * Escape, in the box or on a suggestion, clears the search. Focus goes back to the box first, so the suggestions it
	 * removes never take the keyboard's place with them.
	 */
	let panel = $state();
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || (!search.typed && !asked)) return;
		if (event.target !== input && !event.target.closest?.('.shop-search__suggestions')) return;
		event.preventDefault();
		input?.focus();
		asked = false;
		search.clear();
	}
	$effect(() => {
		if (!panel) return;
		panel.addEventListener('keydown', keydown);
		return () => panel.removeEventListener('keydown', keydown);
	});
</script>

{#snippet results()}
	<div class={['shop-search__found', suggest && 'shop-search__found--beside']} id="{uid}-found">
		{#if search.query.length >= 2}
			{#if suggest && total}
				<div class={['shop-search__suggestions', so_o?.suggestions]}>
					{#if products.length}
						<ul class="shop-search__list">
							{#each products as item (item.id)}<li class="shop-search__suggestion"><a class="shop-search__link" href={productHref(item.handle)}>{item.title}</a></li>{/each}
						</ul>
					{/if}
					{#if links.length}
						<!-- Collections after the products, under their own small-caps word. -->
						<div class="shop-search__group" role="group" aria-labelledby="{uid}-collections">
							<p class="shop-search__kicker" id="{uid}-collections">{text().storeCollections}</p>
							<ul class="shop-search__list">
								{#each links as item (item.id)}<li class="shop-search__suggestion"><a class="shop-search__link" href={collectionHref(item.handle)}>{item.title}</a></li>{/each}
							</ul>
						</div>
					{/if}
				</div>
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
{/snippet}

<section
	class={['shop-search', 'so-section', `shop-search--tone-${variant_tone}`, `shop-search--layout-${variant_layout}`, pictureFit === 'whole' && 'shop-search--whole', so_editing && 'shop-search--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['shop-search__top', (has(heading) || has(lead)) && 'shop-search__top--railed']}>
		{#if has(heading) || has(lead)}
			<div class="shop-search__intro">
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['shop-search__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['shop-search__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="shop-search__panel" bind:this={panel}>
			<form class={['shop-search__form', so_o?.form]} role="search" onsubmit={submit}>
				<label data-so-text={so_text?.('label')} class="shop-search__label" for="{uid}-q">{has(label) ? label : text().searchLabel}</label>
				{#if example}<p id="{uid}-example" class="shop-search__hint" data-so-text={so_text?.('placeholder')}>{placeholder}</p>{/if}
				<div class="shop-search__row">
					<input
						class={['shop-search__field', so_o?.field]}
						id="{uid}-q"
						type="search"
						autocomplete="off"
						placeholder={example ? undefined : placeholder}
						bind:this={input}
						bind:value={search.typed}
						aria-controls="{uid}-found"
						aria-describedby={[example && uid + '-example', hinted && uid + '-hint'].filter(Boolean).join(' ') || undefined}
						enterkeyhint="search"
						spellcheck="false"
					/>
					<button type="submit" class={['so-btn', 'so-btn--primary', 'shop-search__submit', so_o?.submit]}>{text().searchButton}</button>
				</div>
				{#if hinted}<p class="shop-search__hint" id="{uid}-hint">{prompt}</p>{/if}
				<!-- A search asked for with too few characters is announced; typing one is only shown. -->
				<p class="so-visually-hidden" role="status">{asked ? prompt : ''}</p>
			</form>
			<!-- What the search says (reading, nothing found, how many) stays with the box, close under it. -->
			<div class="shop-search__said">
				{#if search.query.length >= 2}
					<ShopNote status={found.status} empty={!total} sampled={found.unreached} retry={found.retry} {loadingMessage} {emptyMessage} {errorMessage} retryLabel={has(retryLabel) ? retryLabel : ''} />
				{/if}
				<!-- How many were found, shown and announced once the results are ready; idle, it takes no room. -->
				<p class={['shop-search__count', !counted && 'so-visually-hidden']} role="status">{counted}</p>
			</div>
			<!-- Suggestions belong to the box: they follow it in its own column. -->
			{#if suggest}{@render results()}{/if}
		</div>
	</div>
	{#if !suggest}{@render results()}{/if}
</section>

<style>
	.shop-search {
		align-content: center;
		container: shop-search / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.shop-search:where(.shop-search--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.shop-search:where(.shop-search--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/*
	 * The head: the heading and the italic standfirst close under it, then the box. From desktop they stand in a start
	 * rail wide enough for a long heading and standfirst, with the box beside them, level with their foot; the rail gives
	 * way first, so the box keeps its reading measure. The rail needs a desktop screen and room in the section itself for
	 * the box's reading measure, the gutter and a rail of 16rem (60rem at Broadsheet's 40rem reading width; a query
	 * cannot read a token), so a search placed in a narrow column stays stacked.
	 */
	.shop-search__top {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-2xl);
	}
	@media (min-width: 1024px) {
		@container shop-search (min-width: 60rem) {
			.shop-search__top:where(.shop-search__top--railed) {
				grid-template-columns: minmax(0, min(42%, 30rem)) minmax(min(100%, var(--so-container-reading)), 1fr);
				align-items: start;
			}
		}
	}
	.shop-search__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst on the reading measure, or its rail, and no narrower cap of its own (REVIEW.md D4); `space.md` under
	   its heading, so the opening's gaps open up going down (D19); in the ground's primary ink, which it inherits
	   (`color.text` on paper and the soft ground, `color.on-inverse` on the dark one), since the reader reads it as a
	   sentence, not small print (D8). */
	.shop-search__lead {
		max-width: min(100%, var(--so-container-reading));
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The box: its label over it, what is typed set large in the serif, square, on the reading measure. */
	.shop-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-inline-size: var(--so-container-reading);
	}
	.shop-search__panel {
		container: shop-search-panel / inline-size;
		min-width: 0;
	}
	/* The field and its button share one edge: the button closes the line at its end. */
	.shop-search__row {
		display: flex;
		align-items: stretch;
	}
	/* The field's label in the label face at `text.label`, the field's x-height, at 600 and in sentence case (REVIEW.md
	   D20). */
	.shop-search__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: none;
	}
	.shop-search__field {
		box-sizing: border-box;
		flex: 1 1 auto;
		inline-size: 100%;
		min-inline-size: 0;
		min-block-size: 56px;
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 64%, transparent);
		border-radius: var(--so-radius-md);
		border-start-end-radius: 0;
		border-end-end-radius: 0;
		background-color: transparent;
		color: inherit;
		/* The query at the reading size, `text.body`; its label at `text.label`, the same x-height (REVIEW.md D20). */
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* Focus: a ring inset on the field's own ground, clear of the button joined to it. */
	.shop-search__field:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: calc(-2px - var(--so-space-2xs));
	}
	/*
	 * The button's outer corners round as the field's do; the seam between them stays square. It takes at most two
	 * fifths of the joined row, its words wrapping within that, never inside a word.
	 */
	.shop-search__submit {
		flex: 0 1 auto;
		max-inline-size: 40%;
		min-inline-size: min-content;
		min-block-size: 56px;
		border-radius: var(--so-radius-md);
		border-start-start-radius: 0;
		border-end-start-radius: 0;
		white-space: normal;
		overflow-wrap: normal;
		word-break: normal;
		text-wrap: balance;
	}
	/* In a panel under 18rem the button stands full width under the field, a small space apart, both fully rounded. */
	@container shop-search-panel (max-width: 17.98rem) {
		.shop-search__row {
			flex-direction: column;
			gap: var(--so-space-xs);
		}
		.shop-search__field {
			border-radius: var(--so-radius-md);
		}
		.shop-search__submit {
			max-inline-size: none;
			inline-size: 100%;
			border-radius: var(--so-radius-md);
		}
	}
	/* Too few characters to search for: a small line under the box. */
	.shop-search__hint {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.shop-search--tone-inverse) .shop-search__hint {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.shop-search__field::placeholder {
		color: var(--so-color-muted);
		font-style: italic;
		opacity: 1;
	}
	:where(.shop-search--tone-inverse) .shop-search__field::placeholder {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* What the search says sits a small space under the box; a silent note takes no room. */
	.shop-search__said {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		max-inline-size: var(--so-container-reading);
	}
	/* How many were found: a small line in the quieter ink, a small step under the box. */
	.shop-search__count {
		margin-block: var(--so-space-xs) 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.shop-search--tone-inverse) .shop-search__count {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.shop-search__said) :global(.shop-note:where(:not(.shop-note--silent))) {
		margin-block-start: var(--so-space-sm);
	}
	/* The most space of the section only before the full-width grid of covers. */
	.shop-search__found:where(:not(:empty)) {
		margin-block-start: var(--so-space-2xl);
	}
	/* Suggestions and what is said of them sit close under the box, in its column. */
	.shop-search__found:where(.shop-search__found--beside:not(:empty)) {
		margin-block-start: var(--so-space-sm);
	}

	/*
	 * Suggestions: a compact index of plain links, one hairline between rows, on the box's measure; the products, then
	 * the collections under a small-caps "Collections". A gap set on Suggestions parts every row alike.
	 */
	.shop-search__suggestions {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		max-inline-size: var(--so-container-reading);
	}
	.shop-search__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: inherit;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.shop-search__group {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: inherit;
	}
	.shop-search__group:where(:not(:first-child)) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.shop-search__kicker {
		margin-block: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.shop-search__suggestion) + .shop-search__suggestion {
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.shop-search__link {
		display: block;
		min-block-size: 44px;
		padding-block: var(--so-space-sm);
		color: inherit;
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	@media (hover: hover) {
		.shop-search__link:where(:hover) {
			color: var(--so-color-brand);
		}
		.shop-search__link:where(.shop-search--tone-inverse *):where(:hover) {
			color: var(--so-color-accent);
		}
	}

	/* Results: covers, two across on a phone, three from tablet. */
	.shop-search__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-2xl) var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* Each card fills its row, so the buttons of a row (cards with a button) line up at its foot. */
	:where(.shop-search__grid) > li {
		display: grid;
	}
	@media (min-width: 768px) {
		.shop-search__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
	}

	/*
	 * Each card: a cover at 4:5, the title in the serif, the price in small caps beneath. The runtime reads these
	 * tokens, so they are steered here: a square sold-out or sale tab, and an empty cover that stays a visible frame on
	 * a soft or dark ground.
	 */
	:where(.shop-search) :global(.shop-card__frame) {
		--so-radius-pill: var(--so-radius-sm);
	}
	:where(.shop-search--tone-muted) :global(.shop-card__frame) {
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-text) 14%, var(--so-color-background));
	}
	:where(.shop-search--tone-inverse) :global(.shop-card__frame) {
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-on-inverse) 12%, var(--so-color-inverse));
	}
	:where(.shop-search) :global(.shop-card__badge) {
		font-family: var(--so-text-eyebrow-family);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.shop-search) :global(.shop-card__vendor) {
		font-family: var(--so-text-small-family);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.shop-search) :global(.shop-card__title) {
		font-family: var(--so-text-h3-family);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	:where(.shop-search) :global(.shop-card__body) {
		flex-grow: 1;
	}
	/*
	 * The price, in the label face at the small text's size. Without Quick add it keeps close under the title; with it,
	 * the slack goes above the price, so the price stays with its button at the card's foot.
	 */
	:where(.shop-search) :global(.shop-price) {
		margin-block-end: auto;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	:where(.shop-search) :global(.shop-price:where(:has(~ .shop-card__add))) {
		margin-block: auto 0;
	}
	@media (hover: hover) {
		:where(.shop-search) :global(.shop-card__title:where(:has(.shop-card__link:hover))) {
			color: var(--so-color-brand);
		}
		:where(.shop-search--tone-inverse) :global(.shop-card__title:where(:has(.shop-card__link:hover))) {
			color: var(--so-color-accent);
		}
	}
	/* Sold out: the button stays, its label legible, behind a quieter edge. */
	:where(.shop-search) :global(.shop-card__add:where(:disabled)) {
		border-color: var(--so-color-border);
		cursor: default;
	}
	:where(.shop-search--tone-inverse) :global(.shop-card__add:where(:disabled)) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 40%, var(--so-color-inverse));
	}

	/* One destination for the cover and title. The cart control keeps its own hit area and focus ring. */
	:where(.shop-search) :global(.shop-card) {
		position: relative;
		isolation: isolate;
		max-inline-size: 100%;
	}
	:where(.shop-search) :global(.shop-card__link) {
		display: inline-block;
		min-inline-size: 44px;
		padding-block: max(0px, calc((44px - 1lh) / 2));
		margin-block: min(0px, calc((1lh - 44px) / 2));
		max-inline-size: 100%;
	}
	:where(.shop-search:not(.shop-search--editing)) :global(.shop-card__link)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.shop-search) :global(.shop-card__add) {
		position: relative;
		z-index: 2;
		max-inline-size: 100%;
		white-space: normal;
		overflow-wrap: anywhere;
	}
	:where(.shop-search) :global(.shop-card:where(:has(.shop-card__link:focus-visible))) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	:where(.shop-search) :global(.shop-card__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.shop-search--whole) :global(.shop-card__image) {
		object-fit: contain !important;
	}
	/* The store sends a placeholder div when it has no image. Let that card start with its text. */
	:where(.shop-search) :global(.shop-card__image:where(div)) {
		display: none !important;
	}
	:where(.shop-search) :global(.shop-card:where(:not(:has(img)))) {
		display: flex !important;
	}
	/* Without an image a badge has no plate to sit on. Keep it over the title, in the flow. */
	:where(.shop-search) :global(.shop-card__frame:where(:not(:has(img, .shop-card__badge)))) {
		display: none;
	}
	:where(.shop-search) :global(.shop-card__badge) {
		max-inline-size: calc(100% - 2 * var(--so-space-xs));
		overflow-wrap: anywhere;
	}
	:where(.shop-search) :global(:where(.shop-card__frame:not(:has(img))) .shop-card__badge) {
		position: static !important;
		display: inline-block;
		max-inline-size: 100%;
	}
	:where(.shop-search) :global(.shop-card__vendor),
	:where(.shop-search) :global(.shop-card__title),
	:where(.shop-search) :global(.shop-price) {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}

	/* Narrow columns and larger reading sizes need room for a whole price and order button. */
	.shop-search__grid {
		container: books / inline-size;
	}
	@container books (width < 18rem) {
		:where(.shop-search__grid) > li {
			grid-column: 1 / -1;
		}
	}
</style>
