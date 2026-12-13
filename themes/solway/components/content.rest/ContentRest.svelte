<script>
	/**
	 * One line crosses the whole page like a class does, rising and falling, then lies flat for a long stretch, where the
	 * sentence rests on it, and goes on again. On a phone the line is a shorter one, as still in the middle.
	 */
	import { has } from '../runtime/util.js';

	let {
		heading = 'Tired? Lie down.',
		headingLevel = 'h2',
		text = '',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if has(heading) || has(text) || so_editing}
<section class={['rest', 'so-section', `rest--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['rest__inner', so_o?.container]}>
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['rest__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		<svg class={['rest__line', 'rest__line--wide', so_o?.line]} viewBox="0 0 1440 260" fill="none" aria-hidden="true">
			<path d="M-40 190C20 190 30 70 90 70S150 210 205 210 250 24 310 24 350 236 440 236H1000C1080 236 1090 110 1150 110S1205 200 1260 200 1310 40 1370 40 1430 150 1480 150" />
		</svg>
		<svg class={['rest__line', 'rest__line--narrow', so_o?.line]} viewBox="0 0 390 110" fill="none" aria-hidden="true">
			<path d="M-12 70C4 70 8 14 26 14S48 98 78 98H312C340 98 338 34 358 34S384 76 404 76" />
		</svg>
		{#if has(text)}<p data-so-text={so_text?.('text')} class={['rest__text', so_o?.text]}>{text}</p>{/if}
	</div>
</section>
{/if}

<style>
	.rest {
		--rest-figure: var(--so-color-brand);
		container-type: inline-size;
		padding-block: var(--so-space-section);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow: clip;
	}
	.rest:where(.rest--tone-opening) {
		--rest-figure: var(--so-color-opening-figure, var(--so-color-brand));
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.rest:where(.rest--tone-inverse) {
		--rest-figure: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.rest:where(.rest--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.rest__inner {
		container-type: inline-size;
		margin-inline: auto;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		row-gap: var(--so-space-md);
		text-align: center;
	}
	/* The sentence stands on the flat of the line. */
	.rest__heading {
		z-index: 1;
		grid-area: 1 / 1;
		align-self: end;
		width: 58cqi;
		margin-block-end: calc(12 / 390 * 100cqi + var(--so-space-sm));
		font-family: var(--so-text-display-family);
		font-size: clamp(var(--so-text-h3-size), 7.6cqi, var(--so-text-display-size));
		line-height: 1.1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.rest__line {
		--rest-weight: 1;
		grid-area: 1 / 1;
		align-self: end;
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
		color: var(--rest-figure);
		stroke: currentColor;
		stroke-linecap: round;
		stroke-width: calc(4.5 * var(--rest-weight));
	}
	.rest__line:where(.rest__line--wide) {
		display: none;
	}
	.rest__line:where(:dir(rtl)) {
		scale: -1 1;
	}
	.rest__text {
		max-width: 27em;
		padding-inline: var(--so-container-gutter);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: balance;
	}
	@container (min-width: 768px) {
		.rest__heading {
			width: 38cqi;
			margin-block-end: calc(24 / 1440 * 100cqi + var(--so-space-md));
			font-size: clamp(var(--so-text-h2-size), 4.4cqi, calc(var(--so-text-display-size) * 1.3));
		}
		.rest__line:where(.rest__line--wide) {
			display: block;
			stroke-width: calc(7 * var(--rest-weight));
		}
		.rest__line:where(.rest__line--narrow) {
			display: none;
		}
	}
</style>
