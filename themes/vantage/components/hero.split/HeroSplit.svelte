<script>
	/**
	 * Vantage's opening: a wide photograph of the place or the work, and one detail of it brought close in a circle
	 * that sits on the picture's edge, half on the picture and half on the page. Under it (or beside it) the headline
	 * in two parts: a light statement and its bold turn, on lines of their own, then a sentence and the actions.
	 *
	 * Horizon puts the picture across the window above the words and the circle on its lower edge. Beside puts it at the
	 * end of the row, out to the window's edge, and the circle on the edge between the words and the picture; Beside,
	 * picture first, swaps them. With no detail picture the circle is an ink disc holding a short fact; with neither, it
	 * is left out and its space closes. With no picture at all the headline stands on a field of mist in the picture's
 * place, and the fact disc crosses the field's lower edge beside the sentence under it.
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
		lead = 'We print, sew and bind short runs of books, from twenty-five copies of a family history to a thousand of a novel. Every job is priced before anything is printed.',
		carryTitle = false,
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		detailSource = null,
		detail = { src: null, alt: '' },
		detailFact = '',
		pictureFit = 'auto',
		circle: circleChoice = 'auto',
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
	// A portrait or panorama loses its subject in the horizon strip. Keep it whole and use the fact
	// until the owner chooses a matching close-up. A deliberate pair works with either crop.
	const upright = $derived(Number(image?.width) > 0 && Number(image?.height) >= Number(image?.width));
	const wide = $derived(Number(image?.height) > 0 && Number(image?.width) > 2 * Number(image?.height));
	const whole = $derived(pictured && (pictureFit === 'contain' || (pictureFit === 'auto' && (upright || wide))));
	// A new landscape can have the very same dimensions. Compare the resolved files, never the aspect ratio.
	const paired = $derived(pictured && image.src === detailSource?.src);
	const detailPictured = $derived(pictured && !!detail?.src && (circleChoice === 'detail' || (circleChoice === 'auto' && paired && !whole)));
	const fact = $derived(circleChoice !== 'none' && !detailPictured && has(detailFact));
	const format = $derived(pictured ? (pictureFormat === 'horizon' && upright ? 'beside' : pictureFormat) : 'words');
	const beside = $derived(format === 'beside' || format === 'beside-start');

	function projectLink(link) {
		if (!carryTitle || !has(heading) || !link?.href?.startsWith('/') || link.href.startsWith('//')) return link;
		const [path, hash] = link.href.split('#');
		return { ...link, href: path + (path.includes('?') ? '&' : '?') + 'enquiry=' + encodeURIComponent(heading) + (hash ? '#' + hash : '') };
	}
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
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--format-${format}`, whole && 'hero--whole', (detailPictured || fact) && 'hero--detailed', so_o?.root, className]}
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
						<SoLink data-so-text={so_text?.('primaryLabel')} link={projectLink(primaryLink)} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
					{/if}
					{#if has(secondaryLabel)}
						<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['hero__action', 'hero__action--text', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
					{/if}
				</div>
			{/if}
			{#if !pictured}{@render circle()}{/if}
		</div>
	</div>
</section>

<style>
	/* Each tone paints its ground; the circle's ring is drawn in the same colour, so it reads as cut from the page. */
	.hero {
		--hero-ground: var(--so-color-background);
		--hero-detail: var(--so-space-detail, clamp(8.25rem, 4.15rem + 18.25vw, 18.75rem));
		--hero-ring: var(--so-space-detail-ring, 6px);
		/* The distance from the copy to the window's edge, measured on the section (a size container) at any depth. */
		--hero-edge: max(var(--so-container-gutter), calc((100cqi - var(--so-container-content)) / 2));
		container-type: inline-size;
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

	/*
	 * Beside: the words at the start and the picture out to the window's end, the circle on the edge between them, from
	 * 1024 px; narrower, the picture stacks over the words, as the horizon does, rather than squeeze them into a column.
	 */
	:where(.hero--format-beside, .hero--format-beside-start) .hero__container { padding-block-end: 0; }
	:where(.hero--format-beside, .hero--format-beside-start) .hero__figure { margin-inline: calc(-1 * var(--hero-edge)); height: clamp(14rem, min(30vw + 7rem, 44svh), 20rem); }
	:where(.hero--format-beside, .hero--format-beside-start) .hero__detail { inset-block-end: calc(var(--hero-detail) / -2); inset-inline-end: var(--hero-edge); }
	:where(.hero--format-beside, .hero--format-beside-start) .hero__content { padding-block: var(--so-space-2xl) var(--so-space-section); }
	:where(.hero--format-beside.hero--detailed, .hero--format-beside-start.hero--detailed) .hero__content { padding-block-start: calc(var(--hero-detail) / 2 + var(--so-space-lg)); }
	@media (min-width: 1024px) {
		:where(.hero--format-beside, .hero--format-beside-start) .hero__container { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); align-items: center; }
		:where(.hero--format-beside, .hero--format-beside-start) .hero__content { grid-row: 1; grid-column: 1 / span var(--hero-split); padding-block: var(--so-space-section); }
		:where(.hero--format-beside, .hero--format-beside-start) .hero__figure { grid-row: 1; grid-column: calc(var(--hero-split) + 1) / -1; align-self: stretch; height: auto; min-height: clamp(26rem, 42vw, 40rem); margin-inline: 0 calc(-1 * var(--hero-edge)); }
		:where(.hero--format-beside, .hero--format-beside-start) .hero__detail { inset-block: auto 18%; inset-inline: calc(var(--hero-detail) / -2) auto; }
		:where(.hero--format-beside.hero--detailed) .hero__content { padding-block-start: var(--so-space-section); padding-inline-end: calc(var(--hero-detail) / 2); }
		:where(.hero--format-beside-start) .hero__content { grid-column: calc(13 - var(--hero-split)) / -1; }
		:where(.hero--format-beside-start) .hero__figure { grid-column: 1 / calc(13 - var(--hero-split)); margin-inline: calc(-1 * var(--hero-edge)) 0; }
		:where(.hero--format-beside-start) .hero__detail { inset-inline: auto calc(var(--hero-detail) / -2); }
		:where(.hero--format-beside-start.hero--detailed) .hero__content { padding-block-start: var(--so-space-section); padding-inline-start: calc(var(--hero-detail) / 2); }
	}

	/* The copy: one column, each part spaced by its own margin; Row gap adds to them all. */
	.hero__content { display: grid; grid-template-columns: minmax(0, 1fr); align-content: start; min-width: 0; }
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
	/* Beside the picture the headline has half the row: a step smaller there, so a word never breaks; stacked, full size. */
	@media (min-width: 1024px) {
		:where(.hero--format-beside, .hero--format-beside-start) .hero__heading { font-size: calc(var(--so-text-display-size) * 0.82); overflow-wrap: normal; }
	}
	.hero__turn { font-weight: var(--so-text-turn-weight, 750); }
	.hero__lead {
		max-width: 36em;
		margin: var(--so-space-md) 0 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.hero__actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-sm) var(--so-space-xl); margin-block-start: var(--so-space-lg); }
	:global(.hero__action--text)::after { content: ' \2192'; }

	/*
	 * Horizon: the picture across the window as a strip, short enough that the scene, its detail, both lines of the
	 * headline and the action share the first screen at every width (about 236 px tall on a phone, growing with the
	 * window to 320 px, never more than 36% of the screen's height, so a three-line headline still leaves the action on
	 * a 1024 by 800 screen). One formula from phone to desktop, so nothing jumps at a breakpoint. The circle crosses its foot at the end of the grid; the words start just under the edge.
	 */
	:where(.hero--format-horizon) .hero__figure {
		margin-inline: calc(-1 * var(--hero-edge));
		height: clamp(14rem, min(30vw + 7rem, 36svh), 20rem);
	}
	:where(.hero--format-horizon) .hero__detail { inset-block-end: calc(var(--hero-detail) / -2); inset-inline-end: var(--hero-edge); }
	:where(.hero--format-horizon) .hero__content { padding-block-start: var(--so-space-lg); }
	/* Only what sits beside the circle's lower half keeps clear of it; the sentence and actions under it take the row. */
	:where(.hero--format-horizon.hero--detailed) .hero__eyebrow,
	:where(.hero--format-horizon.hero--detailed) .hero__heading { max-width: min(13em, 100% - var(--hero-detail) - var(--so-space-xl)); }
	@media (max-width: 599.98px) {
		/* A phone: the circle is wider than the room beside it, so the words start under it. */
		:where(.hero--format-horizon.hero--detailed) .hero__content { padding-block-start: calc(var(--hero-detail) / 2 + var(--so-space-md)); }
		:where(.hero--format-horizon.hero--detailed) .hero__eyebrow,
		:where(.hero--format-horizon.hero--detailed) .hero__heading { max-width: 13em; }
	}

	/*
	 * No picture: the opening keeps the horizon's silhouette. A field of mist (the tone's ground when the section is
	 * inverse) takes the picture's place behind the eyebrow and headline, painted to both edges of the window; the
	 * sentence and actions sit under its edge on the page, and the fact disc crosses that edge at the end of the grid,
	 * half on the field and half beside the sentence, as the circle crosses a picture's foot. With no fact the field
	 * simply ends.
	 */
	.hero:where(.hero--format-words) {
		--hero-detail: clamp(7rem, 3.2rem + 17.5vw, 16.25rem);
		--hero-field: var(--so-color-surface-alt);
	}
	.hero:where(.hero--format-words.hero--tone-muted) { --hero-ground: var(--so-color-background); }
	.hero:where(.hero--format-words.hero--tone-inverse) { --hero-field: var(--so-color-inverse); }
	:where(.hero--format-words) .hero__container { padding-block-start: var(--so-space-section); }
	:where(.hero--format-words) .hero__content { position: relative; z-index: 0; }
	:where(.hero--format-words) .hero__content::before {
		content: '';
		grid-row: 1 / 3;
		grid-column: 1;
		z-index: -1;
		border-image: conic-gradient(var(--hero-field) 0 0) fill 0 // var(--so-space-section) 100vmax 0;
	}
	/* Every part in the one column, so the disc and the field sharing it never push the words into a second. */
	:where(.hero--format-words) .hero__eyebrow { grid-area: 1 / 1; }
	:where(.hero--format-words) .hero__heading { grid-area: 2 / 1; margin-block-end: var(--so-space-2xl); }
	:where(.hero--format-words) .hero__lead { grid-area: 3 / 1; margin-block-start: var(--so-space-lg); }
	:where(.hero--format-words) .hero__actions { grid-area: 4 / 1; }
	:where(.hero--format-words) .hero__detail {
		position: relative;
		grid-row: 3;
		grid-column: 1;
		justify-self: end;
		align-self: start;
		margin-block-start: calc(var(--hero-detail) / -2);
	}
	:where(.hero--format-words.hero--detailed) .hero__lead { max-width: min(36em, 100% - var(--hero-detail) - var(--so-space-xl)); }
	/* The disc's upper half rises into the field beside the headline's last lines: they keep clear of it. */
	:where(.hero--format-words.hero--detailed) .hero__heading { max-width: min(13em, 100% - var(--hero-detail) - var(--so-space-xl)); }
	:where(.hero--format-words) .hero__detail--fact { padding: calc(var(--hero-detail) * 0.1); font-size: max(calc(var(--hero-detail) * 0.13), var(--so-text-body-size)); }
	@media (max-width: 599.98px) {
		/* A phone: the disc on the edge alone, the sentence under it. */
		:where(.hero--format-words.hero--detailed) .hero__lead { grid-area: 4 / 1; max-width: none; }
		:where(.hero--format-words.hero--detailed) .hero__actions { grid-area: 5 / 1; }
		/* A phone: the headline takes the row, and the field runs on under it far enough for the disc's upper half. */
		:where(.hero--format-words.hero--detailed) .hero__heading { max-width: 13em; margin-block-end: max(var(--so-space-2xl), calc(var(--hero-detail) / 2 + var(--so-space-md))); }
		:where(.hero--format-words) .hero__detail { margin-block-end: calc(var(--so-space-md) - var(--so-space-lg)); }
	}

	/* The words. */

	/* Reserve the half-disc outside the live area of a sign or artwork. */
	:where(.hero--whole) .hero__figure { box-sizing: border-box; background: var(--hero-ground); }
	:where(.hero--whole) :global(.hero__media) { object-fit: contain; }
	:where(.hero--whole.hero--format-horizon) .hero__figure { height: auto; }
	:where(.hero--whole.hero--format-horizon) :global(.hero__media) { height: auto; max-height: 55svh; }
	:where(.hero--whole.hero--detailed) .hero__figure { padding-block-end: calc(var(--hero-detail) / 2 + var(--hero-ring)); }
	@media (max-width: 1023.98px) {
		:where(.hero--whole.hero--format-beside, .hero--whole.hero--format-beside-start) .hero__figure { box-sizing: content-box; height: clamp(14rem, 44svh, 25rem); }
	}
	@media (min-width: 1024px) {
		:where(.hero--whole.hero--format-beside, .hero--whole.hero--format-beside-start) .hero__figure { margin-inline: 0; height: clamp(26rem, 52vw, 44rem); padding-block-end: 0; }
		:where(.hero--whole.hero--detailed.hero--format-beside) .hero__figure { padding-inline-start: calc(var(--hero-detail) / 2 + var(--hero-ring)); }
		:where(.hero--whole.hero--detailed.hero--format-beside-start) .hero__figure { padding-inline-end: calc(var(--hero-detail) / 2 + var(--hero-ring)); }
	}
</style>
