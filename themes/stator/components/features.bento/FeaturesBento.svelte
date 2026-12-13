<script>
	/**
	 * Feature grid, plain: an eyebrow, a heading and supporting copy, then a list of cards led by a featured one with a
	 * large picture; each card has a title, a description, an optional link and, for the others, an optional picture.
	 * Its layout (the featured card first or on the end side) is a modifier class for the theme to design; the featured
	 * card leads the list either way. It keeps the contract and carries no design: redesign it in the theme's own
	 * language.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Product',
		heading = 'Every plan in view, from the first task to the review',
		headingLevel = 'h2',
		lead = 'Open a plan and see its board, list and timeline together, with owners and review status beside every task.',
		featured = {
			title: 'The featured item',
			description: 'A few sentences about the item that leads the grid.',
			image: { src: null, alt: '' },
			linkLabel: '',
			link: null
		},
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = undefined,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	/** Each card's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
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
					<div class={['bento__title-column', so_o?.titleColumn]}><svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element></div>
				{/if}
				{#if has(lead)}<div class={['bento__lead-column', so_o?.leadColumn]}><p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p></div>{/if}
			</div>
		{/if}
		<ul class={['bento__grid', so_o?.grid]}>
			<li class={['bento__featured', !(has(featured?.image) || so_editing) && 'bento__featured--bare', so_o?.featured]}>
				{#if has(featured?.title) || has(featured?.description) || has(featured?.linkLabel)}
					<div class={['bento__body', so_o?.featuredBody]}>
						{#if has(featured?.title)}<svelte:element this={itemHeading} class="bento__title">{featured.title}</svelte:element>{/if}
						{#if has(featured?.description)}<p class="bento__text">{@render prose(featured.description)}</p>{/if}
						{#if has(featured?.linkLabel)}
							<SoLink link={featured.link} appearance="text" class="bento__link">{featured.linkLabel}</SoLink>
						{/if}
					</div>
				{/if}
				<!-- No picture: a published panel closes after its copy; the empty frame stays in Edit, to be filled. -->
				{#if has(featured?.image) || so_editing}
					<div class={['bento__featured-media', so_o?.featuredMedia]}>
						<SoImage image={featured?.image} eager={so_eager} sizes="100vw" class={['bento__featured-image', so_o?.featuredImage, variant_layout === 'panels' && so_o?.panelPicture]} />
					</div>
				{/if}
			</li>
			{#each items as item (item.id)}
				<li class={['bento__card', !has(item.image) && 'bento__card--bare', so_o?.card, so_oi?.[item.id]?.card]}>
					<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
						<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class="bento__text">{@render prose(item.description)}</p>{/if}
						{#if has(item.linkLabel)}
							<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class="bento__link">{item.linkLabel}</SoLink>
						{/if}
					</div>
					{#if has(item.image)}
						<SoImage image={item.image} sizes="auto, 100vw" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
					{/if}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	/*
	 * The move: one large interface panel beside a ruled stack of small features. The product frame is cropped by the
	 * panel's end and foot, as a window sliding out of its stage; the small cells are rows on hairlines, never cards.
	 */
	:where(.bento) {
		--bento-muted: var(--so-color-muted);
		--bento-line: var(--so-color-border);
		--bento-mark: var(--so-color-brand);
		--bento-rule: var(--so-color-text);
	}
	:where(.bento--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--bento-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--bento-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--bento-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--bento-mark: var(--so-color-accent);
		--bento-rule: var(--so-color-on-inverse);
	}

	.bento {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.bento__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction: eyebrow over a heading, the lead beside the heading's last line from desktop up. */
	.bento__title-column, .bento__lead-column { display: contents; }
	.bento__intro {
		--bento-title-split: 7;
		display: grid;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.bento__eyebrow {
		color: var(--bento-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.bento__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.bento__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		color: var(--bento-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@media (min-width: 1024px) {
		.bento__intro {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--bento-title-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.bento__eyebrow {
			grid-column: 1 / -1;
		}
		.bento__title-column {
			display: flow-root;
			grid-column: 1;
		}
		.bento__lead-column {
			display: flow-root;
			grid-column: 2;
			align-self: end;
		}
		.bento__lead {
			margin-block-start: 0;
		}
	}

	.bento__grid {
		--bento-featured-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		counter-reset: bento;
	}
	.bento__featured,
	.bento__card {
		counter-increment: bento;
		min-width: 0;
	}

	/* The featured panel: a quiet stage the frame sits in. */
	.bento__featured {
		--bento-featured-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		overflow: hidden;
		border: 1px solid var(--bento-line);
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, var(--so-color-surface) 70%, transparent);
	}
	.bento__featured:where(.bento__featured--bare) {
		padding-block-end: var(--so-space-lg);
	}
	:where(.bento--tone-default) .bento__featured {
		background: color-mix(in srgb, var(--so-color-surface-alt) 55%, var(--so-color-background));
	}
	:where(.bento--tone-muted) .bento__featured {
		background: color-mix(in srgb, var(--so-color-surface) 80%, var(--so-color-surface-alt));
	}
	:where(.bento--tone-inverse) .bento__featured {
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}
	.bento__featured-media { display: contents; }
	.bento__body {
		display: grid;
		justify-items: start;
		min-width: 0;
	}
	:where(.bento__featured) > .bento__body {
		padding-inline: var(--so-space-lg);
	}
	/* Without a picture the featured item has no stage to hold: it opens on the list's rule and reads as a row. */
	.bento__featured:where(.bento__featured--bare) {
		border: 0;
		border-block-start: 1px solid var(--bento-rule);
		border-block-end: 1px solid var(--bento-line);
		border-radius: 0;
		background: transparent;
	}
	:where(.bento__featured--bare) > .bento__body {
		padding-inline: 0;
	}
	.bento__body::before {
		content: counter(bento, decimal-leading-zero);
		content: counter(bento, decimal-leading-zero) / '';
		margin-block-end: var(--so-space-md);
		color: var(--bento-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.bento__featured) .bento__title {
		font-size: var(--so-text-lead-size);
	}
	.bento__text {
		max-width: 30em;
		margin-block-start: var(--so-space-xs);
		color: var(--bento-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.bento__body) :global(.bento__link) {
		margin-block-start: var(--so-space-md);
		margin-inline-start: -1px;
	}
	@media (any-pointer: coarse) {
		:where(.bento__body) :global(.bento__link) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}

	/* The frame: cropped by the panel's end and foot, so more of the interface shows. */
	:where(.bento__featured) :global(.bento__featured-image) {
		align-self: stretch;
		flex: 1 1 auto;
		width: auto;
		aspect-ratio: 3 / 2;
		/* However tall the stack beside it grows, the crop stays a readable part of the interface. */
		max-height: 40rem;
		margin-inline-start: var(--so-space-lg);
		border: 1px solid var(--bento-line);
		border-end-start-radius: 0;
		border-end-end-radius: 0;
		border-start-start-radius: var(--so-radius-md);
		border-start-end-radius: 0;
		border-block-end: 0;
		border-inline-end: 0;
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
		object-fit: cover;
		object-position: top left;
	}
	:where(.bento__featured) :global(.bento__featured-image):where(:global(.so-img--placeholder)) {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-xs);
		margin-inline-end: var(--so-space-lg);
		border-radius: var(--so-radius-md) var(--so-radius-md) 0 0;
		border-inline-end: 1px solid var(--bento-line);
		color: var(--bento-muted);
		box-shadow: none;
	}
	:where(.bento__featured) :global(.bento__featured-image):where(:global(.so-img--placeholder))::after {
		content: 'Image';
		content: 'Image' / '';
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}

	/* The small features: ruled rows under one strong rule. */
	.bento__card {
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--bento-line);
	}
	:where(.bento__featured) + .bento__card {
		border-block-start: 1px solid var(--bento-rule);
	}
	:where(.bento__card) :global(.bento__card-image) {
		width: 100%;
		aspect-ratio: 16 / 10;
		margin-block-start: var(--so-space-md);
		border: 1px solid var(--bento-line);
		border-radius: var(--so-radius-md);
		object-fit: cover;
		object-position: top left;
	}
	.bento__card {
		display: grid;
		align-content: start;
	}
	/* The last row closes the stack. */
	.bento__card:where(:last-child) {
		border-block-end: 1px solid var(--bento-line);
	}

	/* On a phone the frame is wider than the panel, so the crop that shows stays large enough to read. */
	@media (max-width: 767.98px) {
		:where(.bento__featured) :global(.bento__featured-image):where(:not(:global(.so-img--placeholder))) {
			align-self: flex-start;
			flex: none;
			width: 150%;
			max-width: none;
		}
	}

	@media (min-width: 768px) and (max-width: 1023.98px) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.bento__featured {
			grid-column: 1 / -1;
		}
		.bento__card:where(:nth-child(2)) {
			border-block-start: 1px solid var(--bento-rule);
		}
		.bento__card:where(:nth-child(3)) {
			border-block-start: 1px solid var(--bento-rule);
		}
		.bento__card:where(:nth-child(n + 4)) {
			border-block-start: 1px solid var(--bento-line);
		}
	}
	/* Desktop: panel on seven of twelve columns, the stack on the other five; the layout says which side. */
	@media (min-width: 1024px) {
		.bento__grid {
			--bento-columns: 12;
			grid-template-columns: repeat(var(--bento-columns), minmax(0, 1fr));
			grid-auto-flow: row;
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
			align-items: start;
		}
		.bento__featured {
			grid-column: 1 / span var(--bento-featured-share);
			grid-row: 1 / span 8;
			align-self: stretch;
		}
		.bento__card {
			grid-column: calc(var(--bento-featured-share) + 1) / -1;
		}
		:where(.bento--layout-featured-end) .bento__featured {
			grid-column: calc(var(--bento-columns) - var(--bento-featured-share) + 1) / -1;
		}
		.bento__featured:where(.bento__featured--bare) {
			align-self: start;
		}
		:where(.bento--layout-featured-end) .bento__card {
			grid-column: 1 / span calc(var(--bento-columns) - var(--bento-featured-share));
		}
	}
	/* From four cards, two stand beside the panel and the rest run in rows under both, so the panel is never stretched
	   past its picture. */
	@media (min-width: 1024px) {
		.bento__featured:where(.bento__grid:has(> :nth-child(5)) > *) {
			grid-row: 1 / span 2;
		}
		.bento__card:where(.bento__grid:has(> :nth-child(5)) > :nth-child(n + 4)) {
			grid-column: span 6;
			margin-block-start: var(--so-space-xl);
		}
		.bento__card:where(.bento__grid:has(> :nth-child(6):last-child) > :nth-child(n + 4)) {
			grid-column: span 4;
		}
	}

	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.bento__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* Panels: the featured item on the stage colour across the row, its words beside a tall screen; the others two to a
	   row on the soft stage, each screen rising from the panel's foot. Made for phone screens, which show at a phone's
	   size and are cut by the panel rather than shrunk. */
	.bento__grid:where(.bento--layout-panels *) {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	.bento__featured:where(.bento--layout-panels *),
	.bento__card:where(.bento--layout-panels *) {
		display: grid;
		grid-column: auto;
		grid-row: auto;
		align-content: space-between;
		gap: var(--so-space-xl);
		margin: 0;
		padding: var(--so-space-xl) var(--so-space-lg) 0;
		overflow: clip;
		border: 0;
		border-radius: var(--so-radius-lg);
	}
	.bento__featured:where(.bento--layout-panels *) {
		--bento-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 82% 70%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
	}
	.bento__card:where(.bento--layout-panels *) {
		--bento-muted: color-mix(in srgb, var(--so-color-text) 78%, var(--so-color-stage-soft, var(--so-color-surface-alt)));
		background: var(--so-color-stage-soft, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}
	.bento__body:where(.bento--layout-panels *) {
		padding-inline: 0;
	}
	.bento__body:where(.bento--layout-panels *)::before {
		display: none;
	}
	.bento__title:where(.bento--layout-panels *) {
		font-family: var(--so-text-h2-family);
		font-size: max(var(--so-text-h3-size) * 1.2, var(--so-text-h2-size) * 0.7);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.bento__title:where(.bento--layout-panels .bento__featured *) {
		font-size: var(--so-text-h2-size);
	}
	:where(.bento--layout-panels) :global(:is(.bento__featured-image, .bento__card-image)) {
		justify-self: center;
		align-self: end;
		width: min(17rem, 100%);
		max-width: none;
		max-height: none;
		aspect-ratio: 4 / 5;
		margin: 0;
		border: 1px solid var(--so-color-frame-edge, var(--so-color-border));
		border-block-end: 0;
		border-radius: var(--so-radius-lg) var(--so-radius-lg) 0 0;
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
		object-fit: cover;
		object-position: top center;
	}
	@media (min-width: 768px) {
		.bento__grid:where(.bento--layout-panels *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-grid-gutter);
		}
		.bento__featured:where(.bento--layout-panels *) {
			grid-column: 1 / -1;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-xl)) * var(--bento-featured-split) / 12)) minmax(0, 1fr);
			align-items: center;
			padding: var(--so-space-2xl) var(--so-space-2xl) 0;
		}
		.bento__body:where(.bento--layout-panels .bento__featured *) {
			padding-block-end: var(--so-space-2xl);
		}
		.bento__featured-media:where(.bento--layout-panels *) {
			display: grid;
			min-width: 0;
			align-self: end;
		}
		:where(.bento--layout-panels) :global(.bento__featured-image) {
			width: min(22rem, 100%);
		}
		.bento__card:where(.bento--layout-panels *) {
			padding: var(--so-space-xl) var(--so-space-xl) 0;
		}
	}

	/* Panels without a picture close after their words, with the room above them repeated below. */
	.bento__card:where(.bento--layout-panels .bento__card--bare) {
		padding-block-end: var(--so-space-xl);
	}
	@media (max-width: 767.98px) {
		.bento__featured:where(.bento--layout-panels .bento__featured--bare) {
			padding-block-end: var(--so-space-xl);
		}
	}
	@media (min-width: 768px) {
		.bento__body:where(.bento--layout-panels .bento__featured--bare *) {
			grid-column: 1 / -1;
		}
	}
</style>
