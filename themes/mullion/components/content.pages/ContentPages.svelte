<script>
	/**
	 * Page list: the work index. Each page of the site is a picture in a fixed 3:2 slot with a caption under it: the
	 * title as the link, its description as a quiet line beneath, with no card around either. The whole entry is the click
	 * (the title's link stretches over it) and hover darkens the picture a step. Three columns from desktop,
	 * two in the smaller grid. A longer directory can run down the page in ruled rows.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		items = [],
		showFilters = true,
		showPictures = true,
		imageFit = 'cover',
		showDescriptions = true,
		so_editing,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_eager = false,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	const sizes = $derived(
		variant_layout === 'rows' ? 'auto, 160px'
			: variant_layout === 'two-columns' ? 'auto, (min-width: 768px) 50vw, 100vw'
				: 'auto, (min-width: 1024px) 34vw, (min-width: 768px) 50vw, 100vw'
	);
	const text = visitorText();
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));

	// The category filter, shown once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(showFilters && categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
	const opening = $derived(so_eager && cards.find((item) => has(item.image) && (active === null || filterKey(item.group) === active)));
	const shown = $derived(active === null ? cards.length : cards.filter((item) => filterKey(item.group) === active).length);
	// Back and Forward bring the category back as the visitor left it in that history entry; a fresh visit begins at All.
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : null;
			}
		});
	}
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, imageFit === 'contain' && 'page-list--whole', so_editing && 'page-list--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['page-list__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['page-list__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['page-list__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if filtering}
			<div class={['page-list__filter', 'so-filter', so_o?.filters]} role="group" aria-label={text().filterLabel} {@attach remember}>
				<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
				{#each categories as category (category.key)}
					<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
				{/each}
				<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
			</div>
		{/if}
		{#if cards.length > 0}
			<ul role="list" class={['page-list__cards', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if has(item.pageLink) && has(item.title)}
						<li class={['page-list__card', so_o?.card, so_oi?.[item.id]?.card, active !== null && filterKey(item.group) !== active && 'so-state-off']}>
							{#if showPictures && has(item.image)}
								{@const width = item === opening ? sizes.replace(/^auto, /, '') : sizes}
								<div class="page-list__frame">
									<SoImage image={item.image} eager={item === opening} sizes={imageFit === 'contain' ? width : cropped(item.image, 3 / 2, width)} class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								</div>
							{/if}
							<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</SoLink>
							{#if showDescriptions && has(item.description)}<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.page-list {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--page-list-quiet: var(--so-color-muted);
		--page-list-line: var(--so-color-border);
		--page-list-rule: var(--so-color-text);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.page-list:where(.page-list--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.page-list:where(.page-list--tone-inverse) {
		--page-list-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--page-list-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--page-list-rule: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.page-list:where(:not(.page-list--editing):not(:has(.page-list__intro, .page-list__card))) {
		display: none;
	}
	.page-list__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.page-list__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.page-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--page-list-quiet);
	}
	.page-list__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.page-list__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--page-list-quiet);
	}

	.page-list__filter {
		display: flex;
		margin-block-end: 0;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
	}
	.page-list__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
	}
	/* An entry is a picture with a caption under it: the title is the link, the description the quiet line beneath.
	   The title's link stretches over the whole entry, so the picture is part of the click. */
	.page-list__card {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.page-list__frame {
		min-width: 0;
		overflow: clip;
		margin-block-end: var(--so-space-xs);
	}
	:where(.page-list__card) :global(.page-list__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		object-fit: cover;
		object-position: 50% 30%;
	}
	:where(.page-list--whole) :global(.page-list__image) {
		object-fit: contain;
		object-position: left center;
		background-color: var(--so-color-mat, var(--so-color-surface-alt));
	}
	:where(.page-list--whole:dir(rtl)) :global(.page-list__image) {
		object-position: right center;
	}
	:where(.page-list__card) :global(.page-list__title) {
		align-self: flex-start;
		display: inline-flex;
		align-items: center;
		min-width: min(44px, 100%);
		min-height: 44px;
		max-width: 100%;
		margin-block: 0 calc(-1 * var(--so-space-xs));
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.page-list__card) :global(.page-list__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.page-list__card) :global(.page-list__title:where(:last-child)) {
		margin-block-end: 0;
	}
	:where(.page-list__card) :global(.page-list__title:where(:focus-visible)) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.page-list__text {
		max-width: 32em;
		color: var(--page-list-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) :global(.page-list__title) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
		:where(.page-list__card) :global(.page-list__image) {
			transition: filter 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		:where(.page-list__card:hover) :global(.page-list__image) {
			filter: brightness(0.92);
		}
	}

	@media (min-width: 768px) {
		.page-list__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		:where(.page-list--layout-default) .page-list__cards {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* In a directory the picture is a small reference at the reading edge. The title
	   and description keep the whole row when a page has no picture. */
	:where(.page-list--layout-rows) .page-list__cards {
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		border-block-start: 1px solid var(--page-list-rule);
	}
	:where(.page-list--layout-rows) .page-list__card {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--page-list-line);
	}
	:where(.page-list--layout-rows .page-list__cards:has(.page-list__frame)) .page-list__card {
		display: grid;
		grid-template-columns: min(28%, 10rem) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-content: start;
	}
	:where(.page-list--layout-rows) .page-list__frame {
		grid-row: 1 / span 2;
		align-self: start;
		margin-block-end: 0;
	}
	:where(.page-list--layout-rows .page-list__cards:has(.page-list__frame)) :global(.page-list__title),
	:where(.page-list--layout-rows .page-list__cards:has(.page-list__frame)) .page-list__text {
		grid-column: 2;
	}
	@media (min-width: 768px) {
		:where(.page-list--layout-rows .page-list__cards:not(:has(.page-list__frame))) .page-list__card {
			display: grid;
			grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
			column-gap: var(--so-space-md);
			align-items: baseline;
		}
		:where(.page-list--layout-rows .page-list__cards:not(:has(.page-list__frame))) :global(.page-list__title) {
			align-self: baseline;
			margin-block-end: 0;
		}
	}
</style>
