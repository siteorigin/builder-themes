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
		lead = 'One main service, and the smaller things that sit around it.',
		featured = {
			title: 'A first appointment, unhurried',
			description: 'We give you time to explain what is going on, look at how you move, and agree what happens next.',
			image: { src: null, alt: '' },
			linkLabel: '',
			link: null
		},
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const hasFeatured = $derived(has(featured?.title) || has(featured?.description) || has(featured?.linkLabel) || has(featured?.image));
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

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
		{#if hasFeatured || has(items)}
			<div class={['bento__grid', !hasFeatured && 'bento__grid--rows', so_o?.grid]}>
				<div class={['bento__pair', so_o?.pair]}>
					{#if hasFeatured}
						<div class={['bento__featured', !has(featured?.image) && 'bento__featured--plain', 'so-surface', so_o?.featured]}>
							{#if has(featured?.image)}
								<SoImage image={featured.image} eager={so_eager} sizes="auto, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
							{/if}
							{#if has(featured?.title) || has(featured?.description) || has(featured?.linkLabel)}
								<div class={['bento__featured-body', so_o?.featuredBody]}>
									{#if has(featured?.title)}<svelte:element this={itemHeading} class="bento__featured-title">{featured.title}</svelte:element>{/if}
									{#if has(featured?.description)}<p class={['bento__featured-text', so_o?.featuredText]}>{@render prose(featured.description)}</p>{/if}
									{#if has(featured?.linkLabel)}
										<SoLink link={featured.link} appearance="text" class="bento__link">{featured.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
						</div>
					{/if}
					{#if has(items)}
						<ul class={['bento__rows', so_o?.rows]}>
							{#each items as item (item.id)}
								<li class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
									<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
										<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
										{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
										{#if has(item.linkLabel)}
											<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="bento__link">{item.linkLabel}</SoLink>
										{/if}
									</div>
									{#if has(item.image)}
										<SoImage image={item.image} sizes="auto, 100vw" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
									{/if}
								</li>
							{/each}
						</ul>
					{/if}
				</div>
			</div>
		{/if}
	</div>
</section>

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
		max-width: 34em;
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
	@media (min-width: 1024px) {
		.bento__grid {
			gap: var(--so-space-2xl);
			align-items: stretch;
		}
		:where(.bento--layout-featured-end) .bento__featured {
			order: 1;
		}
	}
	:where(.bento__grid--rows) .bento__rows {
		grid-column: 1 / -1;
	}

	/* The pair takes the space between its two sides from the Grid part, so a gap set there reaches it. */
	.bento__pair {
		--bento-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: inherit;
		align-items: stretch;
		min-width: 0;
	}
	@media (min-width: 1024px) {
		.bento__pair {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--bento-split) / 12) minmax(0, 1fr);
		}
		:where(.bento--layout-featured-end) .bento__pair {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * (12 - var(--bento-split)) / 12) minmax(0, 1fr);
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
	:where(.bento__featured) :global(.bento__featured-image) {
		flex: none;
		width: 100%;
		min-height: 0;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: 50% 25%;
		border-start-start-radius: calc(var(--so-radius-lg) - 1px);
		border-start-end-radius: calc(var(--so-radius-lg) - 1px);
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
		max-width: 32em;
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
		max-width: 30em;
		color: var(--so-color-muted);
	}
	:where(.bento--tone-inverse) .bento__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	:where(.bento__card) :global(.bento__card-image) {
		flex: none;
		width: 5.5rem;
		aspect-ratio: 1;
		object-fit: cover;
		object-position: 50% 25%;
		border-radius: var(--so-radius-md);
	}
	/* A fingertip tall, the arrow still on the label's line. */
	:where(.bento__body, .bento__featured-body) :global(.bento__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-block-end: calc(var(--so-space-sm) * -1);
	}
</style>
