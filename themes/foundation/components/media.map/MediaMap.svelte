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

	/** Until the place is set the section shows in the editor only: a heading over nothing is no use to a visitor. */
	const shown = $derived(Boolean(has(address) || (has(latitude) && has(longitude)) || so_text));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if shown}
	<section class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<div class={['map-section__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['map-section__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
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
				</div>
			{/if}
			<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.map-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-width: 760px;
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
	}
	.map-section__lead {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
</style>
