<script>
	/** Before and after, plain. A native slider compares two pictures. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Compare the options',
		headingLevel = 'h2',
		lead = '',
		firstImage = { src: null, alt: '' },
		firstLabel = 'Before',
		firstCaption = 'Describe the first option.',
		secondImage = { src: null, alt: '' },
		secondLabel = 'After',
		secondCaption = 'Describe the second option.',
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

<section class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--layout-${variant_layout}`, `compare--shape-${shape}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
					<input
						class="compare__range"
						style:accent-color={dividerColor}
						type="range"
						aria-label={has(sliderLabel) ? sliderLabel : text().imagePrevious}
						min="0"
						max="100"
						step="1"
						aria-valuetext={position + '%'}
						value={position}
						oninput={(event) => (position = event.currentTarget.valueAsNumber)}
					/>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	:where(.compare__inner) {
		--compare-share: 6;
	}
	:where(.compare--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.compare--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.compare--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Only the behaviour of the divider. Outside the comparison each picture
	   and its note stay together, in document order. */
	@media (min-width: 768px) {
		:where(.compare--layout-split .compare__inner:has(> .compare__intro + .compare__pair)) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		:where(.compare__inner > .compare__intro) {
			grid-column: span var(--compare-share);
			min-width: 0;
		}
		:where(.compare__inner > .compare__pair) {
			grid-column: span calc(12 - var(--compare-share));
			min-width: 0;
		}
	}
	:where(.compare__range) {
		display: none;
	}
	@media screen {
		:global(:where(.so-js)) :where(.compare__pair[data-reveal]) {
			display: grid;
		}
		:global(:where(.so-js)) :where(.compare__pair[data-reveal] .compare__item) {
			display: contents;
		}
		:global(:where(.so-js)) :where(.compare__pair[data-reveal] .compare__frame) {
			grid-area: 1 / 1;
		}
		:global(:where(.so-js)) :where(.compare__pair[data-reveal] .compare__frame--first) {
			z-index: 1;
			clip-path: inset(0 calc(100% - var(--compare-position)) 0 0);
		}
		:global(:where(.so-js)) :where(.compare__pair[data-reveal] .compare__frame--first:dir(rtl)) {
			clip-path: inset(0 0 0 calc(100% - var(--compare-position)));
		}
		:global(:where(.so-js)) :where(.compare__range) {
			display: block;
		}
	}
</style>
