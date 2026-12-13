<script>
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
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const ready = $derived(readMap({ provider, address, latitude, longitude }));
</script>

{#if ready || so_editing}
	<figure class={['map-block', variant_tone !== 'default' && `map-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
		{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['map-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
	</figure>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.map-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
		overflow-wrap: anywhere;
		color: inherit;
		--map-rule: color-mix(in srgb, currentColor 26%, transparent);
		--map-muted: currentColor;
	}
	.map-block:where(.map-block--tone-card) {
		--map-rule: var(--so-color-border);
		--map-muted: var(--so-color-muted);
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border: 1px solid var(--map-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.map-block:where(.map-block--tone-inverse) {
		padding: var(--so-space-lg) min(8%, var(--so-space-lg));
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--map-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--map-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
	}

	/* The caption hangs under the frame, start-aligned and small, with a hairline above it. */
	.map-block__caption {
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid var(--map-rule);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--map-muted);
	}
</style>
