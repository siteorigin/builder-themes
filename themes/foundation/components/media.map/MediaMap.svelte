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
				<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__object', so_o?.frame]} />
			</div>
		</div>
	</section>
{/if}

<style>
	.map-section {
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

	.map-section__inner {
		--map-split: 4;
		container: map-wrap / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.map-section--layout-reading) .map-section__inner {
		max-width: var(--so-container-reading);
	}
	:where(.map-section--layout-centered) .map-section__intro {
		align-items: center;
		text-align: center;
		margin-inline: auto;
	}

	.map-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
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
	}
	.map-section__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.map-section__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	.map-section__media {
		min-width: 0;
	}
	:where(.map-section--inset) .map-section__media {
		padding: min(var(--so-space-lg), 5%);
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, currentColor 6%, transparent);
	}
	:where(.map-section__media) :global(.map-section__object) {
		margin-inline: auto;
	}

	/* Keep the introduction first on phones and when a column or enlarged
	   text leaves too little room for the two sides. */
	@media (min-width: 1024px) {
		:where(.map-section--layout-split) .map-section__inner:where(:has(> .map-section__intro)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--map-split) / 12) minmax(0, 1fr);
		}
		:where(.map-section--layout-media-first) .map-section__inner:where(:has(> .map-section__intro)) {
			grid-template-columns: minmax(0, 1fr) calc((100% - var(--so-space-2xl)) * var(--map-split) / 12);
		}
		:where(.map-section--layout-media-first) .map-section__media {
			order: -1;
		}
		:where(.map-section--align-center) .map-section__intro {
			align-self: center;
		}
		:where(.map-section--align-end) .map-section__intro {
			align-self: end;
		}
	}
	@container map-wrap (width < 56rem) {
		.map-section__intro,
		.map-section__media {
			grid-column: 1 / -1;
			order: 0;
		}
	}
</style>
