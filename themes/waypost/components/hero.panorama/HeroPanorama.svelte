<script>
	/**
	 * Describe the section here: what it shows, and how its layout changes from phone to desktop.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		heading = 'Panorama',
		headingLevel = 'h2',
		body = [],
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();
</script>

<section class={['hero', 'so-section', `hero--tone-${variant_tone}`, so_o?.root, className]} id={so_id}>
	<div class="hero__inner">
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['hero__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['hero__body', so_o?.body]} />{/if}
	</div>
</section>

<style>
	.hero {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.hero__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.hero__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}

	/* The text is SoRichText's element, so it is reached through :global() from the section's own scoped element. */
	:where(.hero__inner) :global(.hero__body) {
		max-width: var(--so-container-reading);
	}
</style>
