<script>
	/**
	 * Screenshot hero: a compact headline and its copy, then the product, large, rising out of the page onto Stator's
	 * stage: a full-width field of colour with fine rings on it. The frame straddles the stage's edge, so the headline,
	 * the product and the colour read as one picture. The window frame can carry a slim mono title bar (no dots); the
	 * plain frame is the picture alone, ruled and lifted, with no stage.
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
		secondaryPlace = 'beside',
		secondaryNote = '',
		image = { src: null, alt: '' },
		imagePhone = null,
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

	const primary = $derived(has(primaryLabel) && (so_editing || has(primaryLink)));
	const secondary = $derived(has(secondaryLabel) && (so_editing || has(secondaryLink)));
	const paired = $derived(has(image) && has(imagePhone));
	const screen = $derived(has(image) || !has(imagePhone) ? image : imagePhone);
	const framed = $derived(has(screen) || !!so_editing);
	/** The second action as a link in a line of its own, after what makes someone want it. */
	const inLine = $derived(secondaryPlace === 'note' && secondary);
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		framed && variant_frame === 'window' && variant_tone !== 'stage' && 'hero--ends-on-stage',
		!framed && 'hero--bare',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead) || primary || secondary}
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
				{#if has(lead) || primary || secondary}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if primary || (secondary && !inLine)}
							<div class={['hero__actions', so_o?.actions]}>
								{#if primary}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if secondary && !inLine}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if inLine}
							<p class="hero__second-line">{#if has(secondaryNote)}<span data-so-text={so_text?.('secondaryNote')}>{secondaryNote}</span>{' '}{/if}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} class={['hero__second', so_o?.secondaryAction]}>{secondaryLabel}</SoLink></p>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if framed}
			<figure class={['hero__figure', so_o?.figure]}>
				<div class={['hero__frame', so_o?.frame]}>
					{#if variant_frame === 'window' && has(frameTitle)}
						<p data-so-text={so_text?.('frameTitle')} class={['hero__frame-title', so_o?.windowBar]}>{frameTitle}</p>
					{/if}
					<SoImage image={screen} eager={so_eager && !paired} sizes="100vw" class={['hero__media', paired && 'hero__media--wide', so_o?.media]} />
					{#if paired}<SoImage image={imagePhone} sizes="100vw" fallbackAlt={image?.alt ?? ''} class={['hero__media', 'hero__media--phone', so_o?.media]} />{/if}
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
	/* Product stage: the colour carries the whole introduction, and the frame descends from it onto the page. */
	:where(.hero--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 50% 96%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.hero {
		align-content: center;
		padding-block-start: min(var(--so-space-section), var(--so-space-2xl));
		padding-block-end: var(--so-space-section);
		overflow-x: clip;
	}
	.hero__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		justify-content: center;
	}

	/* The introduction: heading group at the start, copy and actions beside it, level on the last baseline. */
	.hero__intro {
		--hero-split: 8;
		display: grid;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	/* Both groups are columns of words, so the heading and the lead can each be given a width of their own. */
	.hero__title {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.hero__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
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
	:where(.hero--tone-stage) .hero__eyebrow {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	.hero__heading {
		margin: 0;
		max-width: 13em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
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
	.hero__lead:where(.hero--tone-stage *) {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
	}

	.hero__second-line {
		margin: 0;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.hero__second-line) :global(.hero__second) {
		display: inline-block;
		min-height: 44px;
		max-width: 100%;
		padding-block: max(0.2em, calc((2.75rem - 1lh) / 2));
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
		.hero__copy:where(:only-child),
		.hero__title:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	/* Centred: a short statement, then the frame. */
	:where(.hero--layout-centered) .hero__intro {
		justify-items: center;
		text-align: center;
	}
	:where(.hero--layout-centered) .hero__title,
	:where(.hero--layout-centered) .hero__copy {
		align-items: center;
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

	/* The product, on the stage. The stage runs the width of the page behind the frame and starts a step below the
	   frame's top, so the product stands half on the page and half on the colour, and ends the section. */
	.hero__figure {
		--hero-frame-step: 100;
		--hero-rise: calc(clamp(1.75rem, 4.5vw, 3.75rem) * var(--hero-frame-step) / 100);
		position: relative;
		isolation: isolate;
		width: 100%;
		margin: 0 auto;
		min-width: 0;
	}
	.hero:where(.hero--frame-window) {
		padding-block-end: 0;
	}
	:where(.hero--frame-window) .hero__figure {
		padding-block-end: var(--so-space-2xl);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
	}
	:where(.hero--frame-window) .hero__figure::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: var(--hero-rise) 0;
		inset-inline: calc(50% - 50vw);
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 50% 130%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	/* From the stage the frame steps down onto the page's own ground, which carries the caption and ends the section. */
	:where(.hero--tone-stage.hero--frame-window) .hero__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto auto;
		padding-block-end: var(--so-space-sm);
	}
	:where(.hero--tone-stage.hero--frame-window) .hero__figure::before {
		/* Start the page colour behind the foot of the frame. Its second row grows with the caption. */
		grid-row: 2 / 3;
		inset-block: calc(clamp(6rem, 13vw, 11rem) * var(--hero-frame-step) / -100) calc(-1 * var(--so-space-sm));
		background: var(--so-color-background);
	}
	.hero__frame {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: hidden;
		border: 1px solid var(--so-color-frame-edge, var(--so-color-border));
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		background: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
	}
	.hero__frame-title {
		display: block;
		margin: 0;
		padding: var(--so-space-sm) var(--so-space-lg);
		overflow: hidden;
		border-block-end: 1px solid var(--so-color-frame-edge, var(--so-color-border));
		background: var(--so-color-surface-alt);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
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
	:where(.hero__frame) :global(.hero__media:where(:not(.hero__media--phone))) {
		aspect-ratio: 4 / 5;
	}
	:where(.hero__frame) :global(.hero__media) {
		display: block;
		width: 100%;
		min-width: 0;
		object-fit: cover;
		object-position: left top;
	}
	/* Quiet empty state: the frame holds a mono label instead of Studio's bare icon. The runtime's placeholder styles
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
			aspect-ratio: 16 / 9;
		}
	}

	/* The caption sits on the stage under the frame, on the frame's start edge in either layout. */
	.hero__caption {
		margin-block-start: var(--so-space-sm);
		max-width: 44em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.hero--frame-window) .hero__caption {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	:where(.hero--tone-stage.hero--frame-plain) .hero__caption {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	:where(.hero--tone-stage.hero--frame-window) .hero__caption {
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse.hero--frame-plain) .hero__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
	}

	/* On a phone the words and actions stay close, so the product arrives on the first screen: the actions share a row
	   while their labels fit, and take one each when they do not. */
	@media (max-width: 479.98px) {
		.hero {
			padding-block-start: var(--so-space-xl);
		}
		.hero__container {
			gap: var(--so-space-lg);
		}
		.hero__intro,
		.hero__copy {
			gap: var(--so-space-sm);
		}
		.hero__actions {
			align-items: stretch;
			align-self: stretch;
		}
		/* Centred, the copy would shrink to its widest line and the buttons with it. */
		:where(.hero--layout-centered) .hero__copy {
			justify-self: stretch;
		}
		:where(.hero__actions) :global(.hero__action) {
			flex: 1 1 auto;
		}
	}

	/* A picture of its own for phones, shown whole at its own proportions in place of the wide one. One taller than the
	   height limit is drawn smaller inside it, still whole, rather than cut at its foot. */
	@media (max-width: 767.98px) {
		:where(.hero__frame) :global(.hero__media--wide) {
			display: none;
		}
		:where(.hero__frame) :global(.hero__media--phone) {
			height: auto;
			max-height: 52rem;
			object-fit: contain;
			object-position: 50% 0%;
		}
	}
	@media (min-width: 768px) {
		:where(.hero__frame) :global(.hero__media--phone) {
			display: none;
		}
	}

	/* No picture: nothing descends from the stage, so the words keep a full section's room above and below. */
	.hero:where(.hero--bare) {
		padding-block: var(--so-space-section);
	}
</style>
