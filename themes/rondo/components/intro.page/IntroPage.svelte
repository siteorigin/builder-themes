<script>
	/**
	 * Page introduction: an inner page's title, its standfirst and, if the page has one, a picture, always on the stair the
	 * home page opens with. Shorter than a hero, and in seven compositions so the pages of one site need not open alike:
	 * - Stepped: the title on a band whose far half runs a step lower under the standfirst. With a picture, the picture
	 *   stands on the low half, off the page's edge and out of the band's foot.
	 * - Block: a poster-size title on the band, the standfirst on a solid block that drops out of its foot.
	 * - Side: the picture stands at the page's end edge for the whole opening, the standfirst at its foot beside it.
	 * - Cover: the picture runs edge to edge under the header, and the page steps up into it with the title.
	 * - Above: the picture hangs from the header beside a short solid step, the title and standfirst beneath.
	 * - Split: the title and the standfirst share one line over a rule, with no band's drop: the shortest of them.
	 * - Named: the title as large as one line allows, in the middle, and a picture the width of the page under it. Phones
	 *   can have an upright picture of their own.
	 * On the page's own ground a rule closes a stepped title with no picture. Breadcrumbs lead back up to Home.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'About the studio',
		heading = 'Three designers, one table, no handoffs',
		headingLevel = 'h1',
		lead = 'Who we are, how a project runs and what we need from you, in plain words.',
		image = null,
		phoneImage = null,
		variant_tone = 'muted',
		variant_layout = 'default',
		showBreadcrumbs = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_px = undefined,
		so_eager = false,
		so_editing,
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
	const nameId = `so-crumbs:${uid}`;
	// Side, cover and above are built round their picture; without one they fall back to the stepped title.
	const words = $derived(steps.length > 0 || has(eyebrow) || has(heading) || has(lead));
	// If only the upright picture remains, use it at both sizes in the named layout.
	const uprightOnly = $derived(variant_layout === 'named' && !has(image) && has(phoneImage));
	const pictured = $derived(has(image) || uprightOnly);
	/** Named with a sentence instead of a name, the title is set to lie on two lines across the page. */
	const sentence = $derived(variant_layout === 'named' && [...String(heading ?? '')].length > 24);
	// A long title, or a word that cannot break, keeps to the first heading's size in the poster-size layout.
	const long = $derived([...String(heading ?? '')].length > 60 || String(heading ?? '').split(/\s+/).some((part) => [...part].length > 14));
	const upright = $derived(variant_layout === 'named' && has(image) && has(phoneImage));
	const layout = $derived(!pictured && ['side', 'cover', 'above'].includes(variant_layout) ? 'default' : variant_layout);
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--layout-${layout}`, pictured && 'intro--pictured', uprightOnly && 'intro--upright-only', !words && 'intro--picture-only', layout === 'named' && pictured && 'intro--spacing-none', so_o?.root, className]} hidden={!words && !pictured && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['intro__inner', so_o?.container]}>
		<div class={['intro__content', so_o?.content, layout === 'default' && pictured && so_o?.copy, layout === 'side' && so_o?.sideCopy]} hidden={!words}>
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
			{/if}
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['intro__heading', long && 'intro__heading--long', sentence && 'intro__heading--sentence', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
		{#if pictured}
			<figure class={['intro__figure', so_o?.figure, layout === 'default' && so_o?.picture, layout === 'side' && so_o?.sidePicture]}>
				<div class="intro__crop">
					<SoImage image={has(image) ? image : phoneImage} eager={so_eager} sizes={words && (layout === 'default' || layout === 'side') ? '(min-width: 1024px) 60vw, 100vw' : '100vw'} frame={so_px?.media} class={['intro__media', upright && 'intro__media--wide', so_o?.media]} />
					{#if upright}<SoImage image={phoneImage} eager={so_eager} sizes="100vw" class={['intro__media', 'intro__media--tall', so_o?.phoneMedia]} />{/if}
				</div>
			</figure>
		{/if}
	</div>
</section>

<style>
	.intro {
		padding-block: clamp(3.5rem, 2.5rem + 4vw, 6rem);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--intro-ground: var(--so-color-background);
		background-color: var(--intro-ground);
		color: var(--so-color-text);
	}
	.intro:where(:global([dir='rtl'] *)) {
		--intro-bleed: 0 100vmax 0 0;
	}
	/* A band with a ground of its own ends in a step: its far half, under the lead, runs lower than the near one. The cut
	   corner shows the page. */
	.intro:where(:not(.intro--tone-default).intro--layout-default:not(.intro--pictured)) {
		--intro-drop: var(--so-space-xl);
		padding-block-end: calc(var(--so-space-2xl) + var(--intro-drop));
		clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 100%, 50% calc(100% - var(--intro-drop)), 0 calc(100% - var(--intro-drop)));
	}
	.intro:where(:global([dir='rtl'] *)):where(:not(.intro--tone-default).intro--layout-default:not(.intro--pictured)) {
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--intro-drop)), 50% calc(100% - var(--intro-drop)), 50% 100%, 0 100%);
	}
	.intro:where(.intro--tone-muted) {
		--intro-ground: var(--so-color-surface-alt);
	}
	/* The solid field, as the home page's opening. */
	.intro:where(.intro--tone-brand) {
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-field, var(--so-color-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-field, var(--so-color-on-brand)) 88%, var(--so-color-field, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--intro-ground: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}
	.intro:where(.intro--tone-inverse) {
		--intro-ground: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the introduction's group, closed on the page's own ground by a heavy rule as wide as it. */
	.intro__inner {
		--intro-side-split: 7;
		--intro-copy-split: 6;
		position: relative;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.intro__inner:where(.intro--tone-default:not(.intro--pictured, .intro--layout-block, .intro--layout-named) *) {
		padding-block-end: var(--so-space-xl);
		border-block-end: var(--so-space-rule, 2px) solid currentColor;
	}

	.intro__content {
		--intro-cover-rise: 100;
		--intro-heading-split: 7;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
	}

	/* The breadcrumb: a line above the eyebrow, each step a link back up, wrapping between steps on a phone. */
	.intro__breadcrumb {
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-xs);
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
	.intro__crumb-link {
		min-width: 44px;
		min-height: 44px;
		align-content: center;
		color: var(--so-color-muted);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.3em;
	}
	.intro__crumb-sep {
		color: var(--so-color-muted);
	}
	:where(.intro--tone-inverse) .intro__crumb-link,
	:where(.intro--tone-inverse) .intro__crumb-sep {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}
	:where(.intro--tone-brand) .intro__crumb-link,
	:where(.intro--tone-brand) .intro__crumb-sep {
		color: inherit;
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: inherit;
			text-decoration-color: currentColor;
		}
	}

	/* The eyebrow: a short line in the display face over the heading. */
	.intro__eyebrow {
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


	.intro__heading {
		max-width: 100%;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}

	.intro__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.intro--tone-brand) .intro__lead {
		color: inherit;
	}
	:where(.intro--tone-inverse) .intro__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}

	/* The picture. On a phone and a tablet it runs off both edges of the page, after the copy. */
	.intro__figure {
		min-height: 0;
		position: relative;
		width: calc(100% + 2 * var(--so-container-gutter));
		margin-block-start: var(--so-space-xl);
		margin-inline: calc(-1 * var(--so-container-gutter));
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	.intro__crop {
		overflow: clip;
	}
	.intro__crop,
	:where(.intro__figure) :global(.intro__media) {
		width: 100%;
		height: 100%;
		min-height: inherit;
		aspect-ratio: inherit;
		object-fit: inherit;
		object-position: inherit;
		border-radius: 0;
	}
	/* Stepped, the picture steps in from the start edge and out of the band's foot. */
	@media (max-width: 1023.98px) {
		.intro:where(.intro--layout-default.intro--pictured) {
			background: linear-gradient(var(--intro-ground) 0 0) 0 0 / 100% calc(100% - var(--so-space-2xl)) no-repeat var(--so-color-background);
		}
		.intro__figure:where(.intro--layout-default *) {
			width: calc(100% + var(--so-container-gutter));
			margin-inline-start: 0;
		}
	}
	/* Cover and above lead with the picture at every width. */
	.intro:where(.intro--layout-cover, .intro--layout-above) {
		padding-block-start: 0;
	}
	.intro__inner:where(.intro--layout-cover *, .intro--layout-above *) {
		display: flex;
		flex-direction: column;
	}
	.intro__figure:where(.intro--layout-cover *, .intro--layout-above *) {
		order: -1;
		margin-block: 0 var(--so-space-xl);
	}
	/* Otherwise the picture ends the opening, on the band's foot. */
	.intro:where(.intro--pictured:not(.intro--layout-cover, .intro--layout-above, .intro--tone-default)) {
		padding-block-end: 0;
	}

	/* Block: the standfirst on a solid block at the band's foot, off the page's end edge. */
	.intro:where(.intro--layout-block) {
		padding-block-end: 0;
		background-image: linear-gradient(var(--so-color-background) 0 0);
		background-repeat: no-repeat;
		background-position: 0 100%;
		background-size: 100% var(--so-space-lg);
	}
	.intro__heading:where(.intro--layout-block *) {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	.intro__heading:where(.intro__heading--long) {
		font-size: var(--so-text-h1-size);
	}
	.intro__lead:where(.intro--layout-block *) {
		--intro-block: var(--so-color-inverse);
		width: calc(100% - var(--so-space-xl));
		max-width: none;
		margin-block-start: var(--so-space-xl);
		margin-inline-start: auto;
		padding: var(--so-space-lg);
		background: var(--intro-block);
		border-image: linear-gradient(var(--intro-block) 0 0) fill 0 / 0 / 0 100vmax 0 0;
		color: var(--so-color-on-inverse);
	}
	.intro__lead:where(.intro--layout-block *):where(:global([dir='rtl'] *)) {
		border-image-outset: 0 0 0 100vmax;
	}
	.intro__lead:where(.intro--layout-block.intro--tone-inverse *) {
		--intro-block: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}

	:where(.intro--layout-block:has(.intro__lead)) .intro__figure {
		margin-block-start: 0;
	}

	/* Without the standfirst there is no step to cut out of the ground under the title. */
	.intro:where(.intro--layout-block:not(:has(.intro__lead))) {
		background-image: none;
	}
	.intro:where(.intro--layout-block:not(.intro--pictured):not(:has(.intro__lead))) {
		padding-block-end: var(--so-space-2xl);
	}

	/* Named: the title in the middle, sized to its own line, over a picture from edge to edge. */
	.intro:where(.intro--layout-named) {
		padding-block-start: var(--so-space-lg);
	}
	.intro:where(.intro--layout-named.intro--pictured) {
		padding-block-end: 0;
	}
	.intro__inner:where(.intro--layout-named *) {
		container-type: inline-size;
	}
	.intro__content:where(.intro--layout-named *) {
		align-items: center;
		text-align: center;
	}
	.intro__heading:where(.intro--layout-named *) {
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 1.7), 12.6cqi);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		overflow-wrap: break-word;
	}
	.intro__heading:where(.intro--layout-named .intro__heading--long) {
		font-size: min(calc(var(--so-text-display-size) * 1.1), 9cqi);
	}
	.intro__lead:where(.intro--layout-named *) {
		margin-block-start: 0;
		color: inherit;
		text-wrap: balance;
	}
	.intro__figure:where(.intro--layout-named *) {
		width: 100vw;
		margin-block-start: var(--so-space-lg);
		margin-inline: calc(50% - 50vw);
		aspect-ratio: 9 / 10;
	}
	:where(.intro--layout-named .intro__figure) :global(.intro__media--wide) {
		display: none;
	}

	@media (min-width: 768px) {
		:where(.intro--layout-named .intro__figure) :global(.intro__media--wide) {
			display: block;
		}
		:where(.intro--layout-named .intro__figure) :global(.intro__media--tall) {
			display: none;
		}
		.intro__figure:where(.intro--layout-named *) {
			aspect-ratio: 32 / 15;
		}
		:where(.intro--upright-only .intro__figure) :global(.intro__media) {
			object-position: center 6%;
		}
	}

	/* From tablet up the copy lies on the site's twelve columns: the title across the first nine (the whole width on a
	   tablet), the lead stepped in under it from the line every Rondo opening shares (column 5 on a tablet, 7 from a
	   desktop). */
	@media (min-width: 768px) {
		.intro:where(:not(.intro--tone-default).intro--layout-default:not(.intro--pictured)) {
			--intro-drop: var(--so-space-3xl);
		}
		.intro__content {
			--intro-tracks: max(2, var(--so-grid-columns));
			--intro-step: calc(round(down, var(--intro-tracks) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--intro-tracks), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--intro-tracks));
			row-gap: var(--so-space-xs);
		}
		.intro__content:where(.intro--layout-named *) {
			display: flex;
		}
		.intro__heading:where(.intro--layout-named .intro__heading--sentence:not(.intro__heading--long)) {
			font-size: min(calc(var(--so-text-display-size) * 1.7), 8cqi);
		}
		.intro__breadcrumb,
		.intro__eyebrow,
		.intro__heading {
			grid-column: 1 / -1;
		}
		.intro__lead {
			grid-column: var(--intro-step) / -1;
			margin-block-start: var(--so-space-md);
		}
	}

	/* The lines come from the site's own column count: on twelve, the title across nine and the lead from column 7. */
	@media (min-width: 1024px) {
		.intro__content {
			--intro-step: calc(round(down, var(--intro-tracks) / 2, 1) + 1);
		}
		.intro__heading {
			grid-column: 1 / calc(round(down, var(--intro-tracks) * 3 / 4, 1) + 1);
		}

		/* How far a picture or a block reaches past the content to the page's edge. */
		.intro__inner {
			--intro-off: max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2);
			--intro-tracks: max(2, var(--so-grid-columns));
			--intro-half: calc(round(max(1, min(var(--intro-tracks) - 1, var(--intro-tracks) * var(--intro-copy-split) / 12)), 1) + 1);
			--intro-side: calc(round(max(1, min(var(--intro-tracks) - 1, var(--intro-tracks) * var(--intro-side-split) / 12)), 1) + 1);
		}
		:where(.intro--pictured:not(.intro--layout-split, .intro--layout-named)) .intro__inner {
			display: grid;
			grid-template-columns: repeat(var(--intro-tracks), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--intro-tracks));
		}
		:where(.intro--pictured:not(.intro--layout-split, .intro--layout-named)) .intro__content {
			grid-template-columns: subgrid;
			column-gap: normal;
		}

		/* Stepped, with a picture: the copy down the start half of the band, the picture on the end half, running off the
		   page and a step out of the band's foot. */
		.intro:where(.intro--layout-default.intro--pictured) {
			--intro-hang: var(--so-space-section);
			padding-block: 0;
			background: linear-gradient(var(--intro-ground) 0 0) 0 0 / 100% calc(100% - var(--intro-hang)) no-repeat var(--so-color-background);
		}
		:where(.intro--layout-default.intro--pictured) .intro__content {
			display: flex;
			grid-row: 1;
			grid-column: 1 / var(--intro-half);
			padding-block: var(--so-space-2xl);
			/* Keeps the words above the band's foot whatever the padding. */
			margin-block-end: var(--intro-hang);
			padding-inline-end: var(--so-space-xl);
		}
		:where(.intro--layout-default.intro--pictured) .intro__lead {
			margin-block-start: auto;
			padding-block-start: var(--so-space-lg);
		}
		:where(.intro--layout-default.intro--pictured) .intro__figure {
			grid-row: 1;
			grid-column: var(--intro-half) / -1;
			width: calc(100% + var(--intro-off));
			min-height: 32rem;
			margin: var(--so-space-2xl) 0 0;
			aspect-ratio: auto;
		}

		/* Side: the picture is the opening's full height and a step more. */
		.intro:where(.intro--layout-side) {
			--intro-hang: var(--so-space-step, var(--so-space-2xl));
			padding-block: 0;
			background: linear-gradient(var(--intro-ground) 0 0) 0 0 / 100% calc(100% - var(--intro-hang)) no-repeat var(--so-color-background);
		}
		/* On the page's own ground there is no band to hang from, so the picture keeps the section's room under it. */
		.intro:where(.intro--layout-side.intro--tone-default, .intro--layout-default.intro--pictured.intro--tone-default) {
			--intro-hang: 0px;
			padding-block-end: var(--so-space-section);
		}
		:where(.intro--layout-side) .intro__content {
			display: flex;
			grid-row: 1;
			grid-column: 1 / var(--intro-side);
			padding-block: var(--so-space-2xl) calc(var(--intro-hang) + var(--so-space-xl));
			padding-inline-end: var(--so-space-xl);
		}
		:where(.intro--layout-side) .intro__lead {
			align-self: stretch;
			max-width: none;
			margin-block-start: auto;
			padding-block-start: var(--so-space-md);
			padding-inline-end: 20%;
			border-block-start: var(--so-space-rule, 2px) solid currentColor;
		}
		:where(.intro--layout-side) .intro__figure {
			grid-row: 1;
			grid-column: var(--intro-side) / -1;
			width: calc(100% + var(--intro-off));
			min-height: 38rem;
			margin: 0;
			aspect-ratio: auto;
		}
		:where(:is(.intro--layout-default.intro--pictured, .intro--layout-side, .intro--layout-cover, .intro--layout-above) .intro__figure) .intro__crop {
			position: absolute;
			inset: 0;
		}

		/* Cover: a wide picture under the header; the page's own ground climbs into it under the title. */
		:where(.intro--layout-cover) .intro__figure {
			grid-row: 1;
			grid-column: 1 / -1;
			width: calc(100% + 2 * var(--intro-off));
			margin: 0 calc(-1 * var(--intro-off));
			aspect-ratio: auto;
			min-height: clamp(22rem, 36vw, 34rem);
		}
		:where(.intro--layout-cover) .intro__content {
			--intro-rise: calc((var(--so-text-h1-size) * 1.2 + var(--so-space-lg)) * var(--intro-cover-rise) / 100);
			grid-row: 2;
			grid-column: 1 / -1;
			z-index: 1;
			margin-block-start: calc(-1 * var(--intro-rise));
		}
		:where(.intro--layout-cover) .intro__content:where(:not(:has(.intro__heading))) {
			--intro-rise: 0px;
		}
		:where(.intro--layout-cover) .intro__content::before {
			content: '';
			grid-row: 1 / span 3;
			grid-column: 1 / calc(round(down, var(--intro-tracks) * 2 / 3, 1) + 1);
			align-self: stretch;
			z-index: -1;
			min-height: calc(var(--intro-rise) + var(--so-space-lg) + var(--so-space-md));
			/* Past the picture's foot too, however short the heading. */
			margin-block: calc(-1 * var(--so-space-lg)) calc(-1 * var(--so-space-md));
			background: var(--intro-ground);
			border-image: linear-gradient(var(--intro-ground) 0 0) fill 0 / 0 / var(--intro-bleed, 0 0 0 100vmax);
		}
		:where(.intro--layout-cover) .intro__breadcrumb {
			grid-row: 1;
		}
		:where(.intro--layout-cover) .intro__eyebrow {
			grid-row: 2;
		}
		:where(.intro--layout-cover) .intro__heading {
			grid-row: 3;
		}
		:where(.intro--layout-cover) .intro__breadcrumb,
		:where(.intro--layout-cover) .intro__eyebrow,
		:where(.intro--layout-cover) .intro__heading {
			grid-column: 1 / calc(round(down, var(--intro-tracks) * 2 / 3, 1) + 1);
			padding-inline-end: var(--so-space-lg);
		}
		:where(.intro--layout-cover) .intro__lead {
			grid-row: 4;
		}

		/* Above: a short solid step, then the picture, hanging from the header; the words beneath. */
		:where(.intro--layout-above) .intro__figure {
			grid-row: 1;
			grid-column: calc(round(down, var(--intro-tracks) / 4, 1) + 1) / -1;
			width: calc(100% + var(--intro-off));
			min-height: clamp(20rem, 32vw, 28rem);
			margin: 0 0 var(--so-space-2xl);
			aspect-ratio: auto;
		}
		:where(.intro--layout-above) .intro__inner::before {
			--intro-step-ground: var(--so-color-field, var(--so-color-brand));
			content: '';
			grid-row: 1;
			grid-column: 1 / calc(round(down, var(--intro-tracks) / 4, 1) + 1);
			margin-block-end: calc(var(--so-space-2xl) + var(--so-space-step, var(--so-space-2xl)));
			margin-inline-end: calc(-1 * var(--so-grid-gutter));
			background: var(--intro-step-ground);
			border-image: linear-gradient(var(--intro-step-ground) 0 0) fill 0 / 0 / var(--intro-bleed, 0 0 0 100vmax);
		}
		:where(.intro--layout-above) .intro__content {
			grid-row: 2;
			grid-column: 1 / -1;
		}

		/* Split: the title and the standfirst on one line. */
		:where(.intro--layout-split) .intro__figure {
			width: 100%;
			margin-inline: 0;
			aspect-ratio: 21 / 9;
		}
		:where(.intro--layout-split) .intro__heading {
			grid-column: 1 / calc(round(down, var(--intro-tracks) * var(--intro-heading-split) / 12, 1) + 1);
		}
		:where(.intro--layout-split) .intro__lead {
			grid-column: calc(round(down, var(--intro-tracks) * (var(--intro-heading-split) + 1) / 12, 1) + 1) / -1;
			align-self: end;
			margin-block: 0 var(--so-space-xs);
		}

		/* The picture meets the block at the opposite edge, one step wider than the title. */
		:where(.intro--layout-block) .intro__figure {
			grid-column: 1 / -1;
			width: calc(100% + var(--intro-off));
			margin-inline: calc(-1 * var(--intro-off)) 0;
			aspect-ratio: 21 / 9;
		}
		:where(.intro--layout-block) .intro__content,
		.intro__heading:where(.intro--layout-block *) {
			grid-column: 1 / -1;
		}
		.intro:where(.intro--layout-block) {
			background-size: 100% var(--so-space-3xl);
		}
		.intro__lead:where(.intro--layout-block *) {
			width: auto;
			margin-block-start: var(--so-space-2xl);
			margin-inline-start: 0;
			padding-block: var(--so-space-2xl);
			padding-inline: var(--so-space-2xl) 0;
		}
	}

	/* A picture can open a page on its own. Reclaim the empty title columns and the overlap
	   reserved for the title, including in the cover and side layouts. */
	.intro:where(.intro--picture-only) {
		padding-block: 0;
		background: none;
	}
	:where(.intro--picture-only) .intro__inner {
		display: block;
		padding-block: 0;
	}
	:where(.intro--picture-only) .intro__figure {
		width: 100vw;
		max-width: none;
		min-height: 0;
		margin-block: 0;
		margin-inline: calc(50% - 50vw);
		aspect-ratio: 16 / 9;
	}
	.intro:where([hidden]),
	.intro__content:where([hidden]) {
		display: none;
	}
</style>
