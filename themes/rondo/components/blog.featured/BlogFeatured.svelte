<script>
	/** One live entry. A single link wraps the picture and the sheet without losing the title in the page outline. */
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
		variant_panel = 'field',
		imageShape = 'auto',
		showCategories = true,
		showAuthor = true,
		showDate = true,
		showExcerpt = true,
		showReadMore = false,
		readMoreLabel = 'Read more',
		so_eager = false,
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived(items.filter((item) => has(item.pageLink) && has(item.title)).slice(0, 1));
	const titleLevel = $derived(has(heading) ? `h${Math.min(6, Number(String(headingLevel).slice(1)) + 1 || 3)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
	const beside = $derived(variant_layout === 'image-left' || variant_layout === 'image-right');
	const shape = $derived(['16/9', '3/2', '4/3', '1/1', '3/4'].includes(imageShape) ? imageShape : undefined);
	const more = $derived(showReadMore && has(readMoreLabel));
	/** One article with a picture: the only case with a single line between the two to drag. */
	const lone = $derived(beside && entries.length === 1 && has(entries[0].image));
</script>

<!-- With no entry to feature (on the page of a collection's only entry, the feed leaves that entry out) and no words of
     its own, the band leaves the published page rather than publishing an empty padded strip. -->
{#if entries.length > 0 || hasIntro || so_editing === true}
<section class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, `featured-post--panel-${variant_panel}`, beside && 'featured-post--beside', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['featured-post__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['featured-post__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#each entries as item (item.id)}
			{@const pictured = has(item.image) && variant_layout !== 'text'}
			<article>
				<SoLink link={item.pageLink} card="div" aria-label={item.title} class="featured-post__link">
					<div class={['featured-post__card', pictured && 'featured-post__card--pictured', so_o?.card]} style:--featured-shape={shape}>
						{#if pictured}
							<div class={['featured-post__frame', lone && so_o?.picture]}>
								<SoImage
									image={item.image} eager={so_eager} class={['featured-post__image', so_o?.cardImage]}
									sizes={beside ? '(min-width: 1280px) 780px, (min-width: 1024px) 60vw, 100vw' : '(min-width: 1280px) 1200px, 100vw'}
								/>
							</div>
						{/if}
						<div class={['featured-post__body', so_o?.cardBody, lone && so_o?.words]}>
							{#if showCategories && has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
							<svelte:element this={titleLevel} class={['featured-post__title', /\S{24}/u.test(item.title) && 'featured-post__title--long', so_o?.cardTitle]}>{item.title}</svelte:element>
							{#if (showDate && has(item.dateLabel)) || (showAuthor && has(item.byline))}
								<p class={['featured-post__meta', so_o?.cardMeta]}>
									{#if showDate && has(item.dateLabel)}
										<span>{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}{item.dateLabel}{/if}</span>
									{/if}
									{#if showAuthor && has(item.byline)}<span>{item.byline}</span>{/if}
								</p>
							{/if}
							{#if showExcerpt && has(item.excerpt)}<p class={['featured-post__text', so_o?.cardText]}>{item.excerpt}</p>{/if}
							{#if more}<p class={['featured-post__more', so_o?.cardReadMore]} aria-hidden="true">{readMoreLabel}</p>{/if}
						</div>
					</div>
				</SoLink>
			</article>
		{/each}
	</div>
</section>
{/if}

<style>
	.featured-post {
		overflow-wrap: anywhere;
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
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.featured-post__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.featured-post__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.featured-post__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.featured-post__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.featured-post--tone-inverse) .featured-post__lead {
		color: var(--so-color-on-inverse);
	}

	.featured-post__card {
		display: flex;
		flex-direction: column;
		isolation: isolate;
		--featured-split: 7;
		--featured-overlap: 100;
		--featured-ground: var(--so-color-field, var(--so-color-brand));
		--featured-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--featured-step: calc(var(--so-space-2xl) * var(--featured-overlap) / 100);
		min-width: 0;
	}
	:where(.featured-post--panel-inverse) .featured-post__card {
		--featured-ground: var(--so-color-inverse);
		--featured-ink: var(--so-color-on-inverse);
	}
	:where(.featured-post--panel-accent) .featured-post__card {
		--featured-ground: var(--so-color-accent);
		--featured-ink: var(--so-color-inverse);
	}
	:where(.featured-post--panel-paper) .featured-post__card {
		--featured-ground: var(--so-color-surface);
		--featured-ink: var(--so-color-text);
	}
	.featured-post__frame {
		min-width: 0;
		overflow: clip;
	}
	:where(.featured-post__frame) :global(.featured-post__image) {
		width: 100%;
		aspect-ratio: var(--featured-shape, 16 / 10);
		object-fit: cover;
		border-radius: 0;
	}
	.featured-post__body {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-sm);
		min-width: 0;
		padding: var(--so-space-xl);
		background: var(--featured-ground);
		color: var(--featured-ink);
	}
	/* The sheet steps onto the foot of the picture. A title with no picture has the full width. */
	:where(.featured-post__card--pictured) .featured-post__body {
		margin-block-start: calc(var(--featured-step) * -0.5);
		margin-inline-start: auto;
		width: calc(100% - var(--so-space-lg));
	}
	@media (max-width: 479.98px) {
		.featured-post__body {
			padding: var(--so-space-lg);
		}
	}

	.featured-post__body > * {
		min-width: 0;
	}
	.featured-post__category,
	.featured-post__meta {
		order: -1;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.featured-post__meta {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-sm);
		font-variant-numeric: tabular-nums;
	}
	.featured-post__title {
		flex: 1 0 100%;
		color: inherit;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.featured-post__text {
		flex: 1 0 100%;
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.featured-post__more {
		display: block;
		flex-basis: 100%;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.featured-post__more::after {
		content: '→';
		margin-inline-start: var(--so-space-xs);
	}
	.featured-post__more:where(:global([dir='rtl'] *))::after {
		content: '←';
	}
	@media (hover: hover) {
		:where(.featured-post__card:hover) .featured-post__title {
			text-decoration: underline;
			text-decoration-thickness: 0.055em;
			text-underline-offset: 0.12em;
		}
	}

	@media (min-width: 768px) {
		:where(.featured-post--layout-standard .featured-post__card--pictured) .featured-post__body {
			width: 66.667%;
		}
		:where(.featured-post--layout-standard, .featured-post--layout-text) .featured-post__title {
			font-family: var(--so-text-h1-family);
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
			font-weight: var(--so-text-h1-weight);
			letter-spacing: var(--so-text-h1-tracking);
			text-transform: var(--so-text-h1-transform, none);
		}
		:where(.featured-post--beside .featured-post__card--pictured) .featured-post__body {
			width: 75%;
		}
	}
	@media (min-width: 1024px) {
		/* Left and right refer to the picture on the page, independent of the language. Keep
		   both boxes on their split. Only the panel colour reaches across the join. */
		:where(.featured-post--beside) .featured-post__card--pictured {
			flex-direction: row;
			align-items: end;
		}
		:where(:global([dir='rtl']) .featured-post--layout-image-left, .featured-post--layout-image-right:not(:global([dir='rtl'] *))) .featured-post__card--pictured {
			flex-direction: row-reverse;
		}
		:where(.featured-post--beside) .featured-post__frame {
			flex: 0 0 calc(100% * var(--featured-split) / 12);
		}
		:where(.featured-post--beside .featured-post__frame) :global(.featured-post__image) {
			aspect-ratio: var(--featured-shape, 4 / 3);
		}
		:where(.featured-post--beside .featured-post__card--pictured) .featured-post__body {
			flex: 1 1 0;
			width: auto;
			margin: 0;
			box-shadow: calc(-1 * var(--featured-step)) 0 var(--featured-ground);
		}
		:where(.featured-post--layout-image-right .featured-post__card--pictured) .featured-post__body {
			box-shadow: var(--featured-step) 0 var(--featured-ground);
		}
	}
	/* Long unbroken names stay legible even at the widest picture setting. */
	.featured-post__title:where(.featured-post__title--long) {
		font-size: var(--so-text-h3-size);
		letter-spacing: var(--so-text-h3-tracking);
		line-height: var(--so-text-h3-line-height);
	}
</style>
