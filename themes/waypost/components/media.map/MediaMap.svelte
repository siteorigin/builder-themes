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
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// With no place to show, a heading over nothing is left out too, unless it is the page's own title.
	const standing = $derived(has(address) || (has(latitude) && has(longitude)) || so_editing || (hasIntro && headingLevel === 'h1'));
</script>

{#if standing}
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
			<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
		</div>
	</section>
{/if}

<style>
	:where(.map-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--map-section-muted: var(--so-color-muted);
		--map-section-accent: var(--so-color-brand);
		--map-section-rule: var(--so-color-border);
	}
	:where(.map-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--map-section-muted: var(--so-color-muted);
		--map-section-accent: var(--so-color-brand);
		--map-section-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	:where(.map-section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--map-section-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--map-section-accent: var(--so-color-accent);
		--map-section-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
	}

	.map-section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.map-section__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.map-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.map-section__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--map-section-accent);
	}
	.map-section__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.map-section__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--map-section-muted);
	}

	:where(.map-section__inner) :global(.map-section__map) {
		border-radius: var(--so-radius-sm);
		overflow: hidden;
		border: 1px solid var(--map-section-rule);
	}
</style>
