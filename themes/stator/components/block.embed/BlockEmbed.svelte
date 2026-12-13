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
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const source = $derived(parseEmbedUrl(url));
</script>

{#if so_editing || source}
<figure
	class={[
		'embed-block', `embed-block--tone-${variant_tone}`,
		size === 'fixed' && 'embed-block--fixed',
		size === 'fixed' && height <= 200 && 'embed-block--compact',
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['embed-block__frame', so_o?.frame]} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['embed-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>
{/if}

<style>
	:where(.embed-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.embed-block--tone-card) {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 14%, transparent);
		border-radius: var(--so-radius-lg);
		box-shadow: var(--so-shadow-md);
	}
	:where(.embed-block--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		border-radius: var(--so-radius-lg);
	}
	:where(.embed-block--tone-card, .embed-block--tone-inverse) {
		padding: var(--so-space-md);
	}
	:where(.embed-block) {
		--embed-block-muted: var(--so-color-muted);
	}
	:where(.embed-block--tone-inverse) {
		--embed-block-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	.embed-block {
		display: grid;
		gap: var(--so-space-sm);
		margin: 0;
		min-width: 0;
	}
	:where(.embed-block) :global(.so-embed__frame) {
		box-shadow: var(--so-shadow-md);
	}
	:where(.embed-block--tone-card, .embed-block--tone-inverse) :global(.so-embed__frame) {
		box-shadow: none;
	}
	:where(.embed-block) :global(.so-embed__label),
	:where(.embed-block) :global(.so-embed__note),
	:where(.embed-block) :global(.so-embed__open) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
	}
	:where(.embed-block) :global(.so-embed__label) {
		text-transform: uppercase;
	}

	/* While the prompt is present its words set a minimum, even at the
	   shortest player height. The runtime ships its own sizing rules after
	   this stylesheet in thumbnails. Only override the prompt, never the
	   loaded frame or the part an author can size. */
	@media screen {
		.embed-block :global(:where(.so-embed__frame:has(> .so-embed__show))) {
			container-type: normal !important;
			min-height: auto !important;
			overflow: clip !important;
		}
		.embed-block--fixed :global(:where(.so-embed__frame:has(> .so-embed__show))) {
			min-height: max-content !important;
		}
		.embed-block :global(:where(.so-embed__show)) {
			position: static !important;
			height: auto !important;
			min-height: max-content;
		}
		/* Without scripting the host link is the way in. Keep it near the title. */
		:where(:global(:root:not(.so-js))) .embed-block :global(:where(.so-embed__frame)) {
			aspect-ratio: auto !important;
			height: auto !important;
			min-height: auto !important;
		}
		.embed-block--compact :global(:where(.so-embed__icon)) {
			display: none;
		}
		.embed-block--compact :global(:where(.so-embed__show)) {
			gap: var(--so-space-2xs);
			padding: var(--so-space-sm);
		}
	}
	.embed-block__caption {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--embed-block-muted);
	}
</style>
