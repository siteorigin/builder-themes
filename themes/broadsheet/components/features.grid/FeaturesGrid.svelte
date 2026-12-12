<script>
	/**
	 * Broadsheet's columns of type: a kicker, heading and standfirst on one start edge, then the items as text columns,
	 * each opening with its number in the label face and its title on a line of its own in the headline face, parted from the column before
	 * it in the row by a thin column rule. The number is the item's one mark: its icon is not drawn, so a number is
	 * never doubled by a picture of the same item (REVIEW.md D16); the icon field stays for the themes that draw it. A
	 * photograph runs across the top of its column, and a logo sits beside the number. "Heading pinned beside cards" holds the introduction in a start rail
	 * while the columns run beside it.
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
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	/* A picture of a photograph's shape runs across the column; any other (a logo, app icon or wordmark) is a mark of
	 * one height beside the item's number. */
	const wide = (image) => Number(image?.width) >= Number(image?.height) * 1.3 && Number(image?.width) <= Number(image?.height) * 2.5;
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['features', 'so-section', `features--tone-${variant_tone}`, `features--layout-${variant_layout}`, so_o?.root, className]}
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
			<ul class={['features__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					<li class={['features__card', so_o?.card, so_oi?.[item.id]?.card]}>
						{#if has(item.image) && wide(item.image)}
							<SoImage image={item.image} sizes="auto, (min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw" class={['features__photo', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
						{/if}
						<div class="features__mark">
							{#if has(item.image) && !wide(item.image)}
								<SoImage image={item.image} sizes="auto, 4rem" class={['features__logo', so_o?.cardLogo, so_oi?.[item.id]?.cardLogo]} />
							{/if}
						</div>
						<div class="features__copy">
							<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['features__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
							{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['features__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						</div>
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="features__link">{item.linkLabel}</SoLink>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/* A taller section than its content (the Section part's minimum height) holds the content on its middle. */
	.features {
		align-content: center;
		counter-reset: features-item;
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
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.features__eyebrow {
		margin-block-end: var(--so-space-lg);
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
	.features__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.features__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The columns: one on a phone, two from tablet, then the layout's count. Each item after the first in its row
	 * carries the column rule at its start. */
	.features__grid {
		--features-rule: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		/* How far the rule stands from the gutter's middle towards the text before it (REVIEW.md D44): the item's box
		   starts that much earlier and its text stays where it is. */
		--features-lean: calc(var(--so-grid-gutter) / 7);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		/* `space.xl` under the opening, under the item tier (`space.2xl`) between items, so the heading reads as theirs
		 * (REVIEW.md D1). */
		margin: var(--so-space-xl) 0 0;
		padding: 0;
		list-style: none;
	}
	.features__card {
		counter-increment: features-item;
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	/* The item's number, in the label face and the masthead red, with a logo, where the item has one, on the same line. */
	.features__mark {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-sm);
		color: var(--so-color-muted);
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
		max-width: 8rem;
		height: 1.5rem;
		object-fit: contain;
	}
	/* A photograph runs across the column above the number, square-cornered at 3:2. */
	:where(.features__card) :global(.features__photo) {
		width: 100%;
		margin-block-end: var(--so-space-md);
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	/* The title on its own line in the h3 style, so a reader can pick the titles out, with its text under it
	 * (REVIEW.md D30). */
	.features__copy {
		max-width: var(--so-container-reading);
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
	.features__text {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	:where(.features__card) :global(.features__link) {
		margin-block-start: var(--so-space-sm);
	}

	/* A photo fills its column, so the rules beside one stand in the gutter's middle. */
	.features__grid:where(:has(:global(.features__photo))) {
		--features-lean: 0px;
	}

	@media (min-width: 768px) {
		/* The opening stands on the masthead's axis over the columns, as every section front does from tablet width (the
		 * pinned layout keeps its start rail). */
		.features__intro:where(:not(.features--layout-sticky-split *)) {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.features__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.features__card:where(:nth-child(2n)) {
			margin-inline-start: calc(-1 * var(--features-lean));
			padding-inline-start: calc(var(--so-grid-gutter) / 2 + var(--features-lean));
			border-inline-start: var(--features-rule);
		}
		.features__card:where(:nth-child(2n + 1)) {
			padding-inline-end: calc(var(--so-grid-gutter) / 2);
		}
	}

	@media (min-width: 1024px) {
		.features__grid:where(:not(.features--layout-two-columns *, .features--layout-sticky-split *)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.features__grid:where(.features--layout-four-columns *) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		/* Every column carries the rule and half the site grid's gutter either side, the site
		 * grid's (REVIEW.md D18); then the first in each row of the layout's count drops them at its start, and the last
		 * at its end. */
		.features__card:where(:nth-child(n)) {
			margin-inline-start: calc(-1 * var(--features-lean));
			padding-inline: calc(var(--so-grid-gutter) / 2 + var(--features-lean)) calc(var(--so-grid-gutter) / 2);
			border-inline-start: var(--features-rule);
		}
		.features__card:where(.features--layout-default *:nth-child(3n + 1)),
		.features__card:where(.features--layout-two-columns *:nth-child(2n + 1)),
		.features__card:where(.features--layout-sticky-split *:nth-child(2n + 1)),
		.features__card:where(.features--layout-four-columns *:nth-child(4n + 1)) {
			margin-inline-start: 0;
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.features__card:where(.features--layout-default *:nth-child(3n)),
		.features__card:where(.features--layout-two-columns *:nth-child(2n)),
		.features__card:where(.features--layout-sticky-split *:nth-child(2n)),
		.features__card:where(.features--layout-four-columns *:nth-child(4n)) {
			padding-inline-end: 0;
		}

		/* Heading pinned beside the columns: the introduction holds a start rail, its share of twelve (a third by default),
		 * while the columns run beside it. */
		:where(.features--layout-sticky-split) .features__container {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-3xl)) * var(--features-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-space-3xl);
			align-items: start;
		}
		/* The introduction stays in view beside a long list, clear of the site's sticky header. */
		.features__intro:where(.features--layout-sticky-split *) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
			grid-column: 1;
		}
		.features__grid:where(.features--layout-sticky-split *) {
			grid-column: 2;
			grid-row: 1;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			margin-block-start: 0;
		}
	}
	/* A text link stands alone here: at least 24 px tall, and 44 px on a touch screen, on any host. */
	:where(.features__card) :global(.features__link) {
		min-block-size: 24px;
	}
	@media (any-pointer: coarse) {
		:where(.features__card) :global(.features__link) {
			min-block-size: 44px;
		}
	}

	/* A row the layout's count leaves short: a lone item takes the row on its reading measure, and in four columns a
	 * last pair takes two tracks each. The column rule and start edge stay as on full rows. */
	@media (min-width: 768px) {
		.features__card:where(:only-child) {
			grid-column: 1 / -1;
			margin-inline-start: 0;
			padding-inline: 0;
			border-inline-start: 0;
		}
	}
	/* On a tablet's two tracks an odd last item takes the row on its reading measure, rather than standing beside an
	 * empty track. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.features__card:where(:nth-child(2n + 1):last-child:not(:only-child)) {
			grid-column: 1 / -1;
			padding-inline-end: 0;
		}
	}
	@media (min-width: 1024px) {
		.features__card:where(.features--layout-four-columns *:nth-child(4n + 1):nth-last-child(2), .features--layout-four-columns *:nth-child(4n + 2):last-child) {
			grid-column: span 2;
		}
		.features__card:where(.features--layout-four-columns *:nth-child(4n + 2):last-child) {
			padding-inline-end: 0;
		}
	}
</style>
