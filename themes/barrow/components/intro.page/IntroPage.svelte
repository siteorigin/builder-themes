<script>
	/**
	 * Page introduction: the title of an inner page with an eyebrow and a line of copy, set against the start edge on a
	 * soft band, shorter than a hero, with an optional breadcrumb above it that leads back up to Home.
	 * On the campaign panel it continues the opening's ground on every page after Home; with a picture, the picture fills
	 * the band's far side to the screen's edge, and stands under the copy on a phone.
	 * The Listing size heads a category page: a smaller title and a shorter band, so the products start sooner and the
	 * category links under it read as part of the same heading.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import SoImage from '../runtime/Image.svelte';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'A title for this page',
		headingLevel = 'h1',
		lead = 'A sentence that says what this page covers.',
		image = { assetId: null, alt: '' },
		variant_tone = 'campaign',
		variant_size = 'page',
		showBreadcrumbs = false,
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
	const nameId = `so-crumbs:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--size-${variant_size}`, has(image) && 'intro--pictured', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['intro__inner', so_o?.container]}>
		<div class={['intro__content', so_o?.content]}>
			{#if steps.length}
				<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
				<nav class="intro__breadcrumb" aria-labelledby={nameId}>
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
				<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
		{#if has(image)}
			<figure class={['intro__figure', so_o?.figure]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 58vw, 100vw" frame={so_px?.media} class={['intro__media', so_o?.media]} />
			</figure>
		{/if}
	</div>
</section>

<style>
	.intro {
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
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.intro__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 780px;
	}

	/* The breadcrumb: small and quiet above the eyebrow, each step a link back up, wrapping between steps on a phone. */
	.intro__breadcrumb {
		margin-block-end: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: 1.5;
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
	/* Each step is at least 24 px tall at every width (WCAG 2.5.8), 44 px on a phone (below). */
	.intro__crumb-link {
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
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.intro__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 640px;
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
		opacity: 0.78;
	}

	/* At phone width, and on any touch screen, a step's link is a fingertip wide and tall however short its name
	   (WCAG 2.5.5's 44 px). As on the product page's trail, the padding reaches past the words and the margin takes it
	   back, so the trail keeps the spacing of a line of small text. */
	@media (max-width: 767.98px), (pointer: coarse) {
		.intro__crumb-link {
			min-width: 44px;
			min-height: 44px;
			padding-inline: var(--so-space-xs);
			margin: -10px calc(-1 * var(--so-space-xs));
		}
	}

	@media (min-width: 1024px) {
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
	}
	:where(.intro__figure) :global(.intro__media) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.intro__figure {
			aspect-ratio: 5 / 2;
		}
	}
	@media (min-width: 1024px) {
		.intro:where(.intro--pictured) {
			padding-block: 0;
		}
		.intro__inner:where(.intro--pictured *) {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			align-items: center;
			min-height: clamp(24rem, 34vw, 34rem);
		}
		.intro__content:where(.intro--pictured *) {
			padding-block: var(--so-space-2xl);
			padding-inline-end: var(--so-space-2xl);
		}
		.intro__figure {
			align-self: stretch;
			margin-block: 0;
			margin-inline: 0 calc(-1 * max(var(--so-container-gutter), (100vw - var(--so-container-content)) / 2));
			aspect-ratio: auto;
			contain: size;
		}
	}
</style>
