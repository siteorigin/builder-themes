<script>
	/**
	 * Purlin's opening: a service sign above a job sheet. The copy sits on the sign's own ground, the photograph of the
	 * work runs to the screen's edge, and one ruled row of services (or practical details) closes the sign.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Plumbers in Harbour Bay',
		heading = 'Plumbing repairs and installs in Harbour Bay',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Leaks, blocked drains, hot water and bathroom pipework for homes in Harbour Bay and Millbrook. Tell us what is wrong and we will tell you what happens next.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		services = [],
		variant_tone = 'brand',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// The canvas also supplies a class for picking an unstyled part.
	const styled = (classes) => typeof classes === 'string' && classes.split(/\s+/).some((c) => c && !c.startsWith('so-part--'));
</script>

{#snippet picture()}
	{#if image?.src || so_text}
	<figure class={['hero__figure', styled(so_o?.figure) && 'hero__figure--sized', so_o?.figure]}>
		<SoImage {image} eager={so_eager} sizes={['stacked', 'photo-first', 'plate', 'centered', 'pipes', 'portrait'].includes(variant_layout) ? '100vw' : '(min-width: 1024px) 50vw, 100vw'} frame={so_px?.media} class={['hero__media', so_o?.media]} />
	</figure>
	{/if}
{/snippet}

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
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
		<!-- The picture always follows the copy in the document, so a phone reads the proposition first; the layout options
		     place it on wide screens only. -->
		{@render picture()}
		{#if has(services)}
			<ul class={['hero__services', so_o?.services]} style:--hero-count={services.length}>
				{#each services as item (item.id)}
					<li class={['hero__service', has(item.image) && 'hero__service--pictured']}>
						{#if has(item.image)}<span class="hero__service-picture"><SoImage image={item.image} eager={so_eager} sizes="(min-width: 1024px) 25vw, 50vw" class={['hero__service-image', so_o?.serviceImage]} /></span>{/if}
						<span class="hero__service-copy">
							<SoLink data-so-text={so_text?.('services.label', item.id)} link={item.link} appearance="plain" class={['hero__service-name', so_o?.serviceName]}>{item.label}</SoLink>
							{#if has(item.note)}<span data-so-text={so_text?.('services.note', item.id)} class={['hero__service-note', so_o?.serviceNote]}>{item.note}</span>{/if}
						</span>
						{#if has(item.link)}<SoIcon name="arrow-right" class="hero__service-arrow" />{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * The sign is one board across the screen: a solid ground carrying a heavy heading, the photograph flush against it
	 * and out to the edge, and the job sheet, a light strip of ruled choices, closing it. Nothing floats and nothing is
	 * framed. The layouts move the photograph: at the end, at the start, as a band under or over the copy, or behind it.
	 * Services beside the copy turns the strip into a tall list of large rows.
	 */
	:where(.hero--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); --hero-quiet: var(--so-color-muted); }
	:where(.hero--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); --hero-quiet: var(--so-color-muted); }
	:where(.hero--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	/* The sign's own colours, or the site's brand where its theme has no sign. */
	:where(.hero--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-sign-action, var(--so-color-on-brand)) 86%, var(--so-color-on-sign, var(--so-color-brand)));
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}

	/* The sign turned inside out: its button's colour is the ground, and its own ground is the button. */
	:where(.hero--tone-reversed) {
		background-color: var(--so-color-sign-action, var(--so-color-brand-strong));
		color: var(--so-color-on-sign-action, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-sign, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-sign, var(--so-color-on-brand)) 88%, var(--so-color-sign-action, var(--so-color-brand)));
		--so-eyebrow-mark: currentColor;
	}

	.hero { container-type: inline-size; align-content: center; }
	.hero__container {
		--hero-split: 7;
		/* From the content's edge to the screen's: the page gutter, and whatever is left over on a wide screen. */
		--hero-edge: max(var(--so-container-gutter), calc((100cqi - var(--so-container-content)) / 2));
		display: grid;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.hero__content { display: grid; align-content: center; gap: var(--so-space-md); min-width: 0; padding-block: var(--so-space-xl); }
	.hero__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.hero__eyebrow::before { content: ''; flex: none; width: 0.9em; height: 0.9em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.hero__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.hero__lead {
		max-width: 30em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--hero-quiet, color-mix(in srgb, currentColor 88%, transparent));
	}
	.hero__actions { display: flex; flex-wrap: wrap; gap: var(--so-space-sm); margin-block-start: var(--so-space-xs); }
	.hero__figure { position: relative; margin: 0; margin-inline: calc(-1 * var(--hero-edge)); min-width: 0; aspect-ratio: 3 / 2; overflow: hidden; background: var(--so-color-surface-alt); }
	/* The picture (or its stand-in) fills the frame whatever its own size. */
	:where(.hero__figure) :global(picture), :where(.hero__figure) :global(img), :where(.hero__figure) :global(.so-img--placeholder) { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; border: 0; border-radius: 0; aspect-ratio: auto; }
	:where(.hero__figure) :global(picture) > :global(img) { position: static; }

	/* The job sheet: a light strip across the screen. Each row or cell is a square marker, a strong name, a line of detail
	   and an arrow at the end edge when it goes somewhere; the whole of it is the link's target. */
	.hero__services {
		--hero-sheet-rule: color-mix(in srgb, currentColor 20%, transparent);
		display: grid;
		align-content: stretch;
		margin: 0;
		margin-inline: calc(-1 * var(--hero-edge));
		padding: 0;
		padding-inline: var(--hero-edge);
		list-style: none;
		background: var(--so-color-sheet, var(--so-color-surface));
		color: var(--so-color-on-sheet, var(--so-color-text));
	}
	.hero__service {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		column-gap: var(--so-space-sm);
		min-height: 4rem;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--hero-sheet-rule);
	}
	.hero__service:where(:first-child) { border-block-start: 0; }
	.hero__service-copy { display: grid; grid-template-columns: auto minmax(0, 1fr); justify-items: start; align-items: center; column-gap: var(--so-space-sm); row-gap: 0.15em; min-width: 0; }
	.hero__service-copy::before { content: ''; width: 0.7rem; height: 0.7rem; background: var(--so-color-sheet-mark, var(--so-color-accent)); }
	:where(.hero__service) :global(.hero__service-name) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.15;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		color: inherit;
		text-decoration: none;
	}
	:where(.hero__service) :global(a.hero__service-name)::after { content: ''; position: absolute; inset: 0; }
	.hero__service-note { grid-column: 2; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: color-mix(in srgb, currentColor 84%, transparent); }
	:where(.hero__service) :global(.hero__service-arrow) { width: 1.35rem; height: 1.35rem; }
	:where(.hero__service) :global(.hero__service-arrow:where(:dir(rtl))) { scale: -1 1; }
	:where(.hero__service) :global(a.hero__service-name:where(:focus-visible)) { outline: none; }
	:where(.hero__service) :global(a.hero__service-name:where(:focus-visible))::after { outline: 2px solid currentColor; outline-offset: -3px; }
	@media (hover: hover) {
		:where(.hero__service:has(a:hover)) :global(.hero__service-name) { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.hero__service) :global(.hero__service-arrow) { transition: translate 150ms cubic-bezier(0.2, 0, 0, 1); }
		:where(.hero__service:has(a:hover)) :global(.hero__service-arrow) { translate: 4px 0; }
		:where(.hero__service:has(a:hover)) :global(.hero__service-arrow:where(:dir(rtl))) { translate: -4px 0; }
	}

	/* Under a picture the marker and the arrow keep to the name's first line, however many lines it takes. */
	.hero__service:where(.hero__service--pictured) { align-items: start; }
	:where(.hero__service--pictured) .hero__service-copy { align-items: start; }
	:where(.hero__service--pictured) .hero__service-copy::before { margin-block-start: 0.3em; }
	.hero__service-picture { position: relative; grid-column: 1 / -1; aspect-ratio: 4 / 3; margin-block-end: var(--so-space-sm); overflow: hidden; border-radius: var(--so-radius-lg); background: var(--so-color-surface-alt); }
	:where(.hero__service-picture) :global(:is(picture, img)) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
	:where(.hero__service-picture) :global(picture) > :global(img) { position: static; }

	/* The photograph first: over the copy at every size. */
	:where(.hero--layout-photo-first, .hero--layout-plate, .hero--layout-media-start, .hero--layout-framed) .hero__figure { grid-row: 1; }
	@media (max-width: 1023.98px) {
		:where(.hero--layout-framed) .hero__figure { margin-block-start: var(--so-container-gutter); margin-inline: 0; border-radius: var(--so-radius-lg); }
		:where(.hero--layout-centered) .hero__content { justify-items: center; text-align: center; }
		/* Choices in pictures keep to a short board of two by two, close enough to the sign to be part of it. */
		:where(.hero--layout-pictures) .hero__services { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--so-space-md) var(--so-space-sm); padding-block-end: var(--so-space-lg); background: none; color: inherit; }
		:where(.hero--layout-pictures) .hero__service { align-content: start; min-height: 0; padding: 0; border: 0; }
		:where(.hero--layout-pictures) .hero__service-picture { margin-block-end: var(--so-space-xs); }
		/* The sign on the photograph keeps clear wall beside the work for the sign; with the sign under it, the picture
		   closes in on its end side, where the work is. */
		:where(.hero--layout-plate .hero__figure) :global(:is(picture, img):where(:not(picture > img))) { inset-inline-start: auto; width: 140%; }
		/* Services beside the copy stay a board of two by two. */
		:where(.hero--layout-selector) .hero__services { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-lg); }
		:where(.hero--layout-selector) .hero__service:where(:nth-child(2)) { border-block-start: 0; }
	}
	@media (max-width: 599.98px) {
		.hero__content { gap: var(--so-space-sm); padding-block: var(--so-space-lg); }
		:where(.hero--layout-photo-first, .hero--layout-plate, .hero--layout-media-start, .hero--layout-framed) .hero__figure { aspect-ratio: 5 / 2; }
		:where(.hero--layout-photo-first, .hero--layout-plate, .hero--layout-media-start, .hero--layout-framed) .hero__content { padding-block-start: var(--so-space-md); }
		:where(.hero--layout-pictures, .hero--layout-selector) .hero__service-note { display: none; }
		:where(.hero--layout-plate) .hero__figure { aspect-ratio: 2 / 1; }
		/* With the services beside the copy the photograph comes straight under the actions, tall enough to show who is at
		   work, and the services close the sign under it. */
		:where(.hero--layout-selector) .hero__figure { aspect-ratio: 3 / 2; }
		/* Beside each other the names start on one line, each mark at its first line. */
		.hero__service:where(.hero--layout-selector *), .hero__service-copy:where(.hero--layout-selector *) { align-items: start; }
		.hero__service-copy:where(.hero--layout-selector *)::before { margin-block-start: 0.4em; }
		/* Four short names with nothing under them stand two by two, so they come sooner. */
		.hero__services:where(.hero--layout-stacked :has(> :nth-child(4):last-child):not(:has(.hero__service-note))) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-md); }
		.hero__service:where(.hero--layout-stacked :has(> :nth-child(4):last-child):not(:has(.hero__service-note)) > :nth-child(2)) { border-block-start: 0; }
		:where(.hero--layout-pictures, .hero--layout-selector) :global(.hero__service-name) { font-size: var(--so-text-body-size); }
		.hero__actions { flex-direction: column; align-items: stretch; }
		:where(.hero__actions) :global(.so-btn) { width: 100%; }
	}
	@media (min-width: 600px) and (max-width: 1023.98px) {
		.hero__figure { aspect-ratio: 2 / 1; }
		/* Over the copy it is shallower, so the headline and its actions share the first screen. */
		:where(.hero--layout-plate) .hero__figure { aspect-ratio: 5 / 2; }
		.hero__services { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		.hero__service:where(:nth-child(2)) { border-block-start: 0; }
		/* Three share one row rather than leave a hole in a second. */
		.hero__services:where(:has(> :nth-child(3):last-child)) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.hero__service:where(:nth-child(3):last-child) { border-block-start: 0; }
		/* Names start on one line when one of them wraps, each mark beside its first line. */
		:where(.hero__services:has(> :nth-child(3):last-child)) > .hero__service { align-items: start; padding-block: var(--so-space-md); }
		:where(.hero__services:has(> :nth-child(3):last-child)) .hero__service-copy { align-items: start; }
		:where(.hero__services:has(> :nth-child(3):last-child)) .hero__service-copy::before { margin-block-start: 0.3em; }
		:where(.hero__services:has(> :nth-child(3):last-child)) :global(.hero__service-arrow) { width: 1rem; height: 1rem; }
		:where(.hero__services:has(> :nth-child(3):last-child)) :global(.hero__service-name) { font-size: calc(var(--so-text-body-size) * 1.1); }
	}
	@media (min-width: 1024px) {
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			/* With the header above it, the sign and its job sheet close on a laptop's first screen (800 px). */
			min-height: var(--so-opening-height, 42.4375rem);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			grid-template-rows: minmax(0, 1fr) auto;
			column-gap: var(--so-grid-gutter);
		}
		.hero__content { grid-row: 1; grid-column: 1 / var(--hero-line); padding-block: var(--so-space-2xl); }
		.hero__figure { grid-row: 1; grid-column: var(--hero-line) / -1; margin-inline: 0 calc(-1 * var(--hero-edge)); aspect-ratio: auto; }
		:where(.hero--layout-default) .hero__content:where(:not(:only-child)) { padding-inline-end: var(--so-space-lg); }
		.hero__figure:where(.hero__figure--sized) { align-self: center; }
		/* Across the whole sign the headline keeps the lines it has on a laptop, however wide the screen. */
		.hero__heading:where(.hero--layout-stacked *, .hero--layout-photo-first *) { font-size: min(var(--so-text-display-size), 7.6 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); }
		/* Under a photograph the headline has the line beside it, so it stays a size that keeps the services in the first screen. */
		.hero__heading:where(.hero--layout-photo-first *) { font-size: min(var(--so-text-display-size), 6 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); }
		/* Beside a photograph the headline has part of the width: a look with very large type steps down to the copy's own
		   columns, so no word breaks and the choices stay on the first screen. */
		.hero__heading:where(:is(.hero--layout-default, .hero--layout-media-start, .hero--layout-framed, .hero--layout-selector, .hero--layout-plate) .hero__container:has(> .hero__figure) *) { font-size: min(var(--so-text-display-size), var(--hero-span) / var(--hero-columns) * 12.25 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); }

		/* The sheet's cells stand side by side, a hairline between them. */
		.hero__services { grid-row: -2; grid-column: 1 / -1; grid-template-columns: repeat(var(--hero-count), minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		.hero__service { min-height: 7.25rem; border-block-start: 0; padding-block: var(--so-space-md); }
		.hero__service:where(:not(:first-child)) { border-inline-start: 1px solid var(--hero-sheet-rule); margin-inline-start: calc(var(--so-grid-gutter) / -2); padding-inline-start: calc(var(--so-grid-gutter) / 2); }
		.hero__services:where(:has(> :nth-child(5))) { grid-template-columns: repeat(3, minmax(0, 1fr)); }

		/* The picture first: the copy keeps its columns, at the end. */
		:where(.hero--layout-media-start) .hero__container { --hero-line: calc(var(--hero-columns) - var(--hero-span) + 1); }
		:where(.hero--layout-media-start) .hero__content { grid-column: var(--hero-line) / -1; padding-inline-start: var(--so-space-lg); }
		:where(.hero--layout-media-start) .hero__figure { grid-column: 1 / var(--hero-line); margin-inline: calc(-1 * var(--hero-edge)) 0; }

		/* Photograph as a band, under the copy or over it: the heading takes the copy's share, the lead and actions the rest. */
		:where(.hero--layout-stacked) .hero__container { grid-template-rows: auto minmax(16rem, 1fr) auto; }
		:where(.hero--layout-photo-first) .hero__container { grid-template-rows: minmax(18rem, 1fr) auto auto; }
		:where(.hero--layout-stacked, .hero--layout-photo-first) .hero__content {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			row-gap: var(--so-space-md);
			align-items: end;
			padding-block: var(--so-space-xl);
		}
		:where(.hero--layout-stacked .hero__content, .hero--layout-photo-first .hero__content) > * { grid-column: 1 / var(--hero-line); }
		:where(.hero--layout-stacked .hero__content, .hero--layout-photo-first .hero__content) > .hero__eyebrow { grid-row: 1; }
		:where(.hero--layout-stacked .hero__content, .hero--layout-photo-first .hero__content) > .hero__heading { grid-row: 2 / span 2; align-self: end; }
		:where(.hero--layout-stacked .hero__content, .hero--layout-photo-first .hero__content) > .hero__lead { grid-row: 2; grid-column: var(--hero-line) / -1; }
		:where(.hero--layout-stacked .hero__content, .hero--layout-photo-first .hero__content) > .hero__actions { grid-row: 3; grid-column: var(--hero-line) / -1; margin-block-start: 0; }
		/* Under the sign the photograph leaves the heading the whole width, with the lead and actions on one line below it. */
		:where(.hero--layout-stacked .hero__content) > .hero__heading { grid-row: 2; grid-column: 1 / -1; }
		:where(.hero--layout-stacked .hero__content) > .hero__lead { grid-row: 3; grid-column: 1 / var(--hero-line); align-self: center; }
		:where(.hero--layout-stacked .hero__content) > .hero__actions { grid-row: 3; justify-content: flex-end; align-self: center; }
		:where(.hero--layout-stacked, .hero--layout-photo-first) .hero__figure { grid-column: 1 / -1; margin-inline: calc(-1 * var(--hero-edge)); min-height: 20cqi; }
		:where(.hero--layout-stacked) .hero__figure { grid-row: 2; }
		:where(.hero--layout-photo-first) .hero__figure { grid-row: 1; }
		:where(.hero--layout-photo-first) .hero__content { grid-row: 2; }
		:where(.hero--layout-stacked, .hero--layout-photo-first) .hero__services { grid-row: 3; }
		:where(.hero--layout-stacked, .hero--layout-photo-first) .hero__service { min-height: 4rem; padding-block: var(--so-space-sm); }

		/* Sign on the photograph: the picture fills the board and the sign is fixed over its start corner, standing on the sheet. */
		:where(.hero--layout-plate) .hero__figure { grid-row: 1 / span 2; grid-column: 1 / -1; margin-inline: calc(-1 * var(--hero-edge)); }
		:where(.hero--layout-plate) .hero__content {
			grid-row: 2;
			position: relative;
			z-index: 1;
			align-self: end;
			padding-block: var(--so-space-xl);
			padding-inline-end: var(--so-space-xl);
			margin-inline-start: calc(-1 * var(--hero-edge));
			padding-inline-start: var(--hero-edge);
			background: inherit;
		}
		:where(.hero--layout-plate) .hero__container { grid-template-rows: minmax(5rem, 1fr) auto auto; background: inherit; }

		/* Services beside the copy: the strip stands up as a list of large rows, under the photograph when there is one. */
		:where(.hero--layout-selector) .hero__services {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
			grid-template-columns: minmax(0, 1fr);
			grid-auto-rows: minmax(0, 1fr);
			margin-inline-start: 0;
			padding-inline-start: var(--so-space-xl);
		}
		:where(.hero--layout-selector) .hero__service { min-height: 0; margin: 0; padding-inline: 0; border-inline-start: 0; }
		:where(.hero--layout-selector) .hero__service:where(:not(:first-child)) { border-block-start: 1px solid var(--hero-sheet-rule); }
		:where(.hero--layout-selector) .hero__container:where(:has(> .hero__figure)) { grid-template-rows: minmax(16rem, 1fr) auto; }
		:where(.hero--layout-selector .hero__service) :global(.hero__service-name) { font-size: calc(var(--so-text-h3-size) * 1.3); }
		:where(.hero--layout-selector) .hero__content { grid-row: 1 / -1; padding-inline-end: var(--so-space-lg); }
		:where(.hero--layout-selector .hero__container:has(> .hero__figure)) > .hero__services { grid-row: 2; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: auto; padding-inline-start: var(--so-space-lg); }
		.hero__service:where(.hero--layout-selector .hero__figure ~ .hero__services > *) { min-height: 6.25rem; border-block-start: 0; }
		:where(.hero--layout-selector .hero__container:has(> .hero__figure) .hero__service) :global(.hero__service-name) { font-size: var(--so-text-h3-size); }
		.hero__service:where(.hero--layout-selector .hero__figure ~ .hero__services > :nth-child(n + 3)) { border-block-start: 1px solid var(--hero-sheet-rule); }

		/* A framed photograph: set into the sign with the sign's ground all round it, rather than run to the edge. */
		:where(.hero--layout-framed) .hero__figure { margin: var(--so-space-2xl) 0; border-radius: var(--so-radius-lg); }
		:where(.hero--layout-framed) .hero__content { padding-inline-end: var(--so-space-xl); }

		/* A short centred sign over one wide photograph, the choices ruled under it. */
		:where(.hero--layout-centered) .hero__container { grid-template-rows: auto minmax(23.5rem, 1fr) auto; }
		:where(.hero--layout-centered) .hero__content { grid-row: 1; grid-column: 1 / -1; max-width: none; justify-items: center; text-align: center; row-gap: var(--so-space-xs); padding-inline: 0; padding-block: var(--so-space-lg) var(--so-space-md); }
		:where(.hero--layout-centered) .hero__actions { justify-content: center; }
		:where(.hero--layout-centered) .hero__figure { grid-row: 2; grid-column: 1 / -1; margin-inline: calc(-1 * var(--hero-edge)); }
		:where(.hero--layout-centered) .hero__services { grid-row: 3; }
		:where(.hero--layout-centered) .hero__service { min-height: 4.5rem; }
		/* Services in pictures: a short centred sign, and the choices as a row of photographs standing on it. */
		:where(.hero--layout-pictures) .hero__container { grid-template-rows: auto auto; }
		:where(.hero--layout-pictures) .hero__content { grid-column: 1 / -1; max-width: none; justify-items: center; text-align: center; padding-block: var(--so-space-xl); }
		:where(.hero--layout-pictures) .hero__actions { justify-content: center; }
		:where(.hero--layout-pictures) .hero__services { background: none; color: inherit; padding-block-end: var(--so-space-xl); }
		:where(.hero--layout-pictures) .hero__service { align-content: start; min-height: 0; margin: 0; padding: 0; border: 0; }
		/* Four choices lead with the first: its picture runs twice as wide, all four on one line. */
		:where(.hero--layout-pictures) .hero__services:where(:has(> :nth-child(4):last-child)) { grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr)); column-gap: var(--so-space-sm); }
		.hero__service-picture:where(.hero__services:has(> :nth-child(4):last-child) *) { aspect-ratio: auto; height: 15rem; }
		/* The wide crop keeps to the top of the picture, where a face is. */
		:where(.hero__services:has(> :nth-child(4):last-child) > :first-child .hero__service-picture) :global(img) { object-position: 50% 12%; }
		:where(.hero--layout-pictures) .hero__figure { display: none; }

		/* No picture: the copy takes the whole width, whichever layout. */
		.hero__container:where(:not(:has(> .hero__figure)):not(:is(.hero--layout-selector, .hero--layout-pictures) *)) { min-height: 0; grid-template-rows: auto auto; }
		.hero__content:where(:not(:has(~ .hero__figure)):not(:is(.hero--layout-selector, .hero--layout-pictures) *)) { grid-row: 1; grid-column: 1 / -1; max-width: 56rem; margin-inline: 0; padding: var(--so-space-3xl) 0; }
		.hero__content:where(.hero--layout-centered :not(:has(~ .hero__figure))) { justify-self: center; }
		/* Across the whole sign the line and the actions still stand beside each other, so the words keep its full width. */
		.hero__content:where(:is(.hero--layout-stacked, .hero--layout-photo-first) :not(:has(~ .hero__figure))) { max-width: none; }
	}
	/* The pipe: one run of it comes in at the top of the sign, turns under the headline and drops to each service. It is drawn in the sign's button colour, which always stands out on the sign. The photograph lies
	   under the services, so the run seems to carry on into it. */
	.hero__container:where(.hero--layout-pipes *) {
		/* Whole pixels, so the pieces of the run meet without a step. */
		--hero-pipe: round(clamp(1.1rem, 2.3cqi, 2.1rem), 2px);
		--hero-bend: round(2.6 * var(--hero-pipe), 1px);
		--hero-drop: round(clamp(2.75rem, 4.6cqi, 4.25rem), 1px);
		--hero-pipe-ink: var(--so-surface-ink, var(--so-color-brand));
		/* A collar is the pipe's colour a shade deeper, a little wider than the pipe. */
		--hero-collar: color-mix(in srgb, var(--hero-pipe-ink) 76%, var(--so-surface-ink-text, var(--so-color-on-brand)));
		grid-template-columns: minmax(0, 1fr);
	}
	.hero__services:where(.hero--layout-pipes *) { background: none; color: inherit; }
	.hero__service:where(.hero--layout-pipes *) { border: 0; }
	.hero__service-copy:where(.hero--layout-pipes *) { grid-template-columns: minmax(0, 1fr); }
	.hero__service-copy:where(.hero--layout-pipes *)::before { display: none; }
	.hero__service-note:where(.hero--layout-pipes *) { grid-column: 1; }
	:where(.hero--layout-pipes) .hero__service::before, :where(.hero--layout-pipes) .hero__service::after { content: ''; position: absolute; }
	@media (max-width: 1023.98px) {
		/* Narrow, the run comes in from the end edge under the photograph, turns down the start edge and feeds each service in turn. */
		.hero__services:where(.hero--layout-pipes *) { position: relative; grid-template-columns: minmax(0, 1fr); padding-block: calc(var(--hero-pipe) + var(--so-space-sm)) var(--so-space-md); }
		.hero__services:where(.hero--layout-pipes *)::before {
			content: '';
			position: absolute;
			inset-block: 0 calc(var(--so-space-md) + 2.1rem);
			inset-inline: var(--hero-edge) 0;
			border: solid var(--hero-pipe-ink);
			border-block-width: var(--hero-pipe) 0;
			border-inline-width: var(--hero-pipe) 0;
			border-start-start-radius: var(--hero-bend);
			pointer-events: none;
		}
		.hero__service:where(.hero--layout-pipes *) { min-height: 4.2rem; padding-inline-start: calc(var(--hero-pipe) + 2.6rem); }
		:where(.hero--layout-pipes) .hero__service::before { inset-block-start: calc(50% - var(--hero-pipe) / 2); inset-inline-start: calc(var(--hero-pipe) / 2); width: calc(var(--hero-pipe) / 2 + 1.4rem); height: var(--hero-pipe); background: var(--hero-pipe-ink); }
		:where(.hero--layout-pipes) .hero__service::after { inset-block-start: calc(50% - var(--hero-pipe) / 2 - 0.2rem); inset-inline-start: calc(var(--hero-pipe) + 1.2rem); width: 0.5rem; height: calc(var(--hero-pipe) + 0.4rem); background: var(--hero-collar); }
		.hero__service:where(.hero--layout-pipes *):where(:last-child)::before { border-end-start-radius: calc(var(--hero-pipe) / 2); inset-inline-start: 0; width: calc(var(--hero-pipe) + 1.4rem); }
	}
	@media (min-width: 1024px) {
		.hero__container:where(.hero--layout-pipes .hero__container, .hero--layout-pipes .hero__container:not(:has(> .hero__figure))) { min-height: 0; grid-template-rows: auto auto auto; }
		/* The run itself, around the copy: down the end edge and along the foot. */
		.hero__container:where(.hero--layout-pipes:has(.hero__services) *)::before {
			content: '';
			grid-area: 1 / 1;
			margin-inline-start: var(--hero-bend);
			border: solid var(--hero-pipe-ink);
			border-block-width: 0 var(--hero-pipe);
			border-inline-width: 0 var(--hero-pipe);
			border-end-end-radius: var(--hero-bend);
			pointer-events: none;
		}
		.hero__container:where(.hero--layout-pipes:has(.hero__services) *)::after {
			content: '';
			grid-area: 1 / 1;
			justify-self: end;
			width: calc(var(--hero-pipe) + 0.9rem);
			height: 0.7rem;
			margin-block-start: 2.25rem;
			margin-inline-end: -0.45rem;
			background: var(--hero-collar);
		}
		.hero__content:where(.hero--layout-pipes *, .hero--layout-pipes :not(:has(~ .hero__figure))) {
			grid-area: 1 / 1;
			grid-template-columns: minmax(0, 1fr) auto;
			max-width: none;
			padding-block: var(--so-space-xl) calc(var(--hero-pipe) + var(--so-space-xl));
			padding-inline: 0 calc(var(--hero-pipe) + var(--so-space-xl));
		}
		:where(.hero--layout-pipes .hero__content) > * { grid-column: 1 / -1; }
		:where(.hero--layout-pipes .hero__content) > .hero__lead { grid-column: 1; align-self: center; }
		:where(.hero--layout-pipes .hero__content) > .hero__actions { grid-column: 2; align-self: center; margin: 0; }
		.hero__heading:where(.hero--layout-pipes *) { font-size: min(calc(var(--so-text-display-size) * 1.5), 8.7 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); line-height: 0.96; }
		.hero__services:where(.hero--layout-pipes *) { grid-area: 2 / 1; grid-template-columns: repeat(var(--hero-count), minmax(0, 1fr)); padding-block-end: var(--so-space-lg); }
		.hero__service:where(.hero--layout-pipes *, .hero--layout-pipes :not(:first-child)) { align-items: start; min-height: 0; margin: 0; padding: calc(var(--hero-drop) + var(--so-space-sm)) 0 0; border: 0; }
		:where(.hero--layout-pipes) .hero__service::before { inset-block-start: 0; inset-inline-start: 0; width: var(--hero-pipe); height: var(--hero-drop); background: var(--hero-pipe-ink); }
		/* The run's far end bends down into the first drop. */
		.hero__service:where(.hero--layout-pipes *):where(:first-child)::before {
			inset-block-start: calc(-1 * var(--hero-pipe));
			width: var(--hero-bend);
			height: calc(var(--hero-drop) + var(--hero-pipe));
			border: solid var(--hero-pipe-ink);
			border-block-width: var(--hero-pipe) 0;
			border-inline-width: var(--hero-pipe) 0;
			border-start-start-radius: var(--hero-bend);
			background: none;
		}
		:where(.hero--layout-pipes) .hero__service::after { inset-block-start: calc(var(--hero-drop) - 0.7rem); inset-inline-start: -0.45rem; width: calc(var(--hero-pipe) + 0.9rem); height: 0.7rem; background: var(--hero-collar); }
		:where(.hero--layout-pipes .hero__service) :global(.hero__service-name) { font-size: calc(var(--so-text-h3-size) * 1.15); }
		/* Five or six services have narrow places: their names step down so no word breaks. */
		:where(.hero--layout-pipes .hero__services:has(> :nth-child(5)) .hero__service) :global(.hero__service-name) { font-size: clamp(0.86 * var(--so-text-body-size), 1.45cqi, var(--so-text-h3-size)); }
		.hero__figure:where(.hero--layout-pipes *) { grid-area: 3 / 1; margin-inline: calc(-1 * var(--hero-edge)); aspect-ratio: 5 / 2; }
	}

	/* The dial: the photograph in a thermostat's round face, its ring of marks running from cold to warm. */
	.hero__figure:where(.hero--layout-dial *) { overflow: visible; background: none; }
	.hero__figure:where(.hero--layout-dial *)::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: conic-gradient(from 224.4deg, color-mix(in srgb, currentColor 38%, transparent), currentColor 45deg 110deg, var(--so-eyebrow-mark, var(--so-color-accent)) 190deg 271.2deg, transparent 0);
		mask: repeating-conic-gradient(from 224.4deg, currentColor 0 1.2deg, transparent 0 4.5deg), radial-gradient(closest-side, transparent 90%, currentColor 90.2% 99.4%, transparent 99.6%);
		mask-composite: intersect;
	}
	/* The setting: one long pointer across the ring, on the warm side. */
	.hero__figure:where(.hero--layout-dial *)::after { content: ''; position: absolute; inset-block-start: -1%; inset-inline-start: calc(50% - 1.2%); width: 2.4%; height: 51%; background: linear-gradient(var(--so-eyebrow-mark, var(--so-color-accent)) 24%, transparent 0); transform-origin: 50% 100%; rotate: 54deg; }
	:where(.hero--layout-dial .hero__figure) :global(:is(picture, img, .so-img--placeholder):where(:not(picture > img))) { inset: 7.5%; width: 85%; height: 85%; border-radius: 50%; overflow: hidden; }
	.hero__services:where(.hero--layout-dial *) { background: none; color: inherit; }
	.hero__service-copy:where(.hero--layout-dial *)::before { background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	@media (max-width: 1023.98px) {
		/* Narrow, the upper half of the dial stands on the copy, as a gauge. */
		.hero__figure:where(.hero--layout-dial *) { grid-row: 1; width: min(100%, 34rem); margin: var(--so-space-md) auto 0; aspect-ratio: 1; margin-block-end: calc(-0.4 * min(100%, 34rem)); clip-path: inset(0 0 40% 0); }
	}
	@media (min-width: 1024px) {
		.hero:where(.hero--layout-dial) { overflow: clip; }
		.hero__container:where(.hero--layout-dial .hero__container) { grid-template-rows: minmax(0, 1fr) auto; }
		.hero__figure:where(.hero--layout-dial *) { grid-row: 1 / -1; grid-column: var(--hero-line) / -1; align-self: center; justify-self: end; width: min(100% + var(--so-container-gutter) - var(--so-space-sm), var(--so-opening-height, 42.4375rem) - var(--so-space-lg)); margin: 0; margin-inline-end: calc(var(--so-space-sm) - var(--so-container-gutter)); aspect-ratio: 1; }
		.hero__content:where(.hero--layout-dial *) { padding-block: var(--so-space-xl) var(--so-space-lg); }
		.hero__services:where(.hero--layout-dial *) { grid-row: 2; grid-column: 1 / var(--hero-line); margin-inline: 0; padding-inline: 0; padding-block-end: var(--so-space-lg); border-block-start: 2px solid currentColor; }
		.hero__services:where(.hero--layout-dial .hero__container:not(:has(> .hero__figure)) > *) { grid-column: 1 / -1; }
		.hero__service:where(.hero--layout-dial *) { align-items: start; min-height: 0; }
		/* Half the sign is narrow for the choices, so they give up their marks and arrows and keep their words whole. */
		:where(.hero--layout-dial .hero__service) :global(.hero__service-arrow) { display: none; }
		.hero__service-copy:where(.hero--layout-dial *) { grid-template-columns: minmax(0, 1fr); }
		.hero__service-copy:where(.hero--layout-dial *)::before { display: none; }
		.hero__service-note:where(.hero--layout-dial *) { grid-column: 1; }
		:where(.hero--layout-dial .hero__service) :global(.hero__service-name) { font-size: clamp(var(--so-text-body-size), 1.85cqi, var(--so-text-h3-size)); }
	}

	/* The portrait: one very large figure, cut out of its picture, stands on the sign's own ground beside the words. An
	   ordinary photograph fades into that ground before it reaches them. */
	.hero__figure:where(.hero--layout-portrait *) { background: none; }
	.hero__services:where(.hero--layout-portrait *) { background: none; color: inherit; }
	.hero__service-copy:where(.hero--layout-portrait *) { grid-template-columns: minmax(0, 1fr); }
	.hero__service-copy:where(.hero--layout-portrait *)::before { display: none; }
	.hero__service-note:where(.hero--layout-portrait *) { grid-column: 1; }
	.hero__heading:where(.hero--layout-portrait *) { line-height: 0.94; }
	@media (max-width: 1023.98px) {
		.hero__figure:where(.hero--layout-portrait *) { grid-row: 1; aspect-ratio: 1; mask: linear-gradient(currentColor 66%, transparent); }
		.hero__content:where(.hero--layout-portrait .hero__figure ~ *, .hero--layout-portrait :has(~ .hero__figure)) { position: relative; z-index: 1; margin-block-start: calc(-1 * var(--so-space-2xl)); padding-block-start: 0; }
		.hero__heading:where(.hero--layout-portrait *) { font-size: clamp(var(--so-text-display-size), 13cqi, 1.7 * var(--so-text-display-size)); }
	}
	@media (min-width: 600px) and (max-width: 1023.98px) {
		.hero__figure:where(.hero--layout-portrait *) { aspect-ratio: 3 / 2; }
	}
	@media (min-width: 1024px) {
		.hero__figure:where(.hero--layout-portrait *) { 
			grid-row: 1 / -1;
			grid-column: 1 / -1;
			align-self: end;
			justify-self: end;
			width: min(80cqi, 1.5 * var(--so-opening-height, 42.4375rem));
			aspect-ratio: 3 / 2;
			margin-inline: 0 calc(-1 * min(var(--hero-edge), 8 * var(--so-space-lg)));
			mask: linear-gradient(to right, transparent 28%, currentColor 40%);
		}
		.hero__figure:where(.hero--layout-portrait :dir(rtl)) { mask: linear-gradient(to left, transparent 28%, currentColor 40%); }
		.hero__content:where(.hero--layout-portrait *) { position: relative; z-index: 1; align-content: end; padding-block: var(--so-space-xl) var(--so-space-lg); }
		.hero__heading:where(.hero--layout-portrait *, .hero--layout-portrait .hero__container:has(> .hero__figure) *) { font-size: min(calc(var(--so-text-display-size) * 1.4), 8.4 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); }
		.hero__services:where(.hero--layout-portrait *) { position: relative; z-index: 1; grid-column: 1 / var(--hero-line); grid-template-columns: repeat(2, minmax(0, 1fr)); margin-inline: 0; padding-inline: 0; padding-block-end: var(--so-space-lg); }
		.hero__service:where(.hero--layout-portrait *, .hero--layout-portrait :not(:first-child)) { min-height: 0; margin: 0; padding: var(--so-space-sm) 0; border: 0; border-block-start: 1px solid var(--hero-sheet-rule); }
	}
	@media (forced-colors: active) { .hero__eyebrow::before, .hero__service-copy::before { background: Highlight; } }
</style>
