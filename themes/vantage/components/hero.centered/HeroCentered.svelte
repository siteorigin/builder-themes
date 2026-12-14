<script>
	/**
	 * Vantage's centred opening: the headline in two parts on the centre line, a light statement and its bold turn on a
	 * line of its own, a sentence, the actions and a short practical note. An optional wide picture runs across the
	 * window under the words, and a detail circle (a close picture, or a short fact in an ink disc) sits on its top edge,
	 * half on the picture and half on the page, on the words' centre line. Start-aligned puts the words and the circle
	 * at the start edge. With no wide picture the circle crosses the section's lower edge instead; with neither picture
	 * nor fact it is left out and its space closes.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Printers and bookbinders',
		heading = 'Twenty-five copies,',
		turn = 'or a thousand.',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Paperbacks, hardbacks and hand-sewn editions, printed from your file and checked by a person before a sheet is run.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Every job is priced before anything is printed. Open weekdays 8 to 5.',
		image = { src: null, alt: '' },
		detail = { src: null, alt: '' },
		detailFact = '3 day quotes',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const titled = $derived(has(heading) || has(turn));
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const hasContent = $derived(has(eyebrow) || titled || has(lead) || hasActions || has(note));
	const pictured = $derived(!!image?.src);
	const detailPictured = $derived(!!detail?.src);
	const fact = $derived(!detailPictured && has(detailFact));
</script>

{#snippet circle()}
	{#if detailPictured}
		<div class={['hero__detail', so_o?.detail]}>
			<SoImage image={detail} eager={so_eager} sizes="14rem" frame={so_px?.detail} class="hero__detail-media" />
		</div>
	{:else if fact}
		<p data-so-text={so_text?.('detailFact')} class={['hero__detail', 'hero__detail--fact', so_o?.detail]}><span>{detailFact}</span></p>
	{/if}
{/snippet}

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, pictured && 'hero--pictured', (detailPictured || fact) && 'hero--detailed', so_px?.root && 'so-px', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['hero__container', so_o?.container]}>
		{#if hasContent}
			<div class={['hero__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if titled}
					<svelte:element this={headingLevel} data-appear={headingEntrance === 'words' ? 'words' : undefined} class={['hero__heading', so_o?.heading]}>
						{#if has(heading)}<span data-so-text={so_text?.('heading')} class="hero__statement">{heading}</span>{/if}
						{#if has(turn)}<strong data-so-text={so_text?.('turn')} class={['hero__turn', so_o?.turn]}>{turn}</strong>{/if}
					</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasActions}
					<div class={['hero__actions', so_o?.actions]}>
						{#if has(primaryLabel)}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if has(secondaryLabel)}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
	{#if pictured}
		<figure class={['hero__figure', so_o?.figure]}>
			<SoImage {image} eager={so_eager} sizes="100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
			{@render circle()}
		</figure>
	{:else}
		{@render circle()}
	{/if}
</section>

<style>
	/* Each tone paints its ground. The circle's ring is the page's colour, so it reads as cut from the page. */
	.hero {
		--hero-ground: var(--so-color-background);
		--hero-detail: max(var(--so-space-detail-sm, clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem)), calc(var(--so-space-detail, clamp(8.25rem, 4.15rem + 18.25vw, 18.75rem)) * 0.72));
		--hero-ring: var(--so-space-detail-ring, 6px);
		--hero-edge: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		position: relative;
		padding-block: var(--so-space-section);
		background-color: var(--hero-ground);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) { --hero-ground: var(--so-color-surface-alt); }
	.hero:where(.hero--tone-inverse) { --hero-ground: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	.hero:where(.hero--tone-brand) { --hero-ground: var(--so-color-brand); color: var(--so-color-on-brand); }
	/* On the section's lower edge the circle is smaller: its lower half has only the next section's opening room. */
	.hero:where(:not(.hero--pictured)) { --hero-detail: max(var(--so-space-detail-sm, clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem)), calc(var(--so-space-detail, clamp(8.25rem, 4.15rem + 18.25vw, 18.75rem)) * 0.42)); }
	/* A wide picture ends the section: the next one starts on its lower edge. */
	.hero:where(.hero--pictured) { padding-block-end: 0; }
	/* With no wide picture the circle crosses the section's lower edge; on the page's own ground that edge is a hairline. */
	.hero:where(.hero--tone-default.hero--detailed:not(.hero--pictured)) { border-block-end: 1px solid var(--so-color-border); }

	.hero__container {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.hero__container:where(.hero--pictured > *) { padding-block-end: var(--so-space-2xl); }
	/* The words keep clear of the circle's upper half. */
	.hero__container:where(.hero--pictured.hero--detailed > *) { padding-block-end: calc(var(--hero-detail) / 2 + var(--hero-ring) + var(--so-space-xl)); }
	.hero__container:where(.hero--detailed:not(.hero--pictured) > *) { padding-block-end: max(0px, calc(var(--hero-detail) / 2 + var(--hero-ring) + var(--so-space-lg) - var(--so-space-section))); }

	/* The words: centred on the page, or at its start edge. */
	.hero__content { display: flex; flex-direction: column; align-items: center; max-width: 52rem; margin-inline: auto; text-align: center; }
	:where(.hero--layout-start) .hero__content { align-items: flex-start; margin-inline: 0; text-align: start; }
	.hero__eyebrow {
		margin: 0 0 var(--so-space-sm);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.hero--tone-brand) .hero__eyebrow { color: inherit; }
	.hero__heading {
		margin: 0;
		max-width: 14em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.hero__statement { display: block; }
	.hero__turn { display: block; font-weight: var(--so-text-turn-weight, 750); }
	.hero__lead {
		max-width: 34em;
		margin: var(--so-space-lg) 0 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.hero__actions { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: var(--so-space-sm) var(--so-space-md); margin-block-start: var(--so-space-xl); }
	:where(.hero--layout-start) .hero__actions { justify-content: flex-start; }
	.hero__note {
		max-width: 40em;
		margin: var(--so-space-md) 0 0;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-wrap: pretty;
	}
	:where(.hero--tone-inverse, .hero--tone-brand) .hero__note { color: color-mix(in srgb, currentColor 80%, transparent); }

	/* The wide picture across the window, short enough to leave the words on the first screen. */
	.hero__figure { position: relative; margin: 0; height: clamp(15rem, 34vw, min(32rem, 54vh)); }
	:global(.hero__media) { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: var(--so-radius-picture, 0); }
	@media (max-width: 767.98px) {
		.hero__figure { height: auto; aspect-ratio: 4 / 3; }
	}

	/* The circle: on the picture's top edge (or the section's lower edge), on the words' centre line or start edge. */
	.hero__detail {
		position: absolute;
		z-index: 1;
		inset-inline: 0;
		width: var(--hero-detail);
		aspect-ratio: 1;
		margin: 0 auto;
		overflow: hidden;
		border-radius: 50%;
		box-shadow: 0 0 0 var(--hero-ring) var(--hero-ground);
	}
	.hero__detail:where(.hero__figure > *) { inset-block-start: calc(var(--hero-detail) / -2); }
	.hero__detail:where(.hero > *) { inset-block-end: calc(var(--hero-detail) / -2); box-shadow: 0 0 0 var(--hero-ring) var(--so-color-background); }
	:where(.hero--layout-start) .hero__detail { inset-inline: var(--hero-edge) auto; margin-inline: 0; }
	:global(.hero__detail-media) { display: block; width: 100%; height: 100%; object-fit: cover; }
	.hero__detail:where(.hero__detail--fact) {
		display: grid;
		place-items: center;
		padding: calc(var(--hero-detail) * 0.14);
		background: var(--so-color-disc, var(--so-color-inverse));
		color: var(--so-color-on-disc, var(--so-color-on-inverse));
		font-family: var(--so-font-display);
		font-size: max(var(--so-text-body-size), calc(var(--hero-detail) * 0.16));
		font-weight: var(--so-text-turn-weight, 750);
		line-height: 1.05;
		letter-spacing: var(--so-text-h3-tracking);
		text-align: center;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:where(.hero--tone-inverse) .hero__detail--fact { background: var(--so-color-accent); color: var(--so-color-inverse); }
</style>
