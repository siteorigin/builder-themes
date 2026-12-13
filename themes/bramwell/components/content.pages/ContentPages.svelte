<script>
	/**
	 * The strong move: an index of ruled rows. The intro sits in a start rail and the pages hang from one strong rule in
	 * the wide column as numbered rows (a figure, the title and its description, a meta column, an optional small
	 * picture, an arrow), the whole row a link. The Builder fills each row from its page unless the row has its own.
	 * The two-column layout runs the same rows in two columns under the intro.
	 *
	 * A card shows once it links somewhere and has a title. Once the cards name two categories or more, a row of filter
	 * buttons above them shows one category at a time: the cards of the others stay in the page with `so-state-off`,
	 * which the theme hides while scripts run, and the buttons wait for the page's script.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		items = [],
		showFilter = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing = false,
		class: className = ''
	} = $props();

	const text = visitorText();
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));
	// Which optional columns any row uses, so every row keeps its columns on one line.
	const hasMeta = $derived(cards.some((item) => has(item.group) || has(item.meta)));
	const hasImage = $derived(cards.some((item) => has(item.image)));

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

<!-- With no row left to show (every link cleared), the section leaves the page; the editor keeps it, to fill. -->
{#if cards.length > 0 || so_editing}
<section
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, !(has(eyebrow) || has(heading) || has(lead)) && 'page-list--bare', so_o?.root, className]}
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
		{#if filtering || cards.length > 0}
			<div class={['page-list__main', so_o?.main]}>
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
					<ul class={['page-list__grid', hasMeta && 'page-list__grid--meta', hasImage && 'page-list__grid--image', so_o?.grid]}>
						{#each items as item (item.id)}
							{#if has(item.pageLink) && has(item.title)}
								<li class={['page-list__card', so_o?.card, so_oi?.[item.id]?.card, active !== null && filterKey(item.group) !== active && 'so-state-off']}>
									<div class="page-list__body">
										<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</SoLink>
										{#if has(item.description)}<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
									</div>
									{#if has(item.group) || has(item.meta)}
										<div class={['page-list__meta', so_o?.cardMeta, so_oi?.[item.id]?.cardMeta]}>
											{#if has(item.group)}<p class="page-list__group">{item.group}</p>{/if}
											{#if has(item.meta)}<p class="page-list__detail">{@render prose(item.meta)}</p>{/if}
										</div>
									{/if}
									{#if has(item.image)}
										<div class={['page-list__thumb', so_o?.thumbnail, so_oi?.[item.id]?.thumbnail]}>
											<SoImage image={item.image} sizes="160px" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
										</div>
									{/if}
									<span class="page-list__arrow" aria-hidden="true"><SoIcon name="arrow-right" /></span>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}

	/* The Container part. Its split is how many of twelve columns the intro rail takes beside the rows, from desktop up. */
	.page-list__inner {
		--page-list-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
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
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.page-list--tone-inverse) .page-list__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.page-list__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.page-list__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__lead {
		color: inherit;
	}

	/* The rows hang from one strong rule. */
	.page-list__main {
		container-type: inline-size;
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.page-list__filter {
		margin: 0;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.page-list__filter) .so-filter__pill {
		min-width: 44px;
		min-height: max(44px, 2.5rem);
	}
	/* The full directory is readable without scripts. Only offer filters when they can change it. */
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
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: page-list-row;
	}

	/* A row: figure, title and description, meta, picture, arrow. Phone: the figure and title on one line, the rest
	   under the title. */
	.page-list__card {
		position: relative;
		display: grid;
		grid-template-columns: 2rem minmax(0, 1fr) 1.5rem;
		grid-template-areas:
			'num body arrow'
			'. meta arrow'
			'. thumb .';
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		counter-increment: page-list-row;
	}
	.page-list__card::before {
		grid-area: num;
		content: counter(page-list-row, decimal-leading-zero);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-h3-line-height);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__card::before {
		color: var(--so-color-accent);
	}
	/* Two columns are choices side by side (who you are, where you are), not a sequence: no figure, the title at the
	   row's start edge. */
	:where(.page-list--layout-two-columns) .page-list__card {
		grid-template-columns: minmax(0, 1fr) 1.5rem;
		grid-template-areas:
			'body arrow'
			'meta arrow'
			'thumb .';
	}
	:where(.page-list--layout-two-columns) .page-list__card::before {
		content: none;
	}
	/* Rows without numbers: the default rows for choices rather than a sequence, the title at the row's start edge. */
	:where(.page-list--layout-choices) .page-list__card {
		grid-template-columns: minmax(0, 1fr) 1.5rem;
		grid-template-areas:
			'body arrow'
			'meta arrow'
			'thumb .';
	}
	:where(.page-list--layout-choices) .page-list__card::before {
		content: none;
	}
	.page-list__body {
		grid-area: body;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	:where(.page-list__card) :global(.page-list__title) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-underline-offset: 0.2em;
		text-decoration-thickness: 1px;
		color: inherit;
	}
	/* The whole row follows its title's link. */
	:where(.page-list__card) :global(a.page-list__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.page-list__card) :global(a.page-list__title) {
		min-height: 44px;
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block: min(0px, (1lh - 44px) / 2);
	}
	:where(.page-list__card) :global(.page-list__title:where(:focus-visible)) {
		outline: none;
	}
	:where(.page-list__card) :global(.page-list__title:where(:focus-visible))::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	.page-list__text {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__text {
		color: inherit;
	}
	.page-list__meta {
		grid-area: meta;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
	}
	.page-list__group {
		font-weight: var(--so-text-h3-weight);
	}
	.page-list__detail {
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__detail {
		color: inherit;
	}
	.page-list__thumb {
		grid-area: thumb;
		align-self: start;
		overflow: clip;
		margin-block-start: var(--so-space-xs);
		max-width: 16rem;
	}
	:where(.page-list__thumb) :global(.page-list__image) {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--so-radius-md);
	}
	.page-list__arrow {
		grid-area: arrow;
		display: inline-flex;
		align-self: start;
		justify-content: flex-end;
		line-height: var(--so-text-h3-line-height);
		font-size: var(--so-text-h3-size);
		color: var(--so-color-muted);
	}
	:where(.page-list--tone-inverse) .page-list__arrow {
		color: var(--so-color-accent);
	}

	:where(.page-list__arrow:dir(rtl)) :global(.so-icon) {
		transform: scaleX(-1);
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) :global(a.page-list__title) {
			text-decoration: underline;
		}
		:where(.page-list__card:hover) .page-list__arrow {
			color: var(--so-color-brand);
		}
		:where(.page-list--tone-inverse .page-list__card:hover) .page-list__arrow {
			color: var(--so-color-on-inverse);
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.page-list__arrow {
			transition: color 160ms cubic-bezier(0.2, 0, 0, 1), transform 160ms cubic-bezier(0.2, 0, 0, 1);
		}
		:where(.page-list__card:hover) .page-list__arrow {
			transform: translateX(var(--so-space-2xs));
		}
		:where(.page-list__card:hover:dir(rtl)) .page-list__arrow {
			transform: translateX(calc(-1 * var(--so-space-2xs)));
		}
	}

	/* When the list is wide enough the rows spread into columns, even beside a custom heading rail. */
	@container (min-width: 36rem) {
		.page-list__card {
			grid-template-columns: 3rem minmax(0, 1fr) 1.5rem;
			grid-template-areas: 'num body arrow';
			column-gap: var(--so-space-md);
		}
		:where(.page-list__grid--meta) .page-list__card {
			grid-template-columns: 3rem minmax(0, 1fr) 10rem 1.5rem;
			grid-template-areas: 'num body meta arrow';
		}
		:where(.page-list__grid--image) .page-list__card {
			grid-template-columns: 3rem minmax(0, 1fr) 8rem 1.5rem;
			grid-template-areas: 'num body thumb arrow';
		}
		:where(.page-list__grid--meta.page-list__grid--image) .page-list__card {
			grid-template-columns: 3rem minmax(0, 1fr) 10rem 8rem 1.5rem;
			grid-template-areas: 'num body meta thumb arrow';
		}
		:where(.page-list--layout-choices) .page-list__card {
			grid-template-columns: minmax(0, 1fr) 1.5rem;
			grid-template-areas: 'body arrow';
		}
		:where(.page-list--layout-choices .page-list__grid--meta) .page-list__card {
			grid-template-columns: minmax(0, 1fr) 10rem 1.5rem;
			grid-template-areas: 'body meta arrow';
		}
		:where(.page-list--layout-choices .page-list__grid--image) .page-list__card {
			grid-template-columns: minmax(0, 1fr) 8rem 1.5rem;
			grid-template-areas: 'body thumb arrow';
		}
		:where(.page-list--layout-choices .page-list__grid--meta.page-list__grid--image) .page-list__card {
			grid-template-columns: minmax(0, 1fr) 10rem 8rem 1.5rem;
			grid-template-areas: 'body meta thumb arrow';
		}
		.page-list__thumb {
			align-self: start;
			margin-block-start: 0;
		}
	}

	/* Two columns: the same rows, two across, meta under the description and the picture beside it. */
	@container (min-width: 44rem) {
		:where(.page-list--layout-two-columns) .page-list__grid:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.page-list--layout-two-columns) .page-list__card {
			grid-template-columns: minmax(0, 1fr) 1.5rem;
			grid-template-areas:
				'body arrow'
				'meta arrow';
			column-gap: var(--so-space-md);
		}
		:where(.page-list--layout-two-columns .page-list__grid--image) .page-list__card {
			grid-template-columns: minmax(0, 1fr) 6.5rem 1.5rem;
			grid-template-areas:
				'body thumb arrow'
				'meta thumb arrow';
		}
	}

	/* From desktop the intro is a rail beside the rows, on the site's grid: the split's share of its columns, the same
	   line every other ruled section in the theme hangs its list from. */
	@media (min-width: 1024px) {
		.page-list__inner {
			--pl-columns: max(2, var(--so-grid-columns));
			--pl-span: round(max(1, min(var(--pl-columns) - 1, var(--pl-columns) * var(--page-list-split) / 12)), 1);
			--pl-line: calc(var(--pl-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--pl-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		.page-list__intro {
			grid-column: 1 / var(--pl-line);
			grid-row: 1;
		}
		.page-list__heading {
			max-width: none;
		}
		.page-list__main {
			grid-column: var(--pl-line) / -1;
			grid-row: 1;
		}
		.page-list__main:where(:only-child) {
			grid-column: 1 / -1;
		}
		/* Two columns, and a list with no intro, take the whole width, the intro above. */
		:where(.page-list--layout-two-columns) .page-list__inner,
		:where(.page-list--bare) .page-list__inner {
			display: flex;
			align-items: stretch;
		}
	}

	/* Intermediate widths can keep a small picture to the side, with a full line for the metadata. */
	@container (min-width: 26rem) and (width < 36rem) {
		:where(.page-list--layout-default .page-list__grid--image) .page-list__card {
			grid-template-columns: 2rem minmax(0, 1fr) 6rem 1.5rem;
			grid-template-areas: 'num body thumb arrow' '. meta thumb arrow';
		}
		:where(.page-list--layout-choices .page-list__grid--image, .page-list--layout-two-columns .page-list__grid--image) .page-list__card {
			grid-template-columns: minmax(0, 1fr) 6rem 1.5rem;
			grid-template-areas: 'body thumb arrow' 'meta thumb arrow';
		}
		.page-list__thumb {
			margin-block-start: 0;
		}
	}
</style>
