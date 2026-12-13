<script>
	/**
	 * An opening whose title stands on the same ground the picture does: a dark section, and at its far side a picture
	 * that is plain and dark along its near edge, faded there so that no edge is seen. What is in the picture (a plan
	 * chalked on a quay, a table seen from above) seems to lie on the page. On a phone the title comes first and the
	 * plain part of the picture is left out, so that its subject takes the whole width.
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
		so_text,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const pictured = $derived(has(image));
	const primaryShown = $derived(has(primaryLabel) && has(primaryLink));
	const secondaryShown = $derived(has(secondaryLabel) && has(secondaryLink));
	const worded = $derived(has(heading) || has(lead) || primaryShown || secondaryShown || has(note));
	/** A long title steps down a size, to stay clear of what is in the picture. */
	const long = $derived(String(heading ?? '').trim().length > 38);
</script>

{#if worded || pictured}
	<section class={['ground', 'so-section', pictured && 'ground--pictured', so_o?.root, className]} id={so_id}>
		{#if pictured}
			<div class="ground__view">
				<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 84vw, 150vw" class={['ground__picture', so_o?.picture]} />
			</div>
		{/if}
		{#if worded}
			<div class={['ground__container', so_o?.container]}>
				<div class={['ground__words', so_o?.words]}>
					{#if has(heading)}
						<svelte:element this={headingLevel} class={['ground__heading', long && 'ground__heading--long', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p class={['ground__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
					{#if primaryShown || secondaryShown}
						<div class={['ground__actions', so_o?.actions]}>
							{#if primaryShown}<SoLink link={primaryLink} appearance="light" class={['ground__action', so_o?.action]} data-so-text={so_text?.('primaryLabel')}>{primaryLabel}</SoLink>{/if}
							{#if secondaryShown}<SoLink link={secondaryLink} appearance={primaryShown ? 'text' : 'light'} class={['ground__more', so_o?.secondaryAction]} data-so-text={so_text?.('secondaryLabel')}>{secondaryLabel}</SoLink>{/if}
						</div>
					{/if}
					{#if has(note)}<p class={['ground__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
				</div>
			</div>
		{/if}
	</section>
{/if}

<style>
	.ground {
		position: relative;
		display: flex;
		flex-direction: column-reverse;
		justify-content: flex-end;
		overflow-x: clip;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		padding-block: var(--so-space-xl);
	}
	.ground:where(.ground--pictured) {
		padding-block-end: 0;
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
		overflow-wrap: break-word;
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
	/* The ground is dark in every look, so the button is the ground's own light. */
	:where(.ground__actions) :global(.ground__action) {
		background: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}
	:where(.ground__actions) :global(.ground__more:where(.so-btn--text)) {
		color: inherit;
	}
	/* The plain third of the picture is left out, and its top fades into the ground under the words. */
	.ground__view {
		inline-size: 144%;
		margin-inline-start: -44%;
		mask-image: linear-gradient(to bottom, transparent, black 8%);
	}
	:where(.ground__view) :global(.ground__picture) {
		display: block;
		inline-size: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	:where(.ground__view:dir(rtl)) :global(.ground__picture) {
		scale: -1 1;
	}
	@media (min-width: 1024px) {
		.ground {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			justify-content: normal;
			padding-block: 0;
			align-items: center;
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
			justify-self: end;
			inline-size: min(84%, 78rem);
			margin-inline-start: 0;
			mask-image: linear-gradient(to right, transparent, black 30%);
		}
		.ground__view:where(:dir(rtl)) {
			mask-image: linear-gradient(to left, transparent, black 30%);
		}
	}
</style>
