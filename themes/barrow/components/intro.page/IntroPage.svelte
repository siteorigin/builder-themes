<script>
	/**
	 * Collection or page title. In the side column layout the companion is the picture until a section fills
	 * the slot. Keep the title pinned only while the column below it is free.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'The workroom',
		headingLevel = 'h1',
		lead = 'Come inside to see the cloth we use and how we cut each piece.',
		image = { src: null, alt: '' },
		variant_tone = 'campaign',
		variant_size = 'page',
		variant_layout = 'default',
		showBreadcrumbs = false,
		backLabel = '',
		backLink = null,
		pinTitle = true,
		wholePicture = false,
		mat = 'var(--so-color-surface-alt)',
		slot_under = undefined,
		slot_beside = undefined,
		so_text,
		so_px = undefined,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail from Home to the page, as the page hands it down ({ name, route } from Home to the page itself): the
	// same steps its structured data gives search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	// What stands beside the title: the picture, or in the side column layout what is put beside it.
	const pictureBeside = $derived(variant_layout !== 'rail' || !slot_beside);
	const linked = $derived(!showBreadcrumbs && has(backLabel) && has(backLink));
	const hasCopy = $derived(steps.length > 0 || linked || has(eyebrow) || has(heading) || has(lead) || !!slot_under);
	const pinned = $derived(variant_layout === 'rail' && pinTitle && !(slot_beside && has(image)));
	const whole = $derived(variant_layout !== 'cover' && wholePicture);
	const nameId = `so-crumbs:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--size-${variant_size}`, `intro--layout-${variant_layout}`, has(image) && 'intro--pictured', !hasCopy && 'intro--no-copy', !hasCopy && !has(image) && !slot_beside && 'intro--empty', pinned && 'intro--pinned', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['intro__inner', so_o?.container]}>
		<div class={['intro__copy', so_o?.copyColumn]}>
			<div class={['intro__content', so_o?.content]}>
				{#if steps.length}
					<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
					<nav class={['intro__breadcrumb', so_o?.breadcrumb]} aria-labelledby={nameId}>
						<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
						<ol class="intro__crumbs">
							{#each steps as step, i (i)}
								<li class="intro__crumb">
									{#if i < steps.length - 1}
										<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a><span class="intro__crumb-sep" aria-hidden="true">/</span>
									{:else}
										<span aria-current="page">{step.name}</span>
									{/if}
								</li>
							{/each}
						</ol>
					</nav>
				{:else if linked}
					<SoLink link={backLink} appearance="plain" class={['intro__back', so_o?.back]}><span aria-hidden="true" class="intro__arrow"></span><span data-so-text={so_text?.('backLabel')}>{backLabel}</span></SoLink>
				{/if}
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				<!-- The title and its line of copy: a row of two columns over a panorama, and no boxes of their own elsewhere. -->
				<div class={['intro__pair', so_o?.panoramaPair]}>
					<div class={['intro__title-column', so_o?.titleColumn]}>
						{#if has(heading)}
							<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
					<div class={['intro__lead-column', so_o?.leadColumn]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				</div>
				{#if slot_under}<div class={['intro__under', so_o?.under]}>{@render slot_under()}</div>{/if}
			</div>
		</div>
		{#if has(image)}
			<figure class={['intro__figure', pictureBeside && so_o?.companionColumn, so_o?.figure]} style:--intro-fit={whole ? 'contain' : undefined} style:--intro-mat={whole ? mat : undefined}>
				<SoImage {image} eager={so_eager} sizes={['cover', 'panorama', 'wide'].includes(variant_layout) ? '100vw' : '(min-width: 64rem) 64vw, 100vw'} frame={so_px?.media} class={['intro__media', so_o?.media]} />
			</figure>
		{/if}
		{#if slot_beside}<div class={['intro__beside', !pictureBeside && so_o?.companionColumn, so_o?.beside]}>{@render slot_beside()}</div>{/if}
	</div>
</section>

<style>
	.intro {
		container: title-band / inline-size;
		overflow-wrap: anywhere;
		padding-block: clamp(2rem, 1.35rem + 2.4vw, 3.5rem);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.intro:where(.intro--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.intro:where(.intro--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.intro:where(.intro--tone-campaign) {
		background: var(--so-color-campaign, var(--so-color-surface-alt));
	}

	.intro__inner {
		--intro-split: 5;
		/* The copy's share of twelve, in whole columns of the site's grid. */
		--intro-columns: max(2, var(--so-grid-columns));
		--intro-span: round(max(1, min(var(--intro-columns) - 1, var(--intro-columns) * var(--intro-split) / 12)), 1);
		--intro-rest: calc(var(--intro-columns) - var(--intro-span));
		--intro-line: calc(var(--intro-span) + 1);
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
		/* A minimum height taller than the content centres it; with none set, this does nothing. */
		align-content: center;
	}
	.intro__pair,
	.intro__title-column,
	.intro__lead-column {
		display: contents;
	}
	.intro__pair {
		--intro-panorama-split: 7;
	}

	.intro__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 48.75rem;
	}

	/* The breadcrumb: small and quiet above the eyebrow, each step a link back up, wrapping between steps on a phone. */
	.intro__breadcrumb {
		margin-block-end: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		font-family: var(--so-text-small-family);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.intro__crumb {
		display: inline-flex;
		align-items: baseline;
		gap: var(--so-space-xs);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	/* At least a line and a half, with room for a finger on a phone. */
	.intro__crumb-link {
		min-width: 24px;
		min-height: 24px;
		align-content: center;
		color: var(--so-color-muted);
		/* Drawn as the product page's trail is: no line at rest, one on hover. */
		text-decoration: underline;
		text-decoration-color: transparent;
		text-underline-offset: 0.2em;
		transition: text-decoration-color 150ms ease, color 150ms ease;
	}
	.intro__crumb-sep {
		color: var(--so-color-muted);
	}
	:where(.intro--tone-inverse) .intro__crumb-link,
	:where(.intro--tone-inverse) .intro__crumb-sep {
		color: var(--so-color-on-inverse);
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: inherit;
			text-decoration-color: currentColor;
		}
	}

	.intro__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.intro--tone-inverse) .intro__eyebrow {
		color: var(--so-color-accent);
	}

	.intro__heading {
		--intro-sign: 1.7;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.intro__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 40rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.intro--tone-campaign) .intro__lead,
	:where(.intro--tone-campaign) .intro__crumb-link,
	:where(.intro--tone-campaign) .intro__crumb-sep {
		color: color-mix(in srgb, currentColor 86%, transparent);
	}
	:where(.intro--tone-inverse) .intro__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.85;
	}

	/* Let tall breadcrumb targets wrap onto separate lines without overlapping the next row. */
	@media (max-width: 767.98px), (pointer: coarse) {
		.intro__crumb-link {
			min-width: 44px;
			min-height: 44px;
			padding-inline: var(--so-space-xs);
			margin-inline: calc(-1 * var(--so-space-xs));
		}
	}

	@container title-band (min-width: 60rem) {
		.intro__lead {
			margin-block-start: var(--so-space-md);
		}
	}

	/* Listing: the band of a category page, with the title at the h2 scale and the bottom kept short for the category
	   links that follow on the same ground. */
	.intro:where(.intro--size-listing) {
		padding-block: clamp(1.5rem, 1.1rem + 1.6vw, 2.5rem) var(--so-space-sm);
	}
	:where(.intro--size-listing) .intro__breadcrumb {
		margin-block-end: var(--so-space-xs);
	}
	:where(.intro--size-listing) .intro__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	:where(.intro--size-listing) .intro__lead {
		margin-block-start: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: none;
	}

	/* With a picture: the copy over it on a phone and a tablet, beside it from desktop, where the picture runs from the
	   middle of the band to the screen's edge at the band's whole height. */
	.intro:where(.intro--pictured) {
		padding-block-end: 0;
	}
	.intro__figure {
		margin-block-start: var(--so-space-xl);
		margin-inline: calc(-1 * var(--so-container-gutter));
		aspect-ratio: 16 / 9;
		overflow: hidden;
		background: var(--intro-mat, var(--so-color-picture-mat, var(--so-color-surface-alt)));
	}
	:where(.intro__figure) :global(.intro__media) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: var(--intro-fit, cover);
	}
	@container title-band (42rem <= width < 60rem) {
		.intro__figure {
			aspect-ratio: 5 / 2;
		}
	}
	.intro:where(.intro--pictured:is(.intro--layout-default, .intro--layout-media-start)) {
		/* The halves fill whatever height the band is given. */
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: stretch;
		padding-block: 0;
	}
	@container title-band (min-width: 60rem) {
		.intro__inner:where(.intro--pictured:is(.intro--layout-default, .intro--layout-media-start) *) {
			display: grid;
			grid-template-columns: repeat(var(--intro-columns), minmax(0, 1fr));
			align-content: stretch;
			align-items: center;
			min-height: clamp(24rem, 34cqi, 34rem);
		}
		.intro__copy:where(.intro--pictured:is(.intro--layout-default, .intro--layout-media-start) *) {
			grid-row: 1;
			grid-column: 1 / var(--intro-line);
		}
		.intro__beside:where(.intro--pictured:is(.intro--layout-default, .intro--layout-media-start) *) {
			grid-row: 2;
			grid-column: 1 / -1;
			margin-block: var(--so-space-xl);
		}
		.intro__content:where(.intro--pictured:is(.intro--layout-default, .intro--layout-media-start) *) {
			padding-block: var(--so-space-2xl);
			padding-inline-end: var(--so-space-2xl);
		}
		.intro__figure:where(.intro--layout-default *, .intro--layout-media-start *) {
			grid-row: 1;
			grid-column: var(--intro-line) / -1;
			align-self: stretch;
			margin-block: 0;
			margin-inline: 0 calc(-1 * max(var(--so-container-gutter), (100cqi + 2 * var(--so-container-gutter) - var(--so-container-content)) / 2));
			aspect-ratio: auto;
			contain: size;
		}
	}

	@container title-band (min-width: 60rem) {
		.intro__inner:where(.intro--pictured.intro--size-tall:is(.intro--layout-default, .intro--layout-media-start) *) {
			min-height: 38rem;
		}
	}

	/* Picture first: stacked, it opens the band. */
	@container title-band (width < 60rem) {
		.intro__inner:where(.intro--pictured.intro--layout-media-start *) {
			display: flex;
			flex-direction: column;
		}
		.intro__figure:where(.intro--layout-media-start *) {
			order: -1;
			margin-block: 0 var(--so-space-xl);
		}
	}
	/* Picture first: from desktop the halves change places, the picture from the screen's near edge. */
	@container title-band (min-width: 60rem) {
		.intro__inner:where(.intro--pictured.intro--layout-media-start *) {
			--intro-line: calc(var(--intro-rest) + 1);
		}
		.intro__copy:where(.intro--pictured.intro--layout-media-start *) {
			grid-column: var(--intro-line) / -1;
		}
		.intro__content:where(.intro--pictured.intro--layout-media-start *) {
			padding-inline: var(--so-container-gutter) 0;
		}
		.intro__figure:where(.intro--layout-media-start *) {
			grid-column: 1 / var(--intro-line);
			margin-inline: calc(-1 * max(var(--so-container-gutter), (100cqi + 2 * var(--so-container-gutter) - var(--so-container-content)) / 2)) 0;
		}
	}

	/* The title on its picture: the picture fills the band, shaded from the copy's side in the dark sections' colour, so
	   the words read on any picture; without one the band is dark. */
	.intro:where(.intro--pictured, .intro--layout-wide:where(.intro--tone-campaign, .intro--tone-inverse)) {
		/* A site whose campaigns stand in from the screen's edges: the band is cut to a panel on the page's ground. */
		/* A pixel past the foot, so a band that ends between two pixels shows no hairline there. */
		clip-path: inset(var(--so-space-campaign-inset, 0px) var(--so-space-campaign-inset, 0px) -1px);
	}
	.intro:where(.intro--layout-cover) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		position: relative;
		isolation: isolate;
		display: grid;
		align-content: end;
		min-height: clamp(19rem, 34vw, 30rem);
		padding-block: var(--so-space-2xl) clamp(1.5rem, 1rem + 1.6vw, 2.5rem);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.intro:where(.intro--layout-cover.intro--size-tall) {
		min-height: 26rem;
	}
	@media (min-width: 768px) {
		.intro:where(.intro--layout-cover.intro--size-tall) {
			min-height: 36rem;
		}
	}
	/* With no picture there is nothing to leave room for: the dark band is the title's own height. */
	.intro:where(.intro--layout-cover:not(.intro--pictured)) {
		min-height: clamp(0rem, 21vw, 18rem);
		padding-block-start: var(--so-space-xl);
	}
	.intro__figure:where(.intro--layout-cover *) {
		position: absolute;
		inset: 0;
		z-index: -1;
		margin: 0;
		aspect-ratio: auto;
	}
	.intro__figure:where(.intro--layout-cover *)::after {
		content: '';
		position: absolute;
		inset: 0;
		background:
			linear-gradient(to top, color-mix(in srgb, var(--so-color-inverse) 52%, transparent), transparent 56%),
			linear-gradient(to right, color-mix(in srgb, var(--so-color-inverse) 82%, transparent), color-mix(in srgb, var(--so-color-inverse) 46%, transparent) 46%, transparent 78%);
	}
	.intro__figure:where(.intro--layout-cover *):where(:dir(rtl))::after {
		background:
			linear-gradient(to top, color-mix(in srgb, var(--so-color-inverse) 52%, transparent), transparent 56%),
			linear-gradient(to left, color-mix(in srgb, var(--so-color-inverse) 82%, transparent), color-mix(in srgb, var(--so-color-inverse) 46%, transparent) 46%, transparent 78%);
	}
	/* Whatever the picture, the words keep a ground of their own: the dark sections' colour under them, fading out above
	   and, on a wide screen, past their end. Over white it still leaves the text well past 4.5:1. */
	.intro__content:where(.intro--layout-cover *) {
		position: relative;
		z-index: 1;
	}
	.intro__content:where(.intro--layout-cover.intro--pictured *)::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset: -4rem calc(-1 * var(--so-container-gutter)) -3rem;
		pointer-events: none;
		background: linear-gradient(to top, color-mix(in srgb, var(--so-color-inverse) 84%, transparent), color-mix(in srgb, var(--so-color-inverse) 72%, transparent) calc(100% - 4.5rem), transparent);
	}
	@container title-band (min-width: 60rem) {
		.intro__content:where(.intro--layout-cover.intro--pictured *) {
			width: fit-content;
		}
		.intro__content:where(.intro--layout-cover.intro--pictured *)::before {
			inset-inline-end: min(-9rem, -25%);
			mask-image: linear-gradient(to right, black 82%, transparent);
		}
		.intro__content:where(.intro--layout-cover.intro--pictured *):where(:dir(rtl))::before {
			mask-image: linear-gradient(to left, black 82%, transparent);
		}
	}
	/* On a phone the words would cover most of the picture, so it stands above them and its foot sinks into the band's
	   dark ground, where the title begins. */
	@media (max-width: 767.98px) {
		.intro:where(.intro--layout-cover.intro--pictured) {
			min-height: 0;
			padding-block-start: 0;
		}
		.intro__inner:where(.intro--layout-cover.intro--pictured *) {
			display: flex;
			flex-direction: column;
			gap: 0;
		}
		.intro__figure:where(.intro--layout-cover *) {
			position: relative;
			inset: auto;
			z-index: auto;
			order: -1;
			margin-inline: calc(-1 * var(--so-container-gutter));
			margin-block-end: -5rem;
			aspect-ratio: 4 / 3;
		}
		.intro__figure:where(.intro--layout-cover *)::after {
			inset: auto 0 -1px;
			height: 11rem;
			background: linear-gradient(to top, var(--so-color-inverse) 2.5rem, color-mix(in srgb, var(--so-color-inverse) 84%, transparent) 5rem, transparent);
		}
		.intro__content:where(.intro--layout-cover.intro--pictured *) {
			z-index: 1;
		}
		.intro__content:where(.intro--layout-cover.intro--pictured *)::before {
			content: none;
		}
	}
	:where(.intro--layout-cover) :is(.intro__eyebrow, .intro__lead, .intro__crumb-link, .intro__crumb-sep) {
		color: var(--so-color-on-inverse);
		opacity: 1;
	}

	/* Across the page: the title at the size of a shop's sign, its line of copy and its links sharing the row under it. */
	:where(.intro--layout-wide) .intro__content {
		max-width: none;
	}
	:where(.intro--layout-wide) .intro__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	@container title-band (min-width: 60rem) {
		.intro__content:where(.intro--layout-wide *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) fit-content(52%);
			align-items: end;
			column-gap: var(--so-space-2xl);
		}
		:where(.intro--layout-wide) :is(.intro__breadcrumb, .intro__eyebrow, .intro__heading) {
			grid-column: 1 / -1;
		}
		:where(.intro--layout-wide) .intro__heading {
			font-size: min(15cqi, calc(var(--so-text-display-size) * var(--intro-sign)));
			line-height: 0.96;
		}
	}

	/* A panorama under the title: the title and its line of copy at the two ends of one row, the picture edge to edge. */
	@container title-band (min-width: 60rem) {
		.intro__content:where(.intro--layout-panorama *) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			align-items: end;
			column-gap: var(--so-space-2xl);
			max-width: none;
		}
		:where(.intro--layout-panorama) :is(.intro__breadcrumb, .intro__eyebrow, .intro__heading, .intro__under) {
			grid-column: 1;
		}
		.intro__lead:where(.intro--layout-panorama *) {
			grid-column: 2;
			margin-block: 0 var(--so-space-xs);
		}
		/* With both, the two share a row of their own. */
		.intro__pair:where(.intro--layout-panorama *):where(:has(.intro__heading):has(.intro__lead)) {
			display: flex;
			grid-column: 1 / -1;
			align-items: end;
			column-gap: var(--so-space-2xl);
		}
		:where(.intro--layout-panorama .intro__pair:has(.intro__heading):has(.intro__lead)) > .intro__title-column {
			display: block;
			flex: var(--intro-panorama-split) 1 0;
			min-width: 0;
		}
		:where(.intro--layout-panorama .intro__pair:has(.intro__heading):has(.intro__lead)) > .intro__lead-column {
			display: block;
			flex: calc(12 - var(--intro-panorama-split)) 1 0;
			min-width: 0;
		}
	}
	@container title-band (min-width: 60rem) {
		.intro__figure:where(.intro--layout-panorama *, .intro--layout-wide *) {
			margin-inline: calc(-1 * max(var(--so-container-gutter), (100cqi + 2 * var(--so-container-gutter) - var(--so-container-content)) / 2));
			aspect-ratio: 21 / 8;
		}
	}

	/* Beside a column that runs on, a picture ends inside the band, not on its edge. */
	.intro:where(.intro--pictured.intro--layout-rail) {
		padding-block-end: clamp(2rem, 1.35rem + 2.4vw, 3.5rem);
	}
	/* The title in a column of its own, in view while what the page is for runs past it. What is put there keeps its own
	   ground when it has one; a plain section gives up its padding, since it stands in this one. */
	.intro__under {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-sm);
	}
	.intro__beside {
		min-width: 0;
		margin-block-start: var(--so-space-xl);
	}
	.intro__beside :global(> section:where([class*='--tone-default'], [class*='--tone-plain'])),
	.intro__under :global(> section) {
		padding: 0;
		background: none;
		color: inherit;
	}
	.intro__beside {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
	}
	/* A table here pins its row headings on this band's ground, not its own. */
	.intro__beside:where(.intro--tone-campaign *) :global(> section) {
		--so-table-pin-fill: var(--so-color-campaign, var(--so-color-surface-alt));
	}
	.intro__beside:where(.intro--tone-campaign *) {
		--so-color-muted: color-mix(in srgb, var(--so-color-text) 86%, var(--so-color-campaign, var(--so-color-surface-alt)));
		--so-color-border: color-mix(in srgb, var(--so-color-text) 24%, transparent);
	}
	@container title-band (min-width: 60rem) {
		.intro__inner:where(.intro--layout-rail *) {
			display: grid;
			/* A long unbroken name may wrap, leaving room for the product grid. */
			grid-template-columns: repeat(var(--intro-columns), minmax(0, 1fr));
			align-content: stretch;
			align-items: start;
			/* A site grid of more than twelve columns shares the same room between them, so the gaps never outgrow the page. */
			column-gap: calc(var(--so-space-2xl) * min(1, 11 / (var(--intro-columns) - 1)));
		}
		.intro__copy:where(.intro--layout-rail *) {
			grid-row: 1;
			grid-column: 1 / var(--intro-line);
		}
		.intro__copy:where(.intro--pinned *) {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-xl));
		}
		.intro__beside:where(.intro--layout-rail *) {
			grid-row: 1 / span 2;
			grid-column: var(--intro-line) / -1;
			margin-block-start: 0;
		}
		.intro__figure:where(.intro--layout-rail *) {
			grid-row: 2;
			grid-column: 1 / var(--intro-line);
			margin: var(--so-space-xl) 0 0;
			aspect-ratio: 4 / 5;
		}
		/* With nothing beside the title, the picture is. */
		.intro__figure:where(.intro--layout-rail *):where(:not(:has(+ .intro__beside))) {
			grid-row: 1;
			grid-column: var(--intro-line) / -1;
		}
	}
	:where(.intro__content) :global(.intro__back) {
		display: inline-flex;
		align-items: center;
		align-self: start;
		width: fit-content;
		max-width: 100%;
		min-width: 44px;
		min-height: 44px;
		gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.intro__content) :global(.intro__back:where(:hover)) {
			text-decoration-color: currentColor;
		}
	}
	.intro__arrow {
		flex: none;
		width: 0.5em;
		height: 0.5em;
		border-block-start: 2px solid;
		border-inline-start: 2px solid;
		transform: rotate(-45deg);
	}
	.intro__arrow:where(:dir(rtl)) {
		transform: rotate(45deg);
	}
	:where(.intro--layout-panorama, .intro--layout-wide) :global(.intro__back) {
		grid-column: 1 / -1;
	}
	.intro__beside:where(.intro--layout-cover *) {
		padding: var(--so-space-xl);
		background: var(--so-color-inverse);
	}
	:where(.intro--layout-cover.intro--pictured) .intro__inner {
		min-width: 0;
	}
	.intro:where(.intro--pictured) {
		overflow: clip;
	}
	@container title-band (width < 60rem) {
		.intro__inner:where(.intro--pictured.intro--layout-default *) {
			padding-block-start: clamp(2rem, 1.35rem + 2.4cqi, 3.5rem);
		}
		.intro__inner:where(.intro--pictured.intro--layout-media-start *),
		.intro__beside:where(.intro--pictured.intro--layout-default *) {
			padding-block-end: var(--so-space-xl);
		}
	}
	/* Leave no empty column after the words are removed. */
	:global(:where(html:not([data-so-editing]))) .intro:where(.intro--empty) {
		display: none !important;
	}
	:where(.intro--no-copy) .intro__copy {
		display: none;
	}
	.intro__inner:where(.intro--no-copy:not(.intro--layout-cover) *) {
		display: block;
		min-height: 0;
		padding-block: 0;
	}
	.intro__figure:where(.intro--no-copy:not(.intro--layout-cover) *) {
		margin: 0;
		contain: none;
		aspect-ratio: 16 / 9;
	}
	.intro__beside:where(.intro--no-copy:not(.intro--pictured) *) {
		margin-block-start: 0;
	}

	@media print {
		.intro__copy:where(.intro--layout-rail *) {
			position: static;
		}
	}
</style>
