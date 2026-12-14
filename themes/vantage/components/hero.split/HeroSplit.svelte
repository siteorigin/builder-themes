<script>
	/**
	 * Vantage's opening: a wide photograph of the place or the work, and one detail of it brought close in a circle
	 * that sits on the picture's edge, half on the picture and half on the page. Under it (or beside it) the headline
	 * in two parts: a light statement and its bold turn, on lines of their own, then a sentence and the actions.
	 *
	 * Horizon puts the picture across the window above the words and the circle on its lower edge. Beside puts it at the
	 * end of the row, out to the window's edge, and the circle on the edge between the words and the picture; Beside,
	 * picture first, swaps them. With no detail picture the circle is an ink disc holding a short fact; with neither, it
	 * is left out and its space closes. With no picture at all the words stand alone, the fact disc at their end.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Your PDF.',
		turn = 'A real book.',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Say in a sentence or two what you do, for whom, and where. The picture above shows the place or the work.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		detail = { src: null, alt: '' },
		detailFact = '',
		pictureFormat = 'horizon',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const pictured = $derived(!!image?.src);
	const detailPictured = $derived(!!detail?.src);
	const fact = $derived(!detailPictured && has(detailFact));
	const beside = $derived(pictureFormat === 'beside' || pictureFormat === 'beside-start');
	const format = $derived(pictured ? pictureFormat : 'words');
</script>

{#snippet circle()}
	{#if detailPictured}
		<div class={['hero__detail', so_o?.detail]}>
			<SoImage image={detail} eager={so_eager} sizes="300px" frame={so_px?.detail} class="hero__detail-media" />
		</div>
	{:else if fact}
		<p data-so-text={so_text?.('detailFact')} class={['hero__detail', 'hero__detail--fact', so_o?.detail]}><span>{detailFact}</span></p>
	{/if}
{/snippet}

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--format-${format}`, (detailPictured || fact) && 'hero--detailed', so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if pictured}
			<figure class={['hero__figure', so_o?.figure]}>
				<SoImage {image} eager={so_eager} sizes={beside ? '(min-width: 768px) 60vw, 100vw' : '100vw'} frame={so_px?.media} class={['hero__media', so_o?.media]} />
				{@render circle()}
			</figure>
		{/if}
		<div class={['hero__content', so_o?.content]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading) || has(turn)}
				<svelte:element this={headingLevel} data-appear={headingEntrance === 'words' ? 'words' : undefined} class={['hero__heading', so_o?.heading]}>
					{#if has(heading)}<span data-so-text={so_text?.('heading')} class="hero__statement">{heading}</span>{/if}
					{#if has(turn)}<strong data-so-text={so_text?.('turn')} class={['hero__turn', so_o?.turn]}>{turn}</strong>{/if}
				</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if has(primaryLabel) || has(secondaryLabel)}
				<div class={['hero__actions', so_o?.actions]}>
					{#if has(primaryLabel)}
						<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if has(secondaryLabel)}
						<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['hero__action', 'hero__action--text', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
					{/if}
				</div>
			{/if}
		</div>
		{#if !pictured}{@render circle()}{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground; the circle's ring is drawn in the same colour, so it reads as cut from the page. */
	.hero {
		--hero-ground: var(--so-color-background);
		--hero-detail: var(--so-space-detail, clamp(8.25rem, 4.15rem + 18.25vw, 18.75rem));
		--hero-ring: var(--so-space-detail-ring, 6px);
		--hero-edge: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		position: relative;
		background-color: var(--hero-ground);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) { --hero-ground: var(--so-color-surface-alt); }
	.hero:where(.hero--tone-inverse) { --hero-ground: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.hero__container {
		--hero-split: 6;
		position: relative;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		padding-block-end: var(--so-space-section);
	}
	.hero__figure { position: relative; margin: 0; }
	:global(.hero__media) { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: var(--so-radius-picture, 0); }

	/* The circle: a true circle, ringed in the ground's colour. */
	.hero__detail {
		position: absolute;
		z-index: 1;
		width: var(--hero-detail);
		aspect-ratio: 1;
		margin: 0;
		overflow: hidden;
		border-radius: 50%;
		box-shadow: 0 0 0 var(--hero-ring) var(--hero-ground);
	}
	:global(.hero__detail-media) { display: block; width: 100%; height: 100%; object-fit: cover; }
	.hero__detail:where(.hero__detail--fact) {
		display: grid;
		place-items: center;
		padding: calc(var(--hero-detail) * 0.14);
		background: var(--so-color-disc, var(--so-color-inverse));
		color: var(--so-color-on-disc, var(--so-color-on-inverse));
		font-family: var(--so-font-display);
		font-size: calc(var(--hero-detail) * 0.12);
		font-weight: var(--so-text-turn-weight, 750);
		line-height: 1.05;
		letter-spacing: var(--so-text-h3-tracking);
		text-align: center;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:where(.hero--tone-inverse) .hero__detail--fact { background: var(--so-color-accent); color: var(--so-color-inverse); }

	/* Horizon: the picture across the window, short enough that the headline and its action stay on the first screen. */
	:where(.hero--format-horizon) .hero__figure {
		margin-inline: calc(-1 * var(--hero-edge));
		height: clamp(15rem, 36vw, min(34rem, 56vh));
	}
	:where(.hero--format-horizon) .hero__detail { inset-block-end: calc(var(--hero-detail) / -2); inset-inline-end: calc(var(--hero-edge) + var(--so-space-xl)); }
	:where(.hero--format-horizon) .hero__content { padding-block-start: var(--so-space-2xl); }
	/* The words keep clear of the circle's lower half beside them. */
	:where(.hero--format-horizon.hero--detailed) .hero__content { padding-inline-end: calc(var(--hero-detail) + var(--so-space-xl) + var(--so-space-lg)); }
	@media (max-width: 767.98px) {
		:where(.hero--format-horizon) .hero__figure { height: auto; aspect-ratio: 4 / 3; }
		:where(.hero--format-horizon) .hero__detail { inset-inline-end: var(--hero-edge); }
		:where(.hero--format-horizon.hero--detailed) .hero__content { padding-inline-end: 0; padding-block-start: calc(var(--hero-detail) / 2 + var(--so-space-md)); }
	}

	/* Beside: the words at the start and the picture out to the window's end, the circle on the edge between them. */
	:where(.hero--format-beside, .hero--format-beside-start) .hero__container { padding-block-end: 0; }
	:where(.hero--format-beside, .hero--format-beside-start) .hero__figure { margin-inline: calc(-1 * var(--hero-edge)); aspect-ratio: 4 / 3; }
	:where(.hero--format-beside, .hero--format-beside-start) .hero__detail { inset-block-end: calc(var(--hero-detail) / -2); inset-inline-end: var(--hero-edge); }
	:where(.hero--format-beside, .hero--format-beside-start) .hero__content { padding-block: var(--so-space-2xl) var(--so-space-section); }
	:where(.hero--format-beside.hero--detailed, .hero--format-beside-start.hero--detailed) .hero__content { padding-block-start: calc(var(--hero-detail) / 2 + var(--so-space-lg)); }
	@media (min-width: 768px) {
		:where(.hero--format-beside, .hero--format-beside-start) .hero__container { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); align-items: center; }
		:where(.hero--format-beside, .hero--format-beside-start) .hero__content { grid-row: 1; grid-column: 1 / span var(--hero-split); padding-block: var(--so-space-section); }
		:where(.hero--format-beside, .hero--format-beside-start) .hero__figure { grid-row: 1; grid-column: calc(var(--hero-split) + 1) / -1; align-self: stretch; aspect-ratio: auto; min-height: clamp(26rem, 42vw, 40rem); margin-inline: 0 calc(-1 * var(--hero-edge)); }
		:where(.hero--format-beside, .hero--format-beside-start) .hero__detail { inset-block: auto 18%; inset-inline: calc(var(--hero-detail) / -2) auto; }
		:where(.hero--format-beside.hero--detailed) .hero__content { padding-block-start: var(--so-space-section); padding-inline-end: calc(var(--hero-detail) / 2); }
		:where(.hero--format-beside-start) .hero__content { grid-column: calc(13 - var(--hero-split)) / -1; }
		:where(.hero--format-beside-start) .hero__figure { grid-column: 1 / calc(13 - var(--hero-split)); margin-inline: calc(-1 * var(--hero-edge)) 0; }
		:where(.hero--format-beside-start) .hero__detail { inset-inline: auto calc(var(--hero-detail) / -2); }
		:where(.hero--format-beside-start.hero--detailed) .hero__content { padding-block-start: var(--so-space-section); padding-inline-start: calc(var(--hero-detail) / 2); }
	}

	/* No picture: the words on the opening's ground, and the fact disc on its lower edge at the end, half over the section
	   below, as the circle crosses a picture's edge. On a ground of its own (mist) the edge it crosses is plain to see. */
	:where(.hero--format-words) .hero__container { padding-block-start: var(--so-space-section); }
	:where(.hero--format-words) .hero__detail { inset-block-end: calc(var(--hero-detail) * -0.3); inset-inline-end: var(--so-container-gutter); width: calc(var(--hero-detail) * 0.6); }
	:where(.hero--format-words) .hero__detail--fact { padding: calc(var(--hero-detail) * 0.08); font-size: max(calc(var(--hero-detail) * 0.09), var(--so-text-body-size)); }
	:where(.hero--format-words.hero--detailed) .hero__content { padding-inline-end: calc(var(--hero-detail) * 0.6 + var(--so-space-xl)); }
	@media (max-width: 767.98px) {
		:where(.hero--format-words.hero--detailed) .hero__content { padding-inline-end: 0; }
		:where(.hero--format-words.hero--detailed) .hero__container { padding-block-end: calc(var(--so-space-section) + var(--hero-detail) * 0.3); }
	}

	/* The words. */
	.hero__content { min-width: 0; }
	.hero__eyebrow {
		margin: 0 0 var(--so-space-sm);
		color: var(--so-color-brand);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.hero--tone-inverse) .hero__eyebrow { color: var(--so-color-accent); }
	.hero__heading {
		margin: 0;
		max-width: 13em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.hero__statement, .hero__turn { display: block; }
	/* Beside the picture the headline has half the row: a step smaller, so a word never breaks. */
	:where(.hero--format-beside, .hero--format-beside-start) .hero__heading { font-size: calc(var(--so-text-display-size) * 0.82); overflow-wrap: normal; }
	.hero__turn { font-weight: var(--so-text-turn-weight, 750); }
	.hero__lead {
		max-width: 34em;
		margin: var(--so-space-lg) 0 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.hero__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-sm) var(--so-space-xl); margin-block-start: var(--so-space-xl); }
	:global(.hero__action--text)::after { content: ' \2192'; }
</style>
