<script>
	/**
	 * Featured post, in Vantage's language: one entry of a collection shown large. Its square-cornered picture and its
	 * words meet edge to edge, the words on a panel of mist (the Coloured surround) or on the page, and the date sits in a
	 * small ink disc on the edge between the two grounds: the day over the month and year, in tabular figures. Beside
	 * (Image left or right), the disc crosses the picture's inner edge; with the picture above, its lower edge. Text only
	 * has no picture: the disc crosses the top of the mist panel, or the date is written out when the panel is off.
	 *
	 * Studio fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component only draws it, and nothing when there is none. The whole card answers to the title's
	 * link, and the Read more cue is a visual hint only (screen readers hear the title's link).
	 */
	import { has, isDate } from '../runtime/util.js';
	import { visitorLanguage } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		entry = '',
		imageShape = 'auto',
		framed = true,
		showExcerpt = true,
		showDate = true,
		showAuthor = true,
		showCategories = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
		showEmpty = false,
		emptyMessage = 'There are no posts here yet.',
		items = [],
		variant_tone = 'default',
		variant_layout = 'image-left',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const language = visitorLanguage();
	/* The day, month and year each formatted on their own, in the visitor's language, as Posts does. */
	const formatter = (options) => {
		try {
			return new Intl.DateTimeFormat([language(), 'en'], { ...options, timeZone: 'UTC' });
		} catch {
			return new Intl.DateTimeFormat('en', { ...options, timeZone: 'UTC' });
		}
	};
	const dayFormat = $derived(formatter({ day: 'numeric' }));
	const monthFormat = $derived(formatter({ month: 'short' }));
	const yearFormat = $derived(formatter({ year: 'numeric' }));
	const partsOf = (item) => {
		if (!showDate || !isDate(item.date)) return null;
		const instant = new Date(item.date.slice(0, 10) + 'T00:00:00Z');
		const day = dayFormat.formatToParts(instant).find((part) => part.type === 'day')?.value;
		const year = yearFormat.formatToParts(instant).find((part) => part.type === 'year')?.value;
		return day ? { day, month: monthFormat.format(instant), year: year ?? '' } : null;
	};

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived((items ?? []).filter((item) => has(item?.pageLink) && has(item.title)));
	const empty = $derived(!entries.length && showEmpty);
	const shown = $derived(so_editing || entries.length || (empty && (hasIntro || has(emptyMessage))));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const pictured = (item) => variant_layout !== 'text' && has(item.image);
	/** The disc needs an edge: a picture's, or the mist panel's in Text only. */
	const edged = (item) => pictured(item) || (variant_layout === 'text' && framed);
	const sizes = $derived(variant_layout === 'standard' ? '(min-width: 1280px) 1200px, 100vw' : '(min-width: 768px) 50vw, 100vw');
</script>

