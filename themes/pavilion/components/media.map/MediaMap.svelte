<script>
	/**
	 * The street plan is drawn here. Directions work even before the visitor chooses to load the provider’s map.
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
		caption = '',
		variant_tone = 'default',
		variant_layout = 'stacked',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const ready = $derived(readMap({ provider, address, latitude, longitude }));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if ready || so_editing}
<section
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, `map-section--layout-${variant_layout}`, so_o?.root, className]}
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
		<figure class={['map-section__content', so_o?.content]}>
			<MapFrame {provider} {address} {latitude} {longitude} {title} class={['map-section__map', so_o?.frame]} />
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['map-section__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	</div>
</section>
{/if}

<style>
	/* design-lint-allow-component selector-weight: the frame, its links and the Show button belong to the runtime and carry its scoped styles. */
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.map-section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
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
		--map-section-share: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.map-section__intro {
		min-width: 0;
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
	.map-section__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	.map-section__content {
		--so-radius-lg: var(--so-radius-board, var(--so-radius-md));
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
		max-width: 60rem;
		min-width: 0;
		margin: 0;
	}
	.map-section__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__caption {
		color: var(--so-color-on-inverse);
	}

	:where(.map-section--layout-centered) .map-section__inner {
		align-items: center;
	}
	:where(.map-section--layout-centered) .map-section__intro {
		align-items: center;
		text-align: center;
	}
	/* Flex shares divide only what the chosen gap leaves. With no words the content keeps its full width. */
	@media (min-width: 768px) {
		:where(.map-section--layout-beside) .map-section__inner:where(:has(.map-section__intro)) {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.map-section--layout-beside) .map-section__intro {
			flex: var(--map-section-share) 1 0;
		}
		:where(.map-section--layout-beside .map-section__inner:has(.map-section__intro)) .map-section__content {
			flex: calc(12 - var(--map-section-share)) 1 0;
		}
	}

	:where(.map-section--layout-centered) :global(.map-section__map) {
		align-self: center;
	}
	/* Keep the directions or original address close to the frame. */
	.map-section :global(.so-map) {
		gap: var(--so-space-xs);
	}

	/* Visitors see this face of the board before asking to load the other site. */
	.map-section :global(.so-map__frame) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-board, var(--so-radius-md));
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		/* Keep the street plan behind the words quiet, even at a crossing. */
		background-image:
			linear-gradient(90deg, color-mix(in srgb, currentColor 6%, transparent) 2px, transparent 2px),
			linear-gradient(color-mix(in srgb, currentColor 6%, transparent) 2px, transparent 2px),
			linear-gradient(32deg, transparent 47%, color-mix(in srgb, currentColor 7%, transparent) 47% 53%, transparent 53%);
	}
	.map-section:where(.map-section--tone-inverse) :global(.so-map__frame) {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.map-section :global(.so-map__links) {
		column-gap: var(--so-space-md);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-text);
	}
	.map-section:where(.map-section--tone-inverse) :global(.so-map__links) {
		color: var(--so-color-on-inverse);
	}
	.map-section :global(.so-map__directions) {
		color: var(--so-color-brand);
		font-weight: var(--so-text-eyebrow-weight);
		max-width: 100%;
		min-height: 44px;
		text-underline-offset: 0.2em;
	}
	.map-section :global(.so-map__show) {
		--pavilion-action-hover: var(--so-color-brand-strong);
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
	}
	.map-section:where(.map-section--tone-inverse) :global(.so-map__show) {
		--pavilion-action-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}
	/* The mark is a plain glyph in the brand colour (the lime cue on the dark ground), not a badge. */
	.map-section :global(.so-map__icon) {
		width: 2.25rem;
		height: 2.25rem;
		margin-block-end: 0;
		padding: 0;
		border-radius: 0;
		background: none;
		color: var(--so-color-brand);
	}
	.map-section:where(.map-section--tone-inverse) :global(.so-map__icon) {
		color: var(--so-color-accent);
	}
	.map-section :global(.so-map__title) {
		order: 1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
	}
	.map-section :global(.so-map__note) {
		order: 2;
		max-width: 34em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-text);
		opacity: 1;
	}
	.map-section:where(.map-section--tone-inverse) :global(.so-map__note) {
		color: var(--so-color-on-inverse);
	}
	/* The label is drawn as the theme's primary button: the whole frame is the one target, this is what it says. */
	.map-section :global(.so-map__label) {
		order: 3;
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		margin-block-start: var(--so-space-xs);
		max-width: 100%;
		padding-inline: var(--so-space-md);
		border-radius: var(--so-radius-button);
		background: var(--pavilion-action-fill, var(--so-color-brand));
		color: var(--so-color-on-brand);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.map-section :global(.so-map__show:active .so-map__label) {
		background: var(--so-color-brand-strong);
	}
	.map-section:where(.map-section--tone-inverse) :global(.so-map__directions) {
		color: var(--so-color-on-inverse);
	}
	.map-section :global(.so-map__directions:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	.map-section:where(.map-section--tone-inverse) :global(.so-map__label) {
		background: var(--pavilion-action-fill, var(--so-color-on-inverse));
		color: var(--so-color-inverse);
	}
	.map-section:where(.map-section--tone-inverse) :global(.so-map__show:active .so-map__label) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}
</style>
