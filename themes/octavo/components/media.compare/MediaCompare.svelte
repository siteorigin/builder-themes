<script>
	/**
	 * A pair of pictures with a shared trim. Both are ordinary figures on paper or
	 * without scripts. In Reveal, a native range uncovers the first picture from the
	 * reading edge. The native control also handles track clicks and touch.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow,
		heading,
		headingLevel = 'h2',
		lead,
		first,
		firstLabel = 'Before',
		firstCaption = '',
		firstGround,
		second,
		secondLabel = 'After',
		secondCaption = '',
		secondGround,
		imageShape = 'landscape',
		showWholeImages = true,
		start = 50,
		sliderLabel = 'Compare the pictures',
		showButtons = true,
		bothLabel = 'Both',
		actionLabel = '',
		actionLink = null,
		variant_layout = 'reveal',
		variant_scale = 'section',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_id = undefined,
		so_o = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const intro = $derived(has(heading) || has(eyebrow) || has(lead));
	const firstPage = $derived(has(first) || so_editing);
	const secondPage = $derived(has(second) || so_editing);
	const pair = $derived(firstPage && secondPage);
	const reveal = $derived(pair && variant_layout === 'reveal');
	const choices = $derived(reveal && showButtons && has(firstLabel) && has(secondLabel) && has(bothLabel));
	const longLabels = $derived(choices && (firstLabel.length > 16 || secondLabel.length > 16 || bothLabel.length > 10));
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const sizes = $derived(pair && !reveal ? '(min-width: 40rem) 50vw, 100vw' : '100vw');
	const initial = $derived(Number.isFinite(start) ? Math.max(0, Math.min(100, Math.round(start))) : 50);
	const centre = $derived(initial > 0 && initial < 100 ? initial : 50);
	let adjusted = $state(null);
	const position = $derived(so_editing ? initial : adjusted ?? initial);
	const before = $derived(firstLabel?.trim() || (!first?.decorative && first?.alt?.trim()) || '1');
	const after = $derived(secondLabel?.trim() || (!second?.decorative && second?.alt?.trim()) || '2');
	// WebKit and Chromium differ on horizontal keys for a range in RTL. Keep
	// the rule travelling with the arrow. Leave the other range keys alone.
	function moveRule(event) {
		if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
		event.preventDefault();
		const back = event.currentTarget.matches(':dir(rtl)') ? 'ArrowRight' : 'ArrowLeft';
		adjusted = Math.max(0, Math.min(100, position + (event.key === back ? -1 : 1)));
	}
</script>

{#if intro || firstPage || secondPage || action}
	<section
		class={['compare', 'so-section', 'compare--tone-' + variant_tone, 'compare--shape-' + imageShape,
			variant_scale === 'opening' && 'compare--opening',
			reveal && 'compare--reveal', pair && 'compare--paired', choices && 'compare--choices',
			longLabels && 'compare--long-labels',
			showWholeImages && 'compare--whole', so_o?.root, className]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['compare__inner', so_o?.container]}>
			{#if intro}
				<div class={['compare__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['compare__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if firstPage || secondPage}
				<div class={['compare__pair', so_o?.pair]} style:--compare-position={position + '%'}>
					{#if firstPage}
						<figure class="compare__side compare__side--first">
							<div class="compare__plate compare__plate--first" style:--compare-paper={firstGround}>
								<SoImage
									image={first} {sizes} eager={so_eager}
									aria-describedby={has(firstCaption) ? uid + '-first-caption' : undefined}
									class={['compare__image', so_o?.first]}
								/>
							</div>
							{#if has(firstLabel) || has(firstCaption)}
								<figcaption class="compare__note">
									{#if has(firstLabel)}<p data-so-text={so_text?.('firstLabel')} class={['compare__label', so_o?.label]}>{firstLabel}</p>{/if}
									{#if has(firstCaption)}<p id={uid + '-first-caption'} data-so-text={so_text?.('firstCaption')} class={['compare__caption', so_o?.caption]}>{firstCaption}</p>{/if}
								</figcaption>
							{/if}
						</figure>
					{/if}
					{#if secondPage}
						<figure class="compare__side compare__side--second">
							<div class="compare__plate compare__plate--second" style:--compare-paper={secondGround}>
								<SoImage
									image={second} {sizes} eager={so_eager}
									aria-describedby={has(secondCaption) ? uid + '-second-caption' : undefined}
									class={['compare__image', so_o?.second]}
								/>
							</div>
							{#if has(secondLabel) || has(secondCaption)}
								<figcaption class="compare__note">
									{#if has(secondLabel)}<p data-so-text={so_text?.('secondLabel')} class={['compare__label', so_o?.label]}>{secondLabel}</p>{/if}
									{#if has(secondCaption)}<p id={uid + '-second-caption'} data-so-text={so_text?.('secondCaption')} class={['compare__caption', so_o?.caption]}>{secondCaption}</p>{/if}
								</figcaption>
							{/if}
						</figure>
					{/if}
					{#if reveal}
						<div class="compare__move">
							<input
								id={uid + '-compare'}
								class="compare__slider"
								type="range" min="0" max="100" step="1"
								value={position}
								aria-label={sliderLabel?.trim() || heading?.trim() || before + ' / ' + after}
								aria-valuetext={before + ' ' + position + '% · ' + after + ' ' + (100 - position) + '%'}
								onkeydown={moveRule}
								oninput={(event) => adjusted = event.currentTarget.valueAsNumber}
							/>
							<span class="compare__rule" aria-hidden="true"></span>
							<span class="compare__grip" aria-hidden="true"></span>
						</div>
						{#if choices}
							<div class="compare__choices">
								<button type="button" class="compare__choice" aria-controls={uid + '-compare'}
									data-so-text={so_text?.('firstLabel')} aria-pressed={position === 100} onclick={() => adjusted = 100}>{firstLabel}</button>
								<button type="button" class="compare__choice" aria-controls={uid + '-compare'}
									data-so-text={so_text?.('bothLabel')} aria-pressed={position > 0 && position < 100} onclick={() => adjusted = centre}>{bothLabel}</button>
								<button type="button" class="compare__choice" aria-controls={uid + '-compare'}
									data-so-text={so_text?.('secondLabel')} aria-pressed={position === 0} onclick={() => adjusted = 0}>{secondLabel}</button>
							</div>
						{/if}
					{/if}
				</div>
			{/if}
			{#if action}
				<SoLink link={actionLink} data-so-text={so_text?.('actionLabel')} appearance="text" class={['compare__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.compare {
		--compare-ink: var(--so-color-brand);
		align-content: center;
		--compare-frame: 3 / 2;
		container: comparison / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.compare:where(.compare--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.compare:where(.compare--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--compare-ink: var(--so-color-accent);
	}
	.compare:where(.compare--shape-square) {
		--compare-frame: 1;
	}
	.compare:where(.compare--shape-portrait) {
		--compare-frame: 4 / 5;
	}
	.compare:where(.compare--shape-wide) {
		--compare-frame: 16 / 9;
	}
	.compare:where(.compare--shape-panorama) {
		--compare-frame: 7 / 3;
	}
	.compare__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.compare__intro,
	.compare__note {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs) var(--so-grid-gutter);
		align-content: start;
		margin: 0;
	}
	.compare__intro {
		border-block-start: 2px solid var(--compare-ink);
		padding-block-start: var(--so-space-sm);
		row-gap: var(--so-space-sm);
	}
	.compare__eyebrow,
	.compare__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		margin: 0;
		color: var(--compare-ink);
	}
	.compare__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		margin: 0;
		text-wrap: balance;
	}
	:where(.compare--opening) .compare__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.compare__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		margin: 0;
		max-inline-size: 42em;
	}
	.compare__caption {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		margin: 0;
		max-inline-size: 38em;
	}
	:where(.compare) :global(.compare__action) {
		justify-self: start;
		max-inline-size: 100%;
	}
	/* Two complete plates are the starting point. Fix the frame on their common
	 * container so a different crop or a single missing picture cannot move the rule. */
	.compare__pair {
		--compare-rule: 2;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-md) var(--so-grid-gutter);
	}
	.compare__side {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-sm);
		margin: 0;
	}
	.compare__plate {
		position: relative;
		aspect-ratio: var(--compare-frame);
		/* A see-through ink still needs an opaque page behind it. */
		background-color: var(--so-color-surface);
		background-image: linear-gradient(var(--compare-paper, transparent), var(--compare-paper, transparent));
		overflow: hidden;
	}
	:where(.compare__plate) :global(.compare__image) {
		position: absolute;
		inset: 0;
		display: block;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
	}
	:where(.compare--whole) :global(.compare__image) {
		object-fit: contain;
	}
	.compare__move,
	.compare__choices {
		display: none;
	}
	@container comparison (min-width: 40rem) {
		.compare__intro:where(:has(.compare__heading):has(.compare__lead)) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			align-items: end;
		}
		.compare__eyebrow {
			grid-column: 1 / -1;
		}
		:where(.compare--paired) .compare__pair {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	/* Superimpose only the pictures. Keep the notes in flow at every type size. */
	@media screen {
		:where(:global(.so-js) .compare--reveal) .compare__side {
			display: contents;
		}
		:where(:global(.so-js) .compare--reveal) .compare__plate {
			grid-area: 1 / 1 / 2 / -1;
		}
		:where(:global(.so-js) .compare--reveal) .compare__plate:where(.compare__plate--first) {
			z-index: 1;
			clip-path: inset(0 calc(100% - var(--compare-position)) 0 0);
		}
		:where(:global(.so-js) .compare--reveal) .compare__plate:where(.compare__plate--first:dir(rtl)) {
			clip-path: inset(0 0 0 calc(100% - var(--compare-position)));
		}
		:where(:global(.so-js)) .compare__move {
			--compare-size: 2.75rem;
			--compare-half: calc(var(--compare-size) / 2);
			--compare-line: calc(var(--compare-rule) * 1px);
			display: block;
			grid-area: 1 / 1 / 2 / -1;
			align-self: stretch;
			position: relative;
			z-index: 2;
		}
		:where(:global(.so-js)) .compare__choices {
			display: grid;
			grid-template-columns: minmax(0, 1fr) fit-content(32%) minmax(0, 1fr);
			gap: var(--so-space-xs);
			grid-area: 2 / 1 / 3 / -1;
		}
		:where(:global(.so-js) .compare--choices) .compare__note:where(:not(:has(.compare__caption))) {
			display: none;
		}
		:where(:global(.so-js) .compare--choices) .compare__label {
			display: none;
		}
		@container comparison (min-width: 40rem) {
			/* With buttons the two labels already stand on the correct sides of the rule. */
			:where(:global(.so-js) .compare--reveal .compare__side--second) .compare__note {
				grid-column: 2;
			}
		}
	}
	/* The range receives the whole gesture. Its native thumb stays narrow so
	 * clicks and drags reach the very edges. The visible grip stays inside. */
	.compare__slider {
		appearance: none;
		position: absolute;
		inset: 0;
		margin: 0;
		padding: 0;
		border: 0;
		inline-size: 100%;
		block-size: 100%;
		background: transparent;
		cursor: ew-resize;
		touch-action: pan-y;
		opacity: 0;
	}
	.compare__slider::-webkit-slider-thumb {
		appearance: none;
		inline-size: 1px;
		block-size: 100%;
	}
	.compare__slider::-moz-range-thumb {
		border: 0;
		inline-size: 1px;
		block-size: 100%;
	}
	.compare__rule,
	.compare__grip {
		position: absolute;
		pointer-events: none;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.compare__rule {
		inset-block: 0;
		inset-inline-start: clamp(0px, calc(var(--compare-position) - var(--compare-line)), calc(100% - 2 * var(--compare-line)));
		inline-size: calc(2 * var(--compare-line));
		border-inline-end: var(--compare-line) solid currentColor;
	}
	.compare__grip {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-xs);
		inset-block-start: calc(50% - var(--compare-half));
		inset-inline-start: clamp(0px, calc(var(--compare-position) - var(--compare-half)), calc(100% - var(--compare-size)));
		inline-size: var(--compare-size);
		block-size: var(--compare-size);
		border: 2px solid currentColor;
	}
	.compare__grip::before,
	.compare__grip::after {
		content: '';
		inline-size: 0.5rem;
		block-size: 0.5rem;
		border-block-start: 2px solid currentColor;
		border-inline-start: 2px solid currentColor;
		transform: rotate(-45deg);
	}
	.compare__grip::after {
		transform: rotate(135deg);
	}
	.compare__grip:where(:dir(rtl))::before {
		transform: rotate(45deg);
	}
	.compare__grip:where(:dir(rtl))::after {
		transform: rotate(-135deg);
	}
	.compare__move:where(:has(.compare__slider:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-xs);
	}
	:where(.compare__move:has(.compare__slider:focus-visible, .compare__slider:active)) .compare__grip {
		background-color: var(--so-color-text);
		color: var(--so-color-background);
	}
	.compare__choice {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		min-inline-size: 2.75rem;
		max-inline-size: 100%;
		min-block-size: 2.75rem;
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 0;
		border-block: 1px solid currentColor;
		border-radius: 0;
		color: inherit;
		background: transparent;
		text-align: center;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	.compare__choice:where([aria-pressed='true']) {
		color: var(--so-color-on-brand);
		background-color: var(--so-color-brand);
		border-color: transparent;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	:where(.compare--tone-inverse) .compare__choice:where([aria-pressed='true']) {
		color: var(--so-color-inverse);
		background-color: var(--so-color-on-inverse);
	}
	@media screen {
		@container comparison (width < 40rem) {
			/* At phone widths the notes follow one another. Use their reading
			 * order to keep the second caption distinct, even with no first one. */
			:where(:global(.so-js) .compare--choices) .compare__note {
				grid-template-columns: auto minmax(0, 1fr);
				column-gap: var(--so-space-sm);
			}
			:where(:global(.so-js) .compare--choices) .compare__note::before {
				content: '01';
				font-family: var(--so-text-eyebrow-family);
				font-size: var(--so-text-eyebrow-size);
				line-height: var(--so-text-eyebrow-line-height);
				font-weight: var(--so-text-eyebrow-weight);
				letter-spacing: var(--so-text-eyebrow-tracking);
				text-transform: var(--so-text-eyebrow-transform);
				color: var(--compare-ink);
				padding-block-start: var(--so-space-xs);
			}
			:where(:global(.so-js) .compare--choices .compare__side--second) .compare__note::before {
				content: '02';
			}
			:where(.compare--long-labels) .compare__choices {
				grid-template-columns: minmax(0, 1fr);
			}
		}
		@container comparison (width < 17rem) {
			.compare__choices {
				grid-template-columns: minmax(0, 1fr);
			}
		}
	}
	@media (hover: hover) {
		.compare__choice:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media (forced-colors: active) {
		.compare__choice:where([aria-pressed='true']) {
			outline: 2px solid Highlight;
			outline-offset: -4px;
		}
	}
	@media print {
		.compare__side {
			break-inside: avoid;
		}
	}
</style>
