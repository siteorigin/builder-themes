<script>
	/**
	 * Broadsheet's front page: the lead story's headline and italic standfirst take a full-width opening row, its
	 * picture in the narrow end third from desktop; then the other items follow as briefs in two equal columns parted by
	 * a column rule, each with an optional small picture at its head. "Featured card on the end side" puts the lead's
	 * picture at the start of its row and the story at the end.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'From the winter issue',
		headingLevel = 'h2',
		lead = 'A selection from the winter issue, led by its opening essay.',
		featured = {
			title: 'The long way back to the library',
			description: 'Tom Ellery on the branch library that closed, the town that missed it and the volunteers who opened it again, one shelf at a time.',
			image: { src: null, alt: '' },
			linkLabel: '',
			link: null
		},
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
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`, so_editing && 'bento--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="bento__eyebrow">{eyebrow}</p>{/if}
	{#if has(heading)}
		<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class="bento__lead">{lead}</p>{/if}
	<ul class={['bento__grid', so_o?.grid]}>
		{#if so_editing || has(featured?.title) || has(featured?.description) || has(featured?.linkLabel) || has(featured?.image)}
		<li class={['bento__featured', so_o?.featured]}>
			{#if has(featured?.title)}<svelte:element this={itemHeading} class="bento__title">{featured.title}</svelte:element>{/if}
			{#if has(featured?.description)}<p class="bento__text">{@render prose(featured.description)}</p>{/if}
			{#if has(featured?.linkLabel)}
				<SoLink link={featured.link} appearance="text" class="bento__link">{featured.linkLabel}</SoLink>
			{/if}
			<SoImage image={featured?.image} eager={so_eager} sizes="100vw" class={['bento__featured-image', so_o?.featuredImage]} />
		</li>
		{/if}
		{#each items as item (item.id)}
			<li class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
				<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
				{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class="bento__text">{@render prose(item.description)}</p>{/if}
				{#if has(item.linkLabel)}
					<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="bento__link">{item.linkLabel}</SoLink>
				{/if}
				{#if has(item.image)}
					<SoImage image={item.image} sizes="auto, 100vw" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
				{/if}
			</li>
		{/each}
	</ul>
</section>

<style>
	.bento {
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
	.bento__eyebrow {
		margin-block-end: var(--so-space-lg);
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
	.bento__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-style: italic;
		text-wrap: pretty;
	}

	/* A front page: the lead story across the top, then the briefs in two columns parted by a rule. */
	.bento__grid {
		--bento-rule: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		/* `space.xl` under the opening, under the item tier (`space.2xl`) between stories, so the heading reads as theirs
		 * (REVIEW.md D1). */
		margin: var(--so-space-xl) 0 0;
		padding: 0;
		list-style: none;
	}
	.bento__featured {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
	}
	.bento__card {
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
	.bento__text {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	/* The lead's headline at a page title's size, its standfirst in italic under it. */
	.bento__title:where(.bento__featured > *) {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* The lead's standfirst `space.md` under its headline (REVIEW.md D19), in the ground's primary ink, which it
	   inherits: `color.text` on paper and the soft ground, `color.on-inverse` on the dark one, so the reader reads it
	   as the story's first sentence, not small print (REVIEW.md D8). */
	.bento__text:where(.bento__featured > *) {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-style: italic;
	}
	:where(.bento__grid) :global(.bento__link) {
		margin-block-start: var(--so-space-sm);
	}
	/* The lead's picture: square-cornered at 3:2, under its standfirst on a phone. */
	:where(.bento__featured) :global(.bento__featured-image) {
		width: 100%;
		margin-block-start: var(--so-space-lg);
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	/* A brief's picture sits at its head, small. */
	:where(.bento__card) :global(.bento__card-image) {
		order: -1;
		width: 100%;
		max-width: 20rem;
		margin-block-end: var(--so-space-md);
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}

	/* The briefs' two columns sit the site grid's gutter apart, the column rule in the gutter's middle (REVIEW.md D18). */
	@media (min-width: 768px) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.bento__featured {
			grid-column: 1 / -1;
		}
		/* The second column's briefs: after the lead, the odd children; with no lead, the even ones. */
		.bento__card:where(.bento__featured ~ :nth-child(odd), :nth-child(even):not(.bento__featured ~ *))::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2);
			border-inline-start: var(--bento-rule);
		}
		/* A last brief with no partner takes the whole row, on the shared start edge. */
		.bento__card:where(.bento__featured ~ :nth-child(even):last-child, :nth-child(odd):last-child:not(.bento__featured ~ *)) {
			grid-column: 1 / -1;
		}
	}

	/* From desktop the lead's headline and standfirst keep the row; its picture is an inset at the end, a brief's width
	 * at most, level with the headline. "Featured card on the end side" puts the inset at the start. Published with no
	 * picture the inset goes and the story takes the row. */
	@media (min-width: 1024px) {
		.bento__featured {
			grid-template-columns: minmax(0, 1fr) minmax(0, 20rem);
			grid-template-rows: auto auto auto 1fr;
			column-gap: var(--so-space-3xl);
		}
		.bento__featured > :where(:not(:global(.bento__featured-image))) {
			grid-column: 1;
		}
		:where(.bento__featured) :global(.bento__featured-image) {
			grid-column: 2;
			grid-row: 1 / -1;
			margin-block-start: var(--so-space-xs);
		}
		.bento__featured:where(.bento--layout-featured-end *) {
			grid-template-columns: minmax(0, 20rem) minmax(0, 1fr);
		}
		.bento__featured:where(.bento--layout-featured-end *) > :where(:not(:global(.bento__featured-image))) {
			grid-column: 2;
		}
		:where(.bento--layout-featured-end .bento__featured) :global(.bento__featured-image) {
			grid-column: 1;
		}
		.bento__featured:where(:not(.bento--editing, .bento--editing *)):where(:has(> :global(.so-img--placeholder))) {
			grid-template-columns: minmax(0, 1fr);
		}
		.bento__featured:where(:not(.bento--editing, .bento--editing *)):where(:has(> :global(.so-img--placeholder))) > :where(*) {
			grid-column: 1;
		}
	}
	:where(.bento:not(.bento--editing) .bento__featured) :global(.so-img--placeholder) {
		display: none;
	}
	/* A text link stands alone here: at least 24 px tall, and 44 px on a touch screen, on any host. */
	:where(.bento__grid) :global(.bento__link) {
		min-block-size: 24px;
	}
	@media (pointer: coarse) {
		:where(.bento__grid) :global(.bento__link) {
			min-block-size: 44px;
		}
	}
</style>
