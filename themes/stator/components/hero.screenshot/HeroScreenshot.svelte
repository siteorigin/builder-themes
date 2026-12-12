<script>
	/**
	 * Screenshot hero: the heading and its copy, then the product in Stator's interface frame, docked to the bottom of
	 * a quiet stage, with a numbered caption under it. The window frame carries a slim mono title bar (no dots); the
	 * plain frame is the picture alone, ruled and lifted. The frame is where the page proves what the product is.
	 *
	 * With no picture, a published hero is the copy alone; the empty frame stays in the editor's Edit, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Project coordination',
		heading = 'Plan the work, hand it over, review it together',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Taskline keeps a small team’s plans, owners and reviews on one board, so everyone can see what is next and who has it.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = 'Launch plan / Board',
		caption = 'The board view of a sample launch plan. Task names and owners are illustrative.',
		variant_tone = 'default',
		variant_layout = 'default',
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
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel)}
			<div class={['hero__intro', so_o?.content]}>
				{#if has(eyebrow) || has(heading)}
					<div class={['hero__title', so_o?.title]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element
								this={headingLevel}
								data-so-text={so_text?.('heading')}
								data-appear={headingEntrance === 'words' ? 'words' : undefined}
								class={['hero__heading', so_o?.heading]}
							>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead) || has(primaryLabel) || has(secondaryLabel)}
					<div class={['hero__copy', so_o?.copy]}>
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
			</div>
		{/if}
		{#if has(image) || so_editing}
		<figure class={['hero__figure', so_o?.figure]}>
			<div class="hero__stage">
				<div class={['hero__frame', so_o?.frame]}>
					{#if variant_frame === 'window' && has(frameTitle)}
						<p data-so-text={so_text?.('frameTitle')} class="hero__frame-title">{frameTitle}</p>
					{/if}
					<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1240px, 100vw" class={['hero__media', so_o?.media]} />
				</div>
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
		{/if}
	</div>
</section>

<style>
	/*
	 * Tones paint their ground at no specificity; the interface frame below is a light surface of its own on any of
	 * them, so it names its own ink.
	 */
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
		/* Open with air above the heading, none below: the frame stands on the section's own bottom edge. */
		padding-block-start: min(var(--so-space-section), var(--so-space-3xl));
		padding-block-end: var(--so-space-section);
		overflow-x: clip;
	}
	.hero__container {
		display: grid;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}

	/* The introduction: heading group at the start, copy and actions beside it, level on the last baseline. */
	.hero__intro {
		--hero-split: 7;
		display: grid;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.hero__title {
		display: grid;
		gap: var(--so-space-xs);
		align-content: start;
		min-width: 0;
	}
	.hero__copy {
		display: grid;
		gap: var(--so-space-lg);
		align-content: start;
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
		margin: 0;
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	.hero__lead {
		margin: 0;
		max-width: 34em;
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
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
	}

	/* The site's twelve columns: the heading takes its share, the copy the rest. Both hang from one top edge, the lead
	   starting level with the heading (below the eyebrow's line), so heading, lead and actions read as one unit in one
	   reading order instead of the copy floating above the eyebrow. */
	@media (min-width: 1024px) {
		:where(.hero:not(.hero--layout-centered)) .hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.hero:not(.hero--layout-centered) .hero__intro:has(.hero__eyebrow)) .hero__copy {
			padding-block-start: calc(var(--so-text-eyebrow-size) * var(--so-text-eyebrow-line-height) + var(--so-space-xs));
		}
		:where(.hero:not(.hero--layout-centered)) .hero__title {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero:not(.hero--layout-centered)) .hero__copy {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
	}

	/* Centred: a short statement, then the frame. */
	:where(.hero--layout-centered) .hero__intro {
		justify-items: center;
		text-align: center;
	}
	:where(.hero--layout-centered) .hero__title,
	:where(.hero--layout-centered) .hero__copy {
		justify-items: center;
	}
	:where(.hero--layout-centered) .hero__heading {
		max-width: 14em;
	}
	:where(.hero--layout-centered) .hero__lead {
		max-width: 30em;
	}
	:where(.hero--layout-centered) .hero__actions {
		justify-content: center;
	}

	/* The product. */
	.hero__figure {
		margin: 0;
		min-width: 0;
	}
	/* A quiet stage: the surface-alt tone eased into the ground, never a hue swing, and no edge of its own, so the
	   window is the one frame. The frame rises out of its foot. */
	.hero__stage {
		padding: var(--so-space-lg) var(--so-space-lg) 0;
		border-radius: calc(var(--so-radius-lg) + var(--so-space-xs));
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--so-color-surface-alt) 45%, var(--so-color-background)),
			color-mix(in srgb, var(--so-color-surface-alt) 85%, var(--so-color-background))
		);
		overflow: hidden;
	}
	:where(.hero--tone-muted) .hero__stage {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--so-color-background) 45%, var(--so-color-surface-alt)),
			color-mix(in srgb, var(--so-color-background) 15%, var(--so-color-surface-alt))
		);
	}
	:where(.hero--tone-inverse) .hero__stage {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 14%, transparent);
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--so-color-on-inverse) 5%, var(--so-color-inverse)),
			color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse))
		);
	}
	.hero__frame {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: hidden;
		border: 1px solid var(--so-color-border);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
	}
	/* Window: docked to the stage's foot, so only its top corners round and no bottom edge is drawn. */
	:where(.hero--frame-window) .hero__frame {
		border-block-end: 0;
		border-start-start-radius: var(--so-radius-lg);
		border-start-end-radius: var(--so-radius-lg);
	}
	/* Plain: the picture alone, ruled and lifted, free of any stage. */
	:where(.hero--frame-plain) .hero__stage {
		padding: 0;
		border: 0;
		background: none;
		overflow: visible;
	}
	:where(.hero--frame-plain) .hero__frame {
		border-radius: var(--so-radius-lg);
	}
	.hero__frame-title {
		display: block;
		margin: 0;
		padding: var(--so-space-sm) var(--so-space-lg);
		overflow: hidden;
		border-block-end: 1px solid var(--so-color-border);
		background: var(--so-color-surface-alt);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	/* A small document mark ahead of the title: the frame's one piece of chrome, and no dots. */
	.hero__frame-title::before {
		content: '';
		display: inline-block;
		width: 0.5em;
		height: 0.5em;
		margin-inline-end: var(--so-space-sm);
		border-radius: calc(var(--so-radius-sm) / 3);
		background: color-mix(in srgb, var(--so-color-muted) 45%, transparent);
	}
	:where(.hero__frame) :global(.hero__media) {
		display: block;
		width: 100%;
		min-width: 0;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: left top;
	}
	/* Quiet empty state: the frame holds a mono label instead of the Builder's bare icon. The runtime's placeholder styles
	   itself with one class, so these rules take two to follow the frame's size and ground. */
	/* design-lint-allow selector-weight: restyles the runtime's own placeholder, which sets its box with one class */
	:where(.hero__frame) :global(.hero__media.so-img--placeholder) {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-sm);
		border: 0;
		background: var(--so-color-surface);
		color: var(--so-color-muted);
	}
	/* design-lint-allow selector-weight: the placeholder's label, the same rule as above */
	:where(.hero__frame) :global(.hero__media.so-img--placeholder)::after {
		content: 'Image';
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	@media (min-width: 768px) {
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 10;
		}
	}

	/* A numbered caption under the frame, in the manner of a figure in a manual, on the frame's start edge in either
	   layout (it belongs to the figure, not the centred statement). */
	.hero__caption {
		display: flex;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-sm);
		max-width: 44em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	.hero__caption::before {
		content: '01' / '';
		flex: none;
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) .hero__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
	}
	:where(.hero--tone-inverse) .hero__caption::before {
		color: var(--so-color-on-inverse);
	}

	@media (min-width: 768px) {
		.hero__stage {
			padding-block-start: var(--so-space-lg);
		}
	}
	/* Phone: the frame is the page's width, with no stage around it; the actions stack at the full width. */
	@media (max-width: 767px) {
		/* The product comes up a step sooner on a phone, where the copy and stacked actions already fill the screen. */
		.hero__container {
			gap: var(--so-space-xl);
		}
		:where(.hero--frame-window) .hero__stage {
			padding: 0;
			border: 0;
			background: none;
			overflow: visible;
		}
		:where(.hero--frame-window) .hero__frame {
			border-block-end: 1px solid var(--so-color-border);
			border-radius: var(--so-radius-lg);
		}
	}
	@media (max-width: 479px) {
		.hero__actions {
			flex-direction: column;
			align-items: stretch;
			justify-self: stretch;
		}
		/* Centred, the copy would shrink to its widest line and the buttons with it. */
		:where(.hero--layout-centered) .hero__copy {
			justify-self: stretch;
		}
		/* The theme sizes a button to its label; here a button is the row's width. */
		:where(.hero__actions) :global(.hero__action) {
			width: 100%;
		}
	}
</style>
