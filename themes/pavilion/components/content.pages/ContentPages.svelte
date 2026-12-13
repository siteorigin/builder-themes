<script>
	/**
	 * Follow the chosen pages in the owner's order. A card shows only with both a link and a
	 * title. The Builder fills the words and picture from that page unless the owner overrides
	 * them here. Count the cards currently shown when sharing the last row of the board.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Find what you need',
		headingLevel = 'h2',
		lead = '',
		filterGroups = true,
		allLabel = '',
		imageShape = 'landscape',
		variant_details = 'summaries',
		so_eager = false,
		so_editing,
		items = [],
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
	// Leave no heading pointing at a list of pages that have all been cleared.
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));

	// The category filter, shown once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(filterGroups && categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
	const hasIntro = $derived(has(heading) || has(lead) || has(eyebrow));
	const visible = $derived(active === null ? cards : cards.filter((item) => filterKey(item.group) === active));
	const shown = $derived(visible.length);
	const last = $derived(visible.at(-1)?.id);
	const tiles = $derived(variant_layout === 'tiles');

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

{#if cards.length || so_editing}
<section
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, `page-list--pictures-${imageShape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['page-list__inner', so_o?.container]}>
		{#if hasIntro}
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
				<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{has(allLabel) ? allLabel : text().filterAll}</button>
				{#each categories as category (category.key)}
					<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
				{/each}
				<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
			</div>
		{/if}
		{#if cards.length > 0}
			<ul class={['page-list__cards', shown === 1 && 'page-list__cards--single', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if has(item.pageLink) && has(item.title)}
						{@const picture = imageShape !== 'none' && has(item.image)}
						{@const index = visible.indexOf(item)}
						<li
							class={[
								'page-list__card',
								picture && 'page-list__card--picture',
								index < 0 && 'so-state-off',
								item.id === last && shown % 2 === 1 && 'page-list__card--odd',
								tiles && shown % 3 === 2 && index >= shown - 2 && 'page-list__card--half',
								tiles && shown % 3 === 1 && shown > 1 && index >= shown - 4 && 'page-list__card--half',
								so_o?.card,
								so_oi?.[item.id]?.card
							]}
						>
							{#if picture}
								<div class={['page-list__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
									<SoImage
										image={item.image}
										eager={so_eager && index === 0}
										sizes={tiles ? '(min-width: 900px) 38vw, 100vw' : '160px'}
										class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]}
									/>
								</div>
							{/if}
							<SoLink
								data-so-text={so_text?.('items.title', item.id)}
								link={item.pageLink}
								appearance="plain"
								class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</SoLink
							>
							{#if variant_details === 'summaries' && has(item.description)}
								<div class="page-list__summary">
									<p data-so-text={so_text?.('items.description', item.id)} class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.page-list--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.page-list--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.page-list--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	:where(.page-list) {
		--page-list-rule: var(--so-color-border);
		--page-list-panel: var(--so-color-surface);
	}
	:where(.page-list--tone-inverse) {
		--page-list-rule: color-mix(in srgb, var(--so-color-on-inverse) 23%, var(--so-color-inverse));
		--page-list-panel: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}
	.page-list {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.page-list__inner {
		--page-thumbnail: 7;
		container-type: inline-size;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.page-list__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.page-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-brand);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.page-list--tone-inverse) .page-list__eyebrow {
		color: var(--so-color-accent);
	}
	.page-list__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.page-list__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	.page-list__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	:where(.page-list--tone-inverse) .page-list__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}
	.page-list__filter {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin-block-end: calc(var(--so-space-xl) * -1 + var(--so-space-lg));
	}

	:where(:global(:root:not(.so-js))) .page-list__filter {
		display: none;
	}

	/* The ruled panel: one hairline round the list, one between rows. */
	.page-list__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1px;
		overflow: hidden;
		border: 1px solid var(--page-list-rule);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--page-list-rule);
	}
	.page-list__card {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
		align-content: center;
		align-items: start;
		min-height: 4.5rem;
		padding: var(--so-space-md);
		background: var(--page-list-panel);
	}
	.page-list__card:where(.page-list__card--picture) {
		grid-template-columns: min(calc(var(--page-thumbnail) * 1rem), 28%) minmax(0, 1fr) auto;
	}
	/* The row's arrow, and the title's own link stretched over the whole row. */
	.page-list__card::after {
		content: '→';
		content: '→' / '';
		grid-column: -2;
		grid-row: 1 / span 2;
		align-self: center;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h2-weight);
	}
	.page-list__card:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	:where(.page-list__cards) :global(.page-list__title) {
		grid-column: 1;
		grid-row: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration: none;
		/* The link's own box is a full 44px target; the negative margin gives the room back to the row. */
		--page-reach: max(0px, (44px - 1lh) / 2);
		min-height: 44px;
		padding-block: var(--page-reach);
		margin-block: calc(-1 * var(--page-reach));
	}
	:where(.page-list__cards) :global(.page-list__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.page-list__card--picture) :global(.page-list__title) {
		grid-column: 2;
	}
	.page-list__summary {
		grid-column: 1;
		grid-row: 2;
	}
	.page-list__text {
		max-width: 38em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.page-list__card--picture) .page-list__summary {
		grid-column: 2;
	}
	:where(.page-list--tone-default, .page-list--tone-muted) .page-list__text {
		color: var(--so-color-muted);
	}
	.page-list__frame {
		grid-column: 1;
		grid-row: 1 / span 2;
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		overflow: hidden;
		width: 100%;
		min-width: 0;
		aspect-ratio: 4 / 3;
		border-radius: var(--so-radius-sm);
	}
	:where(.page-list--pictures-square) .page-list__frame {
		aspect-ratio: 1;
	}
	:where(.page-list--pictures-wide) .page-list__frame {
		aspect-ratio: 16 / 9;
	}
	:where(.page-list__frame) :global(.page-list__image) {
		contain: size;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.page-list__card:where(:has(:global(a:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -5px;
	}
	:where(.page-list__card:has(:global(a:focus-visible))) :global(.page-list__title:where(:focus-visible)) {
		outline: none;
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) :global(.page-list__title) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@container (min-width: 42rem) {
		.page-list__card {
			padding: var(--so-space-lg);
		}
		:where(.page-list--layout-two-columns, .page-list--layout-tiles) .page-list__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.page-list__card--odd {
			grid-column: 1 / -1;
		}
	}
	/* Tiles carry the picture above the title. A short last row uses pairs so the board
	   stays filled when a category filter takes entries out. */
	:where(.page-list--layout-tiles) .page-list__card {
		grid-template-columns: minmax(0, 1fr) auto;
		align-content: start;
	}
	:where(.page-list--layout-tiles) .page-list__frame {
		grid-column: 1 / -1;
		grid-row: 1;
		margin-block-end: var(--so-space-md);
	}
	:where(.page-list--layout-tiles) :global(.page-list__title) {
		grid-column: 1;
		grid-row: 2;
		font-size: var(--so-text-h3-size);
	}
	:where(.page-list--layout-tiles) .page-list__summary {
		grid-column: 1;
		grid-row: 3;
	}
	:where(.page-list--layout-tiles) .page-list__card::after {
		grid-row: 2;
	}
	:where(.page-list--layout-tiles) .page-list__cards--single {
		max-width: var(--so-container-reading);
	}
	@container (min-width: 57rem) {
		:where(.page-list--layout-tiles) .page-list__cards {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.page-list--layout-tiles) .page-list__card {
			grid-column: span 2;
		}
		:where(.page-list--layout-tiles) .page-list__card--half {
			grid-column: span 3;
		}
		:where(.page-list--layout-tiles .page-list__cards--single) .page-list__card {
			grid-column: 1 / -1;
		}
	}
	@media print {
		.page-list__filter {
			display: none;
		}
		.page-list__cards {
			display: block;
		}
		.page-list__card:where(:not(:first-child)) {
			border-block-start: 1px solid var(--page-list-rule);
		}
	}
</style>
