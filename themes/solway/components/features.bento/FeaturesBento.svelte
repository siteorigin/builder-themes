<script>
	/**
	 * A lighter service overview on the same system as the service guide: one featured panel with a large picture beside
	 * a column of compact rows, each a name, a line about it and a link, with a small picture when it has one. The rows
	 * are ruled, not boxed, so the featured service reads first and the rest are easy to scan. Pictures are optional
	 * everywhere.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What a visit can include',
		headingLevel = 'h2',
		lead = 'We start with a conversation and choose the next steps together.',
		featuredTitle = 'A first appointment, unhurried',
		featuredDescription = 'We give you time to explain what is going on, look at how you move, and agree what happens next.',
		featuredImage = null,
		featuredLinkLabel = '',
		featuredLink = null,
		pinFeatured = true,
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// With no section heading, keep its level for the items. Reserve Heading 1 for the page title.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) || headingLevel === 'h1' ? 1 : 0), 6)}`);
	const hasAction = $derived(has(featuredLinkLabel) && has(featuredLink));
	const hasCopy = $derived(has(featuredTitle) || has(featuredDescription) || hasAction);
	const hasFeatured = $derived(hasCopy || has(featuredImage));
	const words = (item) => has(item?.title) || has(item?.description) || (has(item?.linkLabel) && has(item?.link));
	const rows = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || words(item) || has(item?.image)));
	const stacked = $derived(variant_layout === 'above' || !hasFeatured || !rows.length);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasFeatured || rows.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['bento__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['bento__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="bento__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if hasFeatured || rows.length}
			<div class={['bento__grid', stacked && 'bento__grid--stacked', so_o?.grid]}>
				<div class={['bento__pair', so_o?.pair]}>
					{#if hasFeatured}
						<div class={['bento__featured', !has(featuredImage) && 'bento__featured--plain',
							!has(featuredImage) && variant_tone !== 'opening' ? 'bento__featured--tone-opening' : 'so-surface',
							!stacked && pinFeatured && 'bento__featured--sticky', so_o?.featured]}>
							{#if has(featuredImage)}
								<div class="bento__frame">
									<SoImage image={featuredImage} eager={so_eager} sizes="auto, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
								</div>
							{/if}
							{#if hasCopy}
								<div class={['bento__featured-body', so_o?.featuredBody]}>
									{#if has(featuredTitle)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('featuredTitle')} class={['bento__featured-title', so_o?.featuredTitle]}>{featuredTitle}</svelte:element>
									{/if}
									{#if has(featuredDescription)}<p data-so-text={so_text?.('featuredDescription')} class={['bento__featured-text', so_o?.featuredText]}>{@render prose(featuredDescription)}</p>{/if}
									{#if hasAction}
										<SoLink data-so-text={so_text?.('featuredLinkLabel')} link={featuredLink} appearance="text" class="bento__link">{featuredLinkLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</div>
					{/if}
					{#if rows.length}
						<ul role="list" class={['bento__rows', so_o?.rows]}>
							{#each items ?? [] as item (item.id)}
								{#if rows.includes(item)}
									<li class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
										{#if words(item) || so_editing}
											<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
												{#if has(item.title) || so_editing}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>{/if}
												{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
												{#if has(item.linkLabel) && has(item.link)}
													<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="bento__link">{item.linkLabel}</SoLink>
												{/if}
											</div>
										{/if}
										{#if has(item.image)}
											<SoImage image={item.image} sizes="auto, 100vw" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
										{/if}
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
				</div>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.bento {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.bento:where(.bento--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.bento:where(.bento--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.bento__inner {
		container: overview / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	.bento__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
	}
	.bento__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.bento--tone-inverse) .bento__eyebrow {
		color: var(--so-color-accent);
	}
	.bento__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.bento__lead {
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
	:where(.bento--tone-inverse) .bento__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The featured panel beside the rows: stacked on a phone, side by side from desktop, the featured panel on the
	   start side (or the end side in the Featured at end layout). The rows set the height; the featured picture
	   takes whatever the panel is taller than its text. */
	.bento__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.bento__pair {
		--bento-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: inherit;
		align-items: start;
		min-width: 0;
	}
	/* Use the space left after the chosen gap. Each side keeps its own height, even with eight services. */
	@container overview (width >= 56rem) {
		.bento__grid {
			gap: var(--so-space-2xl);
		}
		.bento__pair:where(.bento__grid:not(.bento__grid--stacked) > *) {
			display: flex;
		}
		.bento__featured {
			flex: var(--bento-split) 1 0;
		}
		.bento__rows {
			flex: calc(12 - var(--bento-split)) 1 0;
			min-inline-size: 0;
		}
		.bento__featured--sticky {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.bento--layout-featured-end) .bento__featured {
			order: 1;
		}
	}

	.bento__featured {
		display: flex;
		flex-direction: column;
		min-width: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
	}
	.bento__frame {
		overflow: hidden;
		border-start-start-radius: calc(var(--so-radius-lg) - 1px);
		border-start-end-radius: calc(var(--so-radius-lg) - 1px);
	}
	.bento__frame:where(:only-child) {
		border-radius: inherit;
	}
	:where(.bento__frame) :global(.bento__featured-image) {
		display: block;
		width: 100%;
		min-height: 0;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: 50% 25%;
	}
	.bento__featured-body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		padding: var(--so-space-lg);
	}
	/* With no picture the panel is as tall as its words, and they are larger: the one to read first. */
	.bento__featured:where(.bento__featured--plain) {
		align-self: start;
		border-color: transparent;
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.bento__featured--plain) .bento__featured-body {
		gap: var(--so-space-sm);
		padding: var(--so-space-xl);
	}
	.bento__featured-title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.bento__featured-text {
		max-width: 27em;
		color: var(--so-color-muted);
	}
	.bento__featured-title:where(.bento__featured--plain *) {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
	}
	.bento__featured-text:where(.bento__featured--plain *) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}

	/* The rows: ruled, with the name and a line, and a small picture at the end when there is one. */
	.bento__rows {
		--bento-thumb: 5.5;
		container: overview-rows / inline-size;
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.bento__card {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.bento__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-size: calc(var(--so-text-h3-size) * 0.88);
	}
	.bento__text {
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.bento--tone-inverse) .bento__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.bento__card) :global(.bento__card-image) {
		flex: none;
		width: min(28cqi, calc(var(--bento-thumb) * 1rem));
		max-inline-size: 32%;
		aspect-ratio: 1;
		object-fit: cover;
		object-position: 50% 25%;
		border-radius: var(--so-radius-md);
	}
	/* A fingertip tall, the arrow still on the label's line. */
	:where(.bento__body, .bento__featured-body) :global(.bento__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		max-inline-size: 100%;
		min-inline-size: min(44px, 100%);
		margin-block-end: calc(var(--so-space-sm) * -1);
	}
	.bento:where(.bento--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.bento--tone-opening) .bento__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.bento--tone-opening) :is(.bento__lead, .bento__text) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.bento__featured--plain:where(.bento--tone-opening *) {
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.bento__featured-text:where(.bento--tone-opening .bento__featured--plain *) {
		color: var(--so-color-muted);
	}
	@container overview-rows (width < 22rem) {
		.bento__card {
			gap: var(--so-space-sm);
		}
	}
	@container overview (width >= 44rem) {
		:where(.bento__grid--stacked) .bento__featured:where(:has(> .bento__frame + .bento__featured-body)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.bento__grid--stacked) .bento__frame:where(:not(:only-child)) {
			border-start-end-radius: 0;
			border-end-start-radius: calc(var(--so-radius-lg) - 1px);
		}
		:where(.bento__grid--stacked .bento__frame:not(:only-child)) :global(.bento__featured-image) {
			height: 100%;
		}
		:where(.bento__grid--stacked) .bento__featured-body {
			align-self: center;
			padding: var(--so-space-xl);
		}
		:where(.bento__grid--stacked) .bento__rows:where(:has(> :nth-child(2))) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		:where(.bento__grid--stacked) .bento__card:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
</style>
