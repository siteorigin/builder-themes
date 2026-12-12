<script>
	/**
	 * Split hero: copy at the start, the product in an interface frame that runs off the page's inline-end edge (or
	 * the start edge with Image first), so the viewport, not the container, crops the interface and more of it shows.
	 * Stacked on a phone, with the frame held to the gutters.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Project coordination',
		heading = 'Every task has an owner and a next step',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Taskline is project coordination for small teams: plan the work, assign it, and review it in one place.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = undefined,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();
</script>

<!-- No picture: a published hero is its copy alone; the empty frame stays in Edit, to be filled. -->
{#snippet picture()}
	{#if has(image) || so_editing}
		<figure class={['hero__figure', so_o?.figure]}>
			<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 60vw, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
		</figure>
	{/if}
{/snippet}

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		!has(image) && !so_editing && 'hero--bare',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if variant_layout === 'media-start'}{@render picture()}{/if}
		{#if has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel)}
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
		{/if}
		{#if variant_layout !== 'media-start'}{@render picture()}{/if}
	</div>
</section>

<style>
	:where(.hero--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero {
		align-content: center;
		/* How far the frame runs past the container's edge to the page's own: the page gutter plus the margin the
		   content width leaves. The section clips what is beyond, so the viewport crops the picture. */
		--hero-bleed: calc((100vw - min(100vw, var(--so-container-content))) / 2 + var(--so-container-gutter));
		padding-block: min(var(--so-space-section), var(--so-space-3xl)) var(--so-space-section);
		overflow-x: clip;
	}
	.hero__container {
		--hero-split: 5;
		display: grid;
		gap: var(--so-space-2xl);
		align-items: center;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* Copy */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.hero__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	.hero__heading {
		margin: 0 0 var(--so-space-sm);
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	.hero__lead {
		margin: 0 0 var(--so-space-lg);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}
	/* With no lead the heading keeps its own room above the buttons. */
	.hero__heading:where(:last-child) {
		margin-block-end: 0;
	}
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
	}

	/* The interface frame: ruled, lifted, and square where the page's edge crops it. */
	.hero__figure {
		position: relative;
		min-width: 0;
		margin: 0;
		overflow: hidden;
		aspect-ratio: 4 / 5;
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
	}
	:where(.hero--tone-inverse) .hero__figure {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 18%, transparent);
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--so-color-on-inverse) 8%, transparent), var(--so-shadow-md);
	}
	:where(.hero__figure) :global(.hero__media) {
		display: block;
		width: 100%;
		height: 100%;
		min-width: 0;
		aspect-ratio: inherit;
		object-fit: cover;
		object-position: left top;
	}
	/* The runtime's empty picture, kept quiet inside the frame: a mono label and no border of its own. */
	/* design-lint-allow selector-weight: restyles the runtime's own placeholder, which sets its box with one class */
	:where(.hero__figure) :global(.hero__media.so-img--placeholder) {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-sm);
		min-height: 0;
		border: 0;
		background: var(--so-color-surface);
		color: var(--so-color-muted);
	}
	/* design-lint-allow selector-weight: the placeholder's label, the same rule as above */
	:where(.hero__figure) :global(.hero__media.so-img--placeholder)::after {
		content: 'Image';
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}

	/* Tablet: still stacked, but the frame already runs off the end edge. */
	@media (min-width: 768px) {
		.hero__figure {
			aspect-ratio: 16 / 10;
			margin-inline-end: calc(-1 * var(--hero-bleed));
			border-inline-end: 0;
			border-start-end-radius: 0;
			border-end-end-radius: 0;
		}
		:where(.hero--layout-media-start) .hero__figure {
			margin-inline: calc(-1 * var(--hero-bleed)) 0;
			border-inline: 0 1px solid var(--so-color-border);
			border-start-start-radius: 0;
			border-end-start-radius: 0;
			border-start-end-radius: var(--so-radius-lg);
			border-end-end-radius: var(--so-radius-lg);
		}
		:where(.hero--layout-media-start.hero--tone-inverse) .hero__figure {
			border-inline-end-color: color-mix(in srgb, var(--so-color-on-inverse) 18%, transparent);
		}
	}

	/* Desktop: the site's twelve columns, the copy keeping its share, the frame taking the rest and the bleed. */
	@media (min-width: 1024px) {
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
			padding-inline-end: var(--so-space-lg);
		}
		.hero__figure {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
			aspect-ratio: 4 / 3;
		}
		/* The picture first: the copy keeps its columns, at the end. */
		:where(.hero--layout-media-start) .hero__container {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		:where(.hero--layout-media-start) .hero__content {
			grid-column: var(--hero-line) / -1;
			padding-inline: var(--so-space-lg) 0;
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}
		/* No picture in a published page: the copy takes two thirds of the row from the start, so a long heading keeps
		   a display measure instead of stacking in the picture's empty half. */
		.hero__content:where(.hero--bare *) {
			grid-column: 1 / span min(var(--hero-columns), 8);
			padding-inline: 0;
		}
	}

	/* Phone: stacked, the frame held to the gutters, the actions at the full width. */
	@media (max-width: 767px) {
		.hero__actions {
			flex-direction: column;
			align-items: stretch;
		}
		/* The theme sizes a button to its label; here a button is the row's width. */
		:where(.hero__actions) :global(.hero__action) {
			width: 100%;
		}
		.hero__content {
			align-items: stretch;
		}
	}
</style>
