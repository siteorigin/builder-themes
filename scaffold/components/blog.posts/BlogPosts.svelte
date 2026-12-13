<script>
	/**
	 * Posts, plain: an eyebrow, a heading and supporting copy, then a list of a collection's newest entries, each with
	 * its featured image, category, title as the link, date, author, excerpt and a Read more cue, each of those but the
	 * title shown as the placement chooses. Its options (tone, the layout, the columns and the image shape) are modifier
	 * classes for the theme to design; Text only shows no pictures. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
	 *
	 * The Builder fills `items` from the collection, category, tag and count chosen; the component only draws them, with
	 * an optional message when there are none. The Read more cue follows the title's link too, but is left out of the Tab order and
	 * hidden from screen readers, which hear the title's link once.
	 */
	import { has, isDate } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Latest articles',
		headingLevel = 'h2',
		lead = '',
		collection = '',
		category = '',
		tag = '',
		count = 3,
		columns = '3',
		thumbnails = true,
		imageShape = 'auto',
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
		variant_layout = 'grid',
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
	// The featured layout sets the newest entry apart, beside the others.
	const apart = $derived(variant_layout === 'featured' && entries.length > 1);
	const pictured = $derived(variant_layout !== 'text' && (variant_layout !== 'index' || thumbnails));
	const dated = (item) => showDate && has(item.dateLabel);
	const authored = (item) => showAuthor && has(item.byline);
</script>

{#snippet card(item)}
	<article class={['posts__card', so_o?.card]}>
		{#if pictured && has(item.image)}<SoImage image={item.image} sizes="auto, 100vw" class={['posts__image', so_o?.cardImage]} />{/if}
		<div class={['posts__body', so_o?.cardBody]}>
			{#if showCategories && has(item.category)}<p class={['posts__category', so_o?.cardCategory]}>{item.category}</p>{/if}
			<SoLink link={item.pageLink} appearance="plain" class={['posts__title', so_o?.cardTitle]}>{item.title}</SoLink>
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
				<SoLink link={item.pageLink} appearance="text" tabindex="-1" aria-hidden="true" class={['posts__more', so_o?.cardReadMore]}>{readMoreLabel}</SoLink>
			{/if}
		</div>
	</article>
{/snippet}

{#snippet list(shown)}
	<ul class={['posts__list', so_o?.list]}>
		{#each shown as item (item.id)}
			<li class="posts__item">
				{@render card(item)}
			</li>
		{/each}
	</ul>
{/snippet}

{#if shown}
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
				{#if apart}
					<div class={['posts__spread', so_o?.spread]}>
						<div class={['posts__lead-story', so_o?.leadStory]}>{@render card(entries[0])}</div>
						<div class={['posts__index-side', so_o?.indexSide]}>{@render list(entries.slice(1))}</div>
					</div>
				{:else}
					{@render list(entries)}
				{/if}
			{/if}
			{#if empty && has(emptyMessage)}
				<p data-so-text={so_text?.('emptyMessage')} class={['posts__notice', so_o?.notice]}>{emptyMessage}</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. Besides the splits the
	 * contract declares (below), the only styles a plain template has: everything else is the theme's to design.
	 */
	:where(.posts--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.posts--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.posts--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * The spread's split: how many of twelve columns the featured entry takes beside the others. And the card's: how
	 * many of ten its picture takes beside its text, in the layouts that set them side by side.
	 */
	:where(.posts__spread) {
		--posts-split: 8;
	}
	:where(.posts__card) {
		--posts-card-split: 4;
	}
	@media (min-width: 768px) {
		:where(.posts__spread) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.posts__spread > .posts__lead-story) {
			grid-column: span var(--posts-split);
			min-width: 0;
		}
		:where(.posts__spread > .posts__index-side) {
			grid-column: span calc(12 - var(--posts-split));
			min-width: 0;
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) :where(.posts__card) {
			display: flex;
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) :where(.posts__card) :global(:where(.posts__image)) {
			flex: 0 0 calc(100% * var(--posts-card-split) / 10);
			min-width: 0;
		}
		:where(.posts--layout-image-right) :global(:where(.posts__image)) {
			order: 1;
		}
		:where(.posts--layout-image-left, .posts--layout-image-right, .posts--layout-alternating) :where(.posts__card > .posts__body) {
			flex: 1 1 0;
			min-width: 0;
		}
	}
</style>
