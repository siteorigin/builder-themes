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
	/* Waypost: square, ruled and token-only. A block sits inside a column or slot, so it carries no section padding. */

	.embed-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		min-width: 0;
		max-width: 100%;
		margin: 0;
	--embed-rule: var(--so-color-border);
	--embed-muted: var(--so-color-muted);
	--embed-accent: var(--so-color-brand);
		color: var(--so-color-text);
	}
	.embed-block:where(.embed-block--tone-default) {
		background: none;
	}
	.embed-block:where(.embed-block--tone-card) {
		padding: var(--so-space-lg);
		border: 1px solid var(--embed-rule);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.embed-block:where(.embed-block--tone-inverse) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--embed-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--embed-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--embed-accent: var(--so-color-accent);
	}

	/* The caption hangs under the frame, start-aligned and small, with a hairline above it. */
	.embed-block__caption {
		max-width: var(--so-container-reading);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid var(--embed-rule);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--embed-muted);
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. */
	:global(:where(html:not([data-so-editing]))) .embed-block--empty {
		display: none !important;
	}
</style>
