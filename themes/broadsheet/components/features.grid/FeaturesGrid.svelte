<script>
	/**
	 * The number is each column’s one mark (D16). A photograph can lead the column,
	 * while a small wordmark sits on the number line. A pinned introduction shares
	 * the first row with a two-column list when both have copy.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What a year of the magazine brings',
		headingLevel = 'h2',
		lead = 'One subscription covers all of it, in print and online.',
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_size = 'section',
		so_eager = false,
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const filled = (item) => has(item.image) || has(item.title) || has(item.description) || (has(item.linkLabel) && (so_editing || has(item.link)));
	const total = $derived(items?.filter(filled).length ?? 0);
	const across = $derived(Math.min(total, variant_layout === 'four-columns' ? 4 : variant_layout === 'default' ? 3 : 2));

	// A logo’s shape is only a clue. Authors can run a portrait full width or set a wide wordmark beside the number.
	function isMark(item) {
		if (item.picture === 'mark') return true;
		if (item.picture === 'photo' || item.picture === 'whole') return false;
		const ratio = Number(item.image?.width) / Number(item.image?.height);
		return ratio < 1.3 || ratio > 2.5;
	}

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, `features--size-${variant_size}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['features__container', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['features__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['features__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['features__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['features__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ol role="list" data-across={across} hidden={!total} class={['features__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					<li hidden={!filled(item)} class={['features__card', so_o?.card, so_oi?.[item.id]?.card]}>
						<span class="features__rule" aria-hidden="true"></span>
						{#if has(item.image) && !isMark(item)}
							<div data-fit={item.picture} class={['features__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
								<SoImage image={item.image} eager={so_eager} sizes="auto, (min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw" class={['features__photo', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
							</div>
						{/if}
						<div class="features__mark">
							{#if has(item.image) && isMark(item)}
								<SoImage image={item.image} eager={so_eager} sizes="auto, 8rem" class={['features__logo', so_o?.cardLogo, so_oi?.[item.id]?.cardLogo]} />
							{/if}
						</div>
						{#if has(item.title) || has(item.description)}
							<div class="features__copy">
								{#if has(item.title)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
								{/if}
								{#if has(item.description)}
									<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
								{/if}
							</div>
						{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['features__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ol>
		{/if}
	</div>
</section>

<style>
	/* A taller section than its content (the Section part's minimum height) holds the content on its middle. */
	.features {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.features:where(.features--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.features:where(.features--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the opening over the columns, one track wide, so the owner's row gap adds to the space under
	 * the opening. Its split is how many of twelve columns the pinned opening takes beside the columns in "Heading pinned
	 * beside cards", from desktop up. */
	.features__container {
		--features-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.features__eyebrow:where(:not(:last-child)) {
		margin-block-end: var(--so-space-lg);
	}
	.features__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.features--tone-inverse) .features__eyebrow {
		color: var(--so-color-accent);
	}
	/* The heading no wider than 1.2 times the standfirst under it (REVIEW.md D5). */
	.features__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	:where(.features--size-page) .features__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.features__lead:where(.features__heading + *) {
		margin-block-start: var(--so-space-md);
	}
	.features__lead {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The columns: one on a phone, two from tablet, then the layout's count. Each item after the first in its row
	 * carries the column rule at its start. */
	.features__grid:where(:not([hidden])) {
		display: grid;
	}
	.features__grid {
		--features-first: 1;
		--features-lean: calc(var(--so-grid-gutter) / 7);
		counter-reset: features-item calc(var(--features-first) - 1);
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.features__grid:where(:has(.features__frame)) {
		--features-lean: 0px;
	}
	.features__card:where(:not([hidden])) {
		display: flex;
	}
	.features__card {
		position: relative;
		counter-increment: features-item;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	/* The item's number, in the label face and the masthead red, with a logo, where the item has one, on the same line. */
	.features__mark {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		max-width: 100%;
		color: var(--so-color-muted);
	}
	.features__mark:where(:not(:last-child)) {
		margin-block-end: var(--so-space-sm);
	}
	.features__mark::before {
		content: counter(features-item, decimal-leading-zero);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-brand);
		font-variant-numeric: tabular-nums;
	}
	:where(.features--tone-inverse) .features__mark {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.features--tone-inverse) .features__mark::before {
		color: var(--so-color-accent);
	}
	/* A logo or wordmark keeps its colours and proportions at one height. */
	:where(.features__mark) :global(.features__logo) {
		width: auto;
		min-width: 0;
		max-width: min(8rem, 100%);
		height: 1.5rem;
		object-fit: contain;
	}
	/* A photograph runs across the column above the number, square-cornered at 3:2. */
	.features__frame {
		width: 100%;
		max-width: var(--so-container-reading);
		aspect-ratio: 3 / 2;
		overflow: hidden;
		margin-block-end: var(--so-space-md);
		border-radius: var(--so-radius-md);
	}
	.features__frame:where([data-fit='whole']) {
		aspect-ratio: auto;
	}
	:where(.features__frame) > :global(.features__photo) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.features__frame[data-fit='whole']) > :global(.features__photo) {
		height: auto;
		object-fit: contain;
	}
	.features__copy {
		max-width: min(100%, var(--so-container-reading));
	}
	.features__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	/* The copy is a sentence the reader reads: body text in the section's full ink (REVIEW.md D8). */
	.features__text:where(.features__title + *) {
		margin-block-start: var(--so-space-xs);
	}
	.features__text {
		white-space: pre-line;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	:where(.features__card) > :global(.features__link) {
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
	}
	:where(.features__copy) + :global(.features__link) {
		margin-block-start: var(--so-space-sm);
	}

	/* Two columns from tablet. A last item alone takes the row. Each rule belongs
	   to the column after it, so it can move without moving a word (D44). */
	@media (min-width: 768px) {
		.features__intro:where(:not(.features--layout-sticky-split *)) {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.features__rule {
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--features-lean));
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
			pointer-events: none;
		}
		.features__rule:where(.features__card:nth-child(2n + 1 of :not([hidden])) > *) {
			border-inline-start: 0;
		}
		.features__card:where(:nth-child(2n + 1 of :not([hidden])):nth-last-child(1 of :not([hidden]))) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.features__grid:where([data-across='3']) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.features__grid:where([data-across='4']) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.features__card:where([data-across='3'] > *, [data-across='4'] > *) {
			grid-column: auto;
		}
		.features__rule:where([data-across='3'] > * > *, [data-across='4'] > * > *) {
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		.features__rule:where([data-across='3'] > :nth-child(3n + 1 of :not([hidden])) > *, [data-across='4'] > :nth-child(4n + 1 of :not([hidden])) > *) {
			border-inline-start: 0;
		}
		.features__card:where([data-across='3'] > :nth-child(3n + 1 of :not([hidden])), [data-across='4'] > :nth-child(4n + 1 of :not([hidden]))):where(:nth-last-child(1 of :not([hidden]))) {
			grid-column: 1 / -1;
		}
		.features__card:where([data-across='4'] > :nth-child(4n + 1 of :not([hidden])):nth-last-child(2 of :not([hidden])), [data-across='4'] > :nth-child(4n + 2 of :not([hidden])):nth-last-child(1 of :not([hidden]))) {
			grid-column: span 2;
		}

		/* Without an introduction the list has the whole measure, and vice versa. */
		:where(.features--layout-sticky-split) .features__container {
			--features-rail: calc((100% - var(--so-grid-gutter)) * var(--features-split) / 12);
			grid-template-columns: minmax(0, var(--features-rail)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.features--layout-sticky-split) .features__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
		}
		.features__grid:where(:only-child),
		.features__intro:where(:only-child, :has(+ [hidden])) {
			grid-column: 1 / -1;
		}
	}
</style>
