<script>
	/**
	 * Ruled matrix: an asymmetric ruled grid with one large cell.
	 *
	 * The strong move: the featured note is one large cell (two columns by two rows) and the rest are single cells, all
	 * separated by 1px rules in one ruled matrix, so the section reads like a page layout of a magazine. Every cell is
	 * complete with no picture; a picture sits flush at the top of a small cell and at the foot of the large one.
	 * Two columns on tablet (the large cell across both), one on a phone.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'A small magazine, made slowly',
		headingLevel = 'h2',
		lead = 'Four issues a year, each planned for about ten weeks and written by people who went to the place they describe.',
		featured = {
			title: 'Written on location',
			description: 'Contributors go to the place they write about and say how long they stayed. Every piece in the magazine begins that way, and the time spent is printed under the headline.',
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
				{#if has(featured?.title) || has(featured?.description) || has(featured?.linkLabel)}
					<div class={['bento__body', so_o?.featuredBody]}>
						{#if has(featured?.title)}<svelte:element this={itemHeading} class="bento__title">{featured.title}</svelte:element>{/if}
						{#if has(featured?.description)}<p class="bento__text">{@render prose(featured.description)}</p>{/if}
						{#if has(featured?.linkLabel)}
							<SoLink link={featured.link} appearance="text" class="bento__link">{featured.linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(featured?.image)}
					<SoImage image={featured.image} eager={so_eager} sizes="100vw" class={['bento__featured-image', so_o?.featuredImage]} />
				{/if}
			</li>
			{#each items as item (item.id)}
				<li class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
					<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
						<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class="bento__text">{@render prose(item.description)}</p>{/if}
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
	</div>
</section>

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.bento--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--bento-rule: var(--so-color-border);
		--bento-muted: var(--so-color-muted);
		--bento-kicker: var(--so-color-brand);
	}
	:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--bento-rule: var(--so-color-border);
		--bento-muted: var(--so-color-muted);
		--bento-kicker: var(--so-color-brand);
	}
	:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--bento-rule: color-mix(in srgb, currentColor 30%, transparent);
		--bento-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--bento-kicker: var(--so-color-accent);
	}

	.bento {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.bento__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.bento__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.bento__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--bento-kicker);
	}
	.bento__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.bento__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	/* The matrix: every cell draws its start and top rule, the grid closes the end and foot, so each rule is drawn once. */
	.bento__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-auto-flow: row dense;
		border-block-end: 1px solid var(--bento-rule);
		border-inline-end: 1px solid var(--bento-rule);
	}
	.bento__featured,
	.bento__card {
		display: flex;
		flex-direction: column;
		min-width: 0;
		border-block-start: 1px solid var(--bento-rule);
		border-inline-start: 1px solid var(--bento-rule);
	}
	.bento__body {
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: flex-start;
		row-gap: var(--so-space-xs);
		padding: var(--so-space-lg);
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform);
	}
	.bento__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		max-width: 30em;
	}
	/* The large cell speaks one size up. */
	:where(.bento__featured) .bento__title {
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.bento__featured) .bento__text {
		max-width: 28em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.bento__link {
		margin-block-start: auto;
	}
	/* A text link keeps a 44px target. */
	:where(.bento__body) :global(.bento__link:where(.so-btn--text)) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}

	/* Pictures run flush to the cell's edges: at the foot of the large cell, at the head of a small one. */
	:where(.bento__featured, .bento__card) :global(:is(.bento__featured-image, .bento__card-image)) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: 0;
	}
	:where(.bento__card) :global(.bento__card-image) {
		order: -1;
	}
	:where(.bento__featured) :global(.bento__featured-image) {
		border-block-start: 1px solid var(--bento-rule);
	}
	:where(.bento__card) :global(.bento__card-image) {
		border-block-end: 1px solid var(--bento-rule);
	}

	@media (min-width: 768px) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.bento__featured {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.bento__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.bento__featured {
			grid-column: 1 / span 2;
			grid-row: 1 / span 2;
		}
		/* The picture takes all the height the words leave, so the large cell is full whatever stands beside it. */
		:where(.bento__featured:has(:global(.bento__featured-image))) .bento__body {
			flex: none;
		}
		:where(.bento__featured) :global(.bento__featured-image) {
			flex: 1 1 auto;
			block-size: 0;
			min-block-size: 24rem;
			aspect-ratio: auto;
		}
		/* With no picture the featured note is a wide cell of one row, so it never holds an empty panel under its words. */
		.bento__featured:where(:not(:has(:global(.bento__featured-image)))) {
			grid-row: 1;
		}
		/* The large cell on the end side: the other cells fill the first column beside it. */
		:where(.bento--layout-featured-end) .bento__featured {
			grid-column: 2 / span 2;
		}
	}
</style>
