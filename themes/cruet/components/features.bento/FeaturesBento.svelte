<script>
	/**
	 * The table spread: one large 3:2 feature on a paper mat beside a ruled list of smaller entries, all on one plane
	 * (no cards, no tiles), like the two pages of an open menu. The feature leads the list in the source either way;
	 * it can also run above the list. The two sides work independently, even without any pictures.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'This season',
		heading = 'At the table this month',
		headingLevel = 'h2',
		lead = 'A whole fish for two, and a handful of smaller plates to pass around.',
		featuredTitle = 'Wood-fired whole fish',
		featuredPrice = '',
		featuredDescription = 'Sea bream roasted over oak with lemon, capers and charred greens, carved at the table and shared between two. Order it when you book.',
		featuredImage = { src: null, alt: '' },
		featuredLabel = '',
		featuredLink = null,
		so_editing,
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
	const hasFeature = $derived(has(featuredImage) || has(featuredTitle) || has(featuredDescription) || has(featuredPrice) || (has(featuredLabel) && has(featuredLink)));
	const filled = (item) => has(item.title) || has(item.price) || has(item.description) || has(item.image) || (has(item.linkLabel) && has(item.link));
	const hasList = $derived((items ?? []).some(filled));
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
	hidden={!hasFeature && !hasList && !so_editing}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['bento__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['bento__intro', so_o?.intro]}>
				<div class={['bento__head', so_o?.introColumns]}>
					{#if has(eyebrow) || has(heading)}
						<div class={['bento__title-column', so_o?.titleColumn]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['bento__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
						</div>
					{/if}
					{#if has(lead)}
						<div class={['bento__lead-column', so_o?.leadColumn]}>
							<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p>
						</div>
					{/if}
				</div>
			</div>
		{/if}
		<div class={['bento__grid', so_o?.grid]}>
			<div class={['bento__featured', so_o?.featured]} hidden={!hasFeature}>
				{#if has(featuredImage)}
					<div class={['bento__figure', so_o?.featuredFrame]}>
						<div class="bento__crop">
							<SoImage image={featuredImage} eager={so_eager} sizes="auto, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
						</div>
					</div>
				{/if}
				<div class={['bento__body', so_o?.featuredBody]}>
					{#if has(featuredTitle)}
						<svelte:element this={itemHeading} data-so-text={so_text?.('featuredTitle')} class={['bento__title', so_o?.featuredTitle]}>{featuredTitle}</svelte:element>
					{/if}
					{#if has(featuredPrice)}
						<p data-so-text={so_text?.('featuredPrice')} class={['bento__price', so_o?.featuredPrice]}>{featuredPrice}</p>
					{/if}
					{#if has(featuredDescription)}
						<p data-so-text={so_text?.('featuredDescription')} class={['bento__text', so_o?.featuredText]}>{@render prose(featuredDescription)}</p>
					{/if}
					{#if has(featuredLabel) && has(featuredLink)}
						<SoLink data-so-text={so_text?.('featuredLabel')} link={featuredLink} appearance="text" class={['bento__link', so_o?.featuredLink]}>{featuredLabel}</SoLink>
					{/if}
				</div>
			</div>
			<ul role="list" class={['bento__entries', so_o?.entries]} hidden={!hasList}>
				{#each items ?? [] as item (item.id)}
					{#if filled(item)}
						<li class={['bento__card', has(item.image) && 'bento__card--picture', so_o?.card, so_oi?.[item.id]?.card]}>
							<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
								{#if has(item.title)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
								{/if}
								{#if has(item.price)}
									<p data-so-text={so_text?.('items.price', item.id)} class={['bento__price', so_o?.cardPrice, so_oi?.[item.id]?.cardPrice]}>{item.price}</p>
								{/if}
								{#if has(item.description)}
									<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
								{/if}
								{#if has(item.linkLabel) && has(item.link)}
									<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['bento__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
								{/if}
							</div>
							{#if has(item.image)}
								<div class="bento__thumb">
									<div class="bento__crop">
										<SoImage image={item.image} sizes="auto, 200px" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
									</div>
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		</div>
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
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.bento__inner {
		container-type: inline-size;
		--bento-rule: color-mix(in srgb, currentColor 40%, transparent);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The head: the heading and its note, unruled (the masthead rule is kept for a page's key heads). */
	.bento__intro {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	/* The heading and its note: one under the other, a share each from desktop up, at the intro's own row gap. */
	.bento__head {
		--bento-heading-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: inherit;
	}
	.bento__title-column {
		display: flex;
		flex-direction: column;
		row-gap: inherit;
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
		text-wrap: balance;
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
		text-wrap: balance;
	}
	:where(.bento--tone-default, .bento--tone-muted) .bento__lead {
		color: var(--so-color-muted);
	}
	@container (min-width: 54rem) {
		.bento__head:where(:has(> :nth-child(2))) {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--bento-heading-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.bento__title-column) + .bento__lead-column {
			grid-column: 2;
			grid-row: 1;
			align-self: end;
		}
		/* With no eyebrow over the heading, the note hangs a little below its line. */
		:where(.bento__intro:not(:has(.bento__eyebrow))) .bento__lead-column {
			grid-row: 1 / span 2;
		}
		.bento__lead {
			margin-block-start: 0;
		}
	}

	/* The spread: the feature and a ruled list on one plane. Stacked on a phone; two pages from desktop up, the feature
	   taking its share of twelve columns. */
	.bento__grid {
		--bento-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
	}
	.bento__featured:where(:not([hidden])) {
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: 1px dotted var(--bento-rule);
	}
	.bento__entries:where(:not([hidden])) {
		display: grid;
		align-content: start;
		min-inline-size: 0;
		grid-template-columns: minmax(0, 1fr);
	}
	.bento__card {
		display: grid;
		break-inside: avoid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-space-md);
		min-inline-size: 0;
		padding-block: var(--so-space-md);
		border-block-start: 1px dotted var(--bento-rule);
	}
	.bento__card--picture {
		grid-template-columns: minmax(0, 1fr) min(32%, 8.5rem);
	}
	.bento__card:where(:last-child) {
		border-block-end: 1px dotted var(--bento-rule);
	}
	:where(.bento__body:empty) + .bento__thumb {
		grid-column: 1 / -1;
		inline-size: min(100%, 20rem);
	}
	/* Keep both pages of the spread on the same top rule. The divider has one owner, however long the list. */
	@container (min-width: 54rem) {
		:where(.bento:not(.bento--layout-above)) .bento__grid:where(:not(:has(> [hidden]))) {
			grid-template-columns: minmax(0, calc(100% * var(--bento-split) / 12)) minmax(0, 1fr);
		}
		:where(.bento:not(.bento--layout-above) .bento__grid:not(:has(> [hidden]))) .bento__featured {
			padding-inline-end: var(--so-space-2xl);
			border-inline-end: 1px dotted var(--bento-rule);
		}
		:where(.bento:not(.bento--layout-above) .bento__grid:not(:has(> [hidden]))) .bento__card {
			padding-inline-start: var(--so-space-2xl);
			padding-block: var(--so-space-lg);
		}
		:where(.bento--layout-featured-end) .bento__grid:where(:not(:has(> [hidden]))) {
			grid-template-columns: minmax(0, calc(100% * (12 - var(--bento-split)) / 12)) minmax(0, 1fr);
		}
		:where(.bento--layout-featured-end .bento__grid:not(:has(> [hidden]))) .bento__featured {
			order: 1;
			padding-inline: var(--so-space-2xl) 0;
			border-inline-end: 0;
			border-inline-start: 1px dotted var(--bento-rule);
		}
		:where(.bento--layout-featured-end .bento__grid:not(:has(> [hidden]))) .bento__card {
			padding-inline: 0 var(--so-space-2xl);
		}
	}
	.bento__figure:where(:has(+ .bento__body:not(:empty))) {
		margin-block-end: var(--so-space-lg);
	}
	/* A lone feature uses the same horizontal setting as the feature above a list. */
	@container (min-width: 42rem) {
		:where(.bento--layout-above, .bento__grid:has(> .bento__entries[hidden])) .bento__featured:where(:has(.bento__figure + .bento__body:not(:empty))) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
			align-items: center;
		}
		:where(.bento--layout-above, .bento__grid:has(> .bento__entries[hidden])) .bento__figure {
			margin-block-end: 0;
		}
		:where(.bento--layout-above, .bento__grid:has(> .bento__featured[hidden])) .bento__entries:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
			border-block-end: 1px dotted var(--bento-rule);
		}
		:where(.bento--layout-above, .bento__grid:has(> .bento__featured[hidden])) .bento__card:where(:not(:only-child)) {
			border-block-end: 0;
		}
	}

	/* A paper mat: 3:2 for the feature, a small 4:3 thumbnail on each entry. */
	.bento__figure,
	.bento__thumb {
		padding: var(--so-space-mat, var(--so-space-xs));
		background: var(--so-color-surface);
		border: min(1px, var(--so-space-mat, 1px)) solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		overflow: clip;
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
	.bento__crop {
		overflow: hidden;
	}
	/* Set a pictureless feature like a recommendation printed between the folds of the menu. */
	:where(.bento__featured:not(:has(.bento__figure))) .bento__body {
		margin-block: auto;
		padding-block: var(--so-space-lg);
		border-block-start: 2px solid currentColor;
		border-block-end: 1px solid var(--bento-rule);
	}
	.bento__price {
		margin: var(--so-space-xs) 0 0;
		max-inline-size: 100%;
		font-variant-numeric: lining-nums tabular-nums;
		font-weight: var(--so-text-h3-weight);
		color: var(--so-surface-ink, var(--so-color-brand));
		unicode-bidi: isolate;
	}
	.bento__body:where(:empty) {
		display: none;
	}
	.bento__body:where(:not(:empty)) {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-inline-size: 0;
	}
	.bento__title {
		max-inline-size: 100%;
		text-wrap: balance;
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
		min-block-size: max(44px, 2.75rem);
		min-inline-size: min(100%, 2.75rem);
		max-inline-size: 100%;
		padding-inline: 0;
	}
</style>
