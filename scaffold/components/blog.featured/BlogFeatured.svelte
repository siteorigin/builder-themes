<script>
	/**
	 * Featured post, plain: an eyebrow, a heading and supporting copy, then one entry of a collection shown on its own:
	 * its featured image, category, title as the link, date, author and excerpt. Its options (tone, and the image beside
	 * the text or above it) are modifier classes for the theme to design. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const entries = $derived((items ?? []).filter((item) => has(item?.pageLink) && has(item.title)));
	const empty = $derived(!entries.length && showEmpty);
	const shown = $derived(so_editing || entries.length || (empty && (hasIntro || has(emptyMessage))));
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
</script>

{#if shown}
	<section
		class={['featured-post', 'so-section', `featured-post--tone-${variant_tone}`, `featured-post--layout-${variant_layout}`, `featured-post--shape-${imageShape.replace('/', '-')}`, !framed && 'featured-post--plain', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['featured-post__inner', so_o?.container]}>
			<div class={['featured-post__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="featured-post__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['featured-post__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['featured-post__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
			{#each entries as item (item.id)}
				<article class={['featured-post__card', so_o?.card]}>
					{#if variant_layout !== 'text' && has(item.image)}<SoImage image={item.image} sizes="auto, 100vw" class={['featured-post__image', so_o?.cardImage]} />{/if}
					<div class={['featured-post__body', so_o?.cardBody]}>
						{#if showCategories && has(item.category)}<p class={['featured-post__category', so_o?.cardCategory]}>{item.category}</p>{/if}
						<svelte:element class="featured-post__title-heading" this={itemHeading}>
							<SoLink link={item.pageLink} appearance="plain" class={['featured-post__title', so_o?.cardTitle]}>{item.title}</SoLink>
						</svelte:element>
						{#if (showDate && has(item.dateLabel)) || (showAuthor && has(item.byline))}
							<p class={['featured-post__meta', so_o?.cardMeta]}>
								{#if showDate && has(item.dateLabel)}
									{#if isDate(item.date)}<time datetime={item.date}>{item.dateLabel}</time>{:else}<span>{item.dateLabel}</span>{/if}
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
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. Besides the split the contract
	 * declares (below), the only styles a plain template has: everything else is the theme's to design.
	 */
	:where(.featured-post--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.featured-post--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.featured-post--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * The Card's split, in the image-left layout: how many of twelve columns the picture takes beside the text.
	 * Plainly: side by side from tablet up, each its share of what the gap leaves; stacked below.
	 */
	:where(.featured-post__card) {
		--featured-split: 6;
	}
	@media (min-width: 768px) {
		:where(:is(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__card) {
			display: flex;
		}
		:where(.featured-post--layout-image-right .featured-post__card) :global(:where(.featured-post__image)) {
			order: 1;
		}
		:where(:is(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__card) :global(:where(.featured-post__image)) {
			flex: 0 0 calc(100% * var(--featured-split) / 12);
			min-width: 0;
		}
		:where(:is(.featured-post--layout-image-left, .featured-post--layout-image-right) .featured-post__card > .featured-post__body) {
			flex: 1 1 0;
			min-width: 0;
		}
	}
</style>
