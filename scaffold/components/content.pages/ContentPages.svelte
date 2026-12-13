<script>
	/**
	 * Page list, plain: an eyebrow, a heading and supporting copy, then a card for each page of this site the author
	 * chose, in their order: its picture, its title as the link and its description. The Builder fills each card from its
	 * page unless the card has its own. Its options (tone, three or two columns) are modifier classes for the theme to
	 * design. It keeps the contract and carries no design: redesign it in the theme's own language.
	 *
	 * A card shows once it links somewhere and has a title. Once the cards name two categories or more, a row of filter
	 * buttons above them shows one category at a time: the cards of the others stay in the page with `so-state-off`,
	 * which the theme hides while scripts run, and the buttons wait for the page's script.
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
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));

	// The category filter, shown once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(showFilters ? filterCategories(cards, 'group') : []);
	const count = (key) => cards.filter((item) => filterKey(item.group) === key).length;
	const filtering = $derived(categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? cards.length : count(active));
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
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, `page-list--shape-${imageShape}`, wholeCard && !so_editing && 'page-list--whole', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['page-list__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['page-list__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="page-list__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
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
		{#if cards.length > 0}
			<ul class={['page-list__cards', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if has(item.pageLink) && has(item.title)}
						<li class={['page-list__card', so_o?.card, so_oi?.[item.id]?.card, active !== null && filterKey(item.group) !== active && 'so-state-off']}>
							{#if showImages && has(item.image)}
								<div class={['page-list__frame', so_o?.cardFrame, so_oi?.[item.id]?.cardFrame]}>
									<SoImage image={item.image} sizes="auto, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								</div>
							{/if}
							{#if showGroup && has(item.group)}<p class={['page-list__group', so_o?.cardGroup, so_oi?.[item.id]?.cardGroup]}>{item.group}</p>{/if}
							<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</SoLink>
							{#if has(item.description)}<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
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
</style>
