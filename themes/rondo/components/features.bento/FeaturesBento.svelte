<script>
	/**
	 * Feature fields: solid colour fields of different sizes on one hairline-ruled grid, no shadows and no rounded corners. The
	 * featured field is violet with white text, two cells wide and from desktop two rows tall; the second is lime with ink, the
	 * third ink, the rest paper and warm paper, each counted in mono. Pictures run to the foot of their field. The featured
	 * field can sit at either end of the row.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'What every project gets',
		heading = 'One small studio, from first sketch to launch day',
		headingLevel = 'h2',
		lead = 'What comes with every project, whether you start with a logo or a whole website.',
		featured = {
			title: 'One designer, start to finish',
			description:
				'The person who runs your first workshop draws the identity, builds the site and is on the call when it goes live.',
			image: { src: null, alt: 'A designer pinning logo sketches and colour swatches to a studio wall' },
			linkLabel: '',
			link: null
		},
		items = [],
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

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// The featured picture is optional: with none, the violet field holds its statement alone (Edit keeps the slot to fill).
	const showFeaturedImage = $derived(has(featured?.image) || so_editing === true);
	/**
	 * Each card's title sits one level below the section's heading (Heading 6 at most); with no heading shown, they
	 * take the level it would have had, so the page's outline skips none.
	 */
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : /^h[1-6]$/.test(headingLevel) ? headingLevel : 'h2');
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
			<li class={['bento__featured', so_o?.featured]}>
				<div class={['bento__body', so_o?.featuredBody]}>
					<svelte:element this={itemHeading} class="bento__title">{featured?.title}</svelte:element>
					{#if has(featured?.description)}<p class="bento__text bento__text--featured">{@render prose(featured.description)}</p>{/if}
					{#if has(featured?.linkLabel)}
						<SoLink link={featured.link} appearance="text" class="bento__link">{featured.linkLabel}</SoLink>
					{/if}
				</div>
				{#if showFeaturedImage}<SoImage image={featured?.image} eager={so_eager} sizes="(min-width: 1280px) 793px, (min-width: 1024px) 62vw, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />{/if}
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
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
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
	}
	/* The marker: a square in the brand colour and a mono label. */
	.bento__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.bento__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.bento--tone-inverse) .bento__eyebrow::before {
		background: var(--so-color-accent);
	}
	.bento__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.bento__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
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

	/* From desktop the statement runs across nine columns and the standfirst steps in from the far edge. */
	@media (min-width: 1024px) {
		.bento__intro {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
		}
		.bento__eyebrow,
		.bento__heading {
			grid-column: 1 / span max(1, round(var(--so-grid-columns) * 9 / 12, 1));
		}
		.bento__heading {
			max-width: none;
		}
		.bento__lead {
			grid-column: calc(round(down, var(--so-grid-columns) * 5 / 12, 1) + 1) / -1;
			margin-block-start: var(--so-space-sm);
		}
	}

	/* The fields: a grid ruled by hairlines, each cell a solid field of its own. The featured one is violet with white
	   text, the second a lime field with ink, the third an ink field; the rest alternate paper and warm paper. The
	   cells count themselves in mono, whatever the owner adds or removes. */
	.bento__grid {
		--bento-rule: color-mix(in srgb, currentColor 30%, transparent);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		counter-reset: bento;
		border-block-end: 1px solid var(--bento-rule);
		border-inline-end: 1px solid var(--bento-rule);
	}
	.bento__featured,
	.bento__card {
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
		overflow: hidden;
		border-block-start: 1px solid var(--bento-rule);
		border-inline-start: 1px solid var(--bento-rule);
		border-radius: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
		counter-increment: bento;
	}
	.bento__card:where(:nth-child(odd)) {
		background: var(--so-color-surface-alt);
	}
	:where(.bento--tone-muted) .bento__card:where(:nth-child(odd)) {
		background: var(--so-color-background);
	}
	/* On a dark ground the plain cells are the ground itself, ruled in the text colour. */
	:where(.bento--tone-inverse) .bento__featured,
	:where(.bento--tone-inverse) .bento__card {
		background: none;
		color: inherit;
	}
	.bento__featured {
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	/* The accent always carries the dark ink (color.inverse), which a light page's text matches and a dark page's text
	   does not, so the tile reads on every theme's site. */
	.bento__card:where(:nth-child(2)) {
		--so-surface-ink: var(--so-color-inverse);
		--so-surface-ink-text: var(--so-color-accent);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-inverse) 88%, var(--so-color-accent));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	.bento__card:where(:nth-child(3)) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Dark on a dark ground would vanish: the third field turns to paper there. */
	:where(.bento--tone-inverse) .bento__card:where(:nth-child(3)) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		background: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}
	.bento__featured::before,
	.bento__card::before {
		content: counter(bento, decimal-leading-zero);
		padding-block-start: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		opacity: 0.72;
	}

	.bento__body {
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-md) var(--so-space-lg);
		padding-inline: var(--so-space-lg);
	}
	.bento__title {
		max-width: 14em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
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
	/* On a coloured field the text is the field's ink, a little softer. */
	:where(.bento__featured, .bento__card:nth-child(2), .bento__card:nth-child(3)) .bento__text {
		color: inherit;
		opacity: 0.86;
	}
	:where(.bento--tone-inverse .bento__card:nth-child(3)) .bento__text {
		color: inherit;
		opacity: 0.86;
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
		margin-block-start: auto;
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
		.bento__card {
			min-height: 16rem;
		}
		/* An odd card out at the end takes the whole row, so the ruled grid never closes on an empty cell. (The featured
		   field is the list's first child, so the cards count from 2.) */
		.bento__card:where(:last-child:nth-child(even)) {
			grid-column: 1 / -1;
		}
		.bento__body {
			padding-block-end: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		.bento__featured::before,
		.bento__card::before {
			padding-block-start: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		:where(.bento__featured) :global(.bento__featured-image) {
			aspect-ratio: 16 / 9;
		}
	}

	/* From desktop the featured field is two rows tall and two columns wide, its picture filling what its text leaves, and
	   its statement set at the size of a heading. */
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
		/* Beside the featured block two cards stack; past it they run three to a row. A last row of one or two cards
		   spans what is left, and a lone card beside the featured block takes both of its rows, so no cell stands empty. */
		.bento__card:where(:last-child:nth-child(even)) {
			grid-column: auto;
		}
		.bento__card:where(:last-child:nth-child(2)) {
			grid-row: span 2 / span 2;
		}
		.bento__card:where(:last-child:nth-child(3n + 1)) {
			grid-column: 1 / -1;
		}
		.bento__card:where(:last-child:nth-child(3n + 2):nth-child(n + 5)) {
			grid-column: span 2 / span 2;
		}
		:where(.bento__featured) .bento__title {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
		}
		:where(.bento__featured) :global(.bento__featured-image) {
			flex: 1 1 0;
			min-height: 280px;
			aspect-ratio: auto;
		}
	}
</style>
