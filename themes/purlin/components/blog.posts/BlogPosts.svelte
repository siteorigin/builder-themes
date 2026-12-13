<script>
	/** A collection as rows, a picture wall, or the tools of a trade. One link per job, named by its heading. */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Latest notes',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		count = 3,
		columns = '3',
		imageShape = 'auto',
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
		items = [],
		variant_tone = 'default',
		variant_layout = 'standard',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const entries = $derived((items ?? []).filter((item) => has(item.pageLink?.href) && has(item.title)));
	const keys = $derived(variant_layout === 'keys');
	const pictured = $derived(variant_layout !== 'text' && !keys);
	/** Each entry's title is a heading one rank under the list's own (the list's rank when it has no heading). */
	const itemLevel = $derived(has(heading) ? `h${Math.min(6, Number(String(headingLevel).slice(1)) + 1 || 3)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
</script>

<!-- What an entry's tag hangs from: the hook in the board, a split ring through the tag's eyelet, and a car key. -->
{#snippet hung(kind)}
	<svg class="posts__key" viewBox="0 0 96 204" aria-hidden="true" focusable="false">
		<g class={['posts__key-swing', `posts__key-swing--${kind}`]}>
			{#if kind === 0}
				<path class="posts__key-metal" d="M36 116h18v62l-9 12-9-9v-8l5-5-5-6v-7l5-5-5-6z" />
				<path class="posts__key-head" d="M31 54h28a11 11 0 0 1 11 11v38a17 17 0 0 1-17 17H37a17 17 0 0 1-17-17V65a11 11 0 0 1 11-11z" />
				<path class="posts__key-mark" d="M34 78h22v10H34zM34 94h22v10H34z" />
			{:else if kind === 1}
				<path class="posts__key-metal" d="M38 112h14v68l-7 9-7-7v-9l5-5-5-5v-8l5-5-5-5z" />
				<path class="posts__key-head" d="M45 52c17 0 29 13 29 30 0 14-9 24-18 33H34c-9-9-18-19-18-33 0-17 12-30 29-30z" />
				<path class="posts__key-mark" d="M45 74a11 11 0 1 1 0 22 11 11 0 0 1 0-22z" />
			{:else}
				<path class="posts__key-metal" d="M37 108h16v74l-8 8-8-8v-7l6-5-6-5v-10l6-5-6-5z" />
				<path class="posts__key-head" d="M28 54h34l13 16v28l-13 16H28L15 98V70z" />
				<path class="posts__key-mark" d="M29 80h32v5H29zM29 91h32v5H29z" />
			{/if}
			<circle class="posts__key-hole" cx="45" cy="64" r="5" />
		</g>
		<circle class="posts__key-eyelet" cx="88" cy="62" r="7" />
		<path class="posts__key-ring" d="M45 64a24 24 0 1 1 43-2" />
		<path class="posts__key-hook" d="M66 8v22a7 7 0 0 0 13 2" />
		<circle class="posts__key-plate" cx="66" cy="9" r="7" />
	</svg>
{/snippet}

{#if entries.length > 0 || so_editing}
<section
	class={[
		'posts',
		'so-section',
		`posts--tone-${variant_tone}`,
		`posts--layout-${variant_layout}`,
		`posts--columns-${columns}`,
		`posts--shape-${String(imageShape).replace('/', '-')}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['posts__inner', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="posts__eyebrow">{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['posts__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['posts__lead', so_o?.lead]}>{lead}</p>{/if}
		{#if entries.length > 0}
			<ul class={['posts__list', so_o?.list]}>
				{#each entries as item, index (item.id)}
					<li class="posts__item">
						{#if keys}{@render hung(index % 3)}{/if}
						<SoLink link={item.pageLink} card="div" aria-label={item.title} class="posts__link">
							<article class={['posts__card', pictured && has(item.image) && 'posts__card--pictured', so_o?.card]}>
								{#if pictured && has(item.image)}
									<div class={['posts__picture', variant_layout === 'heat' && 'posts__glow']}>
										<div class="posts__frame">
											<SoImage image={item.image} sizes="auto, 100vw" class={['posts__image', so_o?.cardImage]} />
										</div>
									</div>
								{/if}
								<div class={['posts__body', so_o?.cardBody]}>
									{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
									<svelte:element this={itemLevel} class="posts__name"><span class={['posts__title', so_o?.cardTitle]}>{item.title}</span></svelte:element>
									{#if dated(item) || authored(item)}
										<p class={['posts__meta', so_o?.cardMeta]}>
											{#if dated(item)}
												{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
											{/if}
											{#if authored(item)}<span>{item.byline}</span>{/if}
										</p>
									{/if}
									{#if showExcerpt && has(item.excerpt)}<p class={['posts__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
									{#if showReadMore && has(readMoreLabel)}
										<span aria-hidden="true" class={['so-btn', 'so-btn--text', 'posts__more', so_o?.cardReadMore]}>{readMoreLabel}</span>
									{/if}
								</div>
							</article>
						</SoLink>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The same job list can open a page on the sign ground or follow another section on paper. */
	:where(.posts--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.posts--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.posts--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.posts) {
		--posts-rule: var(--so-color-border);
		--posts-quiet: var(--so-color-muted);
		--posts-field: var(--so-color-surface);
	}
	.posts {
		align-content: center;
		container: posts / inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.posts--tone-inverse) {
		--posts-rule: color-mix(in srgb, currentColor 26%, transparent);
		--posts-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--posts-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	/* The opening sign's ground, for a section that opens its page. */
	:where(.posts--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--posts-rule: color-mix(in srgb, currentColor 30%, transparent);
		--posts-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}


	:where(.posts) { --posts-n: 3; --posts-ratio: 3 / 2; --posts-image-order: 0; }
	:where(.posts--columns-2) { --posts-n: 2; }
	:where(.posts--columns-4) { --posts-n: 4; }
	:where(.posts--layout-image-right) { --posts-image-order: 2; }
	:where(.posts--shape-16-9) { --posts-ratio: 16 / 9; }
	:where(.posts--shape-3-2) { --posts-ratio: 3 / 2; }
	:where(.posts--shape-4-3) { --posts-ratio: 4 / 3; }
	:where(.posts--shape-1-1) { --posts-ratio: 1 / 1; }
	:where(.posts--shape-3-4) { --posts-ratio: 3 / 4; }
	.posts__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.posts__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.posts__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.posts__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	/* As a page's title the heading takes the page title's size. */
	.posts__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.posts__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--posts-quiet); text-wrap: pretty; }

	/* Latest notes as ruled rows: a hairline above each, a 3:2 thumbnail at the start edge, then the category, the title,
	   the date and the excerpt. Grid, Masonry and Featured lay the same entries out in columns, each under its own rule. */
	.posts__list { display: grid; margin: var(--so-space-lg) 0 0; padding: 0; list-style: none; border-block-end: 1px solid var(--posts-rule); }
	.posts__item { min-width: 0; border-block-start: 1px solid var(--posts-rule); }
	/* The small pictures' width is scaled by the list's --posts-thumbnail-scale, so the rows keep one column of them. */
	.posts__list { --posts-thumbnail-scale: 100; --posts-cols: minmax(0, calc(15rem * var(--posts-thumbnail-scale) / 100)) minmax(0, 1fr); }
	:where(.posts--layout-image-right) .posts__list { --posts-cols: minmax(0, 1fr) minmax(0, calc(11rem * var(--posts-thumbnail-scale) / 100)); }
	:where(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured) .posts__list { --posts-cols: minmax(0, 1fr); }
	.posts__card { position: relative; display: grid; align-content: start; gap: var(--so-space-md); padding-block: var(--so-space-lg); }
	.posts__picture { min-width: 0; order: var(--posts-image-order); }
	.posts__frame { overflow: hidden; border-radius: var(--so-radius-sm); }
	.posts__list:where(:first-child) { margin-block-start: 0; }
	:where(.posts__card) :global(.posts__image) { display: block; width: 100%; aspect-ratio: var(--posts-ratio); object-fit: cover; border-radius: var(--so-radius-sm); }
	:where(.posts--layout-masonry) :global(.posts__image) { aspect-ratio: auto; }
	:where(.posts__card) :global(.so-img--placeholder) { min-height: 0; align-content: center; border-radius: var(--so-radius-sm); }
	.posts__body { display: grid; align-content: start; gap: var(--so-space-xs); min-width: 0; }
	.posts__category {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.posts__category::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.posts__name {
		justify-self: start;
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		text-wrap: balance;
	}
	:where(.posts__body) .posts__title {
		justify-self: start;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		color: inherit;
		text-decoration: none;
		text-wrap: balance;
	}
	:where(.posts) :global(.posts__link) { display: block; min-width: 0; color: inherit; text-decoration: none; }
	:where(.posts) :global(.posts__link:where(:focus-visible)) { outline: 3px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 3px; }
	@media (hover: hover) {
		:where(.posts__card:hover) .posts__title { text-decoration: underline; text-decoration-thickness: 0.08em; text-underline-offset: 0.14em; }
	}
	@media print { .posts__card { break-inside: avoid; } }
	/* The job sheet's marker starts a title that has no category over it to carry one. */
	.posts__name:where(.posts__body > :first-child) { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: var(--so-space-sm); }
	.posts__name:where(.posts__body > :first-child)::before { content: ''; width: 0.5em; height: 0.5em; margin-block-start: calc((1lh - 0.5em) / 2); background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.posts__meta { display: flex; flex-wrap: wrap; align-items: center; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--posts-quiet); }
	.posts__meta > * + *::before { content: ''; display: inline-block; width: 0.3em; height: 0.3em; margin-inline: 0.7em; background: currentColor; vertical-align: middle; }

	.posts__text { max-width: 40em; margin: 0; color: var(--posts-quiet); text-wrap: pretty; }
	:where(.posts__body) .posts__more { pointer-events: none; justify-self: start; margin-block-start: var(--so-space-2xs); padding-inline-start: 0; font-weight: var(--so-text-h3-weight); }

	/* Text only is an index: closed-up ruled rows, so a visitor can run down the titles at one edge and compare them. */
	:where(.posts--layout-text) .posts__card { padding-block: var(--so-space-md); }
	:where(.posts--layout-text) .posts__body { row-gap: var(--so-space-2xs); }
	/* The cue is a picture of the row's link, not a target of its own, so it takes no tap-target height. */
	:where(.posts__body) .posts__more { min-height: 0; padding-block: 0; }
	/* Picture at the end on a phone: a small thumbnail beside the words rather than a full-width picture above them. */
	@container posts (max-width: 639.98px) {
		.posts__card:where(.posts--layout-image-right .posts__card--pictured) { --posts-thumb: calc(4.5rem * var(--posts-thumbnail-scale) / 100); padding-block: var(--so-space-md); }
		/* The words are one grid over the whole row, with a place kept for the thumbnail: the name sits beside it, and what
		   follows runs the row's whole width underneath. A thumbnail of another shape fits inside that place. */
		.posts__body:where(.posts--layout-image-right .posts__card--pictured *) { grid-area: 1 / 1; grid-template-columns: minmax(0, 1fr) var(--posts-thumb); grid-template-rows: auto 1fr; column-gap: var(--so-space-md); }
		.posts__body:where(.posts--layout-image-right .posts__card--pictured *)::before { content: ''; grid-column: 2; grid-row: 1; height: var(--posts-thumb); }
		.posts__body:where(.posts--layout-image-right .posts__card--pictured *):where(:has(.posts__category))::before { grid-row: 1 / span 2; }
		:where(.posts--layout-image-right .posts__card--pictured) :is(.posts__category, .posts__name) { grid-column: 1; }
		:where(.posts--layout-image-right .posts__card--pictured) :is(.posts__meta, .posts__text, .posts__more) { grid-column: 1 / -1; }
		:where(.posts--layout-image-right .posts__card--pictured) .posts__picture { grid-area: 1 / 1; place-self: start end; width: var(--posts-thumb); }
		:where(.posts--layout-image-right .posts__card--pictured) :global(.posts__image) { aspect-ratio: 1; }
	}
	@container posts (min-width: 640px) {
		.posts__card:where(.posts__card--pictured) { grid-template-columns: var(--posts-cols); column-gap: var(--so-space-lg); align-items: start; }
		:where(.posts--layout-alternating) .posts__item:where(:nth-child(even)) { --posts-cols: minmax(0, 1fr) minmax(0, calc(15rem * var(--posts-thumbnail-scale) / 100)); --posts-image-order: 2; }
		:where(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured) .posts__list { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-xl); border-block-end: 0; }
		:where(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured) .posts__item { border-block-end: 0; }
		/* One entry takes the row rather than half of it, so a site with a single example does not look half filled. */
		:where(.posts--layout-grid, .posts--layout-masonry) .posts__item:where(:only-child) { grid-column: 1 / -1; --posts-cols: minmax(0, 7fr) minmax(0, 5fr); }
		/* Featured leads from tablet width: the newest entry across the row, its picture beside it. */
		:where(.posts--layout-featured) .posts__item:where(:first-child) { grid-column: 1 / -1; --posts-cols: minmax(0, 7fr) minmax(0, 5fr); }
		:where(.posts--layout-featured .posts__item:first-child) .posts__card { align-items: center; }
		:where(.posts--layout-grid) :global(.posts__link) { height: 100%; }
		/* In a grid each card fills its row and its cue sits at the foot, so a row's cues line up however titles wrap. */
		:where(.posts--layout-grid) .posts__card { display: flex; flex-direction: column; align-items: stretch; height: 100%; }
		:where(.posts--layout-grid) .posts__body { display: flex; flex-direction: column; flex-grow: 1; }
		:where(.posts--layout-grid) .posts__more { align-self: flex-start; margin-block-start: auto; }
		:where(.posts--layout-grid .posts__body) > .posts__name { align-self: flex-start; }
		/* The one entry's card is a row, its picture beside its words (after the grid's card rule, which it overrides). */
		:where(.posts--layout-grid, .posts--layout-masonry) :where(.posts__item:only-child) .posts__card:where(.posts__card--pictured) { display: grid; align-items: center; }
	}
	/* Three columns from 720px when three are asked for, so three cards never leave one orphaned on a row of its own. */
	@container posts (min-width: 720px) {
		:where(.posts--columns-3:is(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured)) .posts__list { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		/* Two entries in a grid of three or four share the row as halves rather than leaving an empty slot at the end. */
		:where(.posts--layout-grid, .posts--layout-masonry) .posts__list:where(:has(> .posts__item:nth-child(2):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@container posts (min-width: 1024px) {
		.posts__card:where(.posts__card--pictured) { column-gap: var(--so-space-xl); }
		:where(.posts--layout-standard, .posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) .posts__list { --posts-cols: minmax(0, calc(18rem * var(--posts-thumbnail-scale) / 100)) minmax(0, 1fr); }
		/* A picture at the end edge is a thumbnail: the titles down the start edge are what a visitor scans. */
		:where(.posts--layout-image-right) .posts__list { --posts-cols: minmax(0, 1fr) minmax(0, calc(11rem * var(--posts-thumbnail-scale) / 100)); }
		/* Alternating rows carry a large picture, so words and picture meet in the middle of the row. */
		:where(.posts--layout-alternating) .posts__list { --posts-cols: minmax(0, 5fr) minmax(0, 7fr); }
		:where(.posts--layout-alternating) .posts__item { align-items: center; }
		:where(.posts--layout-alternating) .posts__item:where(:nth-child(even)) { --posts-cols: minmax(0, 7fr) minmax(0, 5fr); }
		:where(.posts--layout-grid, .posts--layout-masonry, .posts--layout-featured) .posts__list { grid-template-columns: repeat(var(--posts-n), minmax(0, 1fr)); }
		/* Two entries in a grid of three or four share the row as halves rather than leaving an empty slot at the end. */
		:where(.posts--layout-grid, .posts--layout-masonry) .posts__list:where(:has(> .posts__item:nth-child(2):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		/* Featured: the newest entry runs across the whole width, its picture beside it, the rest below in columns; its
		   text sits level with the middle of its picture, not stranded at the top of a tall row (set from 640px above). */
		/* A row with its picture at the end edge: the name, what it is, and the cue, each on one line down the list. */
		:where(.posts--layout-image-right) .posts__list { --posts-cols: minmax(0, 1fr) minmax(0, calc(9rem * var(--posts-thumbnail-scale) / 100)); }
		:where(.posts--layout-image-right) .posts__card { align-items: center; padding-block: var(--so-space-md); }
		:where(.posts--layout-image-right) .posts__body { grid-template-columns: minmax(0, 4fr) minmax(0, 5fr) minmax(0, 2fr); column-gap: var(--so-space-lg); }
		:where(.posts--layout-image-right) .posts__body:where(:not(:has(.posts__more))) { grid-template-columns: minmax(0, 4fr) minmax(0, 5fr); }
		:where(.posts--layout-image-right) .posts__body:where(:not(:has(.posts__text))) { grid-template-columns: minmax(0, 1fr) 0 fit-content(30%); }
		:where(.posts--layout-image-right) .posts__body:where(:not(:has(.posts__text, .posts__more))) { grid-template-columns: minmax(0, 1fr); }
		:where(.posts--layout-image-right .posts__body) > :global(*) { grid-column: 1; }
		:where(.posts--layout-image-right .posts__body) > .posts__text { grid-column: 2; grid-row: 1 / span 4; align-self: center; }
		:where(.posts--layout-image-right .posts__body) > .posts__more { grid-column: 3; grid-row: 1 / span 4; align-self: center; justify-self: end; margin: 0; white-space: normal; text-wrap: pretty; }
		/* Picture rows are lines of a job sheet: the words beside the picture, level with its middle, and the cue at the end edge. */
		:where(.posts--layout-standard, .posts--layout-image-left) .posts__card { align-items: center; padding-block: var(--so-space-md); }
		:where(.posts--layout-standard, .posts--layout-image-left) .posts__body:where(:has(> .posts__more)) { grid-template-columns: minmax(0, 1fr) fit-content(35%); column-gap: var(--so-space-xl); }
		:where(.posts--layout-standard .posts__body, .posts--layout-image-left .posts__body) > :global(*) { grid-column: 1; }
		:where(.posts--layout-standard .posts__body, .posts--layout-image-left .posts__body) > .posts__more { grid-column: 2; grid-row: 1 / span 4; align-self: center; justify-self: end; margin: 0; white-space: normal; text-wrap: pretty; }
		:where(.posts--layout-standard .posts__body, .posts--layout-image-left .posts__body) .posts__title { font-size: calc(var(--so-text-h3-size) * 1.2); }
		/* Text rows use the width: the title and its details at the start, the excerpt beside them, the cue at the end edge. */
		/* On the site's twelve columns, so the excerpts start on the line the theme's split sections use (column six). */
		:where(.posts--layout-text) .posts__body { grid-template-columns: repeat(12, minmax(0, 1fr)); grid-template-rows: repeat(3, auto) 1fr; column-gap: var(--so-grid-gutter); align-items: baseline; }
		:where(.posts--layout-text .posts__body) > :global(*) { grid-column: 1 / span 4; }
		:where(.posts--layout-text .posts__body) > .posts__text { grid-column: 6 / span 4; grid-row: 1 / -1; align-self: center; }
		:where(.posts--layout-text .posts__body) > .posts__more { grid-column: 10 / -1; grid-row: 1 / -1; align-self: center; justify-self: end; margin: 0; text-align: end; white-space: normal; text-wrap: pretty; }
	}

	/*
	 * Keys: the board behind a garage's desk. A perforated steel panel in the sign's colour, and on it a hook for each
	 * entry, with a car key and a broad paper tag on one ring. The tag carries the entry's title and excerpt and is its
	 * link. The board repeats its hooks for as many entries as there are.
	 */
	:where(.posts--layout-keys) {
		--keys-board: var(--so-color-sign, var(--so-color-brand));
		--keys-paper: var(--so-color-on-inverse);
		--keys-ink: var(--so-color-inverse);
	}
	.posts:where(.posts--layout-keys) { padding-block: var(--so-space-xl) var(--so-space-2xl); }
	.posts__list:where(.posts--layout-keys *) {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg) var(--so-space-md);
		padding: var(--so-space-lg) var(--so-space-sm) var(--so-space-xl);
		border: 1px solid color-mix(in srgb, var(--keys-board) 70%, black);
		border-radius: var(--so-radius-lg);
		background-color: var(--keys-board);
		background-image: radial-gradient(circle at 50% 50%, color-mix(in srgb, var(--keys-board) 62%, black) 0 0.14rem, transparent 0.17rem);
		background-size: 1.25rem 1.25rem;
		box-shadow: inset 0 2px 0 color-mix(in srgb, var(--keys-board) 78%, white), inset 0 -3px 0 color-mix(in srgb, var(--keys-board) 76%, black);
	}
	.posts__item:where(.posts--layout-keys *) { --keys-art: calc(4.75rem * var(--posts-thumbnail-scale) / 100); position: relative; display: grid; align-self: start; min-height: calc(var(--keys-art) * 2.1); padding-block-start: calc(var(--keys-art) * 0.32); padding-inline-start: calc(var(--keys-art) * 0.7); border: 0; }
	.posts__card:where(.posts--layout-keys *) {
		padding-block: var(--so-space-md) var(--so-space-lg);
		padding-inline: calc(var(--keys-art) * 0.44) var(--so-space-md);
		border-radius: var(--so-radius-sm);
		border-start-start-radius: 1.4rem;
		border-end-start-radius: 1.4rem;
		corner-shape: bevel;
		background-color: var(--keys-paper);
		color: var(--keys-ink);
		box-shadow: var(--so-shadow-md);
		--posts-quiet: color-mix(in srgb, currentColor 82%, var(--keys-paper));
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.posts--layout-keys .posts__body) .posts__name { display: block; }
	:where(.posts--layout-keys .posts__body) .posts__name::before { content: none; }
	:where(.posts--layout-keys .posts__body) .posts__title { font-size: calc(var(--so-text-h3-size) * 1.22); line-height: 1.08; }
	:where(.posts--layout-keys) :global(.posts__link) { display: grid; }
	:where(.posts--layout-keys) :global(.posts__link:where(:focus-visible)) { outline-color: var(--keys-ink); outline-offset: -6px; }
	:where(.posts--layout-keys) .posts__card { min-width: 0; min-height: calc(1.7 * var(--keys-art)); }
	.posts__key { position: absolute; z-index: 1; inset-block-start: 0; inset-inline-start: 0; width: var(--keys-art); height: auto; overflow: visible; pointer-events: none; }
	.posts__key:where(:dir(rtl)) { transform: scaleX(-1); }
	.posts__key-swing { transform-origin: 46px 56px; transform: rotate(7deg); }
	.posts__key-swing:where(.posts__key-swing--1) { transform: rotate(13deg); }
	.posts__key-swing:where(.posts__key-swing--2) { transform: rotate(3deg); }
	.posts__key-head { fill: var(--keys-ink); stroke: color-mix(in srgb, var(--keys-ink) 66%, white); stroke-width: 1.5; }
	.posts__key-mark { fill: color-mix(in srgb, var(--keys-ink) 70%, white); }
	.posts__key-metal { fill: color-mix(in srgb, var(--keys-paper) 72%, var(--keys-ink)); stroke: color-mix(in srgb, var(--keys-paper) 34%, var(--keys-ink)); stroke-width: 1.5; stroke-linejoin: round; }
	.posts__key-hole { fill: var(--keys-board); }
	.posts__key-eyelet { fill: var(--keys-board); stroke: color-mix(in srgb, var(--keys-paper) 50%, var(--keys-ink)); stroke-width: 4; }
	.posts__key-ring { fill: none; stroke: color-mix(in srgb, var(--keys-paper) 84%, var(--keys-ink)); stroke-width: 4; stroke-linecap: round; }
	.posts__key-hook { fill: none; stroke: var(--keys-ink); stroke-width: 5; stroke-linecap: round; }
	.posts__key-plate { fill: var(--keys-ink); }
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.posts__key-swing { transition: transform 300ms ease; }
		.posts__key-swing:where(.posts__item:hover *) { transform: rotate(-2deg); }
	}
	@container posts (min-width: 640px) {
		.posts__list:where(.posts--layout-keys *) { grid-template-columns: repeat(2, minmax(0, 1fr)); padding-inline: var(--so-space-lg); }
	}
	@container posts (min-width: 1024px) {
		.posts__list:where(.posts--layout-keys *) {
			--tag-width: calc((100% - (var(--posts-n) - 1) * var(--so-space-md)) / var(--posts-n));
			--key-space: calc(12rem + 4.75rem * var(--posts-thumbnail-scale) / 100);
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(var(--tag-width), var(--key-space))), 1fr));
		}
	}
	/*
	 * Heat: each picture stands in a field of its own, as a thermal camera would show it. In order, and round again: warm
	 * at the picture and cool further out, warm all the way, cold, and moving air. The names stand at the cool edge.
	 */
	.posts:where(.posts--layout-heat) { overflow: clip; padding-block: var(--so-space-xl) var(--so-space-2xl); }
	.posts__list:where(.posts--layout-heat *) { --heat-band: clamp(0.7rem, 1.5cqi, 1.25rem); --heat-cool: var(--so-color-sign, var(--so-color-brand)); isolation: isolate; grid-template-columns: minmax(0, 1fr); row-gap: calc(7 * var(--heat-band)); padding-block: calc(4.5 * var(--heat-band)) 0; border: 0; }
	.posts__item:where(.posts--layout-heat *) { --heat-1: var(--so-color-accent); --heat-2: color-mix(in oklch, var(--so-color-accent) 70%, var(--heat-cool)); --heat-3: color-mix(in oklch, var(--so-color-accent) 42%, var(--heat-cool)); --heat-4: color-mix(in oklch, var(--so-color-accent) 16%, var(--heat-cool)); --heat-shape: 1.5rem 3.5rem 2rem 4.5rem; padding: 0; border: 0; }
	.posts__item:where(.posts--layout-heat :nth-child(4n + 2)) { --heat-2: color-mix(in oklab, var(--so-color-accent) 55%, var(--so-color-error)); --heat-3: color-mix(in oklab, var(--so-color-error) 88%, var(--so-color-accent)); --heat-4: color-mix(in oklab, var(--so-color-error) 42%, var(--heat-cool)); --heat-shape: 4rem 1.75rem 4.5rem 2rem; }
	.posts__item:where(.posts--layout-heat :nth-child(4n + 3)) { --heat-1: white; --heat-2: color-mix(in oklab, white 72%, var(--heat-cool)); --heat-3: color-mix(in oklab, white 44%, var(--heat-cool)); --heat-4: color-mix(in oklab, white 18%, var(--heat-cool)); --heat-shape: 2.25rem 2.25rem 5rem 5rem; }
	.posts__item:where(.posts--layout-heat :nth-child(4n + 4)) { --heat-1: color-mix(in oklab, white 78%, var(--heat-cool)); --heat-2: var(--heat-cool); --heat-3: color-mix(in oklab, white 46%, var(--heat-cool)); --heat-4: var(--heat-cool); --heat-5: color-mix(in oklab, white 22%, var(--heat-cool)); --heat-shape: 5rem; }
	.posts__card:where(.posts--layout-heat *, .posts--layout-heat .posts__card--pictured) { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); row-gap: calc(5.5 * var(--heat-band)); padding: 0; border: 0; margin-inline: calc(1.5 * var(--heat-band)); }
	.posts__glow { position: relative; min-width: 0; }
	.posts__glow::before { content: ''; position: absolute; z-index: 0; inset: 0; border-radius: var(--heat-shape); box-shadow: 0 0 0 var(--heat-band) var(--heat-1), 0 0 0 calc(2 * var(--heat-band)) var(--heat-2), 0 0 0 calc(3 * var(--heat-band)) var(--heat-3), 0 0 0 calc(4 * var(--heat-band)) var(--heat-4), 0 0 0 calc(5 * var(--heat-band)) var(--heat-5, transparent); }
	:where(.posts--layout-heat) .posts__frame { position: relative; }
	.posts__body:where(.posts--layout-heat *) { position: relative; z-index: 2; grid-area: auto; margin-inline: calc(-1.5 * var(--heat-band)); }
	.posts__name:where(.posts--layout-heat *) { display: block; }
	.posts__name:where(.posts--layout-heat *)::before { content: none; }
	:where(.posts--layout-heat .posts__body) .posts__title { font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h2-weight); line-height: 1.04; letter-spacing: var(--so-text-h2-tracking); }
	@container posts (min-width: 48rem) {
		.posts__list:where(.posts--layout-heat *) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: calc(8 * var(--heat-band)); row-gap: calc(7 * var(--heat-band)); padding-inline: calc(2 * var(--heat-band)); }
	}

	/*
	 * Parts: one object for each entry, photographed on the section's own colour, so the pictures run together into one
	 * wall and the parts lie on it. On a phone each part stands beside its name.
	 */
	.posts:where(.posts--layout-parts) { overflow: clip; padding-block: var(--so-space-xl) var(--so-space-2xl); }
	:where(.posts--layout-parts) .posts__heading:where(h1) { font-size: var(--so-text-display-size); line-height: var(--so-text-display-line-height); }
	.posts__list:where(.posts--layout-parts *) { grid-template-columns: minmax(0, 1fr); gap: 0; border: 0; }
	.posts__item:where(.posts--layout-parts *) { padding: 0; border: 0; }
	.posts__card:where(.posts--layout-parts *, .posts--layout-parts .posts__card--pictured) { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: 0; padding: 0; border: 0; }
	.posts__card:where(.posts--layout-parts .posts__card--pictured) { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); margin-inline-start: calc(-0.75 * var(--so-container-gutter)); }
	:where(.posts--layout-parts .posts__card) :global(.posts__image) { grid-area: auto; width: 100%; aspect-ratio: 1; border-radius: 0; object-fit: cover; scale: calc(1.12 * var(--posts-thumbnail-scale) / 100); }
	.posts__body:where(.posts--layout-parts *) { position: relative; z-index: 1; grid-area: auto; align-content: start; padding-block: var(--so-space-sm); padding-inline-start: var(--so-space-xs); }
	.posts__name:where(.posts--layout-parts *) { display: block; }
	.posts__name:where(.posts--layout-parts *)::before { content: none; }
	:where(.posts--layout-parts .posts__body) .posts__title { font-family: var(--so-text-h2-family); font-size: calc(1.15 * var(--so-text-h3-size)); font-weight: var(--so-text-h2-weight); line-height: 1.05; text-transform: var(--so-text-h2-transform, none); font-stretch: var(--so-container-display-lettering, normal); }
	@container posts (min-width: 40rem) {
		.posts__list:where(.posts--layout-parts *) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 0; row-gap: var(--so-space-xl); }
		.posts__card:where(.posts--layout-parts *, .posts--layout-parts .posts__card--pictured) { grid-template-columns: minmax(0, 1fr); margin: 0; }
		:where(.posts--layout-parts .posts__card) :global(.posts__image) { aspect-ratio: 5 / 4; scale: calc(1.02 * var(--posts-thumbnail-scale) / 100); }
		.posts__body:where(.posts--layout-parts *) { padding-block: var(--so-space-xs) 0; padding-inline: var(--so-space-lg) var(--so-space-md); }
		:where(.posts--layout-parts .posts__body) .posts__title { font-size: calc(0.92 * var(--so-text-h2-size)); }
	}
	@container posts (min-width: 60rem) {
		.posts__list:where(.posts--layout-parts *) { grid-template-columns: repeat(3, minmax(0, 1fr)); margin-inline: calc(-1 * var(--so-space-lg)); }
	}

	/*
	 * Switches: lit rooms, and beside each the switch that lights it. The entry's name is printed on a white wall plate,
	 * fixed over the foot of its picture, with a rocker that is down.
	 */
	.posts:where(.posts--layout-switches) { overflow: clip; }
	.posts__list:where(.posts--layout-switches *) { grid-template-columns: minmax(0, 1fr); row-gap: var(--so-space-xl); border: 0; }
	.posts__item:where(.posts--layout-switches *) { padding: 0; border: 0; }
	.posts__card:where(.posts--layout-switches *, .posts--layout-switches .posts__card--pictured) { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: 0; padding: 0; border: 0; }
	:where(.posts--layout-switches .posts__card) .posts__picture { margin-inline: calc(-1 * var(--so-container-gutter)); }
	:where(.posts--layout-switches) .posts__frame { border-radius: 0; }
	:where(.posts--layout-switches .posts__card) :global(.posts__image) { aspect-ratio: 5 / 4; border-radius: 0; }
	.posts__body:where(.posts--layout-switches *) { --plate: color-mix(in srgb, var(--so-color-on-inverse) 60%, white); --plate-edge: color-mix(in srgb, var(--so-color-inverse) 26%, var(--plate)); --posts-quiet: color-mix(in srgb, currentColor 82%, var(--plate)); --so-surface-ink: currentColor; --so-surface-ink-secondary: currentColor; --so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent); position: relative; z-index: 1; grid-area: auto; grid-template-columns: minmax(0, 1fr); align-content: center; row-gap: var(--so-space-2xs); min-height: 7rem; padding-block: var(--so-space-md); padding-inline: 5.5rem var(--so-space-md); border-radius: var(--so-radius-lg); background: var(--plate); box-shadow: inset 0 -0.25rem 0 var(--plate-edge), var(--so-shadow-md); color: var(--so-color-inverse); }
	.posts__body:where(.posts--layout-switches .posts__card--pictured *) { margin-block-start: -3.25rem; }
	/* The rocker: its lower half pressed in, the upper half pale. */
	.posts__body:where(.posts--layout-switches *)::before { content: ''; position: absolute; inset-block: calc(50% - 2rem) auto; inset-inline: 1.375rem auto; box-sizing: border-box; width: 2.75rem; height: 4rem; border: 2px solid currentColor; border-radius: var(--so-radius-sm); background: linear-gradient(var(--plate-edge) 0.35rem, white 0.35rem 50%, color-mix(in srgb, currentColor 13%, var(--plate)) 0); }
	.posts__name:where(.posts--layout-switches *) { display: block; }
	.posts__name:where(.posts--layout-switches *)::before { content: none; }
	:where(.posts--layout-switches .posts__body) .posts__title { font-size: calc(1.1 * var(--so-text-h3-size)); line-height: 1.1; }
	@container posts (min-width: 48rem) {
		.posts__list:where(.posts--layout-switches *) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-lg); row-gap: var(--so-space-2xl); }
		:where(.posts--layout-switches .posts__card) .posts__picture { margin-inline: 0; }
		:where(.posts--layout-switches .posts__card) :global(.posts__image) { aspect-ratio: 3 / 2; }
		.posts__body:where(.posts--layout-switches *) { margin-inline: var(--so-space-lg); }
	}
	/* Use the available space when fewer entries than the requested column count are published. */
	@container posts (min-width: 40rem) {
		:where(.posts--layout-featured) .posts__list:where(:has(> :nth-child(3):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		:where(.posts--layout-featured) .posts__item:where(:nth-child(2):last-child) { grid-column: 1 / -1; --posts-cols: minmax(0, 5fr) minmax(0, 7fr); }
		:where(.posts--layout-keys, .posts--layout-parts, .posts--layout-switches, .posts--layout-heat) .posts__list:where(:has(> :only-child)) { grid-template-columns: minmax(0, 1fr); max-width: 44rem; }
	}
	/* Keep the natural heights and read down each column in the same order as the links. */
	@container posts (min-width: 40rem) {
		:where(.posts--layout-masonry) .posts__list:where(:has(> :nth-child(2))) { display: block; columns: 2; }
		:where(.posts--layout-masonry) .posts__item { break-inside: avoid; }
	}
	@container posts (min-width: 56rem) {
		:where(.posts--layout-masonry:not(.posts--columns-2)) .posts__list:where(:has(> :nth-child(3))) { column-count: 3; }
	}
	@container posts (min-width: 68rem) {
		:where(.posts--layout-masonry.posts--columns-4) .posts__list:where(:has(> :nth-child(4))) { column-count: 4; }
	}
	/* A title-only job in the same row as a photo gets a ruled nameplate in the space available. */
	:where(.posts--layout-parts, .posts--layout-heat, .posts--layout-switches) .posts__item:where(:not(:has(.posts__picture))) { align-self: center; }
	:where(.posts--layout-heat, .posts--layout-parts) .posts__list:where(:not(:has(.posts__picture))) { align-items: stretch; column-gap: var(--so-space-lg); margin-inline: 0; }
	:where(.posts--layout-heat, .posts--layout-parts) :where(.posts__list:not(:has(.posts__picture))) .posts__item { align-self: start; }
	:where(.posts--layout-parts, .posts--layout-heat) .posts__card:where(:not(.posts__card--pictured)) { border-block: 1px solid var(--posts-rule); padding-block: var(--so-space-md); }
	:where(.posts--layout-heat) .posts__list:where(:not(:has(.posts__picture))) { padding-block: 0; row-gap: var(--so-space-md); }
	:where(.posts--layout-parts) .posts__frame { border-radius: 0; }
	:where(.posts--layout-switches, .posts--layout-heat, .posts--layout-parts) :global(.posts__link:where(:focus-visible)) {
		position: relative;
		z-index: 3;
		outline-color: var(--so-color-text);
		box-shadow: 0 0 0 8px var(--so-color-background);
	}
	:where(.posts__item:focus-within) .posts__title { text-decoration: underline; text-underline-offset: 0.14em; }
	@media (forced-colors: active) { .posts__eyebrow::before, .posts__name::before { background: Highlight; } }
</style>
