<script>
	/**
	 * A picture as a printmaker proves it: one photograph across the window in equal steps of exposure, too pale at the
	 * start, too dark at the end, and one step in between left exactly as it is. The title and the words stand under it.
	 * The steps are drawn over the picture in the page's own lightest and darkest colours, so any picture can be proved.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		image = undefined,
		steps = 7,
		rightStep = 4,
		caption = '',
		heading = 'Who you are',
		headingLevel = 'h1',
		lead = '',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_eager,
		so_editing,
		so_appear,
		so_stagger,
		class: className = ''
	} = $props();

	const count = $derived(Math.min(9, Math.max(3, Math.round(Number(steps) || 7))));
	const right = $derived(Math.min(count, Math.max(1, Math.round(Number(rightStep) || 1))));
	// How many steps each one stands from the right one: below nothing is too pale, above it too dark.
	const exposures = $derived(Array.from({ length: count }, (_, i) => i + 1 - right));
	const pictured = $derived(has(image) || so_editing === true);
</script>

<section class={['strip', 'so-section', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if pictured}
		<figure class={['strip__figure', so_o?.figure]}>
			<div class={['strip__picture', so_o?.picture]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 768px) 100vw, 180vw" class="strip__image" />
				{#if has(image)}
					<div class="strip__steps" aria-hidden="true">
						{#each exposures as away, i (i)}
							<span class={['strip__step', away < 0 && 'strip__step--pale', away > 0 && 'strip__step--dark']} style:--strip-away={Math.abs(away)}></span>
						{/each}
					</div>
				{/if}
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['strip__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	{/if}
	{#if has(heading) || has(lead)}
		<div class={['strip__words', so_o?.content]}>
			{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['strip__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['strip__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
	{/if}
</section>

<style>
	.strip {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		padding-block: 0 var(--so-space-2xl);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.strip__figure {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-sm);
		margin: 0;
	}
	.strip__picture {
		--strip-step: 0.21;
		position: relative;
		aspect-ratio: 1 / 1;
		object-fit: cover;
		object-position: 50% 30%;
		overflow: clip;
	}
	:where(.strip__picture) :global(.strip__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: inherit;
		object-position: inherit;
		border-radius: 0;
	}
	.strip__steps {
		position: absolute;
		inset: 0;
		display: flex;
		pointer-events: none;
	}
	.strip__step {
		flex: 1 1 0;
		opacity: min(0.92, calc(var(--strip-away) * var(--strip-step)));
	}
	.strip__step:where(.strip__step--pale) {
		background: var(--so-color-background);
	}
	.strip__step:where(.strip__step--dark) {
		background: var(--so-color-inverse);
	}
	.strip__caption,
	.strip__words {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.strip__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	.strip__words {
		--strip-heading-split: 5;
		display: grid;
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-sm);
	}
	.strip__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.strip__lead {
		max-width: 34em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: 1.4;
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	@media (min-width: 768px) {
		.strip__picture {
			aspect-ratio: auto;
			height: clamp(22rem, 45vw, 70vh);
		}
		.strip__words {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		.strip__heading {
			grid-column: span var(--strip-heading-split);
		}
		/* The words take the columns the title leaves; alone, either starts the row and has all of it. */
		.strip__lead {
			grid-column: calc(var(--strip-heading-split) + 1) / -1;
		}
		.strip__heading:where(:only-child),
		.strip__lead:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
