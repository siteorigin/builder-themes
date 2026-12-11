<script>
	/**
	 * Featured entry, in Pavilion's language: one entry of a collection (the next programme, the lead story) shown
	 * large on a hairline card, its picture inset beside the text or above it, a lime date chip over the picture and
	 * the full date written out in a `<time>`. With no picture the card is text alone and the chip sits above the
	 * category. The whole card is the title's link; the arrow only says so.
	 *
	 * The Builder fills `items` with that one entry, the newest of the collection, category and tag chosen or the one
	 * `entry` pins; the component only draws it, and nothing when there is none.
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
		items = [],
		variant_tone = 'default',
		variant_layout = 'image-left',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** The month's letters over the day, in the page's language once it is known (the markup is first drawn in English). */
	let language = $state('en');
	$effect(() => {
		const page = document.documentElement.lang;
		if (page) language = page;
	});
	const chipOf = (item) => {
		if (!isDate(item.date)) return null;
		const [year, month, day] = item.date.slice(0, 10).split('-').map(Number);
		let letters = String(month);
		try {
			letters = new Intl.DateTimeFormat(language, { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(year, month - 1, day)));
		} catch {
			// An unknown language tag: the month's number stands in for its letters.
		}
		return { month: letters, day: String(day) };
	};

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived(items.filter((item) => has(item.pageLink)));
</script>

{#snippet chip(when, over)}
	<span class={['featured-post__chip', over && 'featured-post__chip--over']} aria-hidden="true">
		<span class="featured-post__chip-month">{when.month}</span>
		<span class="featured-post__chip-day">{when.day}</span>
	</span>
{/snippet}

<section
	class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if hasIntro}
			<div class="featured-post__intro">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			{@const when = chipOf(item)}
			<article class={['featured-post__card', 'so-surface', so_o?.card]}>
				{#if has(item.image)}
					<div class="featured-post__media">
						<SoImage image={item.image} sizes="(min-width: 1024px) 560px, (min-width: 768px) 50vw, 100vw" class={['featured-post__image', so_o?.cardImage]} />
						{#if when}{@render chip(when, true)}{/if}
					</div>
				{:else if when}
					<div class="featured-post__flag">{@render chip(when, false)}</div>
				{/if}
				<div class={['featured-post__body', so_o?.cardBody]}>
					{#if has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
					<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', so_o?.cardTitle]}>{item.title}</SoLink>
					{#if has(item.dateLabel) || has(item.byline)}
						<p class={['featured-post__meta', so_o?.cardMeta]}>
							{#if has(item.dateLabel)}
								<span>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
							{/if}
							{#if has(item.byline)}<span>{item.byline}</span>{/if}
						</p>
					{/if}
					{#if has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
					<span class="featured-post__more" aria-hidden="true"></span>
				</div>
			</article>
		{/each}
	</div>
</section>

<style>
	.featured-post {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.featured-post:where(.featured-post--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.featured-post:where(.featured-post--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.featured-post__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.featured-post__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
	}
	.featured-post__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		overflow-wrap: break-word;
	}
	.featured-post__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.featured-post--tone-inverse) .featured-post__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.featured-post--tone-inverse) .featured-post__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	/*
	 * The card is a white surface on a hairline with its picture inset (so nothing is clipped). Its split is how many of
	 * twelve columns the picture takes beside the text in the image-left layout.
	 */
	.featured-post__card {
		--featured-split: 6;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding: var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	.featured-post__media {
		position: relative;
		min-width: 0;
	}
	:where(.featured-post__card) :global(.featured-post__image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4/3;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	:where(.featured-post--layout-standard) :global(.featured-post__image) {
		aspect-ratio: 3/2;
	}

	/* The date chip: the month's letters over the day, lime with ink on it, beside the date written out in a time element. */
	.featured-post__chip {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-width: 3.5rem;
		padding: var(--so-space-xs) var(--so-space-sm);
		background: var(--so-color-accent);
		color: var(--so-color-text);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-h3-family);
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
	}
	.featured-post__chip-month {
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.featured-post__chip-day {
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.featured-post__chip--over {
		position: absolute;
		inset-block-start: var(--so-space-sm);
		inset-inline-start: var(--so-space-sm);
	}
	.featured-post__flag {
		display: flex;
	}

	.featured-post__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		width: 100%;
	}
	.featured-post__category {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.featured-post__body) :global(.featured-post__title) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		overflow-wrap: break-word;
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	.featured-post__text {
		max-width: 56ch;
		color: var(--so-color-muted);
		overflow-wrap: break-word;
	}
	.featured-post__more {
		display: inline-flex;
		align-items: center;
		padding-block-start: var(--so-space-xs);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-brand);
	}
	.featured-post__more::after {
		content: '→';
		content: '→' / '';
	}
	.featured-post__more:where(:dir(rtl))::after {
		content: '←';
		content: '←' / '';
	}

	/* The whole card is its title's link: the link's box is stretched over it, and its focus ring is drawn round the card. */
	:where(.featured-post__card) :global(a.featured-post__title)::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	:where(.featured-post__card) :global(.featured-post__title):where(:focus-visible) {
		outline: none;
	}
	.featured-post__card:where(:has(a:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
	}
	/* At phone width the title is a fingertip tall however short it is (WCAG 2.5.5's 44 px). */
	@media (max-width: 767.98px) {
		:where(.featured-post__body) :global(a.featured-post__title) {
			display: block;
			min-height: 44px;
			align-content: center;
		}
	}

	@media (hover: hover) {
		.featured-post__card:where(:hover) {
			border-color: color-mix(in srgb, var(--so-color-brand) 45%, var(--so-color-border));
		}
		:where(.featured-post__card:hover) :global(a.featured-post__title) {
			text-decoration: underline;
			text-underline-offset: 4px;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.featured-post__card {
			transition: border-color 160ms cubic-bezier(0.2, 0, 0, 1);
		}
		.featured-post__more::after {
			display: inline-block;
			transition: transform 160ms cubic-bezier(0.2, 0, 0, 1);
		}
		@media (hover: hover) {
			:where(.featured-post__card:hover) .featured-post__more::after {
				transform: translateX(3px);
			}
		}
	}

	/*
	 * Image left: side by side from tablets up, the picture on the left whichever way the text runs; an entry without a
	 * picture has its text across the whole card. The picture takes exactly its share of what the card's gap leaves.
	 */
	@media (min-width: 768px) {
		.featured-post__card {
			padding: var(--so-space-lg);
		}
		:where(.featured-post--layout-image-left) .featured-post__card:where(:has(.featured-post__media)) {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-xl);
		}
		:where(.featured-post--layout-image-left) .featured-post__card:where(:has(.featured-post__media):dir(rtl)) {
			flex-direction: row-reverse;
		}
		:where(.featured-post--layout-image-left) .featured-post__media {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--featured-split) / 12);
		}
		:where(.featured-post--layout-image-left .featured-post__card:has(.featured-post__media)) .featured-post__body {
			flex: 1 1 0;
		}
		:where(.featured-post--layout-standard) :global(.featured-post__image) {
			aspect-ratio: 2/1;
		}
	}
	@media (min-width: 1024px) {
		.featured-post__lead {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
