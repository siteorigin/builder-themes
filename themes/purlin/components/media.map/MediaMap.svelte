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
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<!-- Published with no place to show, the section leaves nothing behind; the editor keeps it to fill. -->
{#if has(address) || (has(latitude) && has(longitude)) || so_text}
<section
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['map-section__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['map-section__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map-section__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['map-section__main', so_o?.media]}>
			<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
		</div>
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's map: the heading and any plain words at the start edge, the runtime's map beside them from 1024 px (the
	 * section grid, four columns and eight), stacked below.
	 */
	:where(.map-section--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.map-section--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.map-section--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.map-section) {
		--map-section-rule: var(--so-color-border);
		--map-section-quiet: var(--so-color-muted);
		--map-section-field: var(--so-color-surface);
	}
	.map-section {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.map-section--tone-inverse) {
		--map-section-rule: color-mix(in srgb, currentColor 26%, transparent);
		--map-section-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--map-section-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.map-section__main {
		min-width: 0;
	}
	.map-section__main:where(:empty) {
		display: none;
	}
	.map-section__inner {
		--map-section-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.map-section__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.map-section__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.map-section__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.map-section__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.map-section__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--map-section-quiet); text-wrap: pretty; }

	/* Where we are: the words at the start edge and the map beside them from 1024 px, on the site grid. */
	@media (min-width: 1024px) {
		.map-section__inner {
			--map-section-columns: max(2, var(--so-grid-columns));
			--map-section-rail: round(max(1, min(var(--map-section-columns) - 1, var(--map-section-columns) * var(--map-section-split) / 12)), 1);
			grid-template-columns: repeat(var(--map-section-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.map-section__intro { grid-column: 1 / span var(--map-section-rail); max-width: none; }
		.map-section__main { grid-column: calc(var(--map-section-rail) + 1) / -1; }
		.map-section__intro:where(:has(+ .map-section__main:empty)) { grid-column: 1 / -1; }
		.map-section__main:where(:only-child) { grid-column: 1 / -1; }
	}
	@media (forced-colors: active) { .map-section__eyebrow::before { background: Highlight; } }
</style>
