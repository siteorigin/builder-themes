<script>
	/**
	 * One building and one home in it. The picture of the building fills a side of the opening from top to bottom, and a
	 * corner of it is cut away for the drawing of a single home, at a size that can be read, with its name and a link. The
	 * title and the action stand beside them on the page's ground. On a phone the title is first, then the building the
	 * width of the window with the drawing laid over its foot.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Homes by the water',
		headingLevel = 'h1',
		lead = '',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		caption = '',
		drawing = { src: null, alt: '' },
		drawingName = '',
		drawingText = '',
		drawingLinkLabel = '',
		drawingLink = null,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const pictured = $derived(has(image));
	const drawn = $derived(has(drawing));
	const primaryShown = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondaryShown = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const linked = $derived(has(drawingLinkLabel) && (has(drawingLink) || so_editing));
	const fullCaption = $derived(has(caption) && caption.length > 48);
	const worded = $derived(has(heading) || has(lead) || primaryShown || secondaryShown);
	const named = $derived(has(drawingName) || has(drawingText) || linked);
	const long = $derived(String(heading ?? '').trim().length > 38);
</script>

{#if worded || pictured || drawn || so_editing}
	<section class={['inset', 'so-section', `inset--tone-${variant_tone}`, pictured && 'inset--pictured', worded && 'inset--worded', drawn && 'inset--drawn', so_o?.root, className]} id={so_id}>
		<div class={['inset__inner', so_o?.container]}>
			{#if worded}
				<div class={['inset__words', so_o?.words]}>
					{#if has(heading)}
						<svelte:element this={headingLevel} class={['inset__heading', long && 'inset__heading--long', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p class={['inset__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
					{#if primaryShown || secondaryShown}
						<div class={['inset__actions', so_o?.actions]}>
							{#if primaryShown}<SoLink link={primaryLink} appearance="primary" class={['inset__action', so_o?.action]} data-so-text={so_text?.('primaryLabel')}>{primaryLabel}</SoLink>{/if}
							{#if secondaryShown}<SoLink link={secondaryLink} appearance={primaryShown ? 'text' : 'primary'} class={['inset__more', so_o?.secondaryAction]} data-so-text={so_text?.('secondaryLabel')}>{secondaryLabel}</SoLink>{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if pictured}
				<div class={['inset__view', so_o?.view]}>
					{#if has(caption)}
						<p class={['inset__caption', fullCaption && 'inset__caption--full', so_o?.caption]} data-so-text={so_text?.('caption')}>{caption}</p>
					{/if}
					<div class="inset__frame">
						<SoImage {image} eager={so_eager} sizes={worded ? '(min-width: 1024px) 60vw, 100vw' : '100vw'} class={['inset__picture', so_o?.picture]} />
					</div>
				</div>
			{/if}
			{#if drawn}
				<div class={['inset__home', so_o?.home]}>
					<SoImage image={drawing} eager={so_eager} sizes={pictured ? '(min-width: 1024px) 36vw, 74vw' : '(min-width: 1024px) 60vw, 100vw'} class={['inset__drawing', so_o?.drawing]} />
					{#if named}
						<div class={['inset__label', so_o?.label]}>
							{#if has(drawingName)}<p class={['inset__name', so_o?.drawingName]} data-so-text={so_text?.('drawingName')}>{drawingName}</p>{/if}
							{#if has(drawingText)}<p class={['inset__text', so_o?.drawingText]} data-so-text={so_text?.('drawingText')}>{drawingText}</p>{/if}
							{#if linked}<SoLink link={drawingLink} appearance="text" class={['inset__link', so_o?.drawingLink]} data-so-text={so_text?.('drawingLinkLabel')}>{drawingLinkLabel}</SoLink>{/if}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.inset {
		--inset-paper: var(--so-color-background);
		background: var(--inset-paper);
		color: var(--so-color-text);
		padding-block: var(--so-space-lg) var(--so-space-lg);
	}
	.inset:where(.inset--tone-muted) {
		--inset-paper: var(--so-color-surface-alt);
	}
	.inset:where(.inset--tone-inverse) {
		--inset-paper: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.inset__inner {
		--inset-split: 5;
		--inset-edge: max(var(--so-container-gutter), calc((100cqi - var(--so-container-content)) / 2));
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
	}
	.inset__words {
		display: grid;
		justify-items: start;
		align-content: start;
		row-gap: var(--so-space-md);
		min-inline-size: 0;
		padding-inline: var(--inset-edge);
	}
	.inset__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.inset__heading:where(.inset__heading--long) {
		font-size: var(--so-text-h1-size);
	}
	.inset__lead {
		max-inline-size: 24em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.inset__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	.inset__view {
		position: relative;
		display: flex;
		flex-direction: column;
		min-inline-size: 0;
	}
	.inset__frame {
		position: relative;
		flex: 1;
		overflow: clip;
	}
	:where(.inset__view) :global(.inset__picture) {
		display: block;
		inline-size: 100%;
		aspect-ratio: 1;
		object-fit: cover;
	}
	.inset__caption {
		position: absolute;
		inset-block-start: 0;
		inset-inline-end: 0;
		z-index: 1;
		max-inline-size: 100%;
		padding: var(--so-space-xs) var(--so-space-md);
		background: var(--inset-paper);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* A long credit gets its own line above the building, clear of the drawing. */
	.inset__caption:where(.inset__caption--full) {
		position: static;
	}
	/* The cut corner is the page's own ground, so the drawing is laid into the picture and not on top of it. */
	.inset__home {
		--inset-size: 31;
		min-inline-size: 0;
		display: grid;
		row-gap: var(--so-space-md);
		background: var(--inset-paper);
		padding-inline: var(--inset-edge);
	}
	:where(.inset__home) :global(.inset__drawing) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		max-block-size: 42rem;
		object-fit: contain;
	}
	:where(.inset--pictured .inset__home) :global(.inset__drawing) {
		max-block-size: clamp(15rem, 36vw, 34rem);
	}
	.inset__label {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-md);
	}
	.inset__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.inset__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.inset__label) :global(.inset__link) {
		min-block-size: 44px;
		min-inline-size: 44px;
	}
	@media (max-width: 1023.98px) {
		.inset__home:where(.inset--pictured *) {
			z-index: 1;
			inline-size: 74%;
			margin-block-start: -38%;
			padding-inline: var(--so-container-gutter) var(--so-space-md);
			padding-block-start: var(--so-space-md);
		}
	}
	@media (min-width: 600px) and (max-width: 1023.98px) {
		:where(.inset__view) :global(.inset__picture) {
			aspect-ratio: 3 / 2;
		}
		.inset__home:where(.inset--pictured *) {
			inline-size: 52%;
			margin-block-start: -32%;
		}
	}
	@media (min-width: 1024px) {
		.inset {
			padding-block: 0;
		}
		.inset__inner:where(.inset--worded:is(.inset--pictured, .inset--drawn) *) {
			grid-template-columns: minmax(0, calc(100% * var(--inset-split) / 12)) minmax(0, 1fr);
			row-gap: 0;
		}
		.inset__inner:where(.inset--pictured *) {
			min-block-size: clamp(38rem, 54vw, 56rem);
		}
		.inset__words {
			grid-area: 1 / 1;
			align-content: center;
			padding-block: var(--so-space-2xl);
			padding-inline: var(--inset-edge) var(--so-space-lg);
		}
		.inset__words:where(.inset:not(.inset--pictured, .inset--drawn) *) {
			padding-inline-end: var(--inset-edge);
		}
		.inset__heading:where(:not(.inset__heading--long)) {
			font-size: calc(var(--so-text-display-size) * 0.9);
		}
		.inset__view {
			grid-area: 1 / -2;
		}
		.inset__frame {
			min-block-size: 26rem;
		}
		:where(.inset__view) :global(.inset__picture) {
			position: absolute;
			inset: 0;
			block-size: 100%;
			aspect-ratio: auto;
		}
		.inset__home {
			grid-area: 1 / -2;
			align-self: center;
			z-index: 1;
			padding: var(--so-space-lg);
		}
		.inset__home:where(.inset:not(.inset--pictured) *) {
			padding-inline-end: var(--inset-edge);
		}
		.inset__home:where(.inset:not(.inset--worded, .inset--pictured) *) {
			justify-self: center;
			max-inline-size: var(--so-container-reading);
			padding-inline: var(--so-space-lg);
		}
		/* The near corner of the building, cut square for the one home. */
		.inset__home:where(.inset--pictured *) {
			align-self: end;
			justify-self: start;
			inline-size: min(100%, calc(var(--inset-size) * 1cqi), 34rem);
			padding-block-end: var(--so-space-md);
		}
	}
</style>
