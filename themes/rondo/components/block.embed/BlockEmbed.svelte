<script>
	/**
	 * Compact embed: content from another site in a sandboxed frame with an optional caption, sized to its column.
	 * Plain on paper, a strong-edged square box as Card, a solid ink field as Dark, with a mono caption.
	 * Rondo theme code component (a block).
	 *
	 * The frame (../runtime/EmbedFrame.svelte) takes only the HTTPS address of the content and, unless the placement
	 * turns it off, loads it only when a visitor presses Show. An empty or unusable address shows nothing.
	 */
	import { has } from '../runtime/util.js';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';
	import { parseEmbedUrl } from '../runtime/embed.js';

	let {
		url = '',
		title = '',
		size = '16:9',
		height = 480,
		clickToLoad = true,
		caption = '',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's box included; Edit keeps the box and its note.
	const empty = $derived(!parseEmbedUrl(url));
</script>

<figure class={['so-embed-block', `so-embed-block--tone-${variant_tone}`, empty && `so-embed-block--empty`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={so_o?.frame} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['so-embed-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

<style>
	/* Plain has no background of its own: its caption takes the colour of the text around it, so it reads on a dark
	   section as on a light one, and the root's Color sets it. Card and Dark paint their own and set their text. */
	.so-embed-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	}
	.so-embed-block:where(.so-embed-block--tone-card) {
		padding: var(--so-space-md);
		border: var(--so-border-strong);
		border-radius: 0;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-embed-block:where(.so-embed-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-embed-block__caption {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
		opacity: 0.8;
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .so-embed-block--empty {
		display: none !important;
	}
</style>
