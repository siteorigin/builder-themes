<script>
	/**
	 * Embed, Cruet's widescreen on a mat: the embedded content (a map, a menu, a booking page) in its frame, sitting in a paper
	 * mat (a thin padded hairline in the card and dark tones; bare when plain), with the caption beneath it on a dotted
	 * rule. The load button is a square paper rust mark, not a circle. Its tone is a modifier class.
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
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.embed-block) {
		--embed-block-ink: var(--so-color-text);
		--embed-block-quiet: var(--so-color-muted);
		--embed-block-edge: var(--so-color-border);
		--embed-block-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--embed-block-mat: transparent;
		--embed-block-pad: 0px;
	}
	:where(.embed-block--tone-card) {
		--embed-block-mat: var(--so-color-surface);
		--embed-block-pad: var(--so-space-xs);
	}
	:where(.embed-block--tone-inverse) {
		--embed-block-mat: var(--so-color-inverse);
		--embed-block-pad: var(--so-space-xs);
		--embed-block-ink: var(--so-color-on-inverse);
		--embed-block-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--embed-block-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--embed-block-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
	}
	/* The figure is a paper mat around the picture (in the card and dark tones); plain, it is only the picture. */
	.embed-block {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
		padding: var(--embed-block-pad);
		border: 1px solid var(--embed-block-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--embed-block-mat);
		color: var(--embed-block-ink);
	}
	:where(.embed-block--tone-default) {
		border-color: transparent;
	}
	.embed-block__caption {
		margin: 0;
		padding: var(--so-space-xs) var(--so-space-2xs) var(--so-space-2xs);
		border-block-start: 1px dotted var(--embed-block-rule);
		color: var(--embed-block-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.embed-block--tone-default) .embed-block__caption {
		padding-inline: 0;
	}
	/* design-lint-allow selector-weight: the runtime frame's rules weigh two classes, so these double the class to match */
	:where(.embed-block) :global(.so-embed__frame.so-embed__frame) {
		border-radius: var(--so-radius-sm);
		border-color: var(--embed-block-edge);
		background: var(--so-color-surface-alt);
	}
	/* design-lint-allow selector-weight: matches the runtime frame's weight */
	:where(.embed-block) :global(.so-embed__icon.so-embed__icon) {
		border-radius: var(--so-radius-sm);
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .embed-block--empty {
		display: none !important;
	}
</style>
