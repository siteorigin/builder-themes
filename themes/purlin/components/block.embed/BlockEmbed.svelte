<script>
	/**
	 * Embed: content from another site and an optional caption, in a figure with nothing around it for the
	 * column, slot or design it is placed in.
	 *
	 * The site's runtime EmbedFrame does the framing: it accepts only an HTTPS address, sandboxes the content at the
	 * chosen size and, unless the placement turns click-to-load off, loads it only once a visitor presses Show. With no
	 * address it can use, nothing shows.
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

<figure class={['embed-block', `embed-block--tone-${variant_tone}`, empty && `embed-block--empty`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={so_o?.frame} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['embed-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>

<style>
	/*
	 * Purlin's embed: the other site's content in a squared frame, its caption a small plain line under it. Plain sits on
	 * the page (its caption takes the text around it); Card is white with a hairline edge; Dark paints its own ground.
	 */
	:where(.embed-block--tone-default) { background-color: transparent; color: inherit; }
	:where(.embed-block--tone-card) { background-color: var(--so-color-surface); color: var(--so-color-text); }
	:where(.embed-block--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }

	.embed-block { display: grid; gap: var(--so-space-sm); width: 100%; min-width: 0; max-width: 100%; margin: 0; }
	.embed-block--tone-card, .embed-block--tone-inverse { padding: var(--so-space-md); border-radius: var(--so-radius-md); }
	.embed-block--tone-card { border: 1px solid var(--so-color-border); }
	.embed-block--tone-inverse { border: 1px solid color-mix(in srgb, currentColor 24%, transparent); }
	:where(.embed-block) :global(.so-embed__frame) { border-radius: var(--so-radius-sm); }
	.embed-block__caption { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: color-mix(in srgb, currentColor 78%, transparent); }
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .embed-block--empty {
		display: none !important;
	}
</style>
