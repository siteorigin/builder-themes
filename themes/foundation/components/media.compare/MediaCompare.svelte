<script>
	/**
	 * Two complete views in reading order. On a screen with scripting, a native range
	 * reveals the first over the second, in the reader’s direction. Printing, removing
	 * either picture or turning off scripts leaves both notes with their own pictures.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'The kitchen',
		heading = 'A clear way through',
		headingLevel = 'h2',
		lead = 'We tried the same table in two positions before choosing where to put the lights.',
		firstImage = { src: null, alt: '' },
		firstLabel = 'Before',
		firstCaption = 'The table blocks the way from the back door to the sink.',
		secondImage = { src: null, alt: '' },
		secondLabel = 'After',
		secondCaption = 'Turn the table and the chairs slide clear of the doorway.',
		shape = 'landscape',
		startPosition = 50,
		dividerColor = 'var(--so-color-accent)',
		sliderLabel = 'Show more of the first picture',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const text = visitorText();
	const first = $derived(has(firstImage) || has(firstLabel) || has(firstCaption));
	const second = $derived(has(secondImage) || has(secondLabel) || has(secondCaption));
	const reveal = $derived((variant_layout === 'default' || variant_layout === 'split') && has(firstImage) && has(secondImage));
	let position = $derived(Math.min(100, Math.max(0, startPosition)));
</script>

<section class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--layout-${variant_layout}`, `compare--shape-${shape}`, headingLevel === 'h1' && 'compare--opening', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['compare__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['compare__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="compare__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if first || second || so_editing}
			<div class={['compare__pair', so_o?.pair]} data-reveal={reveal || undefined} style:--compare-position={position + '%'}>
				{#if first || so_editing}
					<div class="compare__item">
						{#if has(firstImage) || so_editing}
							<div class={['compare__frame', 'compare__frame--first', so_o?.frame]}>
								<SoImage image={firstImage} eager={so_eager} sizes="auto, 100vw" class={['compare__picture', so_o?.firstImage]} />
							</div>
						{/if}
						{#if has(firstLabel) || has(firstCaption)}
							<div class="compare__note compare__note--first">
								{#if has(firstLabel)}<p class={['compare__label', so_o?.firstLabel]} data-so-text={so_text?.('firstLabel')}>{firstLabel}</p>{/if}
								{#if has(firstCaption)}<p class={['compare__caption', so_o?.firstCaption]} data-so-text={so_text?.('firstCaption')}>{firstCaption}</p>{/if}
							</div>
						{/if}
					</div>
				{/if}
				{#if second || so_editing}
					<div class="compare__item">
						{#if has(secondImage) || so_editing}
							<div class={['compare__frame', 'compare__frame--second', so_o?.frame]}>
								<SoImage image={secondImage} eager={so_eager} sizes="auto, 100vw" class={['compare__picture', so_o?.secondImage]} />
							</div>
						{/if}
						{#if has(secondLabel) || has(secondCaption)}
							<div class="compare__note compare__note--second">
								{#if has(secondLabel)}<p class={['compare__label', so_o?.secondLabel]} data-so-text={so_text?.('secondLabel')}>{secondLabel}</p>{/if}
								{#if has(secondCaption)}<p class={['compare__caption', so_o?.secondCaption]} data-so-text={so_text?.('secondCaption')}>{secondCaption}</p>{/if}
							</div>
						{/if}
					</div>
				{/if}
				{#if reveal}
					<div class="compare__slider" style:--compare-color={dividerColor}>
						<span class="compare__seam" aria-hidden="true"></span>
						<span class="compare__handle" aria-hidden="true">
							<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
								<path d="M8 7l-5 5 5 5m8-10 5 5-5 5" />
							</svg>
						</span>
						<input
							class="compare__range"
							type="range"
							aria-label={has(sliderLabel) ? sliderLabel : text().imagePrevious}
							min="0"
							max="100"
							step="1"
							aria-valuetext={position + '%'}
							value={position}
							oninput={(event) => (position = event.currentTarget.valueAsNumber)}
						/>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.compare {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	/* Opening a page, it stands as far under the header as every page does. */
	.compare:where(.compare--opening) {
		padding-block-start: var(--so-space-hero, clamp(2rem, 1rem + 3.9vw, 4.25rem));
	}

	.compare:where(.compare--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.compare:where(.compare--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.compare:where(:not(:has(.compare__intro, .compare__pair))) {
		display: none;
	}
	.compare__inner {
		--compare-share: 6;
		container: comparison / inline-size;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.compare__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.compare__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.compare--tone-inverse) .compare__eyebrow {
		color: var(--so-color-accent);
	}
	.compare__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.compare__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.compare__lead {
		max-width: 36em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__lead {
		color: var(--so-color-on-inverse);
	}
	.compare__pair {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl);
	}
	@container comparison (min-width: 36rem) {
		:where(.compare--layout-default, .compare--layout-split, .compare--layout-pair) .compare__pair:where(:has(.compare__item + .compare__item)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* Use the space the section actually has. Leave the original pair at full
	   width when there is no introduction, including on a page without images. */
	:where(.compare--layout-split) .compare__inner:where(:has(> .compare__intro + .compare__pair)) {
		--compare-columns: max(2, var(--so-grid-columns));
		--compare-span: round(max(1, min(var(--compare-columns) - 1, var(--compare-columns) * var(--compare-share) / 12)), 1);
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		align-items: center;
	}
	@container comparison (min-width: 52rem) {
		:where(.compare--layout-split) .compare__intro:where(:has(+ .compare__pair)) {
			grid-column: 1 / span var(--compare-span);
			max-width: none;
			padding-inline-end: var(--so-space-xl);
		}
		:where(.compare--layout-split .compare__intro) + .compare__pair {
			grid-column: calc(1 + var(--compare-span)) / span calc(var(--compare-columns) - var(--compare-span));
		}
	}
	.compare__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	.compare__frame {
		aspect-ratio: 3 / 2;
		overflow: clip;
		border-radius: var(--so-radius-picture, var(--so-radius-lg));
		background: var(--so-color-mat-soft, var(--so-color-surface-alt));
	}
	:where(.compare--shape-square) .compare__frame {
		aspect-ratio: 1;
	}
	:where(.compare--shape-wide) .compare__frame {
		aspect-ratio: 16 / 9;
	}
	:where(.compare--shape-portrait) .compare__frame {
		aspect-ratio: 4 / 5;
	}
	:where(.compare__frame) :global(.compare__picture) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.compare__note {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xs);
		max-width: 54ch;
	}
	.compare__note:where(:only-child) {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.compare__label {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.compare__caption {
		color: var(--so-color-muted);
	}
	:where(.compare--tone-inverse) .compare__caption {
		color: var(--so-color-on-inverse);
	}
	.compare__slider {
		display: none;
	}

	/* Without a working range, two separate views. Both frames have the same
	   shape so a move changes only the clipping edge, never the crop. */
	@media screen {
		:where(:global(.so-js)) .compare__pair:where([data-reveal]) {
			position: relative;
			isolation: isolate;
			row-gap: var(--so-space-md);
		}
		:where(:global(.so-js) .compare__pair[data-reveal]) .compare__item {
			display: contents;
		}
		:where(:global(.so-js) .compare__pair[data-reveal]) .compare__frame {
			grid-area: 1 / 1 / 2 / -1;
			width: 100%;
		}
		:where(:global(.so-js) .compare__pair[data-reveal]) .compare__frame--first {
			z-index: 1;
			clip-path: inset(0 calc(100% - var(--compare-position)) 0 0);
		}
		:where(:global(.so-js) .compare__pair[data-reveal]) .compare__frame--first:where(:dir(rtl)) {
			clip-path: inset(0 0 0 calc(100% - var(--compare-position)));
		}
		:where(:global(.so-js)) .compare__slider {
			display: block;
			position: relative;
			grid-area: 1 / 1 / 2 / -1;
			align-self: stretch;
			z-index: 2;
		}
		@container comparison (min-width: 36rem) {
			:where(:global(.so-js) .compare__pair[data-reveal]) .compare__note--second {
				grid-column: 2;
			}
		}
	}
	.compare__range {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: ew-resize;
		touch-action: pan-y pinch-zoom;
	}
	/* The line and its handle are one control, with the same thin outline. */
	.compare__seam {
		position: absolute;
		inset-block: 0;
		inset-inline-start: clamp(2px, var(--compare-position), 100% - 2px);
		width: 4px;
		margin-inline-start: -2px;
		background: var(--compare-color);
		border-inline: 1px solid var(--so-color-text);
	}
	.compare__handle {
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: clamp(24px, var(--compare-position), 100% - 24px);
		display: grid;
		place-content: center;
		width: 44px;
		height: 44px;
		translate: -50% -50%;
		border-radius: var(--so-radius-pill);
		background: var(--so-color-background);
		color: var(--so-color-text);
		border: 1px solid currentColor;
		box-shadow: var(--so-shadow-sm);
	}
	.compare__handle:where(:dir(rtl)) {
		translate: 50% -50%;
	}
	:where(.compare__slider:has(:focus-visible)) .compare__handle {
		outline: 3px solid var(--so-color-text);
		outline-offset: 3px;
		box-shadow: 0 0 0 8px var(--so-color-background);
	}
	@media (forced-colors: active) {
		:where(.compare__slider:has(:focus-visible)) .compare__handle {
			outline-color: Highlight;
		}
	}
</style>
