<script>
	/**
	 * Feature grid, plain: an eyebrow, a heading and supporting copy, then a list of cards led by a featured one with a
	 * large picture; each card has a title, a description, an optional link and, for the others, an optional picture.
	 * Its layout (the featured card first or on the end side) is a modifier class for the theme to design; the featured
	 * card leads the list either way. It keeps the contract and carries no design: redesign it in the theme's own
	 * language.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Four places to spend a day here',
		headingLevel = 'h2',
		lead = 'The house is small enough to know by the second morning, and open to guests all day.',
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
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const featuredLink = $derived(has(featured?.linkLabel) && (has(featured?.link) || so_editing));
	const hasFeaturedCopy = $derived(has(featured?.title) || has(featured?.description) || featuredLink);
	const hasFeaturedSplit = $derived(hasFeaturedCopy && has(featured?.image));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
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
				{#if hasFeaturedCopy}
					<div class={[
						'bento__body',
						hasFeaturedSplit && (variant_layout === 'featured-end' ? so_o?.endCopy : so_o?.featuredCopy),
						so_o?.featuredBody
					]}>
						{#if has(featured?.title)}<svelte:element this={itemHeading} class="bento__title">{featured.title}</svelte:element>{/if}
						{#if has(featured?.description)}<p class="bento__text">{@render prose(featured.description)}</p>{/if}
						{#if featuredLink}
							<SoLink link={featured.link} appearance="text" class="bento__link">{featured.linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
				<SoImage image={featured?.image} eager={so_eager} sizes="100vw" class={[
					'bento__featured-image',
					hasFeaturedSplit && (variant_layout === 'featured-end' ? so_o?.endPicture : so_o?.featuredPicture),
					so_o?.featuredImage
				]} />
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
	/*
	 * Waypost's bento: a ruled mosaic. The featured item leads as a wide split (copy beside a 3:2 picture), the others
	 * follow as hairline-topped cells, each picture above its text at the same ratio. No boxes, no shadow.
	 */
	:where(.bento--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--bento-rule: var(--so-color-border);
		--bento-muted: var(--so-color-muted);
		--bento-accent: var(--so-color-brand);
	}
	:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--bento-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
		--bento-muted: var(--so-color-muted);
		--bento-accent: var(--so-color-brand);
	}
	:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--bento-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--bento-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--bento-accent: var(--so-color-accent);
	}

	.bento {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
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
	.bento__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--bento-accent);
	}
	.bento__heading {
		max-width: 18ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.bento__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--bento-muted);
	}

	.bento__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg) var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.bento__featured {
		--bento-split: 5;
		--bento-end-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--bento-rule);
	}
	.bento__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--bento-rule);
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
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.bento__text {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--bento-muted);
	}
	:where(.bento__body) :global(.bento__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
	/* A picture sits above its text whichever order the markup has them in. */
	:where(.bento__featured, .bento__card) :global(.bento__featured-image),
	:where(.bento__featured, .bento__card) :global(.bento__card-image) {
		order: -1;
		display: block;
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}

	@media (min-width: 768px) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.bento__featured {
			grid-column: 1 / -1;
		}
		/* The leading item: copy in a rail beside a wide picture, the picture on the side the layout picks. */
		.bento__featured {
			display: grid;
			grid-template-columns:
				minmax(0, calc((100% - var(--so-grid-gutter)) * var(--bento-split) / 12))
				minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.bento__featured) :global(.bento__featured-image) {
			order: 0;
			grid-column: 2;
			grid-row: 1;
		}
		:where(.bento__featured) .bento__body {
			grid-column: 1;
			grid-row: 1;
		}
		:where(.bento--layout-featured-end) .bento__featured {
			grid-template-columns:
				minmax(0, calc((100% - var(--so-grid-gutter)) * (12 - var(--bento-end-split)) / 12))
				minmax(0, 1fr);
		}
		:where(.bento--layout-featured-end .bento__featured) .bento__body {
			grid-column: 2;
		}
		:where(.bento--layout-featured-end) :global(.bento__featured-image) {
			grid-column: 1;
		}
	}
	@media (min-width: 1024px) {
		.bento__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
