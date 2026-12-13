<script>
	/**
	 * Page introduction. The strong move: a title set as a letterhead is, an eyebrow over a
	 * tight 600-weight heading, its description beside it from desktop up, and one hairline drawn under the whole
	 * block, the rule the page's content then hangs from, with an optional meta line (a date, a reference, a reading
	 * time) set tabular beneath it. With Breadcrumbs on, the trail from Home to the page stands above the eyebrow.
	 * The Layout option opens the page another way: a statement as large as Home's heading with no band, or, with a
	 * picture, the picture filling one half to the window's edge, running across the top, filling the whole opening
	 * behind a plate that holds the title, or standing upright beside it. Without a picture those four are the band.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'Our approach',
		heading = 'How we work with the firms we advise',
		headingLevel = 'h1',
		lead = 'Four steps from a first conversation to a signed engagement, with a fixed fee agreed before any work starts.',
		meta = '',
		showBreadcrumbs = false,
		image = { src: null, alt: '' },
		textSide = 'start',
		showMark = true,
		markColor = 'var(--so-color-accent)',
		variant_tone = 'intro',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	const hasHead = $derived(steps.length > 0 || has(eyebrow) || has(heading));
	const hasContent = $derived(hasHead || has(lead) || has(meta));
	// A missing picture leaves the title band. A picture left on its own runs across the page.
	const pictured = $derived((has(image) || so_editing) && variant_layout !== 'default' && variant_layout !== 'statement');
	const layout = $derived(pictured ? (hasContent ? variant_layout : 'panorama') : variant_layout === 'statement' ? 'statement' : 'default');
	const pictureSizes = $derived(layout === 'split' ? '(min-width: 1024px) 50vw, 100vw' : layout === 'portrait' ? '(min-width: 1024px) 30vw, 100vw' : '100vw');
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

{#if hasContent || pictured || so_editing}
<section
	class={[
		'intro', 'so-section', `intro--tone-${variant_tone}`, `intro--layout-${layout}`,
		pictured && textSide === 'end' && 'intro--reversed',
		!hasContent && 'intro--picture-only',
		showMark && 'intro--marked',
		so_o?.root, className
	]}
	style:--intro-mark={markColor}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['intro__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['intro__copy', layout === 'split' && so_o?.copyColumn, layout === 'portrait' && so_o?.portraitCopyColumn]}>
				{#if hasHead || has(lead)}
					<div class={['intro__content', hasHead && has(lead) && 'intro__content--lead', so_o?.content]}>
						{#if hasHead}
							<div class={['intro__head', so_o?.titleGroup]}>
								{#if steps.length}
									<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
									<nav class="intro__breadcrumb" aria-labelledby={nameId}>
										<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
										<ol class="intro__crumbs">
											{#each steps as step, i (i)}
												<li class="intro__crumb">
													{#if i < steps.length - 1}
														<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
													{:else}
														<span aria-current="page">{step.name}</span>
													{/if}
												</li>
											{/each}
										</ol>
									</nav>
								{/if}
								{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
								{#if has(heading)}
									<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
								{/if}
							</div>
						{/if}
						{#if has(lead)}
							<div class={['intro__lead-column', (layout === 'default' || layout === 'panorama') && so_o?.leadColumn]}><p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p></div>
						{/if}
					</div>
				{/if}
				{#if has(meta)}<p data-so-text={so_text?.('meta')} class={['intro__meta', so_o?.meta]}>{meta}</p>{/if}
			</div>
		{/if}
		{#if pictured}
			<div class={['intro__picture', layout === 'split' && so_o?.pictureColumn, layout === 'portrait' && so_o?.portraitColumn, layout === 'panorama' && so_o?.panoramaStrip]}>
				<figure class={['intro__figure', so_o?.figure]}>
					<SoImage {image} eager={so_eager} sizes={pictureSizes} frame={so_px?.media} class={['intro__media', so_o?.media]} />
				</figure>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.intro {
		padding-block: var(--so-space-2xl) var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--intro-hair: var(--so-color-border);
		--intro-quiet: var(--so-color-muted);
		--intro-label: var(--so-color-brand);
		--intro-ground: var(--so-color-background);
		background: var(--intro-ground);
		color: var(--so-color-text);
	}
	.intro:where(.intro--tone-muted) {
		--intro-ground: var(--so-color-surface-alt);
	}
	/* The opening's own colour can be light or dark, with the ink the site chose for it. */
	.intro:where(.intro--tone-intro) {
		--intro-hair: color-mix(in srgb, currentColor 30%, transparent);
		--intro-quiet: color-mix(in srgb, currentColor 82%, transparent);
		--intro-label: currentColor;
		--intro-ground: var(--so-color-intro, var(--so-color-surface-alt));
		color: var(--so-color-on-intro, var(--so-color-text));
	}
	.intro:where(.intro--tone-inverse) {
		--intro-hair: color-mix(in srgb, currentColor 24%, transparent);
		--intro-quiet: color-mix(in srgb, currentColor 82%, transparent);
		/* On a dark ground the label takes the ground's own ink. */
		--intro-label: currentColor;
		--intro-ground: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The theme's strongest ground: the field that holds the evidence on Home. */
	.intro:where(.intro--tone-field) {
		--intro-hair: color-mix(in srgb, currentColor 30%, transparent);
		--intro-quiet: color-mix(in srgb, currentColor 84%, transparent);
		--intro-label: currentColor;
		--intro-ground: var(--so-color-field, var(--so-color-inverse));
		color: var(--so-color-on-field, var(--so-color-on-inverse));
	}

	.intro__inner {
		--intro-columns: max(2, var(--so-grid-columns));
		--intro-copy-share: 6;
		--intro-portrait-copy-share: 7;
		--intro-plate-share: 7;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The block: the title group, and beside it from desktop up the description, over one hairline. */
	.intro__content {
		--intro-heading-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: end;
		gap: var(--so-space-lg);
		padding-block-end: var(--so-space-lg);
		border-block-end: 1px solid var(--intro-hair);
	}
	.intro__head {
		container-type: inline-size;
		align-self: stretch;
		display: flex;
		flex-direction: column;
		justify-content: end;
		gap: var(--so-space-sm);
		min-width: 0;
	}

	/* The trail: small and quiet above the eyebrow, each step a link back up, a slash between steps. */
	.intro__breadcrumb {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--intro-quiet);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-sm);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.intro__crumb {
		display: inline-flex;
		align-items: baseline;
		gap: var(--so-space-sm);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.intro__crumb:where(:not(:first-child))::before {
		content: '/' / '';
		opacity: 0.6;
	}
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		color: inherit;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.28em;
	}
	.intro__crumb-link:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			text-decoration-thickness: 2px;
			text-decoration-color: currentColor;
		}
	}

	.intro__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--intro-label);
	}

	:where(.intro--marked) .intro__eyebrow::before {
		content: '';
		flex: 0 0 0.6em;
		height: 0.6em;
		margin-block-start: calc((1lh - 0.6em) / 2);
		background: var(--intro-mark);
	}

	.intro__heading {
		max-width: 22em;
		font-family: var(--so-text-h1-family);
		font-size: clamp(var(--so-text-h2-size), 15cqi, var(--so-text-h1-size));
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	.intro__lead {
		max-width: 30em;
		text-wrap: pretty;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--intro-quiet);
	}
	/* The meta line under the hairline: small, tabular, in the quiet colour. */
	.intro__meta {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--intro-quiet);
	}

	/* From desktop the title takes seven of twelve columns on the site grid and the description the five at its end,
	   sitting on the title's last line, so the two read across the rule they share. */
	@media (min-width: 1024px) {
		.intro__content:where(.intro__content--lead) {
			--intro-heading-tracks: round(clamp(1, var(--intro-columns) * var(--intro-heading-share) / 12, var(--intro-columns) - 1), 1);
			grid-template-columns: repeat(var(--intro-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.intro__content--lead) > .intro__head {
			grid-column: 1 / span var(--intro-heading-tracks);
		}
		:where(.intro__content--lead) > .intro__lead-column {
			grid-column: calc(var(--intro-heading-tracks) + 1) / -1;
			min-width: 0;
		}
	}

	/* A statement: the heading as large as Home's own across the page, the description in the wide column under it. */
	:where(.intro--layout-statement) .intro__content {
		padding-block-end: 0;
		border-block-end: 0;
	}
	:where(.intro--layout-statement) .intro__heading {
		max-width: 15em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}
	:where(.intro--layout-statement) .intro__meta {
		margin-block-start: var(--so-space-lg);
	}

	/* The picture: its frame holds it at every size, and it fills the frame. */
	.intro__figure {
		position: relative;
		overflow: clip;
		aspect-ratio: 2 / 1;
		min-width: 0;
		margin: var(--so-space-xl) calc(-1 * var(--so-container-gutter)) calc(-1 * var(--so-space-xl));
		object-fit: cover;
	}
	/* On a phone a picture beside the words is taller, held towards its top, where a person's face is. */
	@media (max-width: 599.98px) {
		.intro__figure:where(.intro--layout-split .intro__figure) {
			aspect-ratio: 3 / 2;
			object-position: 50% 15%;
		}
	}
	:where(.intro__figure) :global(.intro__media) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: auto;
		object-fit: inherit;
		object-position: inherit;
	}
	/* Beside or under a picture the band needs no rule: the picture's edge is the line. */
	:where(.intro--layout-split, .intro--layout-panorama, .intro--layout-plate, .intro--layout-portrait) .intro__content {
		padding-block-end: 0;
		border-block-end: 0;
	}
	/* Across the top, the picture comes before the title on a phone as well. */
	:where(.intro--layout-panorama, .intro--layout-plate) .intro__inner {
		display: flex;
		flex-direction: column;
	}
	:where(.intro--layout-panorama, .intro--layout-plate) .intro__picture {
		order: -1;
	}
	:where(.intro--layout-panorama, .intro--layout-plate) .intro__figure {
		margin-block: calc(-1 * var(--so-space-2xl)) var(--so-space-xl);
	}
	/* Across the top, the strip holds the height: left alone, it is as tall as the picture's own shape makes it. */
	:where(.intro--layout-panorama) .intro__picture {
		margin-block: calc(-1 * var(--so-space-2xl)) var(--so-space-xl);
	}
	:where(.intro--layout-panorama) .intro__figure {
		width: calc(100% + 2 * var(--so-container-gutter));
		height: 100%;
		margin-block: 0;
	}
	/* The upright picture keeps its frame on every screen. */
	:where(.intro--layout-portrait) .intro__figure {
		aspect-ratio: 3 / 2;
		margin: var(--so-space-xl) 0 0;
	}

	@media (min-width: 1024px) {
		.intro {
			--intro-bleed: max(var(--so-container-gutter), calc((100vw - var(--so-container-content)) / 2));
			/* What runs to the window's edge, scrollbar and all, is cut there. */
			overflow-x: clip;
		}
		.intro:where(.intro--layout-statement) {
			padding-block: var(--so-space-3xl) var(--so-space-2xl);
		}
		.intro__content:where(.intro--layout-statement .intro__content--lead) {
			row-gap: var(--so-space-2xl);
		}
		:where(.intro--layout-statement .intro__content--lead) > .intro__head {
			grid-column: 1 / -1;
		}
		:where(.intro--layout-statement .intro__content--lead) > .intro__lead-column {
			grid-column: calc(round(var(--intro-columns) / 3, 1) + 1) / -1;
		}
		:where(.intro--layout-statement .intro__content--lead) .intro__lead {
			font-size: calc(var(--so-text-lead-size) * 1.15);
		}

		/* One half each: the title at the head of its half and the description at its foot, the picture from the middle of
		   the page out to the window's edge and the full height of the band. */
		.intro:where(.intro--layout-split) {
			padding-block: 0;
		}
		:where(.intro--layout-split) .intro__inner {
			--intro-copy-tracks: round(clamp(1, var(--intro-columns) * var(--intro-copy-share) / 12, var(--intro-columns) - 1), 1);
			display: grid;
			grid-template-columns: repeat(var(--intro-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			min-height: min(32rem, calc(100vh - 12rem));
		}
		:where(.intro--layout-split, .intro--layout-portrait) .intro__copy {
			display: flex;
			flex-direction: column;
			min-width: 0;
		}
		:where(.intro--layout-split, .intro--layout-portrait) .intro__content {
			flex: 1 0 auto;
		}
		:where(.intro--layout-split) .intro__copy {
			grid-column: 1 / span var(--intro-copy-tracks);
		}
		:where(.intro--layout-split) .intro__picture {
			display: grid;
			grid-column: calc(var(--intro-copy-tracks) + 1) / -1;
			min-width: 0;
		}
		:where(.intro--layout-split) .intro__content {
			display: flex;
			flex-direction: column;
			align-items: start;
			justify-content: space-between;
			gap: var(--so-space-2xl);
			padding-block: var(--so-space-2xl);
		}
		:where(.intro--layout-split) .intro__meta {
			margin-block: calc(var(--so-space-lg) - var(--so-space-2xl)) var(--so-space-2xl);
		}
		:where(.intro--layout-split) .intro__figure {
			aspect-ratio: auto;
			margin-block: 0;
			margin-inline: var(--so-space-sm) calc(-1 * var(--intro-bleed));
		}

		/* Across the top: a wide strip, then the title and its description under it. */
		:where(.intro--layout-panorama) .intro__picture {
			height: clamp(16rem, 42vh, 26rem);
		}
		:where(.intro--layout-panorama) .intro__figure {
			width: auto;
			aspect-ratio: auto;
			margin-inline: calc(-1 * var(--intro-bleed));
		}

		/* Behind a plate: the picture is the opening, and the band's own ground is a plate docked at its foot. */
		.intro:where(.intro--layout-plate) {
			padding-block: 0;
		}
		:where(.intro--layout-plate) .intro__inner {
			--intro-plate-tracks: round(clamp(1, var(--intro-columns) * var(--intro-plate-share) / 12, var(--intro-columns) - 1), 1);
			display: grid;
			grid-template-columns: repeat(var(--intro-columns), minmax(0, 1fr));
			grid-template-rows: minmax(0, 1fr) auto;
			column-gap: var(--so-grid-gutter);
			min-height: min(40rem, calc(100vh - 10rem));
		}
		:where(.intro--layout-plate) .intro__picture {
			display: grid;
			grid-row: 1 / -1;
			grid-column: 1 / -1;
		}
		:where(.intro--layout-plate) .intro__copy {
			position: relative;
			z-index: 1;
			grid-row: 2;
			grid-column: 1 / span var(--intro-plate-tracks);
			min-width: 0;
		}
		:where(.intro--layout-plate) .intro__figure {
			aspect-ratio: auto;
			margin: 0;
			margin-inline: calc(-1 * var(--intro-bleed));
		}
		:where(.intro--layout-plate) .intro__content {
			display: flex;
			flex-direction: column;
			align-items: start;
			gap: var(--so-space-sm);
			margin-inline-start: calc(-1 * var(--intro-bleed));
			padding-block: var(--so-space-xl);
			padding-inline: var(--intro-bleed) var(--so-space-xl);
			background: var(--intro-ground);
		}
		:where(.intro--layout-plate) .intro__meta {
			margin-block-start: 0;
			margin-inline-start: calc(-1 * var(--intro-bleed));
			padding-block-end: var(--so-space-lg);
			padding-inline: var(--intro-bleed) var(--so-space-xl);
			background: var(--intro-ground);
		}

		/* Upright: the title beside it, the description at the picture's foot. */
		:where(.intro--layout-portrait) .intro__inner {
			--intro-portrait-copy-tracks: round(clamp(1, var(--intro-columns) * var(--intro-portrait-copy-share) / 12, var(--intro-columns) - 1), 1);
			display: grid;
			grid-template-columns: repeat(var(--intro-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.intro--layout-portrait) .intro__copy {
			grid-column: 1 / span var(--intro-portrait-copy-tracks);
		}
		/* The picture's side keeps its first column clear. */
		:where(.intro--layout-portrait) .intro__picture {
			grid-column: calc(var(--intro-portrait-copy-tracks) + 1) / -1;
			--intro-room: calc(var(--intro-columns) - var(--intro-portrait-copy-tracks));
			--intro-inset: calc((100% + var(--so-grid-gutter)) * clamp(0, var(--intro-room) - 2, 1) / var(--intro-room));
			padding-inline-start: var(--intro-inset);
		}
		:where(.intro--layout-portrait) .intro__content {
			display: flex;
			flex-direction: column;
			align-items: start;
			justify-content: space-between;
			gap: var(--so-space-2xl);
		}
		:where(.intro--layout-portrait) .intro__heading {
			font-size: clamp(var(--so-text-h2-size), 15cqi, var(--so-text-display-size) * 0.94);
			line-height: var(--so-text-display-line-height);
			letter-spacing: var(--so-text-display-tracking);
		}
		:where(.intro--layout-portrait) .intro__figure {
			aspect-ratio: 4 / 5;
			margin: 0;
		}

		/* Place the picture at the start, or put the plate over the other side of a photograph.
		   These are logical sides so that the choice follows the language of the page. */
		:where(.intro--reversed:is(.intro--layout-split, .intro--layout-portrait)) :is(.intro__copy, .intro__picture) {
			grid-row: 1;
		}
		:where(.intro--layout-split.intro--reversed) .intro__copy {
			grid-column: span var(--intro-copy-tracks) / -1;
		}
		:where(.intro--layout-split.intro--reversed) .intro__picture {
			grid-column: 1 / span calc(var(--intro-columns) - var(--intro-copy-tracks));
		}
		:where(.intro--layout-split.intro--reversed) .intro__figure {
			margin-inline: calc(-1 * var(--intro-bleed)) var(--so-space-sm);
		}
		:where(.intro--layout-portrait.intro--reversed) .intro__copy {
			grid-column: span var(--intro-portrait-copy-tracks) / -1;
		}
		:where(.intro--layout-portrait.intro--reversed) .intro__picture {
			grid-column: 1 / span calc(var(--intro-columns) - var(--intro-portrait-copy-tracks));
			padding-inline: 0 var(--intro-inset);
		}
		:where(.intro--layout-plate.intro--reversed) .intro__copy {
			grid-column: span var(--intro-plate-tracks) / -1;
		}
		:where(.intro--layout-plate.intro--reversed) :is(.intro__content, .intro__meta) {
			margin-inline: 0 calc(-1 * var(--intro-bleed));
			padding-inline: var(--so-space-xl) var(--intro-bleed);
		}
	}
	.intro:where(.intro--picture-only) {
		padding-block: 0;
	}
	:where(.intro--picture-only) .intro__picture {
		margin-block: 0;
	}
</style>
