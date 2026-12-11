<script>
	/**
	 * Ruled grid. The move: a grid with no boxes, every cell hung from its own hairline under one strong rule, the
	 * featured cell spanning two columns and two rows with a framed picture, the others filling in beside and below it.
	 * The featured cell can sit at either end of the row.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Why Northline',
		heading = 'A small firm, set up to stay close to the work',
		headingLevel = 'h2',
		lead = 'We keep the team small on purpose, so the person who advises you is the person who knows your business.',
		featured = {
			title: 'One adviser from the first call to the last meeting',
			description:
				'You do not meet a partner and then hand over to a junior. The adviser who scopes the work does the work, and writes the report you read at the end.',
			image: { src: null, alt: '' },
			linkLabel: '',
			link: null
		},
		items = [],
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

	/** Each cell's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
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
		<ul class={['bento__grid', so_o?.grid]}>
			<li class={['bento__featured', so_o?.featured]}>
				<SoImage image={featured?.image} eager={so_eager} sizes="auto, (min-width: 1024px) 800px, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
				{#if has(featured?.title) || has(featured?.description) || has(featured?.linkLabel)}
					<div class={['bento__body', 'bento__body--featured', so_o?.featuredBody]}>
						{#if has(featured?.title)}<svelte:element this={itemHeading} class="bento__title bento__title--featured">{featured.title}</svelte:element>{/if}
						{#if has(featured?.description)}<p class="bento__text bento__text--featured">{@render prose(featured.description)}</p>{/if}
						{#if has(featured?.linkLabel)}
							<SoLink link={featured.link} appearance="text" class="bento__link">{featured.linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</li>
			{#each items as item (item.id)}
				<li class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
					{#if has(item.image)}
						<SoImage image={item.image} sizes="auto, (min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
					{/if}
					<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
						<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class="bento__text">{@render prose(item.description)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="bento__link">{item.linkLabel}</SoLink>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	/* Each tone paints its ground at no specificity. */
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
		--bento-quiet: var(--so-color-muted);
		--bento-rule: color-mix(in srgb, currentColor 14%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.bento:where(.bento--tone-inverse) {
		--bento-quiet: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
	}

	.bento__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.bento__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The gold square before the eyebrow is a mark, never text. */
	.bento__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.bento__eyebrow::before {
		content: '';
		flex: none;
		width: 0.5em;
		height: 0.5em;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 0.5em) / 2);
		background: var(--so-color-accent);
	}
	:where(.bento--tone-inverse) .bento__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.bento__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.bento__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--bento-quiet);
	}

	/* The grid: one strong rule across its top (drawn over the first row's hairlines), then a hairline over every cell. */
	.bento__grid {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
	}
	.bento__grid::before {
		content: '';
		position: absolute;
		inset-block-start: 0;
		inset-inline: 0;
		border-block-start: 1px solid currentColor;
		pointer-events: none;
	}
	.bento__featured,
	.bento__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block: var(--so-space-lg) var(--so-space-xl);
		border-block-start: 1px solid var(--bento-rule);
	}
	.bento__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.bento__text {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--bento-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.bento__body) :global(.bento__link) {
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
	}
	/* Pictures are framed in a hairline and never stretched. */
	:where(.bento__featured) :global(.bento__featured-image),
	:where(.bento__card) :global(.bento__card-image) {
		width: 100%;
		height: auto;
		border: 1px solid var(--bento-rule);
		border-radius: var(--so-radius-lg);
		object-fit: cover;
	}
	:where(.bento__featured) :global(.bento__featured-image) {
		aspect-ratio: 16 / 9;
	}
	:where(.bento__card) :global(.bento__card-image) {
		aspect-ratio: 3 / 2;
	}

	@media (min-width: 768px) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
		}
		.bento__featured {
			grid-column: 1 / -1;
		}
	}

	/* From desktop the featured cell spans two columns and two rows, at the start or the end of the row. */
	@media (min-width: 1024px) {
		.bento__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.bento__featured {
			grid-column: span 2;
			grid-row: span 2;
		}
		:where(.bento--layout-featured-end) .bento__featured {
			grid-column: 2 / span 2;
			grid-row: 1 / span 2;
		}
	}
</style>
