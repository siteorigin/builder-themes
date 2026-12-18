<script>
	/**
	 * Page list: cards linking to pages of this site, in the order the author chose. Studio fills each card's
	 * title, description and picture from its page unless the card has its own. Cards that name a category get a row of
	 * pills above them that shows one category at a time.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Selected work',
		headingLevel = 'h2',
		lead = '',
		items = [],
		showImages = true,
		imageShape = 'default',
		showGroup = false,
		showFilters = true,
		showCounts = false,
		wholeCard = true,
		so_editing = false,
		so_eager = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// A card shows once it links somewhere and has a title. The grid repeats every item and skips the rest, so each
	// card takes its own item's class.
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));

	// The category filter: its pills show once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(showFilters ? filterCategories(cards, 'group') : []);
	const count = (key) => cards.filter((item) => filterKey(item.group) === key).length;
	const filtering = $derived(categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? cards.length : count(active));
	// A promoted card follows the filter. A single result uses the same wide format.
	const first = $derived(cards.find((item) => active === null || filterKey(item.group) === active));
	const promote = $derived(variant_layout === 'feature' || (shown === 1 && variant_layout !== 'rows' && variant_layout !== 'directory'));
	const mixed = $derived(showImages && cards.some((item) => has(item.image)) && cards.some((item) => !has(item.image)));
	const sizes = $derived(variant_layout === 'four-columns' ? '25vw' : variant_layout === 'two-columns' ? '50vw' : '34vw');
	// Back and Forward bring the category back as the visitor left it in that history entry (search-history.js keeps it
	// from the layout), so a visitor comparing pages goes on from where they were; a fresh visit begins at All.
	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : null;
			}
		});
	}
	// The pills wait for the page's script, so a click before it runs is never lost.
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
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, `page-list--shape-${imageShape}`, wholeCard && !so_editing && 'page-list--whole', so_o?.root, className]}
	hidden={!so_editing && !hasIntro && cards.length === 0}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['page-list__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['page-list__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="page-list__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if cards.length > 0}
			{#if filtering}
				<div class={['page-list__filter', 'so-filter', so_o?.filters]} role="group" aria-label={text().filterLabel} {@attach remember}>
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>
						<span>{text().filterAll}</span>
						{#if showCounts}<span class="page-list__count" aria-hidden="true">{cards.length}</span>{/if}
					</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>
							<span>{category.label}</span>
							{#if showCounts}<span class="page-list__count" aria-hidden="true">{count(category.key)}</span>{/if}
						</button>
					{/each}
					<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
				</div>
			{/if}
			<ul class={['page-list__grid', so_o?.grid]} data-count={shown} data-mixed={mixed || undefined}>
				{#each items as item (item.id)}
					{#if has(item.pageLink) && has(item.title)}
						<li
							class={['page-list__item', active !== null && filterKey(item.group) !== active && 'so-state-off']}
							data-featured={promote && item.id === first?.id || undefined}
						>
							<div class={['page-list__card', so_o?.card, so_oi?.[item.id]?.card]}>
								{#if showImages && has(item.image)}
									<div class={['page-list__frame', so_o?.cardFrame, so_oi?.[item.id]?.cardFrame]}>
										<SoImage
											image={item.image}
											eager={so_eager && first?.id === item.id}
											sizes={`auto, (min-width: 1024px) ${promote && item.id === first?.id ? '55vw' : sizes}, (min-width: 768px) 50vw, 100vw`}
											class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]}
										/>
									</div>
								{/if}
								<div class="page-list__copy">
									{#if showGroup && has(item.group)}
										<p class={['page-list__group', so_o?.cardGroup, so_oi?.[item.id]?.cardGroup]}>{item.group}</p>
									{/if}
									<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</SoLink>
									{#if has(item.description)}
										<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
									{/if}
								</div>
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.page-list {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		overflow-wrap: anywhere;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.page-list:where(.page-list--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.page-list:where(.page-list--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.page-list__inner {
		container: pages / inline-size;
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
		max-width: var(--so-container-reading);
	}
	.page-list__eyebrow,
	.page-list__group {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.page-list--tone-inverse) .page-list__eyebrow,
	:where(.page-list--tone-inverse) .page-list__group {
		color: var(--so-color-accent);
	}
	.page-list__heading {
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.page-list__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__lead {
		color: var(--so-color-on-inverse);
	}

	.page-list__filter {
		display: flex;
		flex-wrap: wrap;
		margin-block-end: 0;
	}
	:where(.page-list__filter) .so-filter__pill {
		gap: var(--so-space-xs);
		min-height: 44px;
	}
	.page-list__count {
		font-variant-numeric: tabular-nums;
		font-size: 0.875em;
	}
	:where(:global(:root:not(.so-js))) .page-list__filter {
		display: none;
	}
	@media print {
		.page-list__filter {
			display: none;
		}
	}

	.page-list__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.page-list__item {
		min-width: 0;
	}
	.page-list__card {
		position: relative;
		isolation: isolate;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		height: 100%;
	}
	.page-list__frame {
		overflow: hidden;
		min-width: 0;
		border-radius: var(--so-radius-picture, var(--so-radius-md));
	}
	:where(.page-list__frame) :global(.page-list__image) {
		display: block;
		width: 100%;
		aspect-ratio: 4/3;
		object-fit: cover;
	}
	:where(.page-list--shape-square .page-list__frame) :global(.page-list__image) {
		aspect-ratio: 1;
	}
	:where(.page-list--shape-portrait .page-list__frame) :global(.page-list__image) {
		aspect-ratio: 4/5;
	}
	:where(.page-list--shape-wide .page-list__frame) :global(.page-list__image) {
		aspect-ratio: 16/9;
	}
	.page-list__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.page-list__copy:where(:only-child) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		padding-block-start: var(--so-space-xs);
	}
	:where(.page-list__card) :global(.page-list__title) {
		display: block;
		align-content: center;
		min-height: 44px;
		max-width: 100%;
		padding-block: var(--so-space-xs);
		padding-inline-end: calc(var(--so-space-xs) + 1em);
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.page-list__text {
		max-width: 36em;
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__text {
		color: var(--so-color-on-inverse);
	}

	/* One tab stop with the title as its name. The pseudo-element
	   extends that same link over the picture and summary. */
	:where(.page-list--whole .page-list__card) :global(a.page-list__title)::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: heavier than the theme's own hover of a plain link (.so-plain-link:hover), whose underline a heading leaves out (REVIEW.md D12) */
		:where(.page-list__card) :global(a.page-list__title:hover) {
			color: var(--so-color-brand);
			text-decoration: none;
		}
		/* design-lint-allow selector-weight: as heavy as the rule above, which it answers on a dark section */
		:where(.page-list--tone-inverse .page-list__card) :global(a.page-list__title:hover) {
			color: var(--so-color-accent);
		}
	}
	/* The arrow is a box of its own, so the hover underline stays on the
	   words. It counts no width, so it keeps to the last word's line,
	   and draws in the room the title keeps at its end. */
	:where(.page-list__card) :global(.page-list__title)::after {
		content: '→' / '';
		display: inline-block;
		contain: inline-size;
		white-space: nowrap;
		text-indent: var(--so-space-xs);
		font-size: 0.9em;
		font-family: var(--so-text-body-family);
		font-weight: var(--so-text-body-weight);
	}
	:where(.page-list__card) :global(.page-list__title:where(:dir(rtl)))::after {
		content: '←' / '';
	}

	/* A wide first page, with the rest in pairs. Place each matching
	   title beside its own picture. A missing picture leaves no track. */
	.page-list__item:where([data-featured]) {
		grid-column: 1 / -1;
	}
	:where([data-featured] .page-list__card) :global(.page-list__title) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.page-list--layout-rows, .page-list--layout-directory) .page-list__grid {
		gap: 0;
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.page-list--layout-rows, .page-list--layout-directory) .page-list__card {
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.page-list--layout-rows, .page-list--layout-directory) .page-list__copy {
		border: 0;
		padding: 0;
	}
	@container pages (min-width: 34rem) {
		:where(.page-list--layout-rows, .page-list--layout-directory) .page-list__card:where(:has(.page-list__frame)) {
			display: grid;
			grid-template-columns: minmax(0, 22%) minmax(0, 1fr);
			align-items: center;
			gap: var(--so-space-xl);
		}
	}
	@container pages (min-width: 40rem) {
		:where(.page-list--layout-default, .page-list--layout-feature, .page-list--layout-four-columns, .page-list--layout-two-columns) .page-list__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* A text-only neighbour takes up the same height as a photograph.
		   Let its title take the larger cut on the ruled sheet. */
		:where(.page-list:not(.page-list--layout-rows, .page-list--layout-directory) [data-mixed] .page-list__copy:only-child) :global(.page-list__title) {
			font-size: clamp(var(--so-text-h3-size), 3cqi, var(--so-text-h2-size));
			text-wrap: balance;
		}
		:where([data-featured]) .page-list__card:where(:has(.page-list__frame)) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			align-items: center;
			gap: var(--so-space-xl);
		}
	}
	@container pages (min-width: 58rem) {
		.page-list__lead {
			margin-block-start: var(--so-space-md);
		}
		:where(.page-list--layout-default) .page-list__grid:where(:not([data-count="2"])) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.page-list--layout-four-columns) .page-list__grid:where(:not([data-count="2"])) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.page-list--layout-four-columns) .page-list__grid:where([data-count="3"]) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.page-list--layout-directory) .page-list__copy {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			align-items: baseline;
			column-gap: var(--so-space-xl);
		}
		:where(.page-list--layout-directory .page-list__copy:not(:has(.page-list__text))) :global(.page-list__title) {
			grid-column: 1 / -1;
		}
		:where(.page-list--layout-directory) .page-list__group {
			grid-column: 1 / -1;
		}
	}
</style>
