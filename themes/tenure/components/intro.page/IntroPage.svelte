<script>
	/**
	 * An inner page's opening: on paper, close under the header, the trail from Home in small type, then the eyebrow,
	 * the page's title large in the serif and a line on what the page covers. Start-aligned on the page's edge, with
	 * less air above than a section takes, so the title is the first thing read.
	 *
	 * Type-led layouts. Standard: the words on the section's own ground. Plaque: the theme's deep panel stands on the
	 * section's foot, under the trail. Statement: the title at display size in the brand colour.
	 *
	 * Picture-led layouts, each the standard one until it has a picture. Photo: a panel in the section's tone stands on
	 * the photograph's foot, at either side. Band: the words large on the section's
	 * own solid colour, the photograph rising out of it beside them (above them on phones), never under them. Split:
	 * the words on the page, the photograph to the page's edge beside them. Panorama: a statement over a wide picture.
	 *
	 * A page can also open on a short ruled list of routes: beside the words, or inside the panel.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'Our approach',
		heading = 'How we plan with you, from the first conversation onwards',
		headingLevel = 'h1',
		lead = 'What we do in the first months, what it costs, and how we stay in touch for the years after.',
		showBreadcrumbs = true,
		actionLabel = '',
		actionLink = null,
		image = { src: null, alt: '' },
		routes = [],
		variant_tone = 'default',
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
	/** The layouts that hold a picture; without one they are the standard opening. */
	const PICTURED = ['photo', 'photo-end', 'band', 'split', 'split-start', 'panorama'];
	const pictured = $derived(PICTURED.includes(variant_layout) && has(image));
	const layout = $derived(PICTURED.includes(variant_layout) && !pictured ? 'default' : variant_layout);
	// The panel itself is always deep. Its breadcrumb and routes stay on linen or the light sheet.
	const tone = $derived(layout === 'plaque' && variant_tone !== 'sheet' ? 'muted' : variant_tone);
	const ways = $derived((Array.isArray(routes) ? routes : []).filter((route) => has(route?.label)));
	const hasWords = $derived(has(eyebrow) || has(heading) || has(lead) || (has(actionLabel) && (so_editing || has(actionLink))));
	const hasContent = $derived(steps.length > 0 || hasWords || ways.length > 0);
	const portrait = $derived(pictured && image.width > 0 && image.height > image.width);
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

