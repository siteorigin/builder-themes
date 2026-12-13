<script>
	/**
	 * Map: one place on an OpenStreetMap or Google Maps map under an optional heading, with its address and a link to
	 * directions.
	 *
	 * The map (../runtime/MapFrame.svelte) shows a drawn placeholder with a Show map button that names the place and the
	 * provider, and loads the provider's map only when a visitor presses it. The directions link works without it.
	 * Settings that name no place show no map.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import { readMap } from '../runtime/map.js';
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
		linkLabel = '',
		link = null,
		slot_info = undefined,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The same place reader can validate an address on its own while the shop is still locating its pin.
	const place = $derived(readMap({ provider, address, latitude, longitude }));
	const street = $derived(!place && !has(latitude) && !has(longitude) && readMap({ provider: 'google', address })?.address);
	const hasFrame = $derived(!!place || !!street);
	const hasLink = $derived(has(linkLabel) && has(link));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || hasLink || !!slot_info);
	const empty = $derived(!hasFrame && !hasLink && !slot_info && !has(lead));
</script>

<section class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, empty && 'map-section--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div
		class={[
			'map-section__inner',
			variant_layout === 'beside' && hasFrame && hasIntro && 'map-section__inner--pair',
			variant_layout === 'reading' && 'map-section__inner--reading',
			so_o?.container
		]}
	>
		{#if hasIntro}
			<div class={['map-section__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h1>
					{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h3>
					{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h4>
					{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h5>
					{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h6>
					{:else}<h2 data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</h2>
					{/if}
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map-section__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if slot_info}<div class="map-section__info">{@render slot_info()}</div>{/if}
				{#if hasLink}<SoLink data-so-text={so_text?.('linkLabel')} link={link} appearance="text" class={['map-section__link', so_o?.link]}>{linkLabel}</SoLink>{/if}
			</div>
		{/if}
		<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
		{#if street}<p data-so-text={so_text?.('address')} class={['map-section__address', so_o?.address]}>{street}</p>{/if}
	</div>
</section>

<style>
	.map-section {
		container: map-section / inline-size;
		overflow-wrap: anywhere;
		min-width: 0;
		max-width: 100%;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A placement's min height leaves room above and below: the content sits in the middle of it. */
		align-content: center;
	}
	.map-section:where(.map-section--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.map-section:where(.map-section--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Edit keeps the provider's setup note. Visitors get a location, useful copy or an alternative link. */
	:global(:where(html:not([data-so-editing]))) .map-section--empty {
		display: none !important;
	}
	.map-section__inner {
		--frame-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-lg);
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.map-section__inner:where(.map-section__inner--reading) {
		max-width: var(--so-container-reading);
	}
	@container map-section (min-width: 52rem) {
		.map-section__inner {
			gap: var(--so-space-2xl);
		}
		.map-section__inner:where(.map-section__inner--pair) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--frame-split) / 12) minmax(0, 1fr);
		}
	}
	.map-section__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.map-section__info {
		width: 100%;
		min-width: 0;
		margin-block-start: var(--so-space-md);
	}
	:where(.map-section__intro) > :global(.map-section__link) {
		margin-block-start: var(--so-space-xs);
	}
	.map-section__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.map-section--tone-inverse) .map-section__eyebrow {
		color: var(--so-color-accent);
	}
	.map-section__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.map-section__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 54ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	.map-section__address {
		overflow-wrap: anywhere;
		font-weight: var(--so-text-button-weight);
	}
</style>
