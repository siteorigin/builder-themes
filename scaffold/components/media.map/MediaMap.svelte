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
	import { readMap } from '../runtime/map.js';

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
		inset = false,
		align = 'center',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Follow the map's own test. Keep a place to finish the settings in Edit.
	const shown = $derived(Boolean(so_editing || so_text || readMap({ provider, address, latitude, longitude })));
</script>

{#if shown}
	<section
		class={[
			'map-section', 'so-section',
			`map-section--tone-${variant_tone}`,
			`map-section--layout-${variant_layout}`,
			`map-section--align-${align}`,
			inset && 'map-section--inset',
			so_o?.root,
			className
		]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['map-section__inner', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['map-section__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map-section__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			<div class={['map-section__media', so_o?.media]}>
				<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
			</div>
		</div>
	</section>
{/if}

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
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
	}

	:where(.map-section__inner) {
		--map-split: 4;
	}
	@media (min-width: 768px) {
		:where(.map-section--layout-split .map-section__inner, .map-section--layout-media-first .map-section__inner) {
			display: flex;
		}
		:where(.map-section__inner > .map-section__intro) {
			flex: var(--map-split) 1 0;
			min-width: 0;
		}
		:where(.map-section__inner > .map-section__media) {
			flex: calc(12 - var(--map-split)) 1 0;
			min-width: 0;
		}
		:where(.map-section--layout-media-first .map-section__intro) {
			order: 1;
		}
	}
</style>