{#snippet copy()}
	<div class={['intro__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['intro__content', so_o?.content]}>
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
				{#if hasWords}
					<div class={['intro__words', layout === 'plaque' && 'intro__words--tone-inverse', so_o?.words]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if has(actionLabel)}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['intro__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
					</div>
				{/if}
				{#if ways.length}
					<ul role="list" class={['intro__routes', so_o?.routes]}>
						{#each ways as route (route.id)}
							<li class={['intro__route', so_o?.route]}>
								<SoLink link={route.link} appearance="plain" class="intro__route-link"><span data-so-text={so_text?.('routes.label', route.id)}>{route.label}</span></SoLink>
								{#if has(route.text)}<p data-so-text={so_text?.('routes.text', route.id)} class="intro__route-text">{route.text}</p>{/if}
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</div>
{/snippet}

{#snippet picture()}
	<figure class={['intro__figure', so_o?.figure]}>
		<SoImage {image} eager={so_eager} sizes={layout.startsWith('split') ? '(min-width: 1024px) 50vw, 100vw' : '100vw'} frame={so_px?.media} class={['intro__media', so_o?.media]} />
	</figure>
{/snippet}

<section class={['intro', 'so-section', `intro--tone-${tone}`, `intro--layout-${layout}`, pictured && 'intro--pictured', portrait && 'intro--portrait', ways.length > 0 && hasWords && 'intro--routed', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if pictured && layout.startsWith('split')}
		<div class={['intro__row', so_o?.splitRow]}>
			<div class={['intro__side', so_o?.splitCopy]}>{@render copy()}</div>
			<div class={['intro__side', 'intro__side--picture', so_o?.splitPicture]}>{@render picture()}</div>
		</div>
	{:else}
		{@render copy()}
		{#if pictured}{@render picture()}{/if}
	{/if}
</section>

<style>
	/* Closer under the header than a section's air, and as much below: the title opens the page. */
	.intro {
		display: grid;
		align-content: center;
		/* A page's title needs less air on a phone, where 72px above it is a fifth of the first screen. */
		padding-block: clamp(var(--so-space-2xl), 1.5rem + 3vw, var(--so-space-3xl));
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.intro) {
		--intro-mark: var(--so-color-brand);
		--intro-quiet: var(--so-color-muted);
		--intro-rule: var(--so-color-border);
	}
	:where(.intro--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The paper hairline all but vanishes on linen: here it is mixed from the ink, as across the theme. */
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.intro--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.intro--tone-muted) {
		--intro-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.intro--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--intro-mark: var(--so-color-accent);
		--intro-quiet: var(--so-color-on-inverse);
		--intro-rule: color-mix(in srgb, currentColor 40%, transparent);
	}

	.intro__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.intro__content,
	.intro__words {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	/* The trail: small, quiet, each step parted by a thin slash; the page itself in the text's own colour. Each step
	   is a fingertip tall, its extra height taken back from the margins so the title doesn't move. */
	.intro__breadcrumb {
		margin-block: -0.5rem calc(var(--so-space-xl) - 0.5rem);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* Each link is a fingertip tall; the current page's name keeps its own line height, so a long name that wraps
	   reads as one name. */
	.intro__crumb {
		display: inline-flex;
		align-items: center;
	}
	:where(.intro__crumb + .intro__crumb)::before {
		content: '/';
		content: '/' / '';
		margin-inline: var(--so-space-xs);
		color: var(--intro-rule);
	}
	/* The pages above are quiet links; the page you are on stands in the section's ink. */
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: 2.75rem;
		color: var(--intro-quiet);
		text-decoration: none;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: var(--intro-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}

	.intro__eyebrow {
		color: var(--intro-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.intro__eyebrow) + .intro__heading {
		margin-block-start: var(--so-space-xs);
	}
	.intro__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.intro__inner) :global(.intro__action) {
		margin-block-start: var(--so-space-xl);
	}
	@media (max-width: 767.98px) {
		:where(.intro__inner) :global(.intro__action) {
			width: 100%;
		}
	}
	.intro__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.intro__lead:where(:first-child),
	:where(.intro__words) :global(.intro__action:where(:first-child)) {
		margin-block-start: 0;
	}

	/* A short opening for pages where the choice immediately below it needs the first screen. */
	.intro:where(.intro--layout-compact) {
		padding-block: var(--so-space-lg);
		overflow-wrap: anywhere;
	}
	:where(.intro--layout-compact) .intro__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.intro--layout-compact) .intro__lead {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	@media (min-width: 768px) {
		:where(.intro--layout-compact) .intro__words:where(:has(.intro__heading):has(.intro__lead)) {
			display: grid;
			align-self: stretch;
			align-items: center;
			justify-items: start;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.intro--layout-compact) .intro__eyebrow {
			grid-column: 1 / -1;
		}
		:where(.intro--layout-compact .intro__heading) + .intro__lead {
			margin-block-start: 0;
		}
	}

	/* The plaque: the deep panel on linen, its foot on the section's, the trail above it on the linen. */
	.intro:where(.intro--layout-plaque) {
		padding-block: var(--so-space-lg) 0;
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--intro-mark: var(--so-color-brand);
		--intro-quiet: var(--so-color-muted);
		--intro-rule: color-mix(in srgb, currentColor 40%, transparent);
	}
	.intro__breadcrumb:where(.intro--layout-plaque .intro__breadcrumb) {
		margin-block: 0 var(--so-space-sm);
	}
	.intro__words:where(.intro--layout-plaque .intro__words) {
		--intro-mark: var(--so-color-accent);
		align-self: stretch;
		margin-inline: calc(var(--so-space-sm) - var(--so-container-gutter));
		padding: var(--so-space-plaque, var(--so-space-2xl));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		outline: var(--so-border-plaque, 0 solid transparent);
		outline-offset: calc(-1 * var(--so-space-xs));
	}
	.intro__routes:where(.intro--layout-plaque .intro__routes) {
		margin-block-end: var(--so-space-lg);
	}
	.intro__heading:where(.intro--layout-statement .intro__heading) {
		max-width: 20em;
		color: var(--intro-title, var(--so-color-brand));
		font-size: calc(var(--so-text-display-size) * 1.08);
		line-height: var(--so-text-display-line-height);
	}
	:where(.intro--layout-statement.intro--tone-inverse) {
		--intro-title: var(--so-color-on-inverse);
	}
	@media (min-width: 768px) {
		.intro__words:where(.intro--layout-plaque .intro__words) {
			margin-inline: 0;
			padding-block: var(--so-space-2xl);
		}
		.intro__heading:where(.intro--layout-plaque .intro__heading) {
			font-size: var(--so-text-display-size);
		}
	}
	/* Wide screens: the plaque's title at its start, what the page covers beside it on the title's last line. */
	@media (min-width: 1024px) {
		.intro__words:where(.intro--layout-plaque .intro__words:has(.intro__heading):has(.intro__lead)) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: calc(2 * var(--so-grid-gutter));
			align-items: end;
			justify-items: start;
		}
		.intro__eyebrow:where(.intro--layout-plaque .intro__eyebrow) {
			grid-column: 1 / -1;
		}
		.intro__lead:where(.intro--layout-plaque .intro__lead) {
			margin-block: 0 0.5em;
		}
		:where(.intro--layout-plaque .intro__words) :global(.intro__action) {
			grid-column: 1 / -1;
		}
	}

	/* Routes: a ruled list of the ways on from here, each a serif line whose whole row is the target. */
	.intro__routes {
		display: grid;
		align-content: start;
		grid-template-columns: minmax(0, 1fr);
		align-self: stretch;
		margin: var(--so-space-xl) 0 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.intro__routes:where(:first-child, .intro__breadcrumb + .intro__routes) {
		margin-block-start: 0;
	}
	.intro__route {
		position: relative;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	:where(.intro__route) :global(.intro__route-link) {
		--intro-inset: max(0px, (2.75rem - 1lh) / 2);
		min-height: 2.75rem;
		/* The arrow's room: its gap and its 0.8em glyph. */
		padding-inline-end: calc(var(--so-space-md) + 0.8em);
		/* No narrower than its longest word and the arrow's room, so a word too long for the column carries the arrow past
		   it, as the flex row did, rather than running under it. */
		min-inline-size: min-content;
		margin-block: calc(-1 * var(--intro-inset));
		padding-block: var(--intro-inset);
		display: block;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
	}
	:where(.intro__route) :global(a.intro__route-link::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	/* Floated to the row's end, out of the words' flow, so no underline reaches it. It comes first, so it sits at the
	   first line's end, on that line's baseline (its line as tall as the title's); its margins cancel its width, so it
	   is drawn in the room the link keeps at its end and the words' lines keep their whole measure. */
	:where(.intro__route) :global(a.intro__route-link::before) {
		content: '\2192';
		content: '\2192' / '';
		float: inline-end;
		inline-size: 1em;
		margin-inline: var(--so-space-md) calc(-1em - var(--so-space-md));
		text-align: end;
		line-height: 1lh;
		color: var(--intro-mark);
		font-family: var(--so-font-body);
		font-size: 0.8em;
	}
	:where(.intro__route:dir(rtl)) :global(a.intro__route-link::before) {
		content: '\2190';
		content: '\2190' / '';
	}
	:where(.intro__route) :global(.intro__route-link:where(:focus-visible)) {
		outline: none;
	}
	.intro__route:where(:has(:global(:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
		border-radius: var(--so-radius-sm);
	}
	@media (hover: hover) {
		:where(.intro__route:hover) :global(a.intro__route-link) {
			text-decoration-line: underline;
		}
	}
	.intro__route-text {
		max-width: 38em;
		margin-block-start: var(--so-space-2xs);
		padding-inline-end: var(--so-space-xl);
		color: var(--intro-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* The photograph: a band above the words on phones, its place in each layout from there up. */
	.intro__figure {
		--intro-photo-inset: 34;
		position: relative;
		min-width: 0;
		margin: 0;
		aspect-ratio: 16 / 9;
		overflow: hidden;
	}
	:where(.intro__figure) :global(.intro__media) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 50%;
	}
	:where(.intro--layout-photo .intro__figure, .intro--layout-photo-end:dir(rtl) .intro__figure) :global(.intro__media) {
		object-position: 85% 50%;
	}
	:where(.intro--layout-photo-end:dir(ltr) .intro__figure, .intro--layout-photo:dir(rtl) .intro__figure) :global(.intro__media) {
		object-position: 15% 50%;
	}
	.intro__row {
		--intro-split: 6;
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.intro__side {
		min-width: 0;
	}
	.intro__side:where(.intro__side--picture) {
		order: -1;
	}
	.intro:where(.intro--pictured) {
		padding-block: 0;
	}
	.intro__figure:where(.intro:not(.intro--layout-panorama) .intro__figure) {
		order: -1;
	}

	/* A panel on a photograph: the words in the section's own tone, standing on the picture with the page's linen under it. */
	.intro:where(.intro--layout-photo, .intro--layout-photo-end) {
		--intro-panel: var(--so-color-background);
		--intro-panel-ink: var(--so-color-text);
		background-color: var(--so-color-surface-alt);
	}
	.intro:where(.intro--tone-muted):where(.intro--layout-photo, .intro--layout-photo-end) {
		--intro-panel: var(--so-color-surface-alt);
		background-color: var(--so-color-background);
	}
	.intro:where(.intro--tone-inverse):where(.intro--layout-photo, .intro--layout-photo-end) {
		--intro-panel: var(--so-color-inverse);
		--intro-panel-ink: var(--so-color-on-inverse);
	}
	.intro__content:where(.intro--layout-photo .intro__content, .intro--layout-photo-end .intro__content) {
		position: relative;
		z-index: 1;
		margin-block-start: calc(-1 * var(--so-space-xl));
		margin-inline: calc(var(--so-space-sm) - var(--so-container-gutter));
		padding: var(--so-space-plaque, var(--so-space-2xl));
		background-color: var(--intro-panel);
		color: var(--intro-panel-ink);
		outline: var(--so-border-plaque, 0 solid transparent);
		outline-offset: calc(-1 * var(--so-space-xs));
	}
	.intro__breadcrumb:where(.intro--pictured:not(.intro--layout-split, .intro--layout-split-start, .intro--layout-panorama) .intro__breadcrumb) {
		margin-block-end: calc(var(--so-space-lg) - 0.5rem);
	}
	.intro__inner:where(.intro--layout-split .intro__inner, .intro--layout-split-start .intro__inner) {
		padding-block: var(--so-space-xl) var(--so-space-2xl);
	}
	.intro__inner:where(.intro--layout-panorama .intro__inner) {
		padding-block: var(--so-space-xl);
	}
	/* Band: the photograph fades into the section's own colour, which carries the words, so any picture keeps them readable. */
	.intro__inner:where(.intro--layout-band .intro__inner) {
		position: relative;
		z-index: 1;
		margin-block-start: calc(-1 * var(--so-space-lg));
		padding-block-end: var(--so-space-2xl);
	}
	.intro__figure:where(.intro--layout-band .intro__figure) {
		aspect-ratio: 1 / 1;
		mask-image: linear-gradient(to bottom, black 62%, transparent 97%);
	}
	.intro__heading:where(.intro--layout-band .intro__heading) {
		color: var(--intro-title, var(--so-color-brand));
		font-size: calc(var(--so-text-display-size) * 1.12);
		line-height: var(--so-text-display-line-height);
	}
	:where(.intro--layout-band.intro--tone-inverse) {
		--intro-title: var(--so-color-on-inverse);
	}
	.intro__heading:where(.intro--layout-panorama .intro__heading) {
		max-width: 20em;
		color: var(--intro-title, var(--so-color-brand));
		font-size: calc(var(--so-text-display-size) * 1.08);
		line-height: var(--so-text-display-line-height);
	}
	:where(.intro--layout-panorama.intro--tone-inverse) {
		--intro-title: var(--so-color-on-inverse);
	}

	@media (min-width: 768px) {
		.intro__figure {
			aspect-ratio: 21 / 9;
		}
		.intro__inner:where(.intro--layout-panorama .intro__inner) {
			padding-block: var(--so-space-2xl);
		}
		.intro__content:where(.intro--layout-photo .intro__content, .intro--layout-photo-end .intro__content) {
			margin-block-start: calc(-1 * var(--so-space-3xl));
			margin-inline: 0;
		}
		.intro__content:where(.intro--layout-photo .intro__content) {
			margin-inline-end: 16%;
		}
		.intro__content:where(.intro--layout-photo-end .intro__content) {
			margin-inline-start: 16%;
		}
	}

	@media (min-width: 1024px) {
		/* Type-led pages with routes: the words, and the ways on beside them. */
		.intro__content:where(.intro--routed.intro--layout-default .intro__content) {
			display: grid;
			grid-template-columns: minmax(0, 6fr) minmax(0, 6fr);
			column-gap: calc(2 * var(--so-grid-gutter));
			align-items: end;
		}
		.intro__breadcrumb:where(.intro--routed.intro--layout-default .intro__breadcrumb) {
			grid-column: 1 / -1;
		}
		.intro__routes:where(.intro--routed.intro--layout-default .intro__routes) {
			margin-block-start: 0;
		}
		/* Under a statement or a panorama's title the routes run across the page. */
		.intro__routes:where(.intro--layout-statement .intro__routes, .intro--layout-panorama .intro__routes, .intro--layout-plaque .intro__routes) {
			display: flex;
			flex-wrap: wrap;
			column-gap: var(--so-grid-gutter);
			border-block-start: 0;
		}
		.intro__route:where(.intro--layout-statement .intro__route, .intro--layout-panorama .intro__route, .intro--layout-plaque .intro__route) {
			flex: 1 1 max(16rem, 30%);
			min-width: 0;
			border-block: 1px solid currentColor;
			border-block-end: 0;
		}
		.intro__route:where(.intro__routes:has(> :nth-child(4):last-child) .intro__route) {
			flex-basis: 40%;
		}
		/* Photo: the picture is the whole section, and the panel stands on its foot. */
		.intro:where(.intro--layout-photo, .intro--layout-photo-end) {
			position: relative;
			align-content: end;
			min-height: clamp(31rem, 66svh, 42rem);
			padding-block-start: var(--so-space-3xl);
		}
		.intro__figure:where(.intro--layout-photo .intro__figure, .intro--layout-photo-end .intro__figure) {
			position: absolute;
			inset: 0;
			aspect-ratio: auto;
		}
		.intro__content:where(.intro--layout-photo .intro__content, .intro--layout-photo-end .intro__content) {
			width: calc(50% + var(--so-grid-gutter));
			margin: 0;
		}
		/* At the start the panel stops short of the middle, where the picture's subject begins. */
		.intro__content:where(.intro--layout-photo .intro__content) {
			width: 46%;
		}
		.intro__content:where(.intro--layout-photo-end .intro__content) {
			margin-inline-start: auto;
		}
		/* Band: the words keep to the start half, on solid colour; the photograph has faded out before it reaches them. */
		.intro:where(.intro--layout-band) {
			--intro-fade: right;
			position: relative;
			min-height: clamp(34rem, 80svh, 46rem);
		}
		.intro:where(.intro--layout-band:dir(rtl)) {
			--intro-fade: left;
		}
		.intro__figure:where(.intro--layout-band .intro__figure) {
			position: absolute;
			inset-block: 0;
			inset-inline: calc(var(--intro-photo-inset) * 1%) 0;
			aspect-ratio: auto;
			mask-image: linear-gradient(to var(--intro-fade), transparent 15%, black 48%);
		}
		.intro__inner:where(.intro--layout-band .intro__inner) {
			margin-block-start: 0;
			padding-block: var(--so-space-2xl);
		}
		.intro__content:where(.intro--layout-band .intro__content) {
			width: 44%;
		}
		.intro__heading:where(.intro--layout-band .intro__heading) {
			max-width: none;
			font-size: calc(var(--so-text-display-size) * 1.36);
		}
		/* Split: the words on the page, the picture to the page's edge. */
		/* One row holds the words and the picture: the picture runs to the page's edge, the words start where every page's
		   do and fill their side. */
		.intro__row {
			grid-template-columns: calc((100% - 2 * var(--so-grid-gutter)) * var(--intro-split) / 12) minmax(0, 1fr);
			column-gap: calc(2 * var(--so-grid-gutter));
		}
		.intro__row:where(.intro--layout-split-start .intro__row) {
			grid-template-columns: minmax(0, 1fr) calc((100% - 2 * var(--so-grid-gutter)) * var(--intro-split) / 12);
		}
		.intro__side {
			align-self: center;
		}
		.intro__side:where(.intro--layout-split-start .intro__side:not(.intro__side--picture)) {
			order: 1;
		}
		.intro__side:where(.intro__side--picture) {
			position: relative;
			order: 0;
			align-self: stretch;
		}
		.intro__figure:where(.intro__side .intro__figure) {
			position: absolute;
			inset: 0;
			aspect-ratio: auto;
		}
		.intro__inner:where(.intro__side .intro__inner) {
			max-width: none;
			padding-block: var(--so-space-2xl);
			padding-inline: max(var(--so-container-gutter), calc((100cqi - var(--so-container-content)) / 2)) 0;
		}
		.intro__inner:where(.intro--layout-split-start .intro__side .intro__inner) {
			padding-inline: 0 max(var(--so-container-gutter), calc((100cqi - var(--so-container-content)) / 2));
		}
		.intro:where(.intro--layout-split, .intro--layout-split-start) {
			position: relative;
			align-content: stretch;
			min-height: clamp(30rem, 64svh, 40rem);
		}
		/* Panorama: the statement, then the widest cut of the picture. */
		.intro__figure:where(.intro--layout-panorama .intro__figure) {
			aspect-ratio: auto;
			height: clamp(18rem, 44svh, 30rem);
		}
	}

	/* In a tall photograph the face is usually near the top centre. Keep that part clear of the panel. */
	:where(.intro--portrait .intro__figure) :global(.intro__media) {
		object-position: 50% 30%;
	}
	@media (max-width: 1023.98px) {
		.intro__figure:where(.intro--portrait .intro__figure) {
			aspect-ratio: 4 / 3;
			max-height: 65svh;
		}
	}
	@media (min-width: 1024px) {
		.intro__figure:where(.intro--portrait.intro--layout-photo .intro__figure) {
			inset-inline-start: 38%;
		}
		.intro__figure:where(.intro--portrait.intro--layout-photo-end .intro__figure) {
			inset-inline-end: 46%;
		}
		:where(.intro--portrait.intro--layout-photo-end:dir(ltr) .intro__figure, .intro--portrait.intro--layout-photo:dir(rtl) .intro__figure) :global(.intro__media) {
			object-position: 68% 30%;
		}
	}
</style>
