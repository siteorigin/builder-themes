<script>
	/**
	 * Compact embed: content from another site in a sandboxed frame with an optional caption, sized to its column.
	 * Foundation theme code component (a block).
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
		captionAlign = 'start',
		variant_layout = 'default',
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

<figure
	class={[
		'so-embed-block',
		`so-embed-block--tone-${variant_tone}`,
		size === 'fixed' && 'so-embed-block--fixed',
		`so-embed-block--layout-${variant_layout}`,
		`so-embed-block--align-${captionAlign}`,
		empty && `so-embed-block--empty`,
		so_o?.root,
		className
	]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={['so-embed-block__object', so_o?.frame]} />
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
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.so-embed-block:where(.so-embed-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.so-embed-block) :global(.so-embed-block__object) {
		margin-inline: auto;
	}
	.so-embed-block:where(.so-embed-block--layout-beside:has(> .so-embed-block__caption)) {
		flex-flow: row wrap;
		gap: var(--so-space-lg);
	}
	:where(.so-embed-block--layout-beside:has(> .so-embed-block__caption)) :global(.so-embed-block__object) {
		flex: 3 1 min(100%, 24rem);
	}
	:where(.so-embed-block--layout-beside) .so-embed-block__caption {
		flex: 1 1 min(100%, 12rem);
		min-width: 0;
	}
	:where(.so-embed-block--layout-above) .so-embed-block__caption {
		order: -1;
	}
	:where(.so-embed-block--align-center) .so-embed-block__caption {
		text-align: center;
		margin-inline: auto;
	}
	:where(.so-embed-block--align-end) .so-embed-block__caption {
		text-align: end;
		margin-inline-start: auto;
	}
	.so-embed-block__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		line-height: var(--so-text-small-line-height);
		color: inherit;
		opacity: 0.78;
	}
	/* Nothing to show: nothing at all outside Edit, where the box and its note stay for the author. Important, since a
	   placement's own layout would otherwise bring the box back. */
	:global(:where(html:not([data-so-editing]))) .so-embed-block--empty {
		display: none !important;
	}

	/* A fixed height needs the minimum height of the prompt. A ratio needs
	   an automatic minimum and a non-scrolling frame so it can grow taller.
	   The iframe still gets exactly the dimensions chosen by the author. */
	.so-embed-block:where(.so-embed-block--fixed) {
		--prompt-minimum: min-content;
	}
	.so-embed-block :global(div:where(:has(> button, > div:only-child))) {
		container-type: inline-size;
		min-height: var(--prompt-minimum, auto);
		overflow: clip;
	}
	.so-embed-block :global(button) {
		min-height: min-content;
	}
</style>
