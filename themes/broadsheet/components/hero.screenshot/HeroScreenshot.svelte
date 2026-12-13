<script>
	/**
	 * Broadsheet's screenshot hero: the kicker, headline, italic standfirst and actions centred over the product shot, a
	 * plate as wide as the page's content so the shot can be read, with its caption under it in the label face
	 * (REVIEW.md D28). The window frame is a hairline plate with its title in a strip above the picture; the plain frame
	 * is the picture alone. Split, from desktop, is a spread: the introduction in a wide opening column and the plate in
	 * the narrower end column, its top level with the headline; the owner drags the split between the two (the
	 * container's copyShare, in twelfths).
	 * Either way the standfirst takes the reading measure and the headline is no wider than 1.2 times it, and the
	 * caption takes its plate's width (REVIEW.md D4, D5). Published with no picture, the plate and its caption go and
	 * the copy keeps one column; the editor keeps the empty plate so a picture can be added.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Fourteen issues, one archive',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Subscribers can read all fourteen issues online, follow a writer from piece to piece and save essays to read later.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		fit,
		frameTitle = 'The Lantern Review archive',
		caption = 'Fig. 1. The archive, open at the winter issue (sample page).',
		variant_tone = 'default',
		variant_layout = 'centered',
		variant_frame = 'window',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const pictureFit = $derived(fit ?? (variant_frame === 'window' ? 'whole' : 'crop'));
	const hasCopy = $derived(has(heading) || has(eyebrow) || has(lead) || (has(primaryLabel) && has(primaryLink)) || (has(secondaryLabel) && has(secondaryLink)));
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		`hero--fit-${pictureFit}`,
		so_editing && 'hero--editing',
		!so_editing && !hasCopy && 'hero--picture-only',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		<div class={['hero__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element
					this={headingLevel}
					data-so-text={so_text?.('heading')}
					data-appear={headingEntrance === 'words' ? 'words' : undefined}
					class={['hero__heading', so_o?.heading]}
				>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if has(primaryLabel) || has(secondaryLabel)}
				<div class={['hero__actions', so_o?.actions]}>
					{#if has(primaryLabel)}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if has(secondaryLabel)}
						<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
		<figure class={['hero__figure', so_o?.figure]}>
			<div class={['hero__frame', so_o?.frame]}>
				{#if variant_frame === 'window' && has(frameTitle)}
					<p data-so-text={so_text?.('frameTitle')} class={['hero__frame-title', so_o?.frameTitle]}>{frameTitle}</p>
				{/if}
				<div class="hero__shot">
					<SoImage {image} eager={so_eager} sizes="100vw" class={['hero__media', so_o?.media]} />
				</div>
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	</div>
</section>

<style>
	/* The page's lead, with a section's room above and below: the next section follows at the ordinary section gap, so
	   the page has one section gap (REVIEW.md D1, D11). */
	/* A taller minimum height (the Section's handle) centres the opening in it. */
	.hero {
		container: screenshot / inline-size;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* One column on a phone and tablet, in source order: the copy, then the plate. The split is how many of twelve parts
	 * of the width the copy takes beside the plate in the split introduction from desktop up, after the gap between
	 * them: seven unless the owner drags it. */
	.hero__container {
		container: front-columns / inline-size;
		--hero-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'content' 'figure';
		align-content: start;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.hero--layout-centered) .hero__container {
		justify-items: center;
		text-align: center;
	}

	/* The Copy part: kicker, headline, standfirst and actions, one column across the container whose items keep margins
	 * of their own, each centred in the centred introduction. */
	.hero__content {
		grid-area: content;
		justify-self: stretch;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	:where(.hero--layout-centered) .hero__content {
		align-items: center;
	}

	/* The opening's parts open up going down (REVIEW.md D19): the kicker `space.lg` over the headline, the headline
	 * `space.md` over the standfirst, the standfirst `space.xl` over its actions. */
	.hero__eyebrow {
		grid-area: eyebrow;
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}

	/* No wider than 1.2 times the standfirst's measure, so the eye drops from it straight into the standfirst
	 * (REVIEW.md D5). */
	.hero__heading {
		grid-area: heading;
		max-width: calc(1.2 * var(--so-container-reading));
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: pretty;
	}
	/* Beside the plate (and above it on a phone) the headline takes the h1 style, so a long one fits its column; the
	 * centred introduction keeps the display size. */
	.hero__heading:where(:not(.hero--layout-centered *)) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	:where(.hero--layout-centered) .hero__heading {
		text-wrap: balance;
	}

	/* The standfirst in the ground's own ink (REVIEW.md D8). */
	.hero__lead {
		grid-area: lead;
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	.hero__actions {
		grid-area: actions;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-xl);
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}

	/* The plate and its caption. */
	.hero__figure {
		grid-area: figure;
		width: 100%;
		min-width: 0;
		margin: var(--so-space-2xl) 0 0;
		text-align: start;
	}
	.hero__frame {
		overflow: hidden;
		border-radius: var(--so-radius-md);
		background: color-mix(in srgb, currentColor 5%, transparent);
	}
	/* The window: a hairline plate with its title in a strip of the alternate paper above the picture. */
	.hero__frame:where(.hero--frame-window *) {
		border: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.hero__frame-title {
		margin: 0;
		padding: var(--so-space-xs) var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	:where(.hero--tone-inverse) .hero__frame-title {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* Keep a zoomed picture out of the title strip. */
	.hero__shot {
		overflow: hidden;
	}
	/* A taller crop on a phone, around the picture's Image focus; 3:2 from 600 px. */
	:where(.hero__frame) :global(.hero__media) {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	:where(.hero__frame) :global(.hero__media:where(:not(.so-img--placeholder))) {
		display: block;
	}
	/* The window draws the plate's edge, so the empty picture inside it drops its own; the plain frame keeps it. */
	:where(.hero--frame-window .hero__frame) :global(.so-img--placeholder) {
		border: 0;
	}
	/* The caption takes its plate's width (REVIEW.md D4). */
	.hero__caption {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.hero--tone-inverse) .hero__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	@container screenshot (min-width: 34rem) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			width: auto;
		}
		:where(.hero--layout-centered) .hero__actions {
			justify-content: center;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: auto;
		}
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 3 / 2;
		}
	}

	/* From desktop, the spread: seven parts of copy to five of plate by default, the copy's share taken of what the gap
	 * leaves, and the plate's top level with the headline's. The copy lays its lines on the container's rows (a subgrid),
	 * so the plate can start on the headline's row, below the kicker. */
	@container screenshot (min-width: 58rem) {
		.hero__container:where(:not(.hero--layout-centered *)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-3xl)) * var(--hero-split) / 12)) minmax(0, 1fr);
			grid-template-rows: auto auto auto auto 1fr;
			grid-template-areas: none;
			column-gap: var(--so-space-3xl);
		}
		.hero__content:where(:not(.hero--layout-centered *)) {
			grid-column: 1;
			grid-row: 1 / -1;
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			grid-template-areas: 'eyebrow' 'heading' 'lead' 'actions' '.';
		}
		.hero__figure:where(:not(.hero--layout-centered *)) {
			grid-column: 2;
			grid-row: 2 / -1;
			margin-block-start: var(--so-space-xs);
		}

		.hero__figure:where(.hero--layout-centered *) {
			margin-block-start: var(--so-space-3xl);
		}
	}

	/* Published with no picture: the plate and its caption go, and the copy keeps one column. */
	.hero__figure:where(:not(.hero--editing, .hero--editing *)):where(:has(:global(.so-img--placeholder))) {
		display: none;
	}
	@container screenshot (min-width: 58rem) {
		.hero__container:where(:not(.hero--editing, .hero--editing *)):where(:has(:global(.so-img--placeholder))) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	/* A window starts with the whole page on the plate's tint. An owner can also show a tall page at its own ratio. */
	:where(.hero--fit-whole) :global(.hero__media) {
		object-fit: contain;
	}
	:where(.hero--fit-original) :global(.hero__media:where(:not(.so-img--placeholder))) {
		aspect-ratio: auto;
		object-fit: contain;
	}
	.hero__lead:where(.hero--layout-centered *) {
		text-wrap: balance;
	}
	/* Centred on a phone, two actions share the row where both fit and stack at full width where they don't; one alone
	 * keeps its own width (REVIEW.md D26). */
	@container screenshot (width < 34rem) {
		.hero__lead {
			text-wrap: balance;
		}
		.hero__actions:where(.hero--layout-centered *) {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: center;
		}
		:where(.hero--layout-centered .hero__actions) :global(.hero__action) {
			flex: 1 1 auto;
			width: auto;
		}
		:where(.hero--layout-centered .hero__actions) :global(.hero__action:where(:only-child)) {
			flex: 0 1 auto;
		}
	}

	/* The editor keeps a button with no destination selectable. A live page drops it and its gap. */
	.hero__actions:where(:empty) {
		display: none;
	}
	:where(.hero__content) > .hero__lead:where(:first-child),
	:where(.hero__content) > .hero__actions:where(:first-child) {
		margin-block-start: 0;
	}

	/* The inspector can make the column much narrower than the section on a large screen.
	   Reunite the two sides before a headline or action is forced into a sliver. */
	@container front-columns (width < 46rem) {
		.hero__content {
			display: flex;
			grid-area: 1 / 1 / auto / -1;
		}
		.hero__figure {
			grid-area: 2 / 1 / auto / -1;
			margin-block-start: var(--so-space-2xl);
		}
	}
	.hero__content:where(.hero--picture-only *) {
		display: none;
	}
	.hero__figure:where(.hero--picture-only *) {
		grid-area: 1 / 1 / auto / -1;
		margin-block: 0;
	}
	.hero:where(.hero--picture-only):where(:has(:global(.so-img--placeholder))) {
		display: none;
	}
</style>
