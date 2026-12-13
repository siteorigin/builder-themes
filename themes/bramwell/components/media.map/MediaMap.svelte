<script>
	/**
	 * The strong move: the ruled location. The intro sits in a start rail and the map hangs from one strong rule in the
	 * wide column: a street plan in the page's own colours until a visitor presses Show map, with the address and the
	 * Get directions link beneath it, which work without the map. The frame keeps the runtime's hairline and the theme's
	 * radius.
	 */
	import { has } from '../runtime/util.js';
	import { readMap } from '../runtime/map.js';
	import SoLink from '../runtime/Link.svelte';
	import MapFrame from '../runtime/MapFrame.svelte';

	let {
		eyebrow = 'Visit us',
		heading = 'Find us',
		headingLevel = 'h2',
		lead = '',
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = '',
		caption = '',

		actionLabel = '',
		actionLink = null,
		so_editing = false,
		variant_layout = 'rail',
		variant_tone = 'default',
		arrival = [],
		so_oi,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const action = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasArrival = $derived(arrival.some(item => has(item.label) && has(item.detail)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || hasArrival || action);
	const hasMedia = $derived(so_editing || !!readMap({ provider, address, latitude, longitude }));
</script>

{#if hasMedia || hasIntro || so_editing}
<section
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, variant_layout === 'rail' && hasIntro && hasMedia && 'map-section--rail', so_o?.root, className]}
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
				{#if hasArrival}
					<dl class={['map-section__arrival', so_o?.arrival]}>
						{#each arrival as item (item.id)}
							{#if has(item.label) && has(item.detail)}
								<div class={['map-section__row', so_o?.row, so_oi?.[item.id]?.row]}>
									<dt class={['map-section__term', so_o?.term]}><span class="map-section__value" data-so-text={so_text?.('arrival.label', item.id)}>{item.label}</span></dt>
									<dd class={['map-section__detail', so_o?.detail]}><span class="map-section__value" data-so-text={so_text?.('arrival.detail', item.id)}>{item.detail}</span></dd>
								</div>
							{/if}
						{/each}
					</dl>
				{/if}
				{#if action}
					<SoLink link={actionLink} appearance="link" class={['map-section__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if hasMedia}
			<div class={['map-section__main', so_o?.media]}>
				{#if has(title)}<p class="map-section__name">{title}</p>{/if}
				<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
				{#if has(caption)}<p data-so-text={so_text?.('caption')} class={['map-section__caption', so_o?.caption]}>{caption}</p>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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

	.map-section {
		min-width: 0;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	.map-section__inner {
		--map-section-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.map-section__intro {
		container: map-rail / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.map-section__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.map-section--tone-inverse) .map-section__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.map-section__heading {
		text-wrap: balance;
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.map-section__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__lead {
		color: inherit;
	}

	:where(.map-section__intro) :global(.map-section__action) {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		max-width: 100%;
		min-height: 44px;
		font-weight: var(--so-text-button-weight);
	}

	/* The written route stays available even when the map has not been opened. */
	.map-section__arrival {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
		gap: 0 var(--so-space-lg);
		margin: var(--so-space-lg) 0 0;
	}
	.map-section__row {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.map-section__term {
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-small-line-height);
	}
	.map-section__detail {
		margin: 0;
		max-width: 36em;
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.map-section--tone-inverse) .map-section__detail {
		color: inherit;
	}

	/* The media hangs from one strong rule. */
	.map-section__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}

	.map-section__caption {
		max-width: 44em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__caption {
		color: inherit;
	}

	/* A narrow rail must still take a full word at tablet-sized desktop widths. */
	@container map-rail (width < 17rem) {
		.map-section__heading {
			font-size: min(var(--so-text-h2-size), max(var(--so-text-h3-size), 13cqi));
		}
	}

	/* From desktop the intro is a rail (four of twelve columns) beside the media. */
	@media (min-width: 1024px) {
		:where(.map-section--rail) .map-section__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--map-section-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.map-section--rail) .map-section__heading {
			max-width: none;
		}
		:where(.map-section--rail) .map-section__main {
			grid-column: 2;
		}
	}

	/* Let the streets show through the button without drawing a dark stripe across the label on Signal. */
	/* design-lint-allow selector-weight: the runtime draws a transparent button with scoped styles. */
	.map-section--tone-inverse :global(.so-map__show) {
		background-color: color-mix(in srgb, var(--so-color-inverse) 56%, transparent);
	}
	/* design-lint-allow selector-weight: outweigh the runtime map’s scoped opacity over the street pattern. */
	.map-section :global(.so-map__note) {
		opacity: 1;
	}
	/* Without scripts the frame cannot open. Keep its name and the runtime
	   link to the destination, without an idle button or a blank panel. */
	.map-section__name {
		display: none;
	}
	@media screen and (scripting: none) {
		.map-section__name {
			display: block;
			font-weight: var(--so-text-button-weight);
		}
		/* design-lint-allow selector-weight: outweighs the runtime frame's scoped display. */
		.map-section :global(.so-map__frame) {
			display: none;
		}
	}
</style>
