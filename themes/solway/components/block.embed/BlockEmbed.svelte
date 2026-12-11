<script>
	/**
	 * Embed, plain: content from another site and an optional caption, in a figure with nothing around it for the
	 * column, slot or design it is placed in. Its tone is a modifier class for the theme to design. It keeps the contract
	 * and carries no design: redesign it in the theme's own language.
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
	/* Each tone paints its ground; the card is a softly framed panel. */
	:where(.embed-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface);
	}
	:where(.embed-block--tone-card) {
		padding: var(--so-space-md);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
		--sx-panel: var(--so-color-surface-alt);
	}
	:where(.embed-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--sx-panel: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	.embed-block {
		display: grid;
		gap: var(--so-space-sm);
		margin: 0;
	}
	.embed-block__caption {
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .embed-block--empty {
		display: none !important;
	}
</style>
