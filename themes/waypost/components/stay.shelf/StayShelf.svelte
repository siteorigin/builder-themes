<script>
	/**
	 * What to pack, said as one plain instruction beside a drawing of the things to bring, and under it, running the whole
	 * width of the window, the shelf of things that are already there. Both pictures are cut out on nothing, so they stand
	 * on the section's own ground. On a phone the shelf is too long to read, so it is put up in two halves, one over
	 * the other.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Bring beach towels',
		headingLevel = 'h1',
		lead = 'The rest is here.',
		image = { src: null, alt: '' },
		shelf = { src: null, alt: '' },
		so_text,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const worded = $derived(has(heading) || has(lead));
</script>

{#if worded || has(image) || has(shelf)}
	<section class={['shelf', !has(shelf) && 'shelf--bare', 'so-section', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		{#if worded || has(image)}
			<div class={['shelf__inner', worded && has(image) && 'shelf__inner--both', so_o?.container]}>
				{#if worded}
					<div class={['shelf__words', so_o?.words]}>
						{#if has(heading)}
							<svelte:element this={headingLevel} class={['shelf__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p class={['shelf__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
					</div>
				{/if}
				{#if has(image)}
					<div class={['shelf__bring', so_o?.bring]}>
						<SoImage {image} eager={so_eager} sizes="(min-width: 768px) 46vw, 100vw" class={['shelf__picture', so_o?.picture]} />
					</div>
				{/if}
			</div>
		{/if}
		{#if has(shelf)}
			<div class={['shelf__boards', so_o?.boards]}>
				<div class="shelf__board"><SoImage image={shelf} eager={so_eager} sizes="(min-width: 768px) 100vw, 200vw" class={['shelf__run', so_o?.run]} /></div>
				<div class="shelf__board shelf__board--second" aria-hidden="true"><SoImage image={{ ...shelf, alt: '' }} sizes="200vw" class="shelf__run" /></div>
			</div>
		{/if}
	</section>
{/if}

<style>
	.shelf {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		row-gap: var(--so-space-xl);
		padding-block: var(--so-space-xl) 0;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.shelf:where(.shelf--bare) {
		padding-block-end: var(--so-space-xl);
	}
	.shelf__inner {
		--shelf-split: 6;
		--shelf-gap: var(--so-space-xl);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg) var(--shelf-gap);
		inline-size: calc(100% - 2 * var(--so-container-gutter));
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.shelf__words {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-md);
		min-inline-size: 0;
	}
	.shelf__heading {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 1.15);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.shelf__lead {
		max-inline-size: 28em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.shelf__bring {
		min-inline-size: 0;
	}
	:where(.shelf) :global(.shelf__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
	}

	/* Two boards on a phone, each showing half the shelf at twice the size; one from a tablet, running to both edges. */
	.shelf__boards {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
	}
	.shelf__board {
		overflow: clip;
		direction: ltr;
	}
	:where(.shelf) :global(.shelf__run) {
		display: block;
		inline-size: 200%;
		max-inline-size: none;
		block-size: auto;
	}
	:where(.shelf__board--second) :global(.shelf__run) {
		margin-inline-start: -100%;
	}

	@media (min-width: 768px) {
		.shelf {
			row-gap: var(--so-space-2xl);
			padding-block-start: var(--so-space-2xl);
		}
		.shelf__inner:where(.shelf__inner--both) {
			grid-template-columns: minmax(0, calc((100% - var(--shelf-gap)) * var(--shelf-split) / 12)) minmax(0, 1fr);
			align-items: end;
		}
		.shelf__board:where(.shelf__board--second) {
			display: none;
		}
		:where(.shelf__board) :global(.shelf__run) {
			inline-size: 100%;
		}
	}
	@media print {
		.shelf__board:where(.shelf__board--second) {
			display: none;
		}
		:where(.shelf__board) :global(.shelf__run) {
			inline-size: 100%;
		}
	}
</style>
