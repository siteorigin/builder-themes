<script>
	/**
	 * A fitting calendar or player with an alternative way to reach the shop. EmbedFrame owns loading and focus.
	 * The caption can lead the frame or sit alongside it when this column is wide enough.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';
	import { parseEmbedUrl } from '../runtime/embed.js';

	let {
		url = '',
		title = '',
		size = '16:9',
		height = 480,
		clickToLoad = true,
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

	const hasFrame = $derived(!!parseEmbedUrl(url));
	const hasLink = $derived(has(linkLabel) && has(link));
	const hasNote = $derived(has(label) || has(caption) || hasLink);
	const before = $derived(variant_layout === 'above' || variant_layout === 'beside');
</script>

{#snippet note()}
	{#if has(label)}<p data-so-text={so_text?.('label')} class={['so-embed-block__label', so_o?.label]}>{label}</p>{/if}
	{#if has(caption)}<p data-so-text={so_text?.('caption')} class={['so-embed-block__caption', so_o?.caption]}>{caption}</p>{/if}
	{#if hasLink}<SoLink data-so-text={so_text?.('linkLabel')} link={link} appearance="text" class={['so-embed-block__link', so_o?.link]}>{linkLabel}</SoLink>{/if}
{/snippet}

<figure
	class={[
		'so-embed-block',
		`so-embed-block--tone-${variant_tone}`,
		variant_layout === 'beside' && hasNote && hasFrame && 'so-embed-block--beside',
		!hasFrame && !hasLink && 'so-embed-block--empty',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if hasNote && before}<figcaption class="so-embed-block__note">{@render note()}</figcaption>{/if}
	<div class="so-embed-block__body">
		<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={so_o?.frame} />
	</div>
	{#if hasNote && !before}<figcaption class="so-embed-block__note">{@render note()}</figcaption>{/if}
</figure>

<style>
	/* Plain inherits its surrounding panel’s ink. Coloured panels set both the ground and the ink. */
	.so-embed-block {
		container: so-embed-block / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.so-embed-block:where(.so-embed-block--tone-card) {
		padding: var(--so-space-md) min(5%, var(--so-space-md));
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-embed-block:where(.so-embed-block--tone-inverse) {
		padding: var(--so-space-md) min(5%, var(--so-space-md));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-embed-block:where(.so-embed-block--tone-campaign) {
		padding: var(--so-space-md) min(5%, var(--so-space-md));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-campaign, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}
	.so-embed-block__body {
		min-width: 0;
	}
	.so-embed-block__body:where(:empty) {
		display: none;
	}
	.so-embed-block__note {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.so-embed-block__label {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.so-embed-block__caption {
		max-width: 62ch;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: color-mix(in srgb, currentColor 86%, transparent);
	}
	:where(.so-embed-block__note) > :global(.so-embed-block__link) {
		--so-btn-fg: currentColor;
		color: inherit;
	}
	@container so-embed-block (min-width: 42rem) {
		:where(.so-embed-block--beside) > .so-embed-block__note {
			grid-column: 1;
			grid-row: 1;
			padding-inline-end: var(--so-space-md);
		}
		:where(.so-embed-block--beside) > .so-embed-block__body {
			grid-column: 2;
			grid-row: 1;
			width: 62cqi;
			max-width: 100%;
		}
	}

	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .so-embed-block--empty {
		display: none !important;
	}
</style>
