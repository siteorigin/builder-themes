<script>
	/**
	 * Feature fields: solid colour fields of different sizes on one hairline-ruled grid, no shadows and no rounded corners. The
	 * featured field is violet with white text, two cells wide and from desktop two rows tall; the second is lime with ink, the
	 * third ink, the rest paper and warm paper. Pictures run to the foot of their field. The featured
	 * field can sit at either end of the row, run above the smaller fields or be left out.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'What every project gets',
		heading = 'One small studio, from first sketch to launch day',
		headingLevel = 'h2',
		lead = 'What comes with every project, whether you start with a logo or a whole website.',
		showFeatured = true,
		featuredTitle = 'One designer, start to finish',
		featuredDescription = 'The person who runs your first workshop draws the identity, builds the site and is on the call when it goes live.',
		featuredImage = { src: null, alt: '' },
		featuredLabel = '',
		featuredLink = null,
		colourCards = true,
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
	// Keep editable targets on the canvas. Empty tiles and unlinked actions leave no holes on the page.
	const words = (title, description, label, link) => has(title) || has(description) || (has(label) && (has(link) || so_editing === true));
	const featureCopy = $derived(words(featuredTitle, featuredDescription, featuredLabel, featuredLink));
	const showFeaturedImage = $derived(has(featuredImage) || so_editing === true);
	const leadTile = $derived(showFeatured && (featureCopy || showFeaturedImage));
	const copy = (item) => words(item.title, item.description, item.linkLabel, item.link);
	const cards = $derived(items.filter((item) => so_editing === true || copy(item) || has(item.image)));
	// The first two small tiles sit beside the large tile. Balance the last row in the space left below.
	const strip = $derived(leadTile && (variant_layout === 'band' || cards.length === 0));
	const beside = $derived(leadTile && !strip ? 2 : 0);
	const tail = $derived(Math.max(0, cards.length - beside) % 3);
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
	class={['bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`, strip && 'bento--strip', so_o?.root, className]}
	hidden={!hasIntro && !leadTile && !cards.length && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
		<ul hidden={!leadTile && !cards.length} class={['bento__grid', so_o?.grid]}>
			{#if has(showFeatured)}
				<li hidden={!leadTile} class={['bento__featured', featureCopy && showFeaturedImage && 'bento__featured--split', so_o?.featured]}>
					<div hidden={!featureCopy} class={['bento__body', so_o?.featuredBody]}>
						{#if has(featuredTitle)}
							<svelte:element this={itemHeading} data-so-text={so_text?.('featuredTitle')} class={['bento__title', so_o?.featuredTitle]}>{featuredTitle}</svelte:element>
						{/if}
						{#if has(featuredDescription)}
							<p data-so-text={so_text?.('featuredDescription')} class={['bento__text', 'bento__text--featured', so_o?.featuredDescription]}>{@render prose(featuredDescription)}</p>
						{/if}
						{#if has(featuredLabel)}
							<SoLink data-so-text={so_text?.('featuredLabel')} link={featuredLink} appearance="text" class={['bento__link', so_o?.featuredAction]}>{featuredLabel}</SoLink>
						{/if}
					</div>
					{#if showFeaturedImage}
						<SoImage image={featuredImage} eager={so_eager} sizes={strip && !featureCopy ? '100vw' : '(min-width: 1280px) 793px, (min-width: 1024px) 62vw, 100vw'} class={['bento__featured-image', so_o?.featuredImage]} />
					{/if}
				</li>
			{/if}
			{#each items as item (item.id)}
				{@const index = cards.indexOf(item)}
				{@const last = cards.length - index}
				<li
					hidden={index === -1}
					class={[
						'bento__card',
						colourCards && index === 0 && 'bento__card--accent',
						colourCards && index === 1 && 'bento__card--ink',
						last === 1 && cards.length % 2 === 1 && 'bento__card--odd',
						last === 1 && beside > 0 && cards.length === 1 && 'bento__card--tall',
						last === 1 && tail === 1 && 'bento__card--wide',
						last <= 2 && tail === 2 && 'bento__card--half',
						so_o?.card, so_oi?.[item.id]?.card
					]}
				>
					<div hidden={!copy(item)} class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
						{#if has(item.title)}
							<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
						{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['bento__link', so_o?.cardAction, so_oi?.[item.id]?.cardAction]}>{item.linkLabel}</SoLink>
						{/if}
					</div>
					{#if has(item.image)}
						<SoImage
							image={item.image}
							sizes="auto, (min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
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
	/* The eyebrow: a short line in the display face over the heading. */
	.bento__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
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
		overflow-wrap: anywhere;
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
			column-gap: min(var(--so-grid-gutter), 85% / var(--so-grid-columns));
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
	   text, the second a lime field with ink, the third an ink field; the rest alternate paper and warm paper. With the accent switched off only the lead tile takes a colour. */
	.bento__grid {
		--bento-rule: color-mix(in srgb, currentColor 30%, transparent);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border-block-end: 1px solid var(--bento-rule);
		border-inline-end: 1px solid var(--bento-rule);
	}
	.bento__featured:where(:not([hidden])),
	.bento__card:where(:not([hidden])) {
		display: flex;
	}
	.bento__featured,
	.bento__card {
		position: relative;
		flex-direction: column;
		min-width: 0;
		overflow: hidden;
		border-block-start: 1px solid var(--bento-rule);
		border-inline-start: 1px solid var(--bento-rule);
		border-radius: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.bento__card:where(:nth-child(odd of :not([hidden]))) {
		background: var(--so-color-surface-alt);
	}
	:where(.bento--tone-muted) .bento__card:where(:nth-child(odd of :not([hidden]))) {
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
	.bento__card:where(.bento__card--accent) {
		--so-surface-ink: var(--so-color-inverse);
		--so-surface-ink-text: var(--so-color-accent);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-inverse) 88%, var(--so-color-accent));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-accent);
		color: var(--so-color-inverse);
	}
	.bento__card:where(.bento__card--ink) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Dark on a dark ground would vanish: the third field turns to paper there. */
	:where(.bento--tone-inverse) .bento__card:where(.bento__card--ink) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		background: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}
	.bento__body {
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		min-width: 0;
		overflow-wrap: anywhere;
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
		overflow-wrap: anywhere;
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
	/* Keep every word at full contrast on the three coloured fields. */
	:where(.bento__featured, .bento__card--accent, .bento__card--ink) .bento__text {
		color: inherit;
		opacity: 1;
	}
	:where(.bento__body) :global(.bento__link) {
		justify-content: start;
		width: fit-content;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
		text-align: start;
	}

	:where(.bento__featured) :global(.bento__featured-image) {
		width: 100%;
		aspect-ratio: 4 / 3;
		margin-block-start: auto;
		object-fit: cover;
		border-radius: 0;
	}
	/* A card's picture sits at its foot, however short its text. */
	:where(.bento__card) :global(.bento__card-image) {
		width: 100%;
		aspect-ratio: 16 / 9;
		margin-block-start: auto;
		object-fit: cover;
		border-radius: 0;
	}

	/* Each card has a single link. Its target and focus outline cover the entire tile. */
	:where(.bento__body) :global(a.bento__link)::before {
		position: absolute;
		content: '';
		inset: 0;
		z-index: 1;
	}
	:where(.bento__body) :global(a.bento__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.bento__body) :global(a.bento__link:where(:focus-visible))::before {
		outline: 3px solid currentColor;
		outline-offset: calc(-1 * var(--so-space-xs));
		box-shadow: inset 0 0 0 var(--so-space-xs) var(--so-surface-ink-text, var(--so-color-background));
	}
	:where(.bento--tone-inverse .bento__card:not(.bento__card--accent, .bento__card--ink)) :global(.bento__link) {
		--so-btn-fg: currentColor;
		--so-surface-ink-text: var(--so-color-inverse);
	}
	:where(.bento--tone-inverse .bento__card--ink) :global(.bento__link) {
		--so-btn-fg: currentColor;
		--so-surface-ink-text: var(--so-color-on-inverse);
	}
	.bento__inner {
		container: mosaic / inline-size;
	}
	/* One column: under its words, each picture is a shallower band at the foot of its field, so the fields read one
	   after another and the first is still in mind at the last. The featured picture takes the frame it has from the next
	   width up; a card's is a band its owner can reshape. A field that is only a picture keeps its full frame. */
	@container mosaic (width < 36rem) {
		:where(.bento__featured:not(:has(.bento__body[hidden]))) :global(.bento__featured-image) {
			aspect-ratio: 16 / 9;
		}
		:where(.bento__card:not(:has(.bento__body[hidden]))) :global(.bento__card-image) {
			aspect-ratio: 5 / 2;
		}
	}
	@container mosaic (min-width: 36rem) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.bento__featured,
		.bento__card:where(.bento__card--odd) {
			grid-column: 1 / -1;
		}
		.bento__card {
			min-height: 13rem;
		}
		.bento__body {
			padding-block-end: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		:where(.bento__featured) :global(.bento__featured-image) {
			aspect-ratio: 16 / 9;
		}
		:where(.bento--strip) .bento__featured:where(.bento__featured--split) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* On a strip the invitation sits on the foot of the field, opposite the picture. */
		:where(.bento--strip .bento__featured--split .bento__body) :global(.bento__link) {
			margin-block-start: auto;
			padding-block-start: var(--so-space-lg);
		}
		:where(.bento--strip .bento__featured--split) :global(.bento__featured-image) {
			aspect-ratio: 4 / 3;
			min-height: 100%;
			margin: 0;
		}
	}
	/* Six tracks let one or two final cards share the row without empty cells. */
	@container mosaic (min-width: 54rem) {
		.bento__grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.bento:not(.bento--strip)) .bento__featured {
			grid-column: 1 / span 4;
			grid-row: 1 / span 2;
		}
		:where(.bento--layout-featured-end:not(.bento--strip)) .bento__featured {
			grid-column: 3 / -1;
		}
		.bento__card {
			grid-column: span 2;
		}
		.bento__card:where(.bento__card--tall) {
			grid-row: span 2;
		}
		.bento__card:where(.bento__card--half) {
			grid-column: span 3;
		}
		.bento__card:where(.bento__card--wide) {
			grid-column: 1 / -1;
		}
		:where(.bento__featured) .bento__title {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
		}
		:where(.bento:not(.bento--strip) .bento__featured) :global(.bento__featured-image) {
			flex: 1 1 0;
			min-height: 17.5rem;
			aspect-ratio: auto;
		}
		/* A wide closing tile should not turn a thumbnail into a poster. */
		.bento__card:where(.bento__card--wide:has(:global(.bento__card-image))) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.bento__card--wide) :global(.bento__card-image) {
			min-height: 100%;
		}
	}
	:where(.bento__card:has(.bento__body[hidden])) :global(.bento__card-image) {
		grid-column: 1 / -1;
		flex: 1 1 auto;
		width: 100%;
	}
	.bento:where([hidden]),
	.bento__grid:where([hidden]),
	.bento__body:where([hidden]) {
		display: none;
	}
</style>
