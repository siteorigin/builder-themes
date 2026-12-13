<script>
	/**
	 * Selected pages, in the owner's order. Each link takes its name from the title alone,
	 * even when the card includes a photograph and a long description. The Builder fills
	 * the blanks from the page. A named external destination works too.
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
		allowFiltering = true,
		allLabel = '',
		showImages = true,
		showGroups = true,
		showDescriptions = true,
		imageShape = 'landscape',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	// With no section heading, keep its level for the items. Reserve Heading 1 for the page title.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) || headingLevel === 'h1' ? 1 : 0), 6)}`);
	const text = visitorText();
	const all = $derived(has(allLabel) ? allLabel : text().filterAll);
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));

	// The category filter, shown once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(allowFiltering && categories.length > 1);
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

{#if cards.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, so_o?.root, className]}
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
				{#if categories.length <= 8}
					<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{all}</button>
					{#each categories as category (category.key)}
						<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
					{/each}
				{:else}
					<select class="page-list__select" aria-label={text().filterLabel} value={active ?? ''} disabled={!ready} onchange={(event) => (chosen = event.currentTarget.value || null)}>
						<option value="">{all}</option>
						{#each categories as category (category.key)}<option value={category.key}>{category.label}</option>{/each}
					</select>
				{/if}
				<p class="so-visually-hidden" role="status">{fill(shown === 1 ? text().filterOne : text().filterMany, { count: shown })}</p>
			</div>
		{/if}
		{#if cards.length > 0}
			<ul class={['page-list__cards', so_o?.grid]} data-count={shown}>
				{#each items as item (item.id)}
					{#if cards.includes(item)}
						<li class={['page-list__entry', active !== null && filterKey(item.group) !== active && 'so-state-off']}>
							<SoLink card="div" link={item.pageLink} class="page-list__target" aria-labelledby={uid + '-' + item.id}>
								<div class={['page-list__card', variant_layout !== 'directory' && 'so-surface', so_o?.card, so_oi?.[item.id]?.card]}>
									{#if showImages && has(item.image)}
										<div data-shape={imageShape} class={['page-list__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
											<SoImage image={item.image} sizes="auto, (min-width: 768px) 50vw, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
										</div>
									{/if}
									<div class={['page-list__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
										{#if showGroups && has(item.group)}
											<p class={['page-list__group', so_o?.cardGroup, so_oi?.[item.id]?.cardGroup]} data-so-text={so_text?.('items.group', item.id)}>{item.group}</p>
										{/if}
										<svelte:element this={itemHeading} id={uid + '-' + item.id} class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
										{#if showDescriptions && has(item.description)}
											<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
										{/if}
									</div>
								</div>
							</SoLink>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	.page-list {
		/* The ring sits outside the card. Take its colour here, before a light card resets the surface ink. */
		--page-list-ring: var(--so-surface-ink, var(--so-color-focus));
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.page-list:where(.page-list--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.page-list:where(.page-list--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.page-list__inner {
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
	:where(.page-list--tone-inverse.page-list--layout-directory) .page-list__group {
		color: var(--so-color-accent);
	}
	.page-list__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.page-list__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}

	.page-list__filter {
		display: flex;
		flex-wrap: wrap;
		margin-block-end: 0;
	}
	:where(:global(:root:not(.so-js))) .page-list__filter {
		display: none;
	}
	:where(.page-list__filter) :global(.so-filter__pill) {
		overflow-wrap: anywhere;
		white-space: normal;
	}

	.page-list__select {
		max-inline-size: 100%;
		min-height: 44px;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		font: inherit;
		color: var(--so-color-text);
		background: var(--so-color-surface);
	}

	/* A single match makes a wide card. The two-column setting and four results both make pairs. */
	.page-list__cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(17rem, 26%)), 1fr));
		gap: var(--so-space-lg);
	}
	:where(.page-list--layout-two-columns) .page-list__cards,
	.page-list__cards:where([data-count='4']) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(17rem, 38%)), 1fr));
	}
	.page-list__entry {
		min-width: 0;
		container-type: inline-size;
	}
	:global(.page-list__target) {
		display: block;
		height: 100%;
		border-radius: var(--so-radius-md);
	}
	:global(.page-list__target:where(:focus-visible)) {
		outline: 2px solid var(--page-list-ring);
		outline-offset: 3px;
	}
	.page-list__card {
		display: flex;
		flex-direction: column;
		justify-content: center;
		height: 100%;
		min-width: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
	}
	.page-list__frame {
		flex: none;
		min-width: 0;
		overflow: hidden;
		border-start-start-radius: inherit;
		border-start-end-radius: inherit;
	}
	:where(.page-list__frame) :global(.page-list__image) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.page-list__frame[data-shape='wide']) :global(.page-list__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.page-list__frame[data-shape='square']) :global(.page-list__image) {
		aspect-ratio: 1;
	}
	.page-list__body {
		display: flex;
		flex: 1;
		flex-direction: column;
		justify-content: center;
		min-width: 0;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg);
	}
	.page-list__body:where(.page-list__frame + *) {
		justify-content: start;
	}
	.page-list__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		max-width: 22em;
		text-decoration: underline 1px;
		text-decoration-color: color-mix(in srgb, currentColor 38%, transparent);
		text-underline-offset: 0.18em;
	}
	.page-list__text {
		max-width: 27em;
		color: var(--so-color-muted);
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) .page-list__title {
			text-decoration-color: currentColor;
			text-decoration-thickness: 2px;
		}
	}
	@container (min-width: 52rem) {
		:where(.page-list__cards[data-count='1']) .page-list__card {
			flex-direction: row;
		}
		:where(.page-list__cards[data-count='1']) .page-list__frame {
			flex-basis: 40%;
			border-start-end-radius: 0;
			border-end-start-radius: inherit;
		}
		:where(.page-list__cards[data-count='1'] .page-list__frame) :global(.page-list__image) {
			min-height: 100%;
		}
		:where(.page-list__cards[data-count='1']) .page-list__body {
			justify-content: center;
		}
	}

	/* The directory keeps the ink of the surrounding page. */
	:where(.page-list--layout-directory) .page-list__cards {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
	}
	:where(.page-list--layout-directory) .page-list__entry {
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	:where(.page-list--layout-directory) .page-list__entry:where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	:where(.page-list--layout-directory) .page-list__card {
		flex-direction: row;
		align-items: center;
		gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		color: inherit;
		background: transparent;
		border: none;
		border-radius: 0;
	}
	:where(.page-list--layout-directory) .page-list__frame {
		flex-basis: min(25%, 7rem);
		border-radius: var(--so-radius-sm);
	}
	:where(.page-list--layout-directory) .page-list__body {
		padding: 0;
	}
	@container (min-width: 42rem) {
		:where(.page-list--layout-directory) .page-list__body {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.page-list--layout-directory) .page-list__title {
			grid-column: 1;
		}
		:where(.page-list--layout-directory) .page-list__title:where(:last-child) {
			grid-column: 1 / -1;
		}
		:where(.page-list--layout-directory) .page-list__text {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
	}

	:where(.page-list--tone-inverse) .page-list__lead,
	:where(.page-list--tone-inverse.page-list--layout-directory) .page-list__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.page-list:where(.page-list--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.page-list--tone-opening) .page-list__eyebrow,
	:where(.page-list--tone-opening.page-list--layout-directory) .page-list__group {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.page-list--tone-opening) .page-list__lead,
	:where(.page-list--tone-opening.page-list--layout-directory) .page-list__text {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	@media print {
		.page-list__filter {
			display: none;
		}
		.page-list__entry {
			break-inside: avoid;
		}
	}
</style>
