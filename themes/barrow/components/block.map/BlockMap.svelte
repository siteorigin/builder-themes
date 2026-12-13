<script>
	/**
	 * A pickup point with directions and optional collection notes. MapFrame loads the provider only on request.
	 * The caption can lead the frame or sit alongside it when this column is wide enough.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import MapFrame from '../runtime/MapFrame.svelte';
	import { readMap } from '../runtime/map.js';

	let {
		provider = 'openstreetmap',
		address = '',
		latitude = '',
		longitude = '',
		title = '',
		label = '',
		caption = '',
		linkLabel = '',
		link = null,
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
	const hasNote = $derived(has(label) || has(caption) || hasLink);
	const before = $derived(variant_layout === 'above' || variant_layout === 'beside');
</script>

{#snippet note()}
	{#if has(label)}<p data-so-text={so_text?.('label')} class={['so-map-block__label', so_o?.label]}>{label}</p>{/if}
	{#if has(caption)}<p data-so-text={so_text?.('caption')} class={['so-map-block__caption', so_o?.caption]}>{caption}</p>{/if}
	{#if hasLink}<SoLink data-so-text={so_text?.('linkLabel')} link={link} appearance="text" class={['so-map-block__link', so_o?.link]}>{linkLabel}</SoLink>{/if}
{/snippet}

<figure
	class={[
		'so-map-block',
		`so-map-block--tone-${variant_tone}`,
		variant_layout === 'beside' && hasNote && hasFrame && 'so-map-block--beside',
		!hasFrame && !hasLink && 'so-map-block--empty',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if hasNote && before}<figcaption class="so-map-block__note">{@render note()}</figcaption>{/if}
	<div class="so-map-block__body">
		<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
		{#if street}<p data-so-text={so_text?.('address')} class={['so-map-block__address', so_o?.address]}>{street}</p>{/if}
	</div>
	{#if hasNote && !before}<figcaption class="so-map-block__note">{@render note()}</figcaption>{/if}
</figure>

<style>
	/* Plain inherits its surrounding panel’s ink. Coloured panels set both the ground and the ink. */
	.so-map-block {
		container: so-map-block / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.so-map-block:where(.so-map-block--tone-card) {
		padding: var(--so-space-md) min(5%, var(--so-space-md));
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-map-block:where(.so-map-block--tone-inverse) {
		padding: var(--so-space-md) min(5%, var(--so-space-md));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-map-block:where(.so-map-block--tone-campaign) {
		padding: var(--so-space-md) min(5%, var(--so-space-md));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-campaign, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}
	.so-map-block__body {
		min-width: 0;
	}
	.so-map-block__body:where(:empty) {
		display: none;
	}
	.so-map-block__address {
		overflow-wrap: anywhere;
		font-weight: var(--so-text-button-weight);
	}

	.so-map-block__note {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.so-map-block__label {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.so-map-block__caption {
		max-width: 62ch;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: color-mix(in srgb, currentColor 86%, transparent);
	}
	:where(.so-map-block__note) > :global(.so-map-block__link) {
		--so-btn-fg: currentColor;
		color: inherit;
	}
	@container so-map-block (min-width: 42rem) {
		:where(.so-map-block--beside) > .so-map-block__note {
			grid-column: 1;
			grid-row: 1;
			padding-inline-end: var(--so-space-md);
		}
		:where(.so-map-block--beside) > .so-map-block__body {
			grid-column: 2;
			grid-row: 1;
			width: 62cqi;
			max-width: 100%;
		}
	}

	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .so-map-block--empty {
		display: none !important;
	}
</style>
