<script>
	import { readMap } from '../runtime/map.js';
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
		variant_layout = 'stack',
		variant_tone = 'default',
		slot_notes = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing = false,
		class: className = ''
	} = $props();

	const ready = $derived(readMap({ provider, address, latitude, longitude }));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || slot_notes);
	// Keep a page title and independently authored notes even if the source has been removed.
	const standing = $derived(ready || so_editing || slot_notes || (has(heading) && headingLevel === 'h1'));
</script>

{#if standing}
	<section
		class={['map-section', 'so-section', `map-section--tone-${variant_tone}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['map-section__inner', variant_layout === 'beside' && hasIntro && (ready || so_editing) && 'map-section__inner--beside', so_o?.container]}>
			{#if hasIntro}
				<div class={['map-section__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['map-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['map-section__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['map-section__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if slot_notes}
						<div class={['map-section__notes', so_o?.notes]}>
							{@render slot_notes()}
						</div>
					{/if}
				</div>
			{/if}
			<MapFrame {provider} {address} {latitude} {longitude} {title} class={so_o?.frame} />
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.map-section--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--map-section-muted: var(--so-color-muted);
		--map-section-accent: var(--so-color-brand);
	}
	:where(.map-section--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--map-section-muted: var(--so-color-muted);
		--map-section-accent: var(--so-color-brand);
	}
	:where(.map-section--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--map-section-muted: var(--so-color-on-inverse);
		--map-section-accent: var(--so-color-accent);
	}

	.map-section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		container-type: inline-size;
		overflow-wrap: anywhere;
	}
	.map-section__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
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
	.map-section__notes {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-sm);
	}
	@container (min-width: 48rem) {
		.map-section__inner:where(.map-section__inner--beside) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
		:where(.map-section__inner--beside) .map-section__intro {
			padding-block-start: var(--so-space-lg);
			border-block-start: 1px solid currentColor;
		}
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
</style>
