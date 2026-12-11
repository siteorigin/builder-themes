<script>
	/**
	 * The table spread: one large 3:2 feature on a paper mat beside a ruled list of smaller entries, all on one plane
	 * (no cards, no tiles), like the two pages of an open menu. The feature leads the list in the source either way;
	 * its layout option puts it on the end side from desktop up.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		featured = {
			title: 'The featured item',
			description: 'A few sentences about the item that leads the grid.',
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

	/** Each card's title sits one level below the section's heading (Heading 6 at most), or at its level when the heading is cleared, so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived.by(() => {
		const level = Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2);
		return `h${has(heading) ? Math.min(level + 1, 6) : level}`;
	});
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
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
		<ul class={['bento__grid', so_o?.grid]}>
			<li class={['bento__featured', so_o?.featured]}>
				<div class="bento__figure">
					<SoImage image={featured?.image} eager={so_eager} sizes="auto, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
				</div>
				{#if has(featured?.title) || has(featured?.description) || has(featured?.linkLabel)}
					<div class={['bento__body', so_o?.featuredBody]}>
						{#if has(featured?.title)}<svelte:element this={itemHeading} class="bento__title">{featured.title}</svelte:element>{/if}
						{#if has(featured?.description)}<p class="bento__text">{@render prose(featured.description)}</p>{/if}
						{#if has(featured?.linkLabel)}
							<SoLink link={featured.link} appearance="text" class="bento__link">{featured.linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</li>
			{#each items as item (item.id)}
				<li class={['bento__card', has(item.image) && 'bento__card--picture', so_o?.card, so_oi?.[item.id]?.card]}>
					<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
						<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class="bento__text">{@render prose(item.description)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="bento__link">{item.linkLabel}</SoLink>
						{/if}
					</div>
					{#if has(item.image)}
						<div class="bento__thumb">
							<SoImage image={item.image} sizes="auto, 200px" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	:where(.bento--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.bento {
		padding-block: var(--so-space-section);
	}
	.bento__inner {
		--bento-rule: color-mix(in srgb, currentColor 40%, transparent);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The masthead: two rules over the heading, then the heading and its note. */
	.bento__intro {
		display: grid;
		row-gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.bento__intro::before {
		content: '';
		display: block;
		block-size: 6px;
		margin-block-end: var(--so-space-lg);
		border-block-start: 2px solid currentColor;
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
	}
	.bento__eyebrow {
		margin: 0;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.bento__heading {
		max-inline-size: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.bento__lead {
		max-inline-size: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	:where(.bento--tone-default, .bento--tone-muted) .bento__lead {
		color: var(--so-color-muted);
	}
	@media (min-width: 1024px) {
		:where(.bento__intro:has(.bento__lead)) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-grid-gutter);
		}
		.bento__intro::before {
			grid-column: 1 / -1;
		}
		.bento__lead {
			grid-column: 2;
			grid-row: 2 / span 2;
			align-self: end;
			margin-block-start: 0;
		}
	}

	/* The spread: the feature and a ruled list on one plane. Stacked on a phone; two pages from desktop up. */
	.bento__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
	}
	.bento__featured {
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: 1px dotted var(--bento-rule);
	}
	.bento__card {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-space-md);
		min-inline-size: 0;
		padding-block: var(--so-space-md);
		border-block-start: 1px dotted var(--bento-rule);
	}
	.bento__card--picture {
		grid-template-columns: minmax(0, 1fr) clamp(6rem, 28vw, 8.5rem);
	}
	.bento__card:where(:last-child) {
		border-block-end: 1px dotted var(--bento-rule);
	}
	@media (min-width: 1024px) {
		.bento__grid {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			grid-auto-flow: row;
		}
		.bento__featured {
			grid-column: 1;
			grid-row: 1 / span 8;
			padding-inline-end: var(--so-space-2xl);
			border-inline-end: 1px dotted var(--bento-rule);
		}
		.bento__card {
			grid-column: 2;
			padding-inline-start: var(--so-space-2xl);
			padding-block: var(--so-space-lg);
		}
		:where(.bento--layout-featured-end) .bento__grid {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
		:where(.bento--layout-featured-end) .bento__featured {
			grid-column: 2;
			padding-inline: var(--so-space-2xl) 0;
			border-inline-end: 0;
			border-inline-start: 1px dotted var(--bento-rule);
		}
		:where(.bento--layout-featured-end) .bento__card {
			grid-column: 1;
			padding-inline: 0 var(--so-space-2xl);
		}
	}

	/* A paper mat: 3:2 for the feature, a small 4:3 thumbnail on each entry. */
	.bento__figure,
	.bento__thumb {
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
	}
	.bento__thumb {
		grid-column: 2;
		grid-row: 1;
		padding: var(--so-space-2xs);
	}
	:where(.bento--tone-inverse) :is(.bento__figure, .bento__thumb) {
		background: color-mix(in srgb, currentColor 6%, transparent);
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	.bento__figure {
		margin-block-end: var(--so-space-lg);
	}
	:where(.bento__figure) :global(.bento__featured-image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 3 / 2;
		min-block-size: 0;
		object-fit: cover;
	}
	:where(.bento__thumb) :global(.bento__card-image) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 4 / 3;
		min-block-size: 0;
		object-fit: cover;
	}
	/* Without a picture, the mat holds a quiet paper panel. */
	:where(.bento__figure, .bento__thumb) :global(.so-img--placeholder) {
		display: grid;
		place-items: center;
		border: 0;
		background: color-mix(in srgb, currentColor 7%, transparent);
		color: color-mix(in srgb, currentColor 55%, transparent);
	}

	.bento__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-inline-size: 0;
	}
	.bento__title {
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
	}
	:where(.bento__featured) .bento__title {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.bento__text {
		max-inline-size: 32em;
		margin-block-start: var(--so-space-xs);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: color-mix(in srgb, currentColor 84%, transparent);
	}
	:where(.bento--tone-default, .bento--tone-muted) .bento__text {
		color: var(--so-color-muted);
	}
	:where(.bento__body) > :global(.bento__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		padding-inline: 0;
	}
</style>
