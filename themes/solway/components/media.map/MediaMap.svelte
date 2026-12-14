<script>
	/** Use the same place check as MapFrame. An incomplete pin stays in Edit until it has both coordinates. */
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
		variant_layout = 'beside',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const ready = $derived(!!readMap({ provider, address, latitude, longitude }));
</script>

<!-- Keep a page title even when the map is missing. -->
{#if ready || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, `map-section--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
		{#if ready || so_editing}
			<figure class={['map-section__body', so_o?.body]}>
				<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['map-section__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
	.map-section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.map-section:where(.map-section--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.map-section:where(.map-section--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.map-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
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
		max-width: var(--so-container-reading);
		text-wrap: balance;
	}
	.map-section__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		margin-block-start: var(--so-space-xs);
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-inverse) .map-section__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.map-section:where(.map-section--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.map-section--tone-opening) .map-section__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.map-section--tone-opening) .map-section__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.map-section__inner {
		--map-section-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-grid-gutter);
		max-width: var(--so-container-content);
		width: 100%;
		min-width: 0;
		margin-inline: auto;
	}
	.map-section__intro {
		max-width: var(--so-container-reading);
	}
	:where(.map-section--layout-column) .map-section__inner {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 768px) {
		:where(.map-section--layout-beside) .map-section__inner {
			flex-flow: row wrap;
			align-items: start;
		}
		:where(.map-section--layout-beside) .map-section__intro {
			flex: 1 0 max(min(100%, 16rem), (100% - var(--so-grid-gutter)) * var(--map-section-split) / 12);
		}
		:where(.map-section--layout-beside) .map-section__body {
			flex: 1 1 max(min(100%, 22rem), (100% - var(--so-grid-gutter)) * (12 - var(--map-section-split)) / 12);
		}
	}
	.map-section__body {
		display: grid;
		gap: var(--so-space-sm);
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		width: 100%;
	}
	.map-section__caption {
		max-width: 32em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.map-section--tone-default, .map-section--tone-muted) .map-section__caption {
		color: var(--so-color-muted);
	}
	:where(.map-section--tone-opening) .map-section__caption {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.map-section--tone-inverse) .map-section__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	/* Group the address and provider on one legible card. The whole street pattern is still a target. */
	@media screen {
		.map-section :global(button:where(.so-map__show)) {
			place-self: center;
			width: fit-content;
			max-width: calc(100% - 2 * var(--so-space-sm));
			margin-block: var(--so-space-sm);
			padding: var(--so-space-md);
			gap: var(--so-space-xs);
			background: var(--so-color-surface);
			color: var(--so-color-text);
			border-radius: var(--so-radius-md);
			box-shadow: var(--so-shadow-sm);
		}
		.map-section :global(button:where(.so-map__show))::after {
			content: '';
			position: absolute;
			inset: 0;
		}
		.map-section:where(.map-section--tone-inverse) :global(button:where(.so-map__show)) {
			background: var(--so-color-inverse);
			color: var(--so-color-on-inverse);
		}
		.map-section :global(span:where(.so-map__note)) {
			max-width: 100%;
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
	}
	.map-section :global(:where(.so-map__address)) {
		max-width: 100%;
		unicode-bidi: plaintext;
	}
	/* The action still works before the visitor loads anything from the provider. */
	.map-section :global(a:where(.so-map__directions)) {
		max-width: 100%;
		font-weight: var(--so-text-button-weight);
		text-decoration-color: color-mix(in srgb, currentColor 50%, transparent);
	}
	/* On screen the link is a line of text, its arrow a box of its own after the last word, so the underline stays on
	   the words. The arrow counts no width, so it keeps to the last word's line, and draws in the room the link keeps at
	   its end. */
	@media screen {
		.map-section :global(a:where(.so-map__directions)) {
			display: inline-block;
			align-content: center;
			padding-inline-end: calc(0.4em + 1em + 3px);
		}
		.map-section :global(a:where(.so-map__directions))::after {
			content: '→';
			content: '→' / '';
			display: inline-block;
			contain: inline-size;
			white-space: nowrap;
			text-indent: 0.4em;
		}
		.map-section :global(a:where(.so-map__directions:dir(rtl)))::after {
			content: '←';
			content: '←' / '';
		}
	}
	@media (hover: hover) {
		.map-section :global(a:where(.so-map__directions:hover)) {
			text-decoration-color: currentColor;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.map-section :global(a:where(.so-map__directions))::after {
			transition: text-indent 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.map-section :global(a:where(.so-map__directions:hover))::after {
			text-indent: calc(0.4em + 3px);
		}
	}
</style>
