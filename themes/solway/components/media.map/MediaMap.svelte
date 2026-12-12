<script>
	/**
	 * Map, plain: an eyebrow, a heading and supporting copy, then one place on an OpenStreetMap or Google Maps map in the
	 * site's runtime map frame, with its address and a link to directions. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
	 *
	 * The frame shows a placeholder with a Show map button that names the place and the provider, and loads the
	 * provider's map only when a visitor presses it; the directions link works without it. Settings that name no place
	 * show no map.
	 */
	import { has } from '../runtime/util.js';
	import MapFrame from '../runtime/MapFrame.svelte';

	let {
		eyebrow = '',
		heading = 'Find us',
		headingLevel = 'h2',
		lead = '',
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = '',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing = false,
		class: className = ''
	} = $props();
	const placed = $derived(has(address) || (has(latitude) && has(longitude)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<!-- With no place yet the section is left out, unless its heading is the page's own title. -->
{#if placed || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['map-section__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['map-section__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map-section__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
	</div>
</section>
{/if}

<style>
	:where(.map-section) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface);
	}
	/* Each tone paints its ground; the quiet text, hairline and panel ground follow it. */
	:where(.map-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.map-section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.map-section {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.map-section__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 40rem;
		margin-block-end: var(--so-space-2xl);
	}
	.map-section__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.map-section__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.map-section__lead {
		max-width: 34em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.map-section__inner {
		display: grid;
	}
</style>
