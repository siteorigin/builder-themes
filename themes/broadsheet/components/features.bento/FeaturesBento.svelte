<script>
	/**
	 * Broadsheet's front page: the section's label, then the lead story's headline and italic standfirst, from desktop
	 * beside its picture in equal columns (REVIEW.md D31); then the other items follow as briefs in the same two columns
	 * parted by a column rule, each with an optional small picture at its head. With no picture the story takes the row.
	 * The lead picture can also open the row or run across the page under the story. A section
	 * heading, where there is one, stands over the lead, whose headline is then no larger than it.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'From the winter issue',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		featuredTitle = 'The long way back to the library',
		featuredDescription = 'Tom Ellery on the branch library that closed, the town that missed it and the volunteers who opened it again, one shelf at a time.',
		featuredByline = '',
		featuredImage = { src: null, alt: '' },
		featuredCaption = '',
		featuredFit = 'crop',
		featuredLabel = '',
		featuredLink = null,
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	/** With no section heading the lead story's headline is the section's heading, at its level. */
	const leadHeading = $derived(has(heading) ? itemHeading : headingLevel);
	const leadCopy = $derived(has(featuredTitle) || has(featuredDescription) || has(featuredByline) || (has(featuredLabel) && has(featuredLink)));
	const picture = $derived(has(featuredImage) || so_editing);
	const story = $derived(leadCopy || picture);
	const filled = (item) => has(item.title) || has(item.description) || has(item.byline) || has(item.image) || (has(item.linkLabel) && has(item.link));
	const hasStories = $derived(story || items?.some(filled));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['bento', 'so-section', `bento--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['bento__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p>{/if}
	<ul role="list" hidden={!hasStories} class={['bento__grid', so_o?.grid]}>
		<li hidden={!story} class={['bento__featured', so_o?.featured]} data-layout={variant_layout}>
			<div hidden={!leadCopy} class={['bento__body', so_o?.featuredBody]}>
				{#if has(featuredTitle)}
					<svelte:element this={leadHeading} data-so-text={so_text?.('featuredTitle')} class={['bento__title', so_o?.featuredTitle]}>{featuredTitle}</svelte:element>
				{/if}
				{#if has(featuredDescription)}
					<p data-so-text={so_text?.('featuredDescription')} class={['bento__text', so_o?.featuredLead]}>{@render prose(featuredDescription)}</p>
				{/if}
				{#if has(featuredByline)}
					<p data-so-text={so_text?.('featuredByline')} class={['bento__byline', so_o?.featuredByline]}>{featuredByline}</p>
				{/if}
				{#if has(featuredLabel) && has(featuredLink)}
					<SoLink data-so-text={so_text?.('featuredLabel')} link={featuredLink} appearance="text" class={['bento__link', so_o?.featuredLink]}>{featuredLabel}</SoLink>
				{/if}
			</div>
			{#if picture}
				<figure class={['bento__plate', so_o?.featuredImage]} data-fit={has(featuredImage) ? featuredFit : 'crop'}>
					<div class={['bento__frame', so_o?.featuredFrame]}>
						<SoImage image={featuredImage} eager={so_eager} sizes="auto, (min-width: 1024px) 60vw, 100vw" class={['bento__photo', so_o?.leadPicture]} />
					</div>
					{#if has(featuredImage) && has(featuredCaption)}
						<figcaption data-so-text={so_text?.('featuredCaption')} class={['bento__caption', so_o?.featuredCaption]}>{featuredCaption}</figcaption>
					{/if}
				</figure>
			{/if}
		</li>
		{#each items as item (item.id)}
			<li hidden={!filled(item)} class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
				{#if has(item.image)}
					<div class={['bento__thumbnail', so_o?.cardFrame, so_oi?.[item.id]?.cardFrame]}>
						<SoImage image={item.image} sizes="auto, 20rem" class={['bento__photo', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
					</div>
				{/if}
				{#if has(item.title)}
					<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
				{/if}
				{#if has(item.description)}
					<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
				{/if}
				{#if has(item.byline)}
					<p data-so-text={so_text?.('items.byline', item.id)} class={['bento__byline', so_o?.cardByline, so_oi?.[item.id]?.cardByline]}>{item.byline}</p>
				{/if}
				{#if has(item.link) && has(item.linkLabel)}
					<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['bento__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
				{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	.bento {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.bento:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.bento:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.bento__eyebrow:where(:has(~ :not([hidden]))) {
		margin-block-end: var(--so-space-lg);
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
	/* The heading no wider than 1.2 times the standfirst under it (REVIEW.md D5). */
	.bento__heading {
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: pretty;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.bento__lead:where(.bento__heading + *) {
		margin-block-start: var(--so-space-md);
	}
	.bento__lead {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-style: italic;
		text-wrap: pretty;
	}

	/* A front page: the lead story across the top, then the briefs in two columns parted by a rule. */
	.bento__grid:where(:not([hidden])) {
		--bento-rule: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		/* How far the rule stands from the gutter's middle towards the text before it (REVIEW.md D44). */
		--bento-lean: calc(var(--so-grid-gutter) / 7);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* `space.xl` under a heading or standfirst, under the item tier (`space.2xl`) between stories, so the heading reads as
	 * theirs (REVIEW.md D1); a label alone keeps its own `space.lg` over the lead's headline (D19). */
	.bento__grid:where(.bento__heading ~ *, .bento__lead ~ *) {
		margin-block-start: var(--so-space-xl);
	}
	/* The lead's split is how many of twelve parts its words take beside the picture, from desktop, of what the gutter
	   leaves; the picture takes the rest. */
	.bento__featured {
		--bento-featured-split: 6;
	}
	.bento__featured:where(:not([hidden])) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
	}
	.bento__body:where(:not([hidden])) {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.bento__card:where(:not([hidden])) {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}
	/* A brief's copy is a sentence the reader reads: body text in the section's full ink, taking its column (REVIEW.md
	   D4, D8). */
	.bento__text:where(.bento__title + *) {
		margin-block-start: var(--so-space-xs);
	}
	.bento__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	/* The lead's headline at a page title's size, its standfirst in italic under it. */
	.bento__title:where(.bento__featured *) {
		text-wrap: balance;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* Under a section heading, no larger than it (REVIEW.md D11). */
	.bento__title:where(.bento__heading ~ .bento__grid > .bento__featured *) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* The lead's standfirst `space.md` under its headline (REVIEW.md D19), in the ground's primary ink, which it
	   inherits: `color.text` on paper and the soft ground, `color.on-inverse` on the dark one, so the reader reads it
	   as the story's first sentence, not small print (REVIEW.md D8). */
	.bento__text:where(.bento__featured .bento__title + *) {
		margin-block-start: var(--so-space-md);
	}
	.bento__text:where(.bento__featured *) {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-style: italic;
		text-wrap: balance;
	}

	.bento__title, .bento__text, .bento__byline, .bento__caption {
		white-space: pre-line;
	}
	.bento__byline, .bento__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.bento__byline:where(:not(:first-child)) {
		margin-block-start: var(--so-space-sm);
	}
	.bento__caption {
		margin-block-start: var(--so-space-xs);
		text-wrap: pretty;
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
	}
	:where(.bento--tone-inverse) .bento__caption {
		color: var(--so-color-on-inverse);
	}
	:where(.bento__grid) :global(.bento__link) {
		min-block-size: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
	}
	:where(.bento__grid) :global(.bento__link:where(:not(:first-child))) {
		margin-block-start: var(--so-space-sm);
	}

	/* Keep a cover or diagram intact on request. Crops and hover effects stay inside the frame. */
	.bento__plate {
		min-width: 0;
		margin: 0;
	}
	.bento__plate:where(.bento__body:not([hidden]) + *) {
		margin-block-start: var(--so-space-lg);
	}
	.bento__frame, .bento__thumbnail {
		overflow: hidden;
		width: 100%;
		aspect-ratio: 3 / 2;
		border-radius: var(--so-radius-md);
	}
	.bento__thumbnail {
		max-width: 20rem;
	}
	.bento__thumbnail:where(:not(:last-child)) {
		margin-block-end: var(--so-space-md);
	}
	:where(.bento__frame, .bento__thumbnail) > :global(.bento__photo) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* Size the whole plate from the art, leaving the credit on the same edge on a wide page. */
	.bento__plate:where([data-fit='whole']) {
		justify-self: center;
		max-width: 100%;
	}
	:where(.bento__plate[data-fit='whole']) .bento__caption {
		contain: inline-size;
	}
	:where(.bento__plate[data-fit='whole']) .bento__frame {
		aspect-ratio: auto;
	}
	:where(.bento__plate[data-fit='whole'] .bento__frame) > :global(.bento__photo) {
		display: block;
		width: auto;
		max-width: 100%;
		max-height: 36rem;
		height: auto;
		object-fit: contain;
	}

	/* Photographs give the briefs a hard edge, so centre the rule (REVIEW.md D44).
	   Count only printed briefs when pairing them, including on a page with no lead. */
	.bento__grid:where(:has(.bento__thumbnail)) {
		--bento-lean: 0px;
	}
	@media (min-width: 768px) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.bento__featured {
			grid-column: 1 / -1;
		}
		.bento__card:where(:nth-child(2n of .bento__card:not([hidden])))::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--bento-lean));
			border-inline-start: var(--bento-rule);
		}
		.bento__card:where(:nth-child(odd of .bento__card:not([hidden])):nth-last-child(1 of .bento__card:not([hidden]))) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		/* A story with just text or just a plate always gets the whole line. */
		.bento__featured:where(:has(.bento__body:not([hidden]) + .bento__plate):not([data-layout='stacked'])) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--bento-featured-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.bento__featured:where([data-layout='featured-end']:has(.bento__body:not([hidden]) + .bento__plate)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--so-grid-gutter)) * var(--bento-featured-split) / 12));
		}
		.bento__plate:where(.bento__featured:not([data-layout='stacked']) .bento__body:not([hidden]) + *) {
			margin-block-start: var(--so-space-xs);
		}
		.bento__plate:where(.bento__featured[data-layout='featured-end'] > *) {
			order: -1;
		}
	}
</style>
