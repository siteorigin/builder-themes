<script>
	/**
	 * One reason large, the rest in a ledger: the featured item takes seven of twelve columns with its picture above a
	 * larger serif title, and beside it the other items hang from an ink rule as rows parted by hairlines, each a serif
	 * title and a sentence, with a small picture at the row's end when it has one. No cards and no boxes. The layout
	 * puts the featured item on the end side instead; it leads the list either way.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Why independent',
		heading = 'Advice that answers to you, and nobody else',
		headingLevel = 'h2',
		lead = 'What it means, in practice, to work with a firm that is not owned by a bank or an insurer.',
		featured = {
			title: 'Free to recommend anything on the market',
			description: 'We can suggest any pension, investment or policy that suits you, and we are paid by you rather than by the companies whose products we recommend.',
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
	/** One level below the section's heading, or its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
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
		<ul class={['bento__grid', so_o?.grid]} style:--bento-rows={Array.isArray(items) ? items.length : 0}>
			<li class={['bento__featured', so_o?.featured]}>
				<SoImage image={featured?.image} eager={so_eager} sizes="(min-width: 1024px) 680px, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
				{#if has(featured?.title) || has(featured?.description) || has(featured?.linkLabel)}
					<div class={['bento__body', so_o?.featuredBody]}>
						{#if has(featured?.title)}<svelte:element this={itemHeading} class={['bento__title', so_o?.featuredTitle]}>{featured.title}</svelte:element>{/if}
						{#if has(featured?.description)}<p class={['bento__text', so_o?.featuredText]}>{@render prose(featured.description)}</p>{/if}
						{#if has(featured?.linkLabel)}
							<SoLink link={featured.link} appearance="text" class="bento__link">{featured.linkLabel}</SoLink>
						{/if}
					</div>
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
						<SoImage image={item.image} sizes="120px" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.bento {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.bento) {
		--bento-rule: var(--so-color-border);
		--bento-mark: var(--so-color-brand);
	}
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
		--bento-rule: color-mix(in srgb, currentColor 22%, transparent);
		--bento-mark: var(--so-color-accent);
	}

	.bento__inner {
		display: grid;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.bento__intro {
		max-width: 44rem;
	}
	.bento__eyebrow {
		color: var(--bento-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.bento__eyebrow) + .bento__heading {
		margin-block-start: var(--so-space-xs);
	}
	.bento__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.bento__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.bento__grid {
		--bento-featured-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
	}

	/* The featured item: its picture square-cornered on top, the words under it. */
	.bento__featured {
		display: grid;
		gap: var(--so-space-lg);
		align-content: start;
		min-width: 0;
		padding-block-end: var(--so-space-2xl);
	}
	:where(.bento__featured) :global(.bento__featured-image) {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}
	.bento__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.bento__featured) .bento__title {
		max-width: 16em;
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.bento__text {
		max-width: 32em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.bento__body) :global(.bento__link) {
		margin-block-start: var(--so-space-sm);
	}

	/* The other items: rows hung from an ink rule, parted by hairlines. */
	.bento__card {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--bento-rule);
	}
	:where(.bento__featured) + .bento__card {
		border-block-start: 1px solid currentColor;
	}
	:where(.bento__card) :global(.bento__card-image) {
		width: 6rem;
		height: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}

	@media (min-width: 1024px) {
		/* A row for each item beside the featured one, and a last row that takes up whatever height it leaves. */
		.bento__grid {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-rows: repeat(var(--bento-rows, 0), auto) 1fr;
			column-gap: var(--so-grid-gutter);
		}
		.bento__featured {
			grid-column: 1 / span var(--bento-featured-share);
			grid-row: 1 / -1;
			padding-block-end: 0;
		}
		.bento__card {
			grid-column: calc(var(--bento-featured-share) + 1) / -1;
		}
		:where(.bento--layout-featured-end) .bento__featured {
			grid-column: calc(13 - var(--bento-featured-share)) / -1;
		}
		:where(.bento--layout-featured-end) .bento__card {
			grid-column: 1 / span calc(12 - var(--bento-featured-share));
		}
	}
</style>
