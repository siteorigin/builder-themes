<script>
	/**
	 * A ruled index of pages, like the contents of a menu: each entry's title (the link, which covers its whole row), a
	 * short description and an optional small 4:3 picture on a paper mat, between dotted rules. The Builder fills each
	 * entry from its page unless the entry has its own. The numbered index can leave the pictures and descriptions off for a compact contents page.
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
		showFilter = true,
		showPictures = true,
		showDescriptions = true,
		so_editing,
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
	const cards = $derived((items ?? []).filter((item) => has(item.pageLink) && has(item.title)));

	// The category filter, shown once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(showFilter && categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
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
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, so_o?.root, className]}
	hidden={!so_editing && !hasIntro && !cards.length}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['page-list__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['page-list__intro', so_o?.intro]}>
				<div class={['page-list__opening', has(lead) && (has(eyebrow) || has(heading)) && 'page-list__opening--paired', so_o?.opening]}>
					{#if has(eyebrow) || has(heading)}
						<div class={['page-list__titles', so_o?.titleColumn]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['page-list__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['page-list__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
						</div>
					{/if}
					{#if has(lead)}
						<div class={['page-list__note', so_o?.leadColumn]}>
							<p data-so-text={so_text?.('lead')} class={['page-list__lead', so_o?.lead]}>{lead}</p>
						</div>
					{/if}
				</div>
			</div>
		{/if}
		{#if filtering}
			<div class="page-list__filter so-filter" role="group" aria-label={text().filterLabel} {@attach remember}>
				<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
				{#each categories as category (category.key)}
					<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
				{/each}
				<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
			</div>
		{/if}
		{#if cards.length > 0}
			<ul class={['page-list__cards', so_o?.grid]}>
				{#each items ?? [] as item (item.id)}
					{#if has(item.pageLink) && has(item.title)}
						<li class={[
							'page-list__card',
							showPictures && has(item.image) && 'page-list__card--picture',
							so_o?.card, so_oi?.[item.id]?.card,
							active !== null && filterKey(item.group) !== active && 'so-state-off'
						]}>
							{#if showPictures && has(item.image)}
								<div class={['page-list__mat', so_o?.mat, so_oi?.[item.id]?.mat]}>
									<div class="page-list__crop">
										<SoImage image={item.image} sizes="auto, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
									</div>
								</div>
							{/if}
							<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</SoLink>
							{#if showDescriptions && has(item.description)}
								<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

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
	.page-list {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.page-list__inner {
		container-type: inline-size;
		--page-list-rule: color-mix(in srgb, currentColor 40%, transparent);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The head: the heading and its note, unruled (the masthead rule is kept for a page's key heads). */
	.page-list__intro {
		display: grid;
		row-gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	/* The titles and the note: stacked, one space between every line (the intro's own), and side by side from desktop up,
	   the titles their share of what the gutter leaves. */
	.page-list__opening {
		--pages-heading-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: inherit;
	}
	.page-list__titles {
		display: flex;
		flex-direction: column;
		row-gap: inherit;
		min-inline-size: 0;
	}
	.page-list__note {
		min-inline-size: 0;
	}
	.page-list__eyebrow {
		margin: 0;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.page-list__heading {
		max-inline-size: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.page-list__lead {
		max-inline-size: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: color-mix(in srgb, currentColor 82%, transparent);
		text-wrap: balance;
	}
	:where(.page-list--tone-default, .page-list--tone-muted) .page-list__lead {
		color: var(--so-color-muted);
	}
	@media (min-width: 1024px) {
		.page-list__opening:where(.page-list__opening--paired) {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--pages-heading-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.page-list__opening--paired) .page-list__note {
			grid-column: 2;
			align-self: end;
		}
		.page-list__lead {
			margin-block-start: 0;
		}
		/* Beside a taller note the eyebrow and heading share the room it adds; one alone keeps a small space under it. */
		:where(.page-list__opening--paired .page-list__titles) > * {
			flex: 1 0 auto;
		}
		:where(.page-list__opening--paired) .page-list__titles:where(:has(> :only-child)) {
			padding-block-end: var(--so-space-xs);
		}
	}
	.page-list__intro:where(:last-child) {
		margin-block-end: 0;
	}
	.page-list__filter {
		display: none;
		margin-block-end: var(--so-space-lg);
	}
	@media screen {
		:global(:where(.so-js)) .page-list__filter {
			display: flex;
		}
	}
	:where(.page-list__filter) :global(.so-filter__pill) {
		min-block-size: max(44px, 2.75rem);
		white-space: normal;
		overflow-wrap: anywhere;
	}

	/* The index: a dotted rule over every entry, closed by one under the last. */
	.page-list__cards {
		counter-reset: entry;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-2xl);
	}
	.page-list__card {
		counter-increment: entry;
		break-inside: avoid;
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
		align-items: center;
		padding-block: var(--so-space-md);
		border-block-start: 1px dotted var(--page-list-rule);
	}
	.page-list__card--picture {
		grid-template-columns: min(26%, 7rem) minmax(0, 1fr) auto;
	}
	.page-list__card::after {
		content: '→';
		content: '→' / '';
		grid-column: -2 / -1;
		grid-row: 1 / span 2;
		align-self: center;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: var(--so-text-h3-size);
		line-height: 1;
	}
	.page-list__card:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}
	:where(.page-list__card) > :global(.page-list__title),
	:where(.page-list__card) > .page-list__text {
		grid-column: 1;
	}
	:where(.page-list__card--picture) > :global(.page-list__title),
	:where(.page-list__card--picture) > .page-list__text {
		grid-column: 2;
	}
	.page-list__mat {
		grid-column: 1;
		grid-row: 1 / span 2;
		min-inline-size: 0;
		padding: min(var(--so-space-2xs), var(--so-space-mat, var(--so-space-2xs)));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
	}
	:where(.page-list--tone-inverse) .page-list__mat {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.page-list__card) > :global(.page-list__title) {
		grid-row: 1;
		align-self: end;
		min-inline-size: min(100%, 2.75rem);
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		justify-self: start;
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration: none;
	}
	.page-list__crop {
		overflow: hidden;
	}
	:where(.page-list__crop) :global(.page-list__image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	/* The title's link covers the whole row. */
	:where(.page-list__card) > :global(.page-list__title::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	.page-list__text {
		grid-row: 2;
		align-self: start;
		max-inline-size: 34em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		color: color-mix(in srgb, currentColor 84%, transparent);
	}
	:where(.page-list--tone-default, .page-list--tone-muted) .page-list__text {
		color: var(--so-color-muted);
	}
	.page-list__cards:where(:has(.page-list__card:not(.so-state-off)))::after {
		content: '';
		grid-column: 1 / -1;
		border-block-start: 1px dotted var(--page-list-rule);
	}

	@media (hover: hover) {
		:where(.page-list__card:hover) > :global(.page-list__title) {
			color: var(--so-surface-ink, var(--so-color-brand));
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.2em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.page-list__card) > :global(.page-list__title) {
			transition: color 160ms ease;
		}
	}

	/* One list, wide: title, description and (when it has one) a picture side by side on one line. */
	@media (min-width: 768px) {
		:where(.page-list--layout-default) .page-list__card {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr) auto;
			column-gap: var(--so-space-lg);
			padding-block: var(--so-space-lg);
		}
		:where(.page-list--layout-default) .page-list__card--picture {
			grid-template-columns: clamp(6rem, 12vw, 8.5rem) minmax(0, 5fr) minmax(0, 6fr) auto;
		}
		:where(.page-list--layout-default .page-list__card) > :global(.page-list__title) {
			grid-column: 1;
			grid-row: 1 / span 2;
			align-self: center;
		}
		:where(.page-list--layout-default .page-list__card) > .page-list__text {
			grid-column: 2;
			grid-row: 1 / span 2;
			align-self: center;
		}
		:where(.page-list--layout-default .page-list__card--picture) > :global(.page-list__title) {
			grid-column: 2;
		}
		:where(.page-list--layout-default .page-list__card--picture) > .page-list__text {
			grid-column: 3;
		}
		:where(.page-list--layout-default) .page-list__card::after {
			grid-row: 1 / span 2;
		}
		.page-list__text {
			font-size: var(--so-text-small-size);
		}
	}
	:where(.page-list__card:not(:has(.page-list__text))) > :global(.page-list__title) {
		align-self: center;
		grid-row: 1 / span 2;
		grid-column-end: -2;
	}
	:where(.page-list--layout-index) .page-list__card {
		padding-block: var(--so-space-xs);
	}
	:where(.page-list--layout-index .page-list__card) > :global(.page-list__title)::before {
		content: counter(entry, decimal-leading-zero) / '';
		flex: none;
		min-inline-size: 1.35rem;
		margin-inline-end: var(--so-space-md);
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-small-size);
		font-variant-numeric: lining-nums tabular-nums;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.page-list--layout-index) .page-list__text {
		margin-inline-start: calc(1.35rem + var(--so-space-md));
		margin-block-end: var(--so-space-xs);
	}
	/* A thumbnail leaves little room for prose on a phone. Give the description the full line below the title. */
	@container (max-width: 24rem) {
		.page-list__card--picture {
			column-gap: var(--so-space-sm);
			row-gap: var(--so-space-sm);
		}
		.page-list__card--picture::after,
		:where(.page-list__card--picture) .page-list__mat,
		:where(.page-list__card--picture) > :global(.page-list__title) {
			grid-row: 1;
			align-self: center;
		}
		:where(.page-list__card--picture) .page-list__text {
			grid-column: 1 / -1;
			margin-inline-start: 0;
		}
	}
	/* Two columns: the list flows into two from desktop up. */
	@media (min-width: 1024px) {
		:where(.page-list--layout-two-columns, .page-list--layout-index) .page-list__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.page-list--layout-two-columns, .page-list--layout-index) .page-list__cards::after {
			grid-column: 1 / -1;
		}
	}
</style>
