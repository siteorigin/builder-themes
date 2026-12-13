<script>
	/** Give the two views the same crop. In print and before the slider mounts, show them side by side. */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The field overshirt',
		heading = 'Room for a layer',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Cut straight through the body to sit over a wool jumper. Wear it open or button it up to the chin.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		frameTitle = '',
		caption = '',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'plain',
		variant_view = 'single',
		secondImage = { src: null, alt: '' },
		firstLabel = '',
		secondLabel = '',
		compareLabel = 'Compare pictures',
		shape = 'wide',
		wholePicture = false,
		mat = 'var(--so-color-surface-alt)',
		so_px = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasTitle = $derived(has(eyebrow) || has(heading));
	const primary = $derived(has(primaryLabel) && has(primaryLink));
	const secondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(primary || secondary);
	const hasCopy = $derived(has(lead) || hasActions);

	const paired = $derived(variant_view !== 'single' && has(image) && has(secondImage));
	const onlySecond = $derived(variant_view !== 'single' && !has(image) && has(secondImage));
	const labels = $derived(paired && (has(firstLabel) || has(secondLabel)));
	let mounted = $state(false);
	let position = $state(50);
	const sliding = $derived(mounted && paired && variant_view === 'compare');
	const portion = $derived(has(firstLabel) && has(secondLabel)
		? [firstLabel, position + '%', secondLabel, (100 - position) + '%'].join(' ')
		: position + '%');

	onMount(() => { mounted = true; });
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		!has(image) && !onlySecond && 'hero--no-picture',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__inner', so_o?.container]}>
		{#if hasTitle || hasCopy}
			<div class={['hero__intro', so_o?.content]}>
				{#if hasTitle}
					<div class={['hero__title', so_o?.title]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element
								data-so-text={so_text?.('heading')}
								this={headingLevel}
								class={['hero__heading', so_o?.heading]}
								data-appear={headingEntrance === 'words' ? 'words' : undefined}
							>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if hasCopy}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]}>
								{#if primary}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if secondary}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		<figure class={['hero__figure', `hero__figure--${shape}`, paired && variant_view === 'pair' && 'hero__figure--pair', so_o?.figure]}>
			<div class={['hero__frame', so_o?.frame]}>
				{#if variant_frame === 'window'}
					<div class={['hero__chrome', so_o?.chrome]}>
						<span class="hero__dots" aria-hidden="true">
							<span class="hero__dot"></span>
							<span class="hero__dot"></span>
							<span class="hero__dot"></span>
						</span>
						{#if has(frameTitle)}<span data-so-text={so_text?.('frameTitle')} class={['hero__frame-title', so_o?.frameTitle]}>{frameTitle}</span>{/if}
					</div>
				{/if}
				<div
					class={['hero__stage', paired && 'hero__stage--paired', paired && variant_view === 'compare' && 'hero__stage--compare', sliding && 'hero__stage--sliding', so_o?.stage]}
					style:--preview-mat={wholePicture ? mat : undefined}
					style:--preview-fit={wholePicture ? 'contain' : undefined}
					style:--preview-cut={sliding ? position + '%' : undefined}
				>
					{#if !onlySecond}
						<div class="hero__panel hero__panel--first">
							<SoImage {image} frame={so_px?.media} eager={so_eager} sizes="(min-width: 80rem) 76rem, 100vw" class={['hero__media', so_o?.media]} />
						</div>
					{/if}
					{#if paired || onlySecond}
						<div class="hero__panel">
							<SoImage image={secondImage} frame={so_px?.second} eager={so_eager && onlySecond} sizes="auto, (min-width: 80rem) 76rem, 100vw" class={['hero__media', so_o?.second]} />
						</div>
					{/if}
					{#if sliding}
						<input
							type="range" class="hero__range" min="0" max="100" step="1" bind:value={position}
							aria-label={has(compareLabel) ? compareLabel : 'Compare pictures'} aria-valuetext={portion}
						/>
						<span class="hero__handle" aria-hidden="true"><span class="hero__grip"></span></span>
					{/if}
				</div>
			</div>
			{#if labels}
				<div class={['hero__labels', so_o?.labels]}>
					{#if has(firstLabel)}<span data-so-text={so_text?.('firstLabel')} class="hero__label">{firstLabel}</span>{/if}
					{#if has(secondLabel)}<span data-so-text={so_text?.('secondLabel')} class="hero__label hero__label--end">{secondLabel}</span>{/if}
				</div>
			{/if}
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	</div>
</section>

<style>
	.hero {
		container: preview / inline-size;
		padding-block: var(--so-space-2xl);
		overflow-wrap: anywhere;
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The introduction over the picture, a column on a phone, where a column span means
	   nothing. Its row gap spaces them stacked at every size; from tablet up its column gap is the site grid's gutter. */
	.hero__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Introduction part: the title over the copy on a phone, side by side from desktop up (a grid gutter apart,
	   so its row gap is the one to change); as wide as its place, whatever the container aligns, until a maximum width
	   narrows it, centred in the centred layout. Its split is how many of twelve columns the title takes beside the
	   copy from desktop up: the owner drags it between the two. */
	.hero__intro {
		--hero-split: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		width: 100%;
	}
	:where(.hero--layout-centered) .hero__intro {
		margin-inline: auto;
	}

	.hero__title {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
	}
	.hero__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
	}
	:where(.hero--layout-centered) .hero__title,
	:where(.hero--layout-centered) .hero__copy {
		align-items: center;
		margin-inline: auto;
		text-align: center;
	}

	.hero__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}

	.hero__heading {
		max-width: 15em;
		text-wrap: balance;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:where(.hero--layout-centered) .hero__heading {
		margin-inline: auto;
	}

	.hero__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--layout-centered) .hero__lead {
		margin-inline: auto;
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.9;
	}

	/* Stacked full width on a phone; from tablet up, a row. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
	}
	:where(.hero--layout-centered) .hero__actions {
		justify-content: center;
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
		max-width: 100%;
		white-space: normal;
	}

	.hero__figure {
		--preview-ratio: 16 / 10;
		--preview-pair: 32 / 10;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
		margin-inline: auto;
	}
	.hero__figure:where(.hero__figure--square) {
		--preview-ratio: 1;
		--preview-pair: 2;
		max-width: 44rem;
	}
	.hero__figure:where(.hero__figure--tall) {
		--preview-ratio: 4 / 5;
		--preview-pair: 8 / 5;
		max-width: 36rem;
	}
	.hero__figure:where(.hero__figure--pair) {
		max-width: none;
	}
	.hero__frame {
		overflow: hidden;
	}
	:where(.hero--frame-window) .hero__frame {
		border: 1px solid currentColor;
		border-radius: var(--so-radius-lg);
	}
	.hero__chrome {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-sm);
		min-height: 2.75rem;
		padding: var(--so-space-xs) var(--so-space-sm);
		border-block-end: 1px solid currentColor;
	}
	.hero__dots {
		display: flex;
		gap: var(--so-space-xs);
	}
	.hero__dot {
		width: 0.5rem;
		aspect-ratio: 1;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-pill);
	}
	.hero__frame-title,
	.hero__labels {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.hero__labels {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xs);
	}
	.hero__label--end {
		grid-column: 2;
		text-align: end;
	}

	/* A shared frame keeps crops in register even with differently sized source files. */
	.hero__stage {
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: minmax(0, 1fr);
		aspect-ratio: var(--preview-ratio);
		min-height: 3rem;
	}
	.hero__stage:where(.hero__stage--paired) {
		grid-template-columns: repeat(2, minmax(0, 1fr));
		aspect-ratio: var(--preview-pair);
	}
	.hero__panel {
		position: relative;
		overflow: hidden;
		background: var(--preview-mat, var(--so-color-picture-mat, var(--so-color-surface-alt)));
	}
	:where(.hero__panel) :global(.hero__media) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: var(--preview-fit, cover);
	}
	/* Reserve the slider’s final height as the page loads. */
	@media screen and (scripting: enabled) {
		.hero__stage:where(.hero__stage--compare) {
			aspect-ratio: var(--preview-ratio);
		}
	}
	@media screen {
		.hero__stage:where(.hero__stage--sliding) {
			aspect-ratio: var(--preview-ratio);
		}
		:where(.hero__stage--sliding) .hero__panel {
			grid-column: 1 / -1;
			grid-row: 1;
		}
		:where(.hero__stage--sliding) .hero__panel--first {
			z-index: 1;
			clip-path: inset(0 calc(100% - var(--preview-cut)) 0 0);
		}
		:where(.hero__stage--sliding:dir(rtl)) .hero__panel--first {
			clip-path: inset(0 0 0 calc(100% - var(--preview-cut)));
		}
	}
	/* The whole picture accepts a tap or drag. The visible handle stays inside, even at either limit. */
	.hero__range {
		position: absolute;
		inset: 0;
		z-index: 3;
		width: 100%;
		height: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		cursor: ew-resize;
		touch-action: pan-y;
		opacity: 0;
	}
	.hero__handle {
		position: absolute;
		inset: 0;
		z-index: 2;
		pointer-events: none;
	}
	.hero__handle::before,
	.hero__grip {
		content: '';
		position: absolute;
		background-color: var(--so-color-background);
	}
	.hero__handle::before {
		inset-block: 0;
		inset-inline-start: calc(var(--preview-cut) - 2px);
		width: 4px;
		border-inline: 1px solid var(--so-color-text);
	}
	.hero__grip {
		inset-block-start: 50%;
		inset-inline-start: clamp(0px, var(--preview-cut) - 1.375rem, 100% - 2.75rem);
		width: 2.75rem;
		height: 2.75rem;
		transform: translateY(-50%);
		border-radius: var(--so-radius-pill);
		border: 1px solid var(--so-color-text);
		display: flex;
		justify-content: center;
		align-items: center;
		color: var(--so-color-text);
	}
	.hero__grip::before,
	.hero__grip::after {
		content: '';
		width: 0.5rem;
		aspect-ratio: 1;
		border-block-start: 2px solid currentColor;
		border-inline-start: 2px solid currentColor;
		transform: rotate(-45deg);
	}
	.hero__grip::after {
		transform: rotate(135deg);
	}
	.hero__grip:where(:dir(rtl))::before {
		transform: rotate(45deg);
	}
	.hero__grip:where(:dir(rtl))::after {
		transform: rotate(-135deg);
	}
	:where(.hero__range:focus-visible) + :where(.hero__handle) .hero__grip {
		outline: 3px solid var(--so-color-background);
		outline-offset: 3px;
		box-shadow: 0 0 0 3px var(--so-color-text);
	}
	@media print {
		.hero__handle,
		.hero__range {
			display: none;
		}
	}

	.hero__caption {
		flex: none;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__caption {
		color: var(--so-color-on-inverse);
	}

	/* From tablet up the introduction and the picture sit on the site's grid, each across all of it and on a row of
	   its own until desktop, so a span chosen for either lands on the same columns as the sections around it and they
	   still stack. */
	@container preview (min-width: 42rem) {
		.hero__inner {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.hero__intro {
			grid-row: 1;
			grid-column: 1 / -1;
		}
		.hero__figure {
			grid-row: 2;
			grid-column: 1 / -1;
		}
		.hero__figure:where(:only-child) {
			grid-row: 1;
		}
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			width: fit-content;
		}
		:where(.hero--layout-centered) .hero__intro {
			justify-content: center;
		}
	}

	/* From desktop the introduction lays out on the site's columns too: the title's share of twelve scaled to the
	   site's column count and rounded, never all of it, and the copy across the rest (seven and five by default), both
	   resting on the same line. Centred, or with only one of them, it takes the whole width. */
	@container preview (min-width: 60rem) {
		.hero__inner {
			row-gap: var(--so-space-xl);
		}
		.hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			align-items: end;
			column-gap: var(--so-grid-gutter);
		}
		.hero__title {
			grid-column: 1 / var(--hero-line);
		}
		.hero__copy {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-centered) .hero__title,
		:where(.hero--layout-centered) .hero__copy,
		.hero__title:where(:only-child),
		.hero__copy:where(:only-child) {
			grid-column: 1 / -1;
		}
	}

	/* No picture yet: in the editor the frame stays, to be filled; on the published site the band is the introduction
	   alone, its heading and copy at their own measures, and no empty window. */
	:global(:where(html:not([data-so-editing]))) :where(.hero--no-picture) .hero__figure {
		display: none;
	}
	/* With neither an introduction nor a picture there is nothing to show, so the published page has no empty band. */
	:global(:where(html:not([data-so-editing]))) .hero:where(.hero--no-picture:not(:has(.hero__intro))) {
		display: none;
	}
</style>
