<script>
	/**
	 * A picture as a printmaker proves it: one photograph across the window in equal steps of exposure, too pale at the
	 * start, too dark at the end, and one step in between left exactly as it is. The title and the words stand under it.
	 * The steps are the picture itself, printed lighter and darker, cut apart by a line of paper, with the seconds each
	 * one had written under it and the right one ringed. Any picture can be proved.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		image = undefined,
		steps = 7,
		rightStep = 4,
		exposure = 3,
		caption = '',
		heading = 'Mira Field',
		headingLevel = 'h1',
		lead = '',
		variant_tone = 'default',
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
	// A negative offset is paler, a positive one darker. Keep the furthest step within the tonal
	// range of the seven-step proof, even with the original frame at one end.
	const exposures = $derived(Array.from({ length: count }, (_, i) => i + 1 - right));
	// The seconds written under each step, adding up as they do under the enlarger. None: no scale.
	const seconds = $derived(Math.min(10, Math.max(0, Math.round(Number(exposure) || 0))));
	const pictured = $derived(has(image) || so_editing === true);
</script>

<section class={['strip', 'so-section', `strip--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if pictured}
		<figure class={['strip__figure', so_o?.figure]}>
			<div class={['strip__picture', so_o?.picture]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 768px) 100vw, 180vw" class="strip__image" />
				{#if has(image)}
					<div class="strip__steps" aria-hidden="true">
						{#each exposures as away, i (i)}
							{@const stepsToEdge = away < 0 ? right - 1 : count - right}
							<span class={['strip__step', away < 0 && 'strip__step--pale', away > 0 && 'strip__step--dark']} style:--strip-away={Math.abs(away) * 3 / Math.max(3, stepsToEdge)}></span>
						{/each}
					</div>
				{/if}
			</div>
			{#if has(image) && seconds > 0}
				<!-- Proof marks. The caption describes the print. -->
				<div class={['strip__scale', so_o?.scale]} aria-hidden="true">
					{#each exposures as away, i (i)}
						<span class={['strip__second', away === 0 && 'strip__second--right']}>
							<bdi class="strip__figures" dir="ltr">{(i + 1) * seconds} <span>s</span></bdi>
						</span>
					{/each}
				</div>
			{/if}
			{#if has(image) && has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['strip__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	{/if}
	{#if has(heading) || has(lead)}
		<div class={['strip__words', so_o?.content]}>
			{#if has(heading)}
				<div class={['strip__title', so_o?.headingColumn]}>
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['strip__heading', so_o?.heading]}>{heading}</svelte:element>
				</div>
			{/if}
			{#if has(lead)}
				<div class={['strip__text', so_o?.leadColumn]}>
					<p data-so-text={so_text?.('lead')} class={['strip__lead', so_o?.lead]}>{lead}</p>
				</div>
			{/if}
		</div>
	{/if}
</section>

<style>
	.strip {
		--strip-paper: var(--so-color-background);
		--strip-muted: var(--so-color-muted);
		--strip-ink: var(--so-color-text);
		container: strip / inline-size;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		padding-block: 0 var(--so-space-2xl);
		background-color: var(--strip-paper);
		color: var(--so-color-text);
	}
	.strip:where(.strip--tone-muted) {
		--strip-paper: var(--so-color-surface-alt);
	}
	.strip:where(.strip--tone-inverse) {
		--strip-paper: var(--so-color-inverse);
		--strip-ink: var(--so-color-on-inverse);
		--strip-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	.strip:where(:not(:has(> :global(*)))) {
		display: none;
	}
	.strip__figure {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-sm);
		margin: 0;
	}
	.strip__picture {
		--strip-step: 0.21;
		--strip-line: 2;
		position: relative;
		min-height: 0;
		aspect-ratio: 1 / 1;
		object-fit: cover;
		object-position: 50% 30%;
		overflow: clip;
	}
	/* Laid over its frame, so the frame takes whatever shape it is given. */
	:where(.strip__picture) :global(.strip__image) {
		position: absolute;
		inset: 0;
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
		flex: 1 1 100%;
		min-width: 0;
	}
	.strip__step:where(:not(:first-child)) {
		border-inline-start: calc(var(--strip-line) * 1px) solid var(--strip-paper);
	}
	.strip__step:where(.strip__step--pale) {
		backdrop-filter: brightness(calc(1 + var(--strip-away) * var(--strip-step) * 2.6));
	}
	.strip__step:where(.strip__step--dark) {
		backdrop-filter: brightness(max(0.05, calc(1 - var(--strip-away) * var(--strip-step) * 1.25)));
	}
	/* The seconds, each under the middle of its own step, the right one ringed as it is in pencil on the print. */
	.strip__scale {
		display: flex;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--strip-muted);
	}
	.strip__second {
		container: second / inline-size;
		flex: 1 1 0;
		display: flex;
		justify-content: center;
		min-width: 0;
		text-align: center;
	}
	.strip__figures {
		align-content: center;
		width: min(3.45em, 96%);
		min-height: 2em;
		line-height: 1.15;
	}
	/* Keep the units level when two digits and their unit will no longer fit on one line. */
	@container second (width < 2.2em) {
		.strip__figures {
			display: flex;
			flex-direction: column;
			justify-content: center;
		}
	}
	.strip__figures:where(.strip__second--right *) {
		border: 1.5px solid currentColor;
		/* design-lint-allow literal-radius: the pencil line is an ellipse about the chosen exposure */
		border-radius: 50%;
		font-weight: var(--so-text-button-weight);
		color: var(--strip-ink);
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
		color: var(--strip-muted);
	}
	.strip__words {
		--strip-heading-split: 5;
		display: grid;
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-sm);
	}
	.strip__words:where(:first-child) {
		padding-block-start: var(--so-space-2xl);
	}
	.strip__title,
	.strip__text {
		min-width: 0;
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
	@container strip (min-width: 44rem) {
		.strip__picture {
			aspect-ratio: auto;
		}
		/* The height it has with no shape of its own chosen. */
		.strip__picture::before {
			content: '';
			display: block;
			height: clamp(22rem, 45vw, 70vh);
		}
		.strip__words {
			--strip-columns: max(2, var(--so-grid-columns));
			--strip-span: round(max(1, min(var(--strip-columns) - 1, var(--strip-columns) * var(--strip-heading-split) / 12)), 1);
			grid-template-columns: repeat(var(--strip-columns), minmax(0, 1fr));
		}
		.strip__title {
			grid-column: span var(--strip-span);
		}
		/* The words take the columns the title leaves; alone, either starts the row and has all of it. */
		.strip__text {
			grid-column: calc(var(--strip-span) + 1) / -1;
		}
		.strip__title:where(:only-child),
		.strip__text:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
