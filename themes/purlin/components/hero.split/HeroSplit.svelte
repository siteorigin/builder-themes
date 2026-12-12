<script>
	/**
	 * The copy and the photograph share the site grid. With the wide photograph below, the same split
	 * divides the heading from the lead and actions.
	 */
	import { has } from '../runtime/util.js';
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
		variant_tone = 'default',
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
		<SoImage {image} eager={so_eager} sizes={variant_layout === 'stacked' ? '100vw' : '(min-width: 1024px) 45vw, 100vw'} frame={so_px?.media} class={['hero__media', so_o?.media]} />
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
	</div>
</section>

<style>
	/*
	 * Purlin's service hero: the proposition first. A marked eyebrow (service and area), a bold heading, a plain lead and
	 * at most two actions, beside a real work photograph in a 5:4 frame (Image first puts it at the start on wide screens).
	 * Wide photo puts the heading and the lead side by side in one band over a wide, short photograph of the work: the
	 * compact hero, for trades whose work is the pitch. Without a picture the copy takes the width.
	 */
	:where(.hero--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.hero--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.hero--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.hero { align-content: center; padding-block: var(--so-space-xl) var(--so-space-section); }
	.hero__container {
		--hero-split: 7;
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.hero__content { display: grid; align-content: center; gap: var(--so-space-md); min-width: 0; }
	.hero__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.hero__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.hero__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.hero__lead {
		max-width: 33em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead { color: color-mix(in srgb, currentColor 82%, transparent); }
	.hero__actions { display: flex; flex-wrap: wrap; gap: var(--so-space-sm); margin-block-start: var(--so-space-sm); }
	.hero__figure { position: relative; aspect-ratio: 3 / 2; width: 100%; min-width: 0; margin: 0; overflow: hidden; border-radius: var(--so-radius-lg); background: var(--so-color-surface-alt); }
	/* The picture (or its stand-in) fills the frame whatever its own size. */
	:where(.hero__figure) :global(picture), :where(.hero__figure) :global(img), :where(.hero__figure) :global(.so-img--placeholder) { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; border: 0; border-radius: 0; aspect-ratio: auto; }
	:where(.hero__figure) :global(picture) > :global(img) { position: static; }

	/* Below the wide layout's breakpoint its photo keeps a wide crop, so it still reads as the band it is on a desktop. */
	@media (max-width: 1023.98px) {
		.hero__figure:where(.hero--layout-stacked *) { aspect-ratio: 16 / 9; }
	}
	/* On a tablet the stacked picture is a band too: 3:2 across the whole width would push everything after the hero
	   below the first screen. */
	@media (min-width: 600px) and (max-width: 1023.98px) {
		.hero__figure { aspect-ratio: 16 / 9; }
	}
	@media (max-width: 599.98px) {
		.hero__actions { flex-direction: column; align-items: stretch; }
		:where(.hero__actions) :global(.so-btn) { width: 100%; }
	}
	@media (min-width: 1024px) {
		.hero { padding-block: var(--so-space-2xl) var(--so-space-3xl); }
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: center;
		}
		.hero__content { grid-row: 1; grid-column: 1 / var(--hero-line); }
		/* Air between the copy and the picture beyond the gutter, so a balanced display heading that fills its columns
		   never runs up to the picture's edge. */
		:where(.hero--layout-default) .hero__content:where(:not(:only-child)) { padding-inline-end: var(--so-space-xl); }
		:where(.hero--layout-media-start) .hero__content:where(:not(:only-child)) { padding-inline-start: var(--so-space-xl); }
		.hero__figure { grid-row: 1; grid-column: var(--hero-line) / -1; aspect-ratio: 5 / 4; max-height: 34rem; }
		/* The picture first: the copy keeps its columns, at the end. */
		:where(.hero--layout-media-start) .hero__container { --hero-line: calc(var(--hero-columns) - var(--hero-span) + 1); }
		:where(.hero--layout-media-start) .hero__content { grid-column: var(--hero-line) / -1; }
		:where(.hero--layout-media-start) .hero__figure { grid-column: 1 / var(--hero-line); }
		/* Wide photo: the heading takes the copy's share and the lead and actions the rest of one band, top-aligned under the eyebrow,
		   over a wide, short picture across the container. */
		:where(.hero--layout-stacked) .hero__container { row-gap: var(--so-space-2xl); align-items: start; }
		:where(.hero--layout-stacked) .hero__content:where(:not(:only-child)) {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			align-items: start;
			row-gap: var(--so-space-md);
		}
		:where(.hero--layout-stacked .hero__content:not(:only-child)) > * { grid-column: 1 / var(--hero-line); }
		:where(.hero--layout-stacked .hero__content:not(:only-child)) > .hero__eyebrow { grid-row: 1; }
		:where(.hero--layout-stacked .hero__content:not(:only-child)) > .hero__heading { grid-row: 2 / span 2; align-self: start; }
		:where(.hero--layout-stacked .hero__content:not(:only-child)) > .hero__lead { grid-row: 2; grid-column: var(--hero-line) / -1; }
		:where(.hero--layout-stacked .hero__content:not(:only-child)) > .hero__actions { grid-row: 3; grid-column: var(--hero-line) / -1; margin-block-start: 0; }
		:where(.hero--layout-stacked) .hero__figure { grid-row: 2; grid-column: 1 / -1; aspect-ratio: 21 / 8; max-height: 30rem; }
		.hero__figure:where(.hero__figure--sized) { max-height: none; }
		/* No picture: the copy takes the whole width, whichever layout. */
		.hero__content:where(:only-child) { grid-column: 1 / -1; max-width: 52rem; }
	}
	@media (forced-colors: active) { .hero__eyebrow::before { background: Highlight; } }
</style>
