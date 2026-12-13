<script>
	/**
	 * Picture mosaic: the lead picture takes two thirds of the width and two rows, the next two sit beside it, the rest
	 * run on three to a row. Every picture has a fixed ratio (4:3 for the lead, 3:2 for the others) with its title and a
	 * quiet line underneath as a caption; there are no cards, and a card with no picture hangs from a hairline. The
	 * lead goes to the end side with the Lead project last layout.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Selected work',
		heading = 'Recent projects',
		headingLevel = 'h2',
		lead = 'Houses, workrooms and a pavilion, each drawn around the way the light falls on the site.',
		featured = {
			title: 'The long house, Suffolk',
			description: 'A timber-clad house low in a meadow, with deep eaves and a single long room that opens to the south. Built 2025.',
			image: { src: null, alt: '' },
			linkLabel: '',
			link: null
		},
		items = [],
		so_editing,
		variant_tone = 'default',
		variant_fit = 'cover',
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

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		if (variant_fit === 'contain') return sizes;
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	const opening = $derived(so_eager && !has(featured?.image) && items.find((item) => has(item.image)));
	const cardSizes = '(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw';
	const hasFeature = $derived(
		so_editing === true || has(featured?.image) || has(featured?.title) || has(featured?.description) || (has(featured?.linkLabel) && has(featured?.link))
	);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// One level below the section, as the Builder writes it in the page outline.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['bento', 'so-section', `bento--tone-${variant_tone}`, `bento--fit-${variant_fit}`, `bento--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['bento__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['bento__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['bento__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<ul role="list" class={['bento__grid', so_o?.grid]}>
			{#if hasFeature}
				<li class={['bento__featured', so_o?.featured]}>
					{#if has(featured?.title) || has(featured?.description) || has(featured?.linkLabel)}
						<div class={['bento__body', so_o?.featuredBody]}>
							{#if has(featured?.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('featured.title')} class={['bento__title', so_o?.featuredTitle]}>{featured.title}</svelte:element>{/if}
							{#if has(featured?.description)}<p data-so-text={so_text?.('featured.description')} class={['bento__text', so_o?.featuredText]}>{@render prose(featured.description)}</p>{/if}
							{#if has(featured?.linkLabel)}
								<SoLink link={featured.link} appearance="text" class={['bento__link', so_o?.featuredLink]}>{featured.linkLabel}</SoLink>
							{/if}
						</div>
					{/if}
					{#if has(featured?.image) || so_editing === true}
						<div class="bento__frame">
							<SoImage image={featured?.image} eager={so_eager} sizes={cropped(featured?.image, 4 / 3, '(min-width: 1024px) 66vw, 100vw')} class={['bento__featured-image', so_o?.featuredImage]} />
						</div>
					{/if}
				</li>
			{/if}
			{#each items as item (item.id)}
				<li class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
					<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
						{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['bento__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
						{/if}
					</div>
					{#if has(item.image)}
						<div class="bento__frame">
							<SoImage image={item.image} eager={item === opening} sizes={cropped(item.image, 3 / 2, item === opening ? cardSizes : 'auto, ' + cardSizes)} class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.bento {
		container-type: inline-size;
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--bento-quiet: var(--so-color-muted);
		--bento-line: var(--so-color-border);
		--bento-rule: var(--so-color-text);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.bento:where(.bento--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.bento:where(.bento--tone-inverse) {
		--bento-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--bento-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--bento-rule: var(--so-color-on-inverse);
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
		min-width: 0;
	}
	.bento__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--bento-quiet);
	}
	.bento__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.bento__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--bento-quiet);
	}

	/* The mosaic: twelve columns. The lead picture takes eight and two rows; the next two sit beside it in the other
	   four; the rest run on below, three to a row. Each is a picture with its caption under it. */
	.bento__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		min-width: 0;
	}
	.bento__featured,
	.bento__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The picture comes first on the page, the caption after it, whichever order they are written in. */
	.bento__frame {
		order: -1;
		overflow: clip;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	:where(.bento__frame) :global(.bento__featured-image),
	:where(.bento__frame) :global(.bento__card-image) {
		width: 100%;
		object-fit: cover;
		object-position: 50% 30%;
	}
	:where(.bento__featured) :global(.bento__featured-image) {
		aspect-ratio: 4 / 3;
	}
	:where(.bento__card) :global(.bento__card-image) {
		aspect-ratio: 3 / 2;
	}
	:where(.bento--fit-contain .bento__frame) :global(.bento__featured-image),
	:where(.bento--fit-contain .bento__frame) :global(.bento__card-image) {
		object-fit: contain;
		object-position: center;
		background: var(--so-color-mat, var(--so-color-surface-alt));
	}
	.bento__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-2xs);
	}
	.bento__title {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.bento__featured) .bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.bento__text {
		max-width: 34em;
		color: var(--bento-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.bento__featured) .bento__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* A text link keeps a 44px target and gives the room back with a negative margin, so rows keep their rhythm. */
	:where(.bento__body) :global(.bento__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: min(100%, 44px);
		max-width: 100%;
		margin-block: 0 calc(-1 * var(--so-space-xs));
	}
	/* A card with no picture hangs from a hairline instead, so it still has an edge to start from. */
	.bento__featured:where(:not(:has(.bento__frame))),
	.bento__card:where(:not(:has(.bento__frame))) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--bento-rule);
	}

	@container (min-width: 42rem) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.bento__featured {
			grid-column: 1 / -1;
		}
	}
	@container (min-width: 58rem) {
		.bento__grid {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			/* A featured card given another row span still starts on the first row, and the cards fill in around it. */
			grid-auto-flow: dense;
			align-items: start;
		}
		.bento__featured {
			grid-column: 1 / span 8;
			grid-row: 1 / span 2;
		}
		.bento__card {
			grid-column: span 4;
		}
		.bento__card:where(:nth-child(2), :nth-child(3)) {
			grid-column: 9 / span 4;
		}
		:where(.bento--layout-featured-end) .bento__featured {
			grid-column: 5 / span 8;
		}
		:where(.bento--layout-featured-end) .bento__card:where(:nth-child(2), :nth-child(3)) {
			grid-column: 1 / span 4;
		}
	}
	/* Removing the lead gives the remaining projects an even line, whatever their number. */
	.bento__grid:where(:not(:has(.bento__featured))) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
	}
	:where(.bento__grid:not(:has(.bento__featured))) .bento__card {
		grid-column: auto;
	}
	.bento__featured:where(:only-child),
	.bento__card:where(:only-child) {
		grid-column: 1 / -1;
		grid-row: auto;
		max-width: min(100%, 100svh);
	}
	.bento__body:where(:not(:has(.bento__title, .bento__text, :global(.bento__link)))),
	.bento__card:where(:not(:has(.bento__frame, .bento__title, .bento__text, :global(.bento__link)))),
	.bento__grid:where(:not(:has(.bento__frame, .bento__title, .bento__text, :global(.bento__link)))),
	.bento:where(:not(:has(.bento__intro, .bento__frame, .bento__title, .bento__text, :global(.bento__link)))) {
		display: none;
	}
</style>
