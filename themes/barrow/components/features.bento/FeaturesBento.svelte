<script>
	/**
	 * Feature grid: one featured card with a large picture, two cells wide and from desktop two rows tall, among
	 * smaller cards that each may carry a picture of their own. The featured card can sit at either end of the row.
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
			title: 'One designer, start to finish',
			description:
				'The designer who walks your rooms on the first visit draws the plans, chooses the finishes with you and is there on handover day.',
			image: { src: null, alt: 'A designer laying fabric and tile samples out on a table' },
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the page's outline skips none. */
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
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<ul class={['bento__grid', so_o?.grid]}>
			<li class={['bento__featured', !has(featured?.image) && 'bento__featured--no-picture', so_o?.featured]}>
				<div class={['bento__body', so_o?.featuredBody]}>
					<svelte:element this={itemHeading} class="bento__title">{featured?.title}</svelte:element>
					{#if has(featured?.description)}<p class="bento__text bento__text--featured">{@render prose(featured.description)}</p>{/if}
					{#if has(featured?.linkLabel)}
						<SoLink link={featured.link} appearance="text" class="bento__link">{featured.linkLabel}</SoLink>
					{/if}
				</div>
				<SoImage image={featured?.image} eager={so_eager} sizes="(min-width: 1280px) 793px, (min-width: 1024px) 62vw, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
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
						<SoImage
							image={item.image}
							sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
							class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]}
						/>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.bento {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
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

	.bento__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 760px;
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
		margin-block-start: var(--so-space-xs);
		max-width: 620px;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.bento--tone-inverse) .bento__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.bento__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	.bento__featured,
	.bento__card {
		display: flex;
		flex-direction: column;
		min-width: 0;
		overflow: hidden;
		border: var(--so-border-default);
		background: var(--so-color-surface);
	}
	.bento__featured {
		border-radius: var(--so-radius-lg);
	}
	.bento__card {
		border-radius: var(--so-radius-md);
	}
	/* On a dark ground the cards are a faint wash of the text colour, not white panels. */
	:where(.bento--tone-inverse) .bento__featured,
	:where(.bento--tone-inverse) .bento__card {
		border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		background: color-mix(in srgb, currentColor 6%, transparent);
	}

	.bento__body {
		display: flex;
		flex-direction: column;
		padding: var(--so-space-lg);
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
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		color: var(--so-color-muted);
	}
	.bento__text:where(.bento__text--featured) {
		max-width: 32em;
	}
	:where(.bento--tone-inverse) .bento__text {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	:where(.bento__body) :global(.bento__link) {
		justify-content: start;
		width: fit-content;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
		text-align: start;
	}

	:where(.bento__featured) :global(.bento__featured-image) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	/* A card's picture sits at its foot, however short its text. */
	:where(.bento__card) :global(.bento__card-image) {
		width: 100%;
		aspect-ratio: 16 / 9;
		margin-block-start: auto;
		object-fit: cover;
	}

	@media (min-width: 768px) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.bento__featured {
			grid-column: span 2 / span 2;
		}
		.bento__body {
			padding: var(--so-space-xl);
		}
		:where(.bento__featured) :global(.bento__featured-image) {
			aspect-ratio: 16 / 9;
		}
	}

	/* From desktop the featured card is two rows tall, its picture filling what its text leaves. */
	@media (min-width: 1024px) {
		.bento__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.bento__featured {
			grid-row: span 2 / span 2;
		}
		:where(.bento--layout-featured-end) .bento__featured {
			grid-column: 2 / span 2;
			grid-row: 1 / span 2;
		}
		.bento__lead {
			margin-block-start: var(--so-space-md);
		}
		:where(.bento__featured) :global(.bento__featured-image) {
			flex: 1 1 0;
			min-height: 280px;
			aspect-ratio: auto;
		}
	}

	/* On the published site a featured card with no picture is its words alone, one row tall from desktop, rather than
	   an empty picture; in the editor the picture stays, to take one. A smaller card has a picture only when given one. */
	:global(:where(html:not([data-so-editing]))) :where(.bento__featured--no-picture) :global(.bento__featured-image) {
		display: none;
	}
	@media (min-width: 1024px) {
		:global(:where(html:not([data-so-editing]))) .bento__featured:where(.bento__featured--no-picture) {
			grid-row: auto;
		}
		:global(:where(html:not([data-so-editing]))) :where(.bento--layout-featured-end) .bento__featured:where(.bento__featured--no-picture) {
			grid-row: 1;
		}
	}
</style>
