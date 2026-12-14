<script>
	/** Use the same place check as MapFrame. An incomplete pin stays in Edit until it has both coordinates. */
	import { has } from '../runtime/util.js';
	import MapFrame from '../runtime/MapFrame.svelte';
	import { readMap } from '../runtime/map.js';

	let {
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = '',
		caption = '',
		variant_tone = 'default',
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

{#if ready || so_editing}
<figure class={['map-block', `map-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['map-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>
{/if}

<style>
	.map-block {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		gap: var(--so-space-sm);
		margin: 0;
	}
	.map-block:where(.map-block--tone-default) {
		color: inherit;
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.map-block:where(.map-block--tone-card, .map-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
	}
	.map-block:where(.map-block--tone-card) {
		border: 1px solid var(--so-color-border);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.map-block:where(.map-block--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.map-block__caption {
		max-width: 32em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.map-block--tone-card) .map-block__caption {
		color: var(--so-color-muted);
	}
	:where(.map-block--tone-inverse) .map-block__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	/* Group the address and provider on one legible card. The whole street pattern is still a target. */
	@media screen {
		.map-block :global(button:where(.so-map__show)) {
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
		.map-block :global(button:where(.so-map__show))::after {
			content: '';
			position: absolute;
			inset: 0;
		}
		.map-block:where(.map-block--tone-inverse) :global(button:where(.so-map__show)) {
			background: var(--so-color-inverse);
			color: var(--so-color-on-inverse);
		}
		.map-block :global(span:where(.so-map__note)) {
			max-width: 100%;
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
	}
	.map-block :global(:where(.so-map__address)) {
		max-width: 100%;
		unicode-bidi: plaintext;
	}
	/* The action still works before the visitor loads anything from the provider. */
	.map-block :global(a:where(.so-map__directions)) {
		max-width: 100%;
		font-weight: var(--so-text-button-weight);
		text-decoration-color: color-mix(in srgb, currentColor 50%, transparent);
	}
	/* On screen the link is a line of text, its arrow a box of its own after the last word, so the underline stays on
	   the words. The arrow counts no width, so it keeps to the last word's line, and draws in the room the link keeps at
	   its end. */
	@media screen {
		.map-block :global(a:where(.so-map__directions)) {
			display: inline-block;
			align-content: center;
			padding-inline-end: calc(0.4em + 1em + 3px);
		}
		.map-block :global(a:where(.so-map__directions))::after {
			content: '→';
			content: '→' / '';
			display: inline-block;
			contain: inline-size;
			white-space: nowrap;
			text-indent: 0.4em;
		}
		.map-block :global(a:where(.so-map__directions:dir(rtl)))::after {
			content: '←';
			content: '←' / '';
		}
	}
	@media (hover: hover) {
		.map-block :global(a:where(.so-map__directions:hover)) {
			text-decoration-color: currentColor;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.map-block :global(a:where(.so-map__directions))::after {
			transition: text-indent 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.map-block :global(a:where(.so-map__directions:hover))::after {
			text-indent: calc(0.4em + 3px);
		}
	}
</style>
