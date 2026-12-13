<script>
	/**
	 * Compact embed: content from another site in a sandboxed frame with an optional caption, sized to its column.
	 * Plain on paper, a strong-edged square box as Card, a solid ink field as Dark, with a caption.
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

<figure class={['so-embed-block', variant_tone !== 'default' && `so-embed-block--tone-${variant_tone}`, empty && `so-embed-block--empty`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		overflow-wrap: anywhere;
	}
	/* The square frame reserves room for the provider's name as well as the work. */
	.so-embed-block :global(div:where(.so-embed__frame)) {
		border: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
	}
	/* A fixed height applies to the loaded frame. Before activation, allow enough height for
	   the button, even when a 100px player has a long title or the text is enlarged. */
	.so-embed-block :global(div:where(.so-embed__frame:has(.so-embed__show))) {
		container-type: inline-size;
		min-height: min-content;
	}
	.so-embed-block :global(div:where(.so-embed__show--waiting)) {
		position: static;
		height: auto;
		text-align: start;
	}
	.so-embed-block :global(button:where(.so-embed__show)) {
		align-items: start;
		justify-content: end;
		gap: var(--so-space-xs);
		padding: var(--so-space-md);
		text-align: start;
	}
	.so-embed-block :global(button:where(.so-embed__show:focus-visible)) {
		outline: 3px solid currentColor;
		outline-offset: -6px;
	}
	.so-embed-block :global(svg:where(.so-embed__icon)) {
		width: 3rem;
		height: 3rem;
		padding: var(--so-space-sm);
		border-radius: 0;
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.so-embed-block :global(span:where(.so-embed__label, .so-embed__note)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		max-inline-size: 100%;
		opacity: 1;
	}
	.so-embed-block :global(span:where(.so-embed__title)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.so-embed-block :global(p:where(.so-embed__links)) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.so-embed-block :global(a:where(.so-embed__open)) {
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		.so-embed-block :global(button:where(.so-embed__show:hover) svg:where(.so-embed__icon)) {
			background: var(--so-color-brand-strong);
		}
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .so-embed-block--empty {
		display: none !important;
	}
</style>
