<script>
	/**
	 * An index of this site's pages (areas, rooms, tours, guides): a 3:2 picture over a hairline and a caption, never a
	 * card box. Three across, two across, or as ruled rows with a numeral. A page without a picture shows quiet contour
	 * lines when its neighbours have one, and the index drops to ruled text when none has. The title is the link and the
	 * whole entry is its target.
	 *
	 * An entry shows once it links somewhere and has a title. Once the entries name two categories or more, a row of
	 * filter buttons above them shows one category at a time: the others stay in the page with `so-state-off`, which the
	 * theme hides while scripts run, and the buttons wait for the page's script.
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
		showPictures = true,
		fitPictures = false,
		showDescriptions = true,
		filterByCategory = true,
		showCategory = false,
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

	const text = visitorText();
	const cards = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const anyPicture = $derived(showPictures && cards.some((item) => has(item.image)));

	// The contour lines of an entry with no picture: closed rings round one low hill, drawn once from a few sines.
	const contours = Array.from({ length: 8 }, (_, k) => {
		const points = [];
		for (let i = 0; i < 60; i++) {
			const a = (i / 60) * Math.PI * 2;
			const wobble = 1 + 0.1 * Math.sin(3 * a + k * 0.5) + 0.05 * Math.sin(5 * a + k * 1.6);
			points.push(`${(210 + Math.cos(a) * (34 + k * 26) * wobble).toFixed(1)} ${(140 + Math.sin(a) * (20 + k * 16) * wobble).toFixed(1)}`);
		}
		return `M${points.join('L')}Z`;
	});

	// The category filter, shown once the cards name two categories or more.
	let chosen = $state(null);
	const categories = $derived(filterCategories(cards, 'group'));
	const filtering = $derived(filterByCategory && categories.length > 1);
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

{#if hasIntro || cards.length || so_editing}
	<section
		class={['page-list', 'so-section', `page-list--tone-${variant_tone}`, `page-list--layout-${variant_layout}`, !anyPicture && 'page-list--bare', fitPictures && 'page-list--fit', so_o?.root, className]}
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
			{#if cards.length}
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
					<ul role="list" class={['page-list__cards', shown === 1 && 'page-list__cards--single', so_o?.grid]}
						style:--pages-columns={variant_layout === 'two-columns' || [2, 4].includes(shown) ? 2 : 3}>
						{#each items as item (item.id)}
							{#if has(item.pageLink) && has(item.title)}
								<li class={['page-list__card', so_o?.card, so_oi?.[item.id]?.card, active !== null && filterKey(item.group) !== active && 'so-state-off']}>
									{#if anyPicture}
										<div class="page-list__frame">
											{#if has(item.image)}
												<SoImage image={item.image} sizes="auto, (min-width: 768px) 50vw, 100vw" class={['page-list__image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
											{:else}
												<div class="page-list__art" aria-hidden="true">
													<svg viewBox="0 0 420 280" preserveAspectRatio="xMidYMid slice" focusable="false">
														{#each contours as d}<path class="page-list__contour" {d} />{/each}
													</svg>
												</div>
											{/if}
										</div>
									{/if}
									<div class="page-list__caption">
										{#if showCategory && has(item.group)}<p class={['page-list__category', so_o?.category, so_oi?.[item.id]?.category]}>{item.group}</p>{/if}
										<SoLink link={item.pageLink} appearance="plain" class={['page-list__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</SoLink>
										{#if showDescriptions && has(item.description)}<p class={['page-list__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
									</div>
								</li>
							{/if}
						{/each}
					</ul>
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.page-list {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--pages-rule: var(--so-color-border);
		--pages-muted: var(--so-color-muted);
		--pages-accent: var(--so-color-brand);
	}
	.page-list:where(.page-list--tone-muted) {
		background: var(--so-color-surface-alt);
		--pages-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.page-list:where(.page-list--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--pages-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--pages-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--pages-accent: var(--so-color-accent);
	}

	.page-list__inner {
		container-type: inline-size;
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
	}
	.page-list__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--pages-accent);
	}
	.page-list__heading {
		max-width: 16ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.page-list__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--pages-muted);
	}
	.page-list__main {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		min-inline-size: 0;
	}
	.page-list__filter {
		display: none;
		margin-block-end: 0;
	}
	@media screen {
		:global(:where(.so-js)) .page-list__filter {
			display: flex;
		}
	}
	.page-list__filter :where(button) {
		max-inline-size: 100%;
		min-block-size: 44px;
		overflow-wrap: anywhere;
		white-space: normal;
	}

	/* The index: one column on a phone, each entry a picture over a ruled caption. */
	.page-list__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
		counter-reset: page;
	}
	.page-list__card {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-md);
		min-width: 0;
		counter-increment: page;
	}
	.page-list__frame {
		overflow: clip;
		align-self: start;
	}
	:where(.page-list__card) :global(.page-list__image),
	.page-list__art {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.page-list--fit) :global(.page-list__image) {
		object-fit: contain;
		background: color-mix(in srgb, var(--pages-rule) 45%, transparent);
	}
	.page-list__art {
		overflow: clip;
		background: color-mix(in srgb, var(--pages-rule) 45%, transparent);
		color: var(--pages-muted);
	}
	.page-list__art svg {
		width: 100%;
		height: 100%;
	}
	.page-list__contour {
		fill: none;
		stroke: color-mix(in srgb, currentColor 30%, transparent);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}
	/* The whole entry is a target. Its link name is just the page title. */
	.page-list__caption {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--pages-rule);
	}
	.page-list__category {
		font-family: var(--so-text-eyebrow-family);
		font-weight: var(--so-text-eyebrow-weight);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--pages-accent);
	}
	:where(.page-list__card) :global(.page-list__title) {
		display: block;
		min-height: 44px;
		/* The arrow's room: its gap and its 0.8em glyph. */
		padding-inline-end: calc(var(--so-space-xs) + 0.8em);
		/* No narrower than its longest word and the arrow's room, so a word too long for the column carries the arrow past
		   it, as the flex row did, rather than running under it. */
		min-inline-size: min-content;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-decoration: none;
	}
	:where(.page-list__card) :global(.page-list__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	/* Floated to the row's end, out of the words' flow, so the hover underline stays on the words. It comes first, so it
	   sits at the first line's end, on that line's baseline (its line as tall as the title's); its margins cancel its
	   width, so it is drawn in the room the title keeps at its end and the words' lines keep their whole measure. */
	:where(.page-list__card) :global(.page-list__title)::before {
		content: '→';
		content: '→' / '';
		float: inline-end;
		inline-size: 1em;
		margin-inline: var(--so-space-xs) calc(-1em - var(--so-space-xs));
		text-align: end;
		line-height: 1lh;
		font-family: var(--so-text-body-family);
		font-size: 0.8em;
		color: var(--pages-accent);
	}
	:where(.page-list__card) :global(.page-list__title:where(:dir(rtl)))::before {
		content: '←';
		content: '←' / '';
	}
	.page-list__text {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--pages-muted);
	}
	@media (hover: hover) {
		:where(.page-list__card:hover) :global(.page-list__title) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}

	:where(.page-list--bare) .page-list__cards {
		row-gap: 0;
	}
	:where(.page-list--bare) .page-list__card {
		padding-block-end: var(--so-space-lg);
	}
	@container (min-width: 36rem) {
		.page-list__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.page-list:not(.page-list--layout-rows)) .page-list__cards--single {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.page-list:not(.page-list--layout-rows, .page-list--bare) .page-list__cards--single) .page-list__card {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	@container (min-width: 56rem) {
		.page-list__cards:where(:not(.page-list__cards--single)) {
			grid-template-columns: repeat(var(--pages-columns), minmax(0, 1fr));
		}
	}

	/* Numbered rows keep the title, description and category together at every width. */
	:where(.page-list--layout-rows) .page-list__cards {
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
		border-block-start: 1px solid var(--pages-rule);
	}
	:where(.page-list--layout-rows) .page-list__card {
		grid-template-columns: 2.5rem minmax(0, 1fr);
		grid-template-areas: 'num caption' '. image';
		align-items: start;
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--pages-rule);
	}
	:where(.page-list--layout-rows) .page-list__card::before {
		content: counter(page, decimal-leading-zero) / '';
		grid-area: num;
		padding-block-start: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--pages-muted);
	}
	:where(.page-list--layout-rows) .page-list__caption {
		grid-area: caption;
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.page-list--layout-rows) .page-list__frame {
		grid-area: image;
	}
	:where(.page-list--layout-rows.page-list--bare) .page-list__card {
		grid-template-areas: 'num caption';
	}
	@container (min-width: 36rem) {
		:where(.page-list--layout-rows:not(.page-list--bare)) .page-list__card {
			grid-template-columns: 2.5rem minmax(0, 1fr) minmax(6rem, 18%);
			grid-template-areas: 'num caption image';
			column-gap: var(--so-grid-gutter);
		}
	}
</style>
