<script>
	/**
	 * Featured post: one story set large. The strong move is scale: the headline at the display size over a serif deck,
	 * a 3:2 cover beside it (or above it) when the entry has one, and the byline and date closing the text. With no
	 * picture the story stands on type alone, hung from a top rule, which is the version most publications show most
	 * weeks.
	 *
	 * The Builder fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component draws what the entry has and nothing it lacks (no empty wrappers, no stray
	 * separators), and nothing when there is no entry. The whole card is the title's link: the link stretches over it.
	 */
	import { has, isDate } from '../runtime/util.js';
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
		readMoreLabel = '',
		items = [],
		variant_tone = 'default',
		variant_layout = 'image-left',
		variant_picture = 'landscape',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const entries = $derived(items.filter((item) => has(item.pageLink) && has(item.title)));
	const headed = $derived(has(eyebrow) || has(heading) || has(lead));
	/** The story's headline sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	// One level below the section's heading, or the heading's own level when none is shown, so the outline skips none.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
</script>

<section
	class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, `featured-post--picture-${variant_picture}`, headed && 'featured-post--headed', entries.length === 0 && 'featured-post--empty', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if headed}
			<div class={['featured-post__head', so_o?.masthead]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			{@const picture = has(item.image)}
			{@const dated = has(item.dateLabel)}
			{@const authored = has(item.byline)}
			<article class={['featured-post__card', picture && 'featured-post__card--pictured', so_o?.card]}>
				{#if picture}<SoImage image={item.image} sizes={variant_picture === 'square' ? '(min-width: 48rem) 25vw, 20rem' : '(min-width: 48rem) 50vw, 100vw'} class={['featured-post__image', so_o?.cardImage]} />{/if}
				<div class={['featured-post__body', so_o?.cardBody]}>
					{#if has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
					<svelte:element this={itemHeading} class={['featured-post__headline', so_o?.headline]}>
						<SoLink link={item.pageLink} appearance="plain" aria-describedby={has(readMoreLabel) ? `${uid}-more-${item.id}` : undefined} class={['featured-post__title', so_o?.cardTitle]}>{item.title}</SoLink>
					</svelte:element>
					{#if has(item.excerpt) || dated || authored || has(readMoreLabel)}
					<div class="featured-post__copy">
						{#if has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
						{#if dated || authored}
							<p class={['featured-post__meta', so_o?.cardMeta]}>
								{#if authored}<span class={['featured-post__byline', dated && 'featured-post__byline--then']}>{item.byline}</span>{/if}
								{#if dated}
									{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
								{/if}
							</p>
						{/if}
						{#if has(readMoreLabel)}
							<span id="{uid}-more-{item.id}" class="so-btn so-btn--text featured-post__more">{readMoreLabel}</span>
						{/if}
					</div>
					{/if}
				</div>
			</article>
		{/each}
	</div>
</section>

<style>
	/*
	 * The section is the container its layout answers to. Each tone sets its ground and the three colours the rest
	 * reads: the rule, the muted text and the kicker.
	 */
	.featured-post {
		align-content: center;
		container: featured / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	:where(.featured-post--tone-default, .featured-post--tone-muted) {
		color: var(--so-color-text);
		--featured-rule: var(--so-color-border);
		--featured-muted: var(--so-color-muted);
		--featured-kicker: var(--so-color-brand);
	}
	:where(.featured-post--tone-default) {
		background-color: var(--so-color-background);
	}
	:where(.featured-post--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	:where(.featured-post--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--featured-rule: color-mix(in srgb, currentColor 26%, transparent);
		--featured-muted: color-mix(in srgb, currentColor 74%, transparent);
		--featured-kicker: var(--so-color-accent);
	}

	.featured-post__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The section head: a strong rule, then the kicker, the heading and the deck. */
	/* With no story to feature and nothing said above it, the section gives back its space on the page. */
	.featured-post:where(.featured-post--empty:not(.featured-post--headed)) {
		padding-block: 0;
	}
	.featured-post__head {
		display: grid;
		row-gap: var(--so-space-xs);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.featured-post__eyebrow,
	.featured-post__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--featured-kicker);
	}
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.featured-post__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--featured-muted);
	}

	/*
	 * The story. The card's own variable, --featured-split, is the share of twelve the picture takes beside the text from
	 * tablet up. The podcast kit puts its square art on the three-column start rail. A story with no
	 * picture is a column of type under a rule (strong when nothing else above it is, a hairline when the head is).
	 */
	.featured-post__card {
		--featured-split: 6;
		--featured-sleeve: 6;
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--featured-rule);
	}
	:where(.featured-post:not(.featured-post--headed)) .featured-post__card {
		border-block-start-color: currentColor;
	}
	.featured-post__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The deck, credit and cue: one run with the headline, and on a phone a box of its own beside the sleeve. */
	.featured-post__copy {
		display: contents;
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	/* Square art keeps its own shape, and on a narrow screen a size that leaves the story in view. */
	:where(.featured-post--picture-square .featured-post__card) :global(.featured-post__image) {
		aspect-ratio: 1;
		max-inline-size: 15rem;
	}

	.featured-post__headline {
		max-width: 46rem;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	:where(.featured-post__card) :global(.featured-post__title) {
		display: block;
		color: inherit;
		text-decoration: none;
		text-wrap: balance;
	}
	:where(.featured-post__card) :global(.featured-post__title)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.featured-post__text {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/*
	 * The optional cue under the byline: words, not a second link. The headline's link stretches over the whole card
	 * and names the cue as its description, so the story is one stop for the keyboard and one target for the pointer;
	 * the cue answers that link's hover and keyboard focus.
	 */
	.featured-post__more {
		align-self: start;
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
	}
	/* Keyboard focus on the headline rings the whole card it opens, as a story card's does; the cue underlines too. */
	.featured-post__card:where(:has(:global(.featured-post__title:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 4px;
	}
	:where(.featured-post__card) :global(.featured-post__title:where(:focus-visible)) {
		outline: none;
	}
	.featured-post__more:where(.featured-post__card:has(:focus-visible) .featured-post__more) {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.16em;
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--featured-muted);
	}
	/* Byline, then date, on one line: the comma is drawn only when both are there. */
	.featured-post__byline--then::after {
		content: ', ';
		white-space: pre;
	}

	/* Standard: the cover above the text, both held to a wide reading column's measure. */
	.featured-post__card:where(.featured-post--layout-standard .featured-post__card--pictured) {
		max-width: 56rem;
	}

	@media (hover: hover) {
		.featured-post__more:where(.featured-post__card:hover .featured-post__more) {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.16em;
		}
		:where(.featured-post__card:hover) :global(.featured-post__title) {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.16em;
		}
	}

	/*
	 * Narrower than the side-by-side layout, Image left puts the story's headline, deck and cue first and a cover after
	 * them (below 48 rem). Square art below 42 rem stays first but small, a sleeve as an episode's own page sets it, so
	 * the show is known at a glance and the headline is still on the first screen.
	 */
	@container featured (max-width: 47.99rem) {
		:where(.featured-post--layout-image-left.featured-post--picture-landscape .featured-post__card) :global(.featured-post__image) {
			order: 1;
		}
	}
	@container featured (max-width: 41.99rem) {
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card) :global(.featured-post__image) {
			max-inline-size: calc(var(--featured-sleeve) * 1rem);
		}
	}
	/* The narrowest phones keep the title first too: the sleeve follows it, above the deck. */
	@container featured (max-width: 20.99rem) {
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) .featured-post__body {
			display: contents;
			gap: var(--so-space-md);
		}
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) :global(.featured-post__image) {
			order: 1;
		}
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) .featured-post__copy {
			display: flex;
			flex-direction: column;
			gap: inherit;
			padding: inherit;
			order: 2;
		}
	}
	/*
	 * On a phone wide enough to share the row, the topic and the episode's title come first on the whole measure, at the
	 * lead headline's size, so the story is the largest thing on the first screen whatever its length; the sleeve then
	 * sits beside the deck, credit and cue it belongs to. A narrower phone keeps the sleeve above, so the title has the
	 * whole measure. Over it, the section's own heading (a show's premise) steps down to the third heading's size, so it
	 * reads as the label it is and the two never compete.
	 */
	@container featured (max-width: 41.99rem) {
		:where(.featured-post--layout-image-left.featured-post--picture-square:has(.featured-post__card)) .featured-post__heading {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
			letter-spacing: var(--so-text-h3-tracking);
		}
	}
	@container featured (min-width: 21rem) and (max-width: 41.99rem) {
		:where(.featured-post--layout-image-left.featured-post--picture-square) .featured-post__card:where(.featured-post__card--pictured) {
			grid-template-columns: calc(var(--featured-sleeve) * 1rem) minmax(0, 1fr);
			column-gap: var(--so-space-md);
			row-gap: var(--so-space-sm);
		}
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) .featured-post__body {
			display: contents;
			gap: var(--so-space-sm);
		}
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) :is(.featured-post__category, .featured-post__headline) {
			grid-column: 1 / -1;
			margin: 0;
		}
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) .featured-post__headline {
			text-wrap: balance;
		}
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) :global(.featured-post__image) {
			grid-column: 1;
			align-self: start;
			order: 1;
		}
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) .featured-post__copy {
			grid-column: 2;
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			gap: inherit;
			min-width: 0;
			padding: inherit;
			order: 2;
		}
	}

	/* From 42 rem the square cover and story share the site grid. */
	@container featured (min-width: 42rem) {
		.featured-post__card:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) {
			--featured-columns: max(2, var(--so-grid-columns));
			--featured-span: round(max(1, min(var(--featured-columns) - 1, var(--featured-columns) * var(--featured-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--featured-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) :global(.featured-post__image) {
			grid-row: 1;
			grid-column: 1 / span var(--featured-span);
			max-inline-size: none;
		}
		:where(.featured-post--layout-image-left.featured-post--picture-square .featured-post__card--pictured) > .featured-post__body {
			grid-row: 1;
			grid-column: calc(var(--featured-span) + 1) / -1;
		}
	}

	/*
	 * From 48 rem, Image left puts a cover and the text side by side on the site's columns and gutter, the cover on the
	 * card's own share of them (half by default). The byline stays under the deck it belongs to.
	 */
	@container featured (min-width: 48rem) {
		.featured-post__card:where(.featured-post--layout-image-left.featured-post--picture-landscape .featured-post__card--pictured) {
			--featured-columns: max(2, var(--so-grid-columns));
			--featured-span: round(max(1, min(var(--featured-columns) - 1, var(--featured-columns) * var(--featured-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--featured-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.featured-post--layout-image-left.featured-post--picture-landscape .featured-post__card--pictured) :global(.featured-post__image) {
			grid-row: 1;
			grid-column: 1 / span var(--featured-span);
		}
		:where(.featured-post--layout-image-left.featured-post--picture-landscape .featured-post__card--pictured) > .featured-post__body {
			grid-row: 1;
			grid-column: calc(var(--featured-span) + 1) / -1;
		}
		/* A story with no picture: the headline at the start, its deck, byline and cue together at the end, under the rule. */
		.featured-post__body:where(.featured-post__card:not(.featured-post__card--pictured) > .featured-post__body) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-xl);
			align-content: start;
			max-width: none;
		}
		.featured-post__category:where(.featured-post__card:not(.featured-post__card--pictured) .featured-post__category) {
			grid-column: 1 / -1;
		}
		.featured-post__headline:where(.featured-post__card:not(.featured-post__card--pictured) .featured-post__headline) {
			grid-column: 1;
			grid-row: span 3;
		}
		:where(.featured-post__card:not(.featured-post__card--pictured)) :is(.featured-post__text, .featured-post__meta, .featured-post__more) {
			grid-column: 2;
		}
	}
</style>