{#if shown}
	<section
		class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, `featured-post--shape-${imageShape.replace('/', '-')}`, framed ? 'featured-post--framed' : 'featured-post--plain', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['featured-post__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['featured-post__intro', so_o?.intro]}>
					{#if has(eyebrow) || has(heading)}
						<div class="featured-post__intro-title">
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
						</div>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#each entries as item (item.id)}
				{@const picture = pictured(item)}
				{@const parts = edged(item) ? partsOf(item) : null}
				<article class={['featured-post__card', picture && 'featured-post__card--pictured', parts && 'featured-post__card--disc', so_o?.card]}>
					{#if picture}<SoImage image={item.image} {sizes} class={['featured-post__image', so_o?.cardImage]} />{/if}
					<div class={['featured-post__body', so_o?.cardBody]}>
						{#if parts}
							<p class="featured-post__disc" aria-hidden="true">
								<span class="featured-post__disc-day">{parts.day}</span>
								<span class="featured-post__disc-month">{parts.month}</span>
								{#if parts.year}<span class="featured-post__disc-year">{parts.year}</span>{/if}
							</p>
						{/if}
						{#if showCategories && has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
						<svelte:element class="featured-post__title-heading" this={itemHeading}>
							<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', so_o?.cardTitle]}>{item.title}</SoLink>
						</svelte:element>
						{#if (showDate && has(item.dateLabel)) || (showAuthor && has(item.byline))}
							<p class={['featured-post__meta', so_o?.cardMeta]}>
								{#if showDate && has(item.dateLabel)}
									<span class={['featured-post__when', parts && 'so-visually-hidden']}>
										{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
									</span>
								{/if}
								{#if showAuthor && has(item.byline)}<span>{item.byline}</span>{/if}
							</p>
						{/if}
						{#if showExcerpt && has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
						{#if showReadMore && has(readMoreLabel)}
							<span aria-hidden="true" class={['featured-post__more', so_o?.cardReadMore]}>{readMoreLabel}</span>
						{/if}
					</div>
				</article>
			{/each}
			{#if empty && has(emptyMessage)}
				<p data-so-text={so_text?.('emptyMessage')} class={['featured-post__notice', so_o?.notice]}>{emptyMessage}</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* Each tone paints its ground; the panel is mist on white, white on mist and a lighter charcoal on charcoal. */
	.featured-post {
		--featured-ground: var(--so-color-background);
		--featured-panel: var(--so-color-surface-alt);
		--featured-disc: var(--so-space-detail-sm, clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem));
		--featured-ring: var(--so-space-detail-ring, 6px);
		--featured-ratio: auto;
		background-color: var(--featured-ground);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
	}
	.featured-post:where(.featured-post--tone-muted) { --featured-ground: var(--so-color-surface-alt); --featured-panel: var(--so-color-background); }
	.featured-post:where(.featured-post--tone-inverse) {
		--featured-ground: var(--so-color-inverse);
		--featured-panel: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	.featured-post:where(.featured-post--shape-16-9) { --featured-ratio: 16 / 9; }
	.featured-post:where(.featured-post--shape-3-2) { --featured-ratio: 3 / 2; }
	.featured-post:where(.featured-post--shape-4-3) { --featured-ratio: 4 / 3; }
	.featured-post:where(.featured-post--shape-1-1) { --featured-ratio: 1; }
	.featured-post:where(.featured-post--shape-3-4) { --featured-ratio: 3 / 4; }
	.featured-post__inner {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The opening: the heading at the start, a sentence beside it at the end of the row. */
	.featured-post__intro { display: grid; gap: var(--so-space-md) var(--so-grid-gutter); align-items: end; margin-block-end: var(--so-space-2xl); }
	.featured-post__eyebrow { margin: 0 0 var(--so-space-xs); color: var(--so-surface-ink, var(--so-color-brand)); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	:where(.featured-post--tone-inverse) .featured-post__eyebrow { color: var(--so-color-accent); }
	.featured-post__heading { margin: 0; max-width: 18em; font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); text-wrap: balance; }
	.featured-post__lead { margin: 0; max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); text-wrap: pretty; }
	@media (min-width: 768px) {
		.featured-post__intro { grid-template-columns: repeat(12, minmax(0, 1fr)); }
		:where(.featured-post__intro) > .featured-post__intro-title { grid-column: span 7; }
		:where(.featured-post__intro) > .featured-post__lead { grid-column: span 5; }
		:where(.featured-post__intro) > :only-child { grid-column: 1 / -1; }
	}

	/* The card: the picture and the words meeting edge to edge. */
	.featured-post__card { --featured-split: 6; position: relative; display: flex; flex-direction: column; }
	:global(.featured-post__image) { display: block; width: 100%; aspect-ratio: var(--featured-ratio); object-fit: cover; border-radius: var(--so-radius-picture, 0); }
	.featured-post__body {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: var(--so-space-sm);
		min-width: 0;
		padding-block: var(--so-space-xl);
	}
	:where(.featured-post--framed) .featured-post__body { padding-inline: var(--so-space-xl); background: var(--featured-panel); }
	/* On the page's own ground, with no panel, the words start under a rule where the picture leaves off. */
	:where(.featured-post--plain .featured-post__card:not(.featured-post__card--pictured)) > .featured-post__body { border-block-start: 2px solid currentColor; padding-block-start: var(--so-space-lg); }

	/* The date's disc, on the edge between the picture (or the page) and the words, ringed in the words' ground. */
	.featured-post__disc {
		--featured-ring-colour: var(--featured-ground);
		position: absolute;
		z-index: 1;
		inset-block-start: calc(var(--featured-disc) / -2);
		inset-inline-start: var(--so-space-xl);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: var(--featured-disc);
		aspect-ratio: 1;
		margin: 0;
		border-radius: 50%;
		background: var(--so-color-disc, var(--so-color-inverse));
		color: var(--so-color-on-disc, var(--so-color-on-inverse));
		box-shadow: 0 0 0 var(--featured-ring) var(--featured-ring-colour);
		font-family: var(--so-font-figures, var(--so-font-body));
		font-variant-numeric: tabular-nums;
		line-height: 1.05;
		text-align: center;
		pointer-events: none;
	}
	:where(.featured-post--framed .featured-post__card--pictured) .featured-post__disc { --featured-ring-colour: var(--featured-panel); }
	:where(.featured-post--tone-inverse) .featured-post__disc { background: var(--so-color-accent); color: var(--so-color-inverse); }
	.featured-post__disc-day { font-size: calc(var(--featured-disc) * 0.32); font-weight: var(--so-text-turn-weight, 750); letter-spacing: var(--so-text-h3-tracking); }
	.featured-post__disc-month { font-size: calc(var(--featured-disc) * 0.15); font-weight: var(--so-text-eyebrow-weight); }
	.featured-post__disc-year { font-size: calc(var(--featured-disc) * 0.13); opacity: 0.78; }
	:where(.featured-post__card--disc) > .featured-post__body { padding-block-start: calc(var(--featured-disc) / 2 + var(--so-space-md)); }
	:where(.featured-post--plain .featured-post__card--disc) .featured-post__disc { inset-inline-start: var(--so-space-lg); }
	/* Text only with the panel: the disc crosses its top edge, so the card stands a little further from the heading to hold it (the gap is one margin, not two). */
	:where(.featured-post--layout-text) .featured-post__card:where(.featured-post__card--disc) { margin-block-start: calc(var(--featured-disc) / 2 + var(--so-space-xl)); }

	/* The words. */
	.featured-post__category { margin: 0; color: var(--so-color-muted); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); line-height: var(--so-text-eyebrow-line-height); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	:where(.featured-post--tone-inverse) .featured-post__category { color: color-mix(in srgb, currentColor 78%, transparent); }
	.featured-post__title-heading { margin: 0; max-width: 20em; font-family: var(--so-text-h2-family); font-size: calc(var(--so-text-h2-size) * 0.86); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); text-wrap: balance; overflow-wrap: break-word; }
	/* The whole card answers to the title's link, so a visitor need not aim at the words. */
	:global(.featured-post__title) { color: inherit; }
	:global(.featured-post__title)::after { content: ''; position: absolute; z-index: 2; inset: 0; }
	.featured-post__meta { display: flex; flex-wrap: wrap; gap: 0 var(--so-space-md); margin: 0; color: var(--so-color-muted); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	:where(.featured-post--tone-inverse) .featured-post__meta { color: color-mix(in srgb, currentColor 78%, transparent); }
	.featured-post__when { font-family: var(--so-font-figures, var(--so-font-body)); font-variant-numeric: tabular-nums; }
	.featured-post__text { margin: 0; max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); text-wrap: pretty; }
	.featured-post__more { margin-block-start: var(--so-space-xs); color: var(--so-surface-ink, var(--so-color-brand)); font-family: var(--so-text-button-family); font-size: var(--so-text-button-size); font-weight: var(--so-text-button-weight); line-height: var(--so-text-button-line-height); }
	.featured-post__more::after { content: ' \2192'; }
	:where(.featured-post--tone-inverse) .featured-post__more { color: var(--so-color-accent); }

	/* Picture above: wide, its lower edge carrying the disc. */
	:where(.featured-post--layout-standard.featured-post--shape-auto) :global(.featured-post__image) { aspect-ratio: 16 / 9; }
	@media (min-width: 768px) {
		:where(.featured-post--layout-standard.featured-post--shape-auto) :global(.featured-post__image) { aspect-ratio: 21 / 9; }
	}

	/* Beside: the picture and the words side by side from a tablet up, the disc on the picture's inner edge. */
	:where(:is(.featured-post--layout-image-left, .featured-post--layout-image-right).featured-post--shape-auto) :global(.featured-post__image) { aspect-ratio: 4 / 3; }
	@media (min-width: 768px) {
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__card { flex-direction: row; align-items: stretch; }
		:where(.featured-post--layout-image-right) .featured-post__card { flex-direction: row-reverse; }
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) :global(.featured-post__image) { flex: 0 0 calc(100% * var(--featured-split) / 12); min-width: 0; }
		:where(:is(.featured-post--layout-image-left, .featured-post--layout-image-right).featured-post--shape-auto) :global(.featured-post__image) { aspect-ratio: auto; min-height: clamp(20rem, 32vw, 28rem); }
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__body { flex: 1 1 0; padding-block: var(--so-space-2xl); padding-inline: var(--so-space-2xl); }
		:where(.featured-post--plain.featured-post--layout-image-left) .featured-post__body { padding-inline-end: 0; }
		:where(.featured-post--plain.featured-post--layout-image-right) .featured-post__body { padding-inline-start: 0; }
		:where(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__disc { inset-block-start: var(--so-space-2xl); inset-inline-start: calc(var(--featured-disc) / -2); }
		:where(.featured-post--layout-image-right) .featured-post__disc { inset-inline: auto calc(var(--featured-disc) / -2); }
		:where(.featured-post--layout-image-left .featured-post__card--disc) > .featured-post__body { padding-block-start: var(--so-space-2xl); padding-inline-start: calc(var(--featured-disc) / 2 + var(--so-space-xl)); }
		:where(.featured-post--layout-image-right .featured-post__card--disc) > .featured-post__body { padding-block-start: var(--so-space-2xl); padding-inline-end: calc(var(--featured-disc) / 2 + var(--so-space-xl)); }
		:where(.featured-post--layout-standard, .featured-post--layout-text) .featured-post__body { padding-inline: var(--so-space-2xl); }
		:where(.featured-post--plain:is(.featured-post--layout-standard, .featured-post--layout-text)) .featured-post__body { padding-inline: 0; }
		:where(.featured-post--layout-standard, .featured-post--layout-text) .featured-post__disc { inset-inline-start: var(--so-space-2xl); }
		:where(.featured-post--plain.featured-post--layout-standard) .featured-post__disc { inset-inline-start: var(--so-space-lg); }
	}

	.featured-post__notice { margin: 0; max-width: 36em; color: var(--so-color-muted); }
	:where(.featured-post--tone-inverse) .featured-post__notice { color: color-mix(in srgb, currentColor 78%, transparent); }
</style>
