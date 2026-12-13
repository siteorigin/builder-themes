<script>
	/** Two pictures on the same trim. The native range moves a cut between them. With no
	 * script, in print and while editing, the pictures and their notes sit side by side. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The print test',
		heading = 'From drawing to paper',
		headingLevel = 'h2',
		lead = 'A mark at the same size on screen and on the bag. Look at the edge of the ink where it crosses the fold.',
		firstImage = null,
		firstLabel = 'Drawing',
		firstNote = 'One solid colour, with no outline.',
		secondImage = null,
		secondLabel = 'Printed bag',
		secondNote = 'The grain of the paper comes through.',
		start = 50,
		controlLabel = 'Compare the pictures',
		variant_layout = 'split',
		variant_tone = 'default',
		variant_shape = 'square',
		so_editing,
		so_text,
		so_o = undefined,
		so_eager = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const first = $derived(so_editing === true || has(firstImage));
	const second = $derived(so_editing === true || has(secondImage));
	const pair = $derived(first && second);
	const reveal = $derived(pair && so_editing !== true && variant_layout !== 'pair');
	const captions = $derived((first && (has(firstLabel) || has(firstNote))) || (second && (has(secondLabel) || has(secondNote))));
	const firstName = $derived(has(firstLabel) ? firstLabel : has(firstImage?.alt) ? firstImage.alt : '1');
	const secondName = $derived(has(secondLabel) ? secondLabel : has(secondImage?.alt) ? secondImage.alt : '2');
	const sizes = $derived(variant_layout === 'wide' || !intro ? '(min-width: 1280px) 1180px, 100vw' : '(min-width: 1024px) 66vw, 100vw');

	// The component never writes back to the starting position in the inspector.
	let position = $state(null);
	const cut = $derived(Math.max(0, Math.min(100, position ?? start)));
	const reset = $derived(start > 0 && start < 100 ? start : 50);
</script>

<section
	class={[
		'proof', 'so-section', `proof--tone-${variant_tone}`, `proof--layout-${variant_layout}`, `proof--shape-${variant_shape}`,
		reveal && 'proof--reveal', pair && 'proof--paired', intro && 'proof--intro', so_o?.root, className
	]}
	hidden={!intro && !first && !second && so_editing !== true}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['proof__inner', so_o?.container]}>
		{#if intro}
			<div class={['proof__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="proof__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['proof__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['proof__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if first || second}
			<figure class={['proof__work', so_o?.work]}>
				<div class={['proof__board', so_o?.board]} id={uid} style:--proof-cut={`${cut}%`}>
					{#if first}
						<div class="proof__frame proof__frame--first">
							<SoImage image={firstImage} eager={so_eager} {sizes} class={['proof__image', so_o?.first]} />
						</div>
					{/if}
					{#if second}
						<div class="proof__frame">
							<SoImage image={secondImage} eager={so_eager} {sizes} class={['proof__image', so_o?.second]} />
						</div>
					{/if}
					{#if reveal}
						<input
							class="proof__slider"
							type="range" min="0" max="100" step="1" value={cut}
							oninput={(event) => position = event.currentTarget.valueAsNumber}
							aria-label={has(controlLabel) ? controlLabel : `${firstName} / ${secondName}`}
							aria-valuetext={`${firstName} ${cut}%, ${secondName} ${100 - cut}%`}
						/>
						<div class="proof__blade" aria-hidden="true">
							<span class="proof__handle">↔</span>
						</div>
					{/if}
				</div>
				{#if captions}
					<figcaption class={['proof__notes', so_o?.notes]}>
						{#if first && (has(firstLabel) || has(firstNote))}
							<div class="proof__key">
								{#if has(firstLabel)}<p data-so-text={so_text?.('firstLabel')} class={['proof__label', so_o?.firstLabel]}>{firstLabel}</p>{/if}
								{#if has(firstNote)}<p data-so-text={so_text?.('firstNote')} class={['proof__note', so_o?.firstNote]}>{firstNote}</p>{/if}
								{#if reveal}
									<SoLink so_control appearance="plain" class="proof__choose" aria-label={firstName} aria-controls={uid}
										aria-pressed={cut === 100} onclick={() => position = cut === 100 ? reset : 100}>
										<span aria-hidden="true">01</span>
									</SoLink>
								{/if}
							</div>
						{/if}
						{#if second && (has(secondLabel) || has(secondNote))}
							<div class="proof__key proof__key--second">
								{#if has(secondLabel)}<p data-so-text={so_text?.('secondLabel')} class={['proof__label', so_o?.secondLabel]}>{secondLabel}</p>{/if}
								{#if has(secondNote)}<p data-so-text={so_text?.('secondNote')} class={['proof__note', so_o?.secondNote]}>{secondNote}</p>{/if}
								{#if reveal}
									<SoLink so_control appearance="plain" class="proof__choose" aria-label={secondName} aria-controls={uid}
										aria-pressed={cut === 0} onclick={() => position = cut === 0 ? reset : 0}>
										<span aria-hidden="true">02</span>
									</SoLink>
								{/if}
							</div>
						{/if}
					</figcaption>
				{/if}
			</figure>
		{/if}
	</div>
</section>

<style>
	.proof {
		--proof-ratio: 1;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.proof:where(.proof--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.proof:where(.proof--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.proof:where(.proof--tone-brand) {
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-field, var(--so-color-brand));
		--so-surface-ink-hover: var(--so-surface-ink);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: currentColor;
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}
	.proof:where(.proof--shape-print) {
		--proof-ratio: 2 / 3;
	}
	.proof:where(.proof--shape-wide) {
		--proof-ratio: 16 / 9;
	}
	.proof:where(.proof--shape-landscape) {
		--proof-ratio: 4 / 3;
	}
	.proof__inner {
		--proof-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.proof__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		max-width: 46rem;
		padding-block-start: var(--so-space-sm);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.proof__eyebrow,
	.proof__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.proof__heading {
		max-width: 15em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.proof__lead {
		max-width: 31em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.proof__work {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.proof__board,
	.proof__notes {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	.proof__board {
		position: relative;
		isolation: isolate;
	}
	:where(.proof--paired) .proof__board,
	:where(.proof--paired) .proof__notes {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}
	.proof__frame {
		min-width: 0;
		overflow: clip;
		aspect-ratio: var(--proof-ratio);
		background: var(--so-color-surface);
	}
	:where(.proof__frame) :global(.proof__image) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.proof__key {
		position: relative;
		min-width: 0;
		padding-block-start: var(--so-space-xs);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	:where(.proof--paired) .proof__key--second {
		grid-column: 2;
	}
	.proof__note {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.proof--tone-default, .proof--tone-muted) .proof__note,
	:where(.proof--tone-default, .proof--tone-muted) .proof__lead {
		color: var(--so-color-muted);
	}
	.proof__slider,
	.proof__blade,
	:where(.proof__key) :global(.proof__choose) {
		display: none;
	}

	/* Both full frames keep their crop. The slider changes only the visible part of the first one. */
	@media not print {
		:where(:global(.so-js) .proof--reveal) .proof__board {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(:global(.so-js) .proof--reveal) .proof__frame {
			grid-area: 1 / 1;
		}
		:where(:global(.so-js) .proof--reveal) .proof__frame--first {
			z-index: 1;
			clip-path: inset(0 calc(100% - var(--proof-cut)) 0 0);
		}
		:where(:global(.so-js) .proof--reveal) .proof__frame--first:where(:global([dir='rtl'] *)) {
			clip-path: inset(0 0 0 calc(100% - var(--proof-cut)));
		}
		:where(:global(.so-js) .proof--reveal) .proof__slider {
			display: block;
			position: absolute;
			inset: 0;
			z-index: 3;
			width: 100%;
			height: 100%;
			margin: 0;
			padding: 0;
			border: 0;
			opacity: 0;
			cursor: ew-resize;
			touch-action: pan-y;
		}
		:where(:global(.so-js) .proof--reveal .proof__slider:focus-visible) + .proof__blade {
			outline: 3px solid var(--so-surface-ink, var(--so-color-focus));
			outline-offset: var(--so-space-2xs);
		}
		:where(:global(.so-js) .proof--reveal) .proof__blade {
			display: block;
			position: absolute;
			inset: 0;
			z-index: 2;
			pointer-events: none;
		}
		.proof__blade::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: clamp(0px, var(--proof-cut) - 1px, 100% - 2px);
			width: 2px;
			background: var(--so-color-inverse);
			box-shadow: 0 0 0 1px var(--so-color-on-inverse);
		}
		.proof__handle {
			position: absolute;
			inset-block-start: calc(50% - 22px);
			inset-inline-start: clamp(0px, var(--proof-cut) - 22px, 100% - 44px);
			display: grid;
			place-items: center;
			width: 44px;
			height: 44px;
			background: var(--so-color-accent);
			color: var(--so-color-inverse);
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: 1;
		}
		:where(:global(.so-js) .proof--reveal) .proof__key {
			display: grid;
			grid-template-columns: auto minmax(0, 1fr);
			align-content: start;
			column-gap: var(--so-space-xs);
		}
		.proof__label,
		.proof__note {
			grid-column: 2;
		}
		:where(:global(.so-js) .proof__key) :global(.proof__choose) {
			display: flex;
			grid-area: 1 / 1 / span 2;
			align-self: start;
			justify-content: center;
			align-items: center;
			min-width: 44px;
			min-height: 44px;
			font: inherit;
			border: 1px solid currentColor;
			color: inherit;
			font-variant-numeric: tabular-nums;
		}
		:where(:global(.so-js) .proof__key) :global(.proof__choose)::before {
			content: '';
			position: absolute;
			inset: 0;
		}
		:where(:global(.so-js) .proof__key) :global(.proof__choose:where([aria-pressed='true'])) {
			background: var(--so-color-accent);
			color: var(--so-color-inverse);
			border-color: transparent;
		}
		@media (max-width: 479.98px) {
			:where(:global(.so-js) .proof--reveal) .proof__key {
				grid-template-columns: minmax(0, 1fr);
				row-gap: var(--so-space-xs);
			}
			.proof__label,
			.proof__note {
				grid-column: 1;
			}
			:where(:global(.so-js) .proof__key) :global(.proof__choose) {
				grid-area: 1 / 1;
				justify-self: start;
			}
		}
	}
	@media (min-width: 1024px) {
		:where(.proof--layout-split.proof--intro) .proof__inner {
			--proof-columns: max(2, var(--so-grid-columns));
			--proof-span: clamp(1, round(var(--proof-columns) * var(--proof-split) / 12, 1), var(--proof-columns) - 1);
			grid-template-columns: repeat(var(--proof-columns), minmax(0, 1fr));
			column-gap: min(var(--so-grid-gutter), 85% / var(--proof-columns));
		}
		:where(.proof--layout-split.proof--intro) .proof__intro {
			grid-column: 1 / span var(--proof-span);
			padding-inline-end: var(--so-space-md);
		}
		:where(.proof--layout-split.proof--intro) .proof__work {
			grid-column: calc(1 + var(--proof-span)) / -1;
			margin-block-start: var(--so-space-step, var(--so-space-xl));
		}
		:where(.proof--layout-wide, .proof--layout-pair) .proof__intro {
			align-self: start;
		}
	}
	@media (forced-colors: active) {
		.proof__blade::before {
			background: CanvasText;
		}
		.proof__handle {
			border: 2px solid CanvasText;
		}
	}
</style>
