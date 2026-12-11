<script>
	/**
	 * Describe the section here: what it shows, and how its layout changes from phone to desktop.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		heading = 'Sheet',
		headingLevel = 'h2',
		body = [],
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={['floorplan', 'so-section', `floorplan--tone-${variant_tone}`, so_o?.root, className]} id={so_id}>
	<div class="floorplan__inner">
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['floorplan__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['floorplan__body', so_o?.body]} />{/if}
	</div>
</section>

<style>
	.floorplan {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.floorplan:where(.floorplan--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.floorplan:where(.floorplan--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.floorplan__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.floorplan__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}

	/* The text is SoRichText's element, so it is reached through :global() from the section's own scoped element. */
	:where(.floorplan__inner) :global(.floorplan__body) {
		max-width: var(--so-container-reading);
	}
</style>
