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
</script>

<figure class={['embed-block', `embed-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<EmbedFrame {url} {title} {size} {height} {clickToLoad} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class="embed-block__caption">{caption}</figcaption>{/if}
</figure>

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. The only styles a plain template has: everything else is
	 * the theme's to design.
	 */
	:where(.embed-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.embed-block--tone-card) {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.embed-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
</style>
