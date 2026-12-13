<script>
	/** A featured item followed by the other cards in reading order, with or without their pictures. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Working with us',
		heading = 'One studio, from first sketch to last cushion',
		headingLevel = 'h2',
		lead = 'What every project with us includes, whichever rooms you start with.',
		featured = {
			title: 'One designer, start to finish',
			description:
				'The designer who walks your rooms on the first visit draws the plans, chooses the finishes with you and is there on handover day.',
			image: { src: null, alt: 'A designer laying fabric and tile samples out on a table' },
			linkLabel: '',
			link: null
		},
		items = [],
		featuredTone = 'default',
		picturePosition = 'after',
		imageShape = 'wide',
		linkStyle = 'text',
		so_editing = false,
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
	const pictures = $derived(picturePosition !== 'none');
	const hasAction = $derived(has(featured?.linkLabel) && (has(featured?.link) || so_editing));
	const hasWords = $derived(has(featured?.title) || has(featured?.description) || hasAction);
	const showFeature = $derived(hasWords || (pictures && (has(featured?.image) || so_editing)));

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	hidden={!so_editing && !hasIntro && !showFeature && !has(items)}
	class={['bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`, `bento--pictures-${picturePosition}`, `bento--shape-${imageShape}`, !so_editing && 'bento--site', so_o?.root, className]}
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
		{#if showFeature || has(items)}
			<ul class={['bento__grid', so_o?.grid]}>
				{#if showFeature}
					<li class={['bento__featured', featuredTone === 'brand' && 'bento__featured--tone-brand', so_o?.featured]}>
						{#if hasWords}
							<div class={['bento__body', so_o?.featuredBody]}>
								{#if has(featured?.title)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('featured.title')} class={['bento__title', so_o?.featuredTitle]}>{featured.title}</svelte:element>
								{/if}
								{#if has(featured?.description)}
									<p data-so-text={so_text?.('featured.description')} class={['bento__text', so_o?.featuredText]}>{@render prose(featured.description)}</p>
								{/if}
								{#if hasAction}
									<SoLink data-so-text={so_text?.('featured.linkLabel')} link={featured.link} appearance={linkStyle} class={['bento__link', so_o?.featuredLink]}>{featured.linkLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if pictures && (has(featured?.image) || so_editing)}
							<div class="bento__frame">
								<SoImage image={featured?.image} eager={so_eager} sizes="(min-width: 1280px) 800px, (min-width: 1024px) 66vw, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
							</div>
						{/if}
					</li>
				{/if}
				{#each items as item (item.id)}
					{#if so_editing || has(item.title) || has(item.description) || (pictures && has(item.image)) || (has(item.linkLabel) && has(item.link))}
						<li class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
							{#if has(item.title) || has(item.description) || (has(item.linkLabel) && (has(item.link) || so_editing))}
								<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
									{#if has(item.title)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
									{/if}
									{#if has(item.description)}
										<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
									{/if}
									{#if has(item.linkLabel) && (has(item.link) || so_editing)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance={linkStyle} class={['bento__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if pictures && has(item.image)}
								<div class="bento__frame">
									<SoImage image={item.image} sizes="auto, (min-width: 1024px) 560px, (min-width: 768px) 50vw, 100vw" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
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

	.bento:where(.bento--site:not(:has(.bento__intro, .bento__featured, .bento__card))),
	.bento__grid:where(:empty) {
		display: none;
	}

	.bento__inner {
		container: bento / inline-size;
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
		max-width: var(--so-container-reading);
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
		max-width: 35em;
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
		container: tile / inline-size;
		position: relative;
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

	.bento__featured:where(.bento__featured--tone-brand) {
		color: var(--so-color-on-brand);
		background: var(--so-color-brand);
		border-color: transparent;
	}
	.bento__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding: min(var(--so-space-lg), 9cqi);
	}
	:where(.bento__featured) .bento__body {
		padding: min(var(--so-space-2xl), 7cqi);
		margin-block: auto;
	}
	:where(.bento__card) .bento__body {
		flex-grow: 1;
	}
	.bento__title {
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.bento__text {
		max-width: 34em;
		color: var(--so-color-muted);
	}
	:where(.bento--tone-inverse, .bento__featured--tone-brand) .bento__text {
		color: inherit;
	}
	:where(.bento__body) :global(.bento__link) {
		justify-content: start;
		width: fit-content;
		min-height: 44px;
		max-width: 100%;
		text-align: start;
	}
	:where(.bento__card .bento__body) :global(.bento__link) {
		margin-block-start: auto;
	}

	/* A zoom preset can fill the frame, never the text. Both crops remain editable. */
	.bento__frame {
		overflow: hidden;
		min-width: 0;
	}
	:where(.bento--pictures-before) .bento__frame {
		order: -1;
	}
	:where(.bento__frame) :global(.bento__card-image),
	:where(.bento__frame) :global(.bento__featured-image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: cover;
	}
	:where(.bento--shape-landscape .bento__frame) :global(.bento__card-image) {
		aspect-ratio: 4 / 3;
	}
	:where(.bento--shape-square .bento__frame) :global(.bento__card-image) {
		aspect-ratio: 1;
	}
	:where(.bento--shape-portrait .bento__frame) :global(.bento__card-image) {
		aspect-ratio: 4 / 5;
	}
	:where(.bento__featured) .bento__frame,
	.bento__frame:where(:only-child) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		flex: 1 0 auto;
	}
	:where(.bento__featured .bento__frame) :global(.bento__featured-image),
	:where(.bento__frame:only-child) :global(.bento__card-image) {
		height: 100%;
		min-height: 0;
	}
	@container tile (width >= 26rem) {
		:where(.bento__featured) .bento__title {
			max-width: 17em;
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
			text-transform: var(--so-text-h2-transform, none);
		}
		:where(.bento__featured) .bento__body {
			gap: var(--so-space-md);
		}
	}

	/* Start with pairs. A last card on its own takes the whole measure. */
	@container bento (width >= 36rem) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.bento__featured,
		:where(.bento__grid:has(.bento__featured)) .bento__card:where(:last-child:nth-child(even)),
		:where(.bento__grid:not(:has(.bento__featured))) .bento__card:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		:where(.bento--layout-paired .bento__grid:has(> :last-child:nth-child(even))) .bento__featured,
		:where(.bento--layout-paired .bento__grid:has(.bento__featured)) .bento__card {
			grid-column: auto;
		}
	}
	/* A band spends its width on the picture. Cards stacked inside narrower columns keep the picture above or below. */
	@container tile (width >= 48rem) {
		.bento__body:where(:not(:only-child)) {
			width: 50%;
			min-height: 20rem;
			justify-content: center;
			padding: var(--so-space-xl);
			margin-block: auto;
		}
		.bento__frame:where(:not(:only-child)) {
			position: absolute;
			display: grid;
			inset-block: 0;
			inset-inline-end: 0;
			width: 50%;
		}
		:where(.bento__frame) :global(.bento__card-image) {
			height: 100%;
		}
		:where(.bento--pictures-before) .bento__frame:where(:not(:only-child)) {
			inset-inline: 0 auto;
		}
		:where(.bento--pictures-before) .bento__body:where(:not(:only-child)) {
			margin-inline-start: auto;
		}
	}
	/* Six tracks let two and three cards fill the same width. The large card usually takes
	   two rows. One or three neighbours instead make complete pairs. */
	@container bento (width >= 54rem) {
		:where(.bento:not(.bento--layout-paired)) .bento__grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.bento:not(.bento--layout-paired)) .bento__card {
			grid-column: span 2;
		}
		:where(.bento--layout-default, .bento--layout-featured-end) .bento__featured:where(:not(:only-child)) {
			grid-column: span 4;
			grid-row: span 2;
		}
		:where(.bento--layout-featured-end) .bento__featured:where(:not(:only-child)) {
			grid-column: 3 / -1;
			grid-row: 1 / span 2;
		}

		/* In groups of three, finish with two halves or two rows of halves.
		   A featured band above the group doesn't count toward those rows. */
		:where(.bento:not(.bento--layout-paired) .bento__grid:not(:has(.bento__featured)), .bento--layout-default .bento__grid, .bento--layout-featured-end .bento__grid):where(:has(> :last-child:nth-child(3n+2))) .bento__card:where(:nth-last-child(-n+2)),
		:where(.bento:not(.bento--layout-paired) .bento__grid:not(:has(.bento__featured)), .bento--layout-default .bento__grid, .bento--layout-featured-end .bento__grid):where(:has(> :last-child:nth-child(3n+1))) .bento__card:where(:nth-last-child(-n+4)),
		:where(.bento--layout-banner .bento__grid:has(.bento__featured):has(> :last-child:nth-child(3n))) .bento__card:where(:nth-last-child(-n+2)),
		:where(.bento--layout-banner .bento__grid:has(.bento__featured):has(> :last-child:nth-child(3n+2))) .bento__card:where(:nth-last-child(-n+4)) {
			grid-column: span 3;
		}
		:where(.bento--layout-default, .bento--layout-featured-end) .bento__featured:where(:nth-last-child(2), :nth-last-child(4)) {
			grid-column: span 3;
			grid-row: auto;
		}
		:where(.bento--layout-featured-end) .bento__featured:where(:nth-last-child(2), :nth-last-child(4)) {
			grid-column: 4 / -1;
			grid-row: 1;
		}
		:where(.bento--layout-banner .bento__grid:has(.bento__featured)) .bento__card:where(:nth-child(2):last-child),
		.bento__card:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	@media print {
		.bento__card,
		.bento__featured {
			break-inside: avoid;
		}
	}
</style>
