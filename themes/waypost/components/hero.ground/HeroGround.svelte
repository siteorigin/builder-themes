<script>
	/**
	 * An opening whose title stands on the same ground the picture does: a dark section, and at its far side a picture
	 * that is plain and dark along its near edge, faded there so that no edge is seen. What is in the picture (a plan
	 * chalked on a quay, a table seen from above) seems to lie on the page. On a phone the title comes first and the
	 * plain part of the picture is left out, so that its subject takes the whole width.
	 * A plan, portrait or ordinary photograph can also be kept whole beside the words.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Lie down where your bed will be',
		headingLevel = 'h1',
		lead = '',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		image = { src: null, alt: '' },
		imageFit = 'fade',
		variant_tone = 'inverse',
		so_text,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const pictured = $derived(has(image));
	const primaryShown = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondaryShown = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const worded = $derived(has(heading) || has(lead) || primaryShown || secondaryShown || has(note));
	// Only crop a wide landscape prepared with space for the title. A single
	// picture or a portrait always keeps its edges. Never mirror a plan.
	const ratio = $derived(image?.width && image?.height ? image.width / image.height : 1.5);
	const fade = $derived(worded && pictured && imageFit === 'fade' && ratio >= 1.3 && ratio <= 1.9);
	/** A long title steps down a size, to stay clear of what is in the picture. */
	const long = $derived(String(heading ?? '').trim().length > 38);
</script>

{#if worded || pictured || so_editing}
	<section class={['ground', 'so-section', `ground--tone-${variant_tone}`, pictured && 'ground--pictured', worded && 'ground--worded', fade && 'ground--fade', so_o?.root, className]} id={so_id}>
		{#if worded}
			<div class={['ground__container', so_o?.container]}>
				<div class={['ground__words', so_o?.words]}>
					{#if has(heading)}
						<svelte:element this={headingLevel} class={['ground__heading', long && 'ground__heading--long', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p class={['ground__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
					{#if primaryShown || secondaryShown}
						<div class={['ground__actions', so_o?.actions]}>
							{#if primaryShown}<SoLink link={primaryLink} appearance="primary" class={['ground__action', so_o?.action]} data-so-text={so_text?.('primaryLabel')}>{primaryLabel}</SoLink>{/if}
							{#if secondaryShown}<SoLink link={secondaryLink} appearance={primaryShown ? 'text' : 'primary'} class={['ground__more', so_o?.secondaryAction]} data-so-text={so_text?.('secondaryLabel')}>{secondaryLabel}</SoLink>{/if}
						</div>
					{/if}
					{#if has(note)}<p class={['ground__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
				</div>
			</div>
		{/if}
		{#if pictured}
			<div class="ground__view">
				<SoImage {image} eager={so_eager} sizes={fade ? '(min-width: 1024px) 84vw, 144vw' : '(min-width: 1024px) 50vw, 100vw'} class={['ground__picture', so_o?.picture]} />
			</div>
		{/if}
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.ground {
		position: relative;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		overflow-x: clip;
		background: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-xl);
	}
	.ground:where(.ground--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.ground:where(.ground--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.ground:where(.ground--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.ground:where(.ground--fade) {
		padding-block-end: 0;
		row-gap: 0;
	}
	.ground__container {
		--ground-split: 5;
		box-sizing: border-box;
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.ground__words {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-md);
		min-inline-size: 0;
	}
	.ground__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.ground__heading:where(.ground__heading--long) {
		font-size: var(--so-text-h1-size);
	}
	.ground__lead {
		max-inline-size: 22em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.ground__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.ground__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	.ground__view {
		inline-size: min(100%, calc(var(--so-container-content) + 2 * var(--so-container-gutter)));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	:where(.ground__view) :global(.ground__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		max-block-size: 52rem;
		object-fit: contain;
	}
	/* The bare part of the prepared picture is on its physical left, in either language. */
	.ground__view:where(.ground--fade *) {
		inline-size: 144%;
		direction: ltr;
		margin-inline: -44% 0;
		padding-inline: 0;
		mask-image: linear-gradient(to bottom, transparent, black 8%);
	}
	:where(.ground--fade .ground__view) :global(.ground__picture) {
		aspect-ratio: 3 / 2;
		object-fit: cover;
		max-block-size: none;
	}
	@media (min-width: 1024px) {
		.ground {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			justify-content: normal;
			align-items: center;
		}
		.ground:where(.ground--fade, :not(.ground--pictured)) {
			padding-block: 0;
		}
		.ground__container {
			grid-area: 1 / 1;
			z-index: 1;
			padding-block: var(--so-space-2xl);
		}
		.ground__words:where(.ground--pictured *) {
			inline-size: calc(100% * var(--ground-split) / 12);
		}
		.ground__heading:where(.ground--pictured :not(.ground__heading--long)) {
			font-size: calc(var(--so-text-display-size) * 0.95);
		}
		.ground__view {
			grid-area: 1 / 1;
		}
		.ground__view:where(.ground--worded *) {
			justify-self: end;
			inline-size: min(50%, calc(var(--so-container-content) / 2));
			margin-inline: 0 max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
			padding-inline: 0;
		}
		/* Keep the colour solid behind the longest line of text. The cut-out
		   always stands to its right, even if the text reads right to left. */
		.ground__words:where(.ground--fade *:dir(rtl)) {
			margin-inline: auto 0;
		}
		.ground__view:where(.ground--fade *) {
			inline-size: min(84%, 78rem);
			margin-inline: auto 0;
			mask-image: linear-gradient(to right, transparent 30%, black 34%);
		}
	}
</style>
