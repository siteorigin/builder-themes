<script>
	/**
	 * Broadsheet's collection grid, the shop's departments: the heading and an italic standfirst on the start edge, then
	 * the collections chosen (else the store's own list, up to the number set), each a numbered entry: its picture as a
	 * square-cornered plate at 3:2, its number in small caps in the masthead red, and its title in the serif, the whole
	 * entry one link to its page, named by its title. When none of them has a picture, each initial stands in a small
	 * square beside its number and title instead of an empty plate. On a phone the entries read as a contents list, the plate small at
	 * the start of each row; from tablet they stand as plates in columns, parted by space. On a desktop the heading and
	 * standfirst keep to a narrow rail at the start, as a section's front page does, and the plates fill the wide track
	 * beside it once the measure fits them (four columns keep the head above, for room); with no heading or standfirst the plates take the measure. While the store is read, or when nothing is found or it cannot be
	 * reached, it says so, with a button to try again.
	 */
	import { tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import ShopNote from '../runtime/ShopNote.svelte';
	import { collectionHref, collectionList, picture } from '../runtime/shop.svelte.js';

	let {
		heading = 'The shop, shelf by shelf',
		headingLevel = 'h2',
		lead = 'Back issues, subscriptions, and the prints and totes we make in small runs.',
		collections = [],
		count = 6,
		emptyMessage = '',
		loadingMessage = '',
		errorMessage = '',
		retryLabel = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const list = collectionList(() => ({ collections, count }));
	const found = $derived(list.value ?? []);
	const SIZES = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 40vw';
	/** No entry has a picture: the plates give way to a small square for each initial. */
	const bare = $derived(found.length > 0 && found.every((item) => !picture(item.image, SIZES)));

	/**
	 * A heading that would take more than four lines in the rail stands above the plates instead, as on a smaller
	 * screen; a short one keeps the rail. Measured on the head itself, beside the plates, when the width, the fonts, the
	 * heading or the layout change: a layout that brings the rail back leaves the width as it was, so it is measured
	 * again once the new tracks are drawn.
	 */
	let section = $state();
	function fitRail() {
		const intro = section?.querySelector('.collection-grid__intro');
		const body = section?.querySelector('.collection-grid__body');
		const title = intro?.querySelector('.collection-grid__heading');
		if (!intro || !body) return;
		intro.removeAttribute('data-stacked');
		if (!title || !section.classList.contains('collection-grid--railed')) return;
		const beside = Math.abs(intro.getBoundingClientRect().top - body.getBoundingClientRect().top) < 1;
		const line = parseFloat(getComputedStyle(title).lineHeight);
		if (beside && line > 0 && title.getBoundingClientRect().height > 4 * line + 1) intro.setAttribute('data-stacked', '');
	}
	$effect(() => {
		if (!section || typeof ResizeObserver === 'undefined') return;
		let width = -1;
		const watch = new ResizeObserver(([entry]) => {
			if (entry.contentRect.width === width) return;
			width = entry.contentRect.width;
			fitRail();
		});
		watch.observe(section);
		document.fonts?.ready.then(fitRail);
		return () => watch.disconnect();
	});
	$effect(() => {
		void heading;
		void headingLevel;
		void lead;
		void so_o?.heading;
		void variant_layout;
		tick().then(fitRail);
	});
</script>

<section
	bind:this={section}
	class={['collection-grid', 'so-section', `collection-grid--tone-${variant_tone}`, `collection-grid--layout-${variant_layout}`, bare && 'collection-grid--bare', (has(heading) || has(lead)) && variant_layout !== 'four-columns' && 'collection-grid--railed', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(heading) || has(lead)}
		<div class="collection-grid__intro">
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['collection-grid__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['collection-grid__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
	{/if}
	<div class="collection-grid__body">
		<ShopNote status={list.status} empty={!found.length} sampled={list.unreached} retry={list.retry} {loadingMessage} {emptyMessage} {errorMessage} retryLabel={has(retryLabel) ? retryLabel : ''} />
		{#if found.length}
			<ul class={['collection-grid__grid', so_o?.grid]}>
				{#each found as item (item.id)}
					{@const image = picture(item.image, SIZES)}
					<li class="collection-grid__card">
						<!-- One link for the whole row, named by its title alone; the picture is decorative. -->
						<a class={['so-card-link', 'collection-grid__link', so_o?.card]} href={collectionHref(item.handle)} aria-labelledby="{uid}-{item.id}">
							{#if image}<img class={['collection-grid__image', so_o?.cardImage]} {...image} alt="" loading="lazy" decoding="async" />{:else}<span class={['collection-grid__image', so_o?.cardImage]}><span class="collection-grid__initial" aria-hidden="true">{[...item.title.trim()][0] ?? ''}</span></span>{/if}
							<span class="collection-grid__entry">
								<span class={['collection-grid__title', so_o?.cardTitle]} id="{uid}-{item.id}">{item.title}</span>
							</span>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.collection-grid {
		counter-reset: collection-grid-entry;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.collection-grid:where(.collection-grid--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.collection-grid:where(.collection-grid--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The head: the heading on the start edge and the italic standfirst close under it, then room before the list. */
	.collection-grid__intro {
		margin-block-end: var(--so-space-2xl);
	}
	.collection-grid__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.collection-grid__lead {
		max-inline-size: var(--so-container-reading);
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.collection-grid--tone-inverse) .collection-grid__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/*
	 * On a phone, a contents list: each row a small plate at the start and the number and title beside it. From tablet,
	 * plates in columns (three, or the layout's count), the number and title under each.
	 */
	.collection-grid__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.collection-grid__card {
		counter-increment: collection-grid-entry;
		min-width: 0;
	}
	/* The entry is the link: a grid of the plate and the caption, a medium space between at every width. */
	.collection-grid__link {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		gap: var(--so-space-md);
		align-items: center;
		min-width: 0;
	}
	.collection-grid__entry {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	@media (min-width: 768px) {
		.collection-grid__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: var(--so-space-2xl) var(--so-space-lg);
		}
		.collection-grid__grid:where(.collection-grid--layout-two-columns *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.collection-grid__link {
			grid-template-columns: minmax(0, 1fr);
			align-items: start;
		}
	}
	@media (min-width: 1024px) {
		.collection-grid__grid:where(.collection-grid--layout-four-columns *) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	/*
	 * The head in a start rail beside the plates, the most space of the section between, only once the measure fits the
	 * rail, that gutter and three plates of at least 14rem with a large space between; until then the head stays above
	 * them, the same space under it.
	 */
	.collection-grid--railed {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		gap: var(--so-space-2xl);
	}
	.collection-grid__intro:where(.collection-grid--railed *) {
		flex: 1 1 18rem;
		margin-block-end: 0;
	}
	.collection-grid__body:where(.collection-grid--railed *) {
		flex: 999 1 calc(3 * 14rem + 2 * var(--so-space-lg));
		min-width: 0;
	}
	/* A heading that would run past four lines in the rail (marked by the script) keeps the head above the plates. */
	.collection-grid__intro:where([data-stacked]) {
		flex-basis: 100%;
	}

	/*
	 * When no entry has a picture, no row keeps an empty plate: each initial stands in a small square beside its number
	 * and title, at every width and in every column, the row still one link at least 44px tall.
	 */
	.collection-grid__link:where(.collection-grid--bare *) {
		grid-template-columns: var(--so-space-2xl) minmax(0, 1fr);
		align-items: center;
		min-block-size: 44px;
	}

	/*
	 * The plate: square-cornered at 3:2. Without a picture it stays a quiet frame, so the rows keep their line, with the
	 * title's initial set in it in the serif, in the quieter ink, as a mark (hidden from the link's name, which is the
	 * title alone).
	 */
	.collection-grid__image {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-surface-alt);
	}
	.collection-grid__image:where(span) {
		display: grid;
		place-items: center;
	}
	.collection-grid__image:where(.collection-grid--bare *) {
		inline-size: var(--so-space-2xl);
		aspect-ratio: 1;
	}
	.collection-grid__initial {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: var(--so-color-muted);
	}
	:where(.collection-grid--tone-inverse) .collection-grid__initial {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.collection-grid__image:where(.collection-grid--tone-muted *) {
		background-color: color-mix(in srgb, var(--so-color-text) 14%, var(--so-color-background));
	}
	.collection-grid__image:where(.collection-grid--tone-inverse *) {
		background-color: color-mix(in srgb, var(--so-color-on-inverse) 12%, var(--so-color-inverse));
	}

	/* The entry's number, a kicker in the masthead red: 01, 02, 03. */
	.collection-grid__entry::before {
		content: counter(collection-grid-entry, decimal-leading-zero);
		margin-block-end: var(--so-space-2xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-brand);
		font-variant-numeric: tabular-nums;
	}
	:where(.collection-grid--tone-inverse) .collection-grid__entry::before {
		color: var(--so-color-accent);
	}

	/* The title in the serif. The whole row is the link: hover turns the title to the masthead red, focus rings the row. */
	.collection-grid__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.collection-grid__link:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	@media (hover: hover) {
		.collection-grid__title:where(.collection-grid__link:hover *) {
			color: var(--so-color-brand);
		}
		.collection-grid__title:where(.collection-grid--tone-inverse .collection-grid__link:hover *) {
			color: var(--so-color-accent);
		}
	}
</style>
