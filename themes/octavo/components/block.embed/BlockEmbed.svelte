<script>
	/**
	 * Embed.
	 * The move: a hairline frame on the soft ground in the chosen ratio, whose click-to-load button names the
	 * content and its host in plain sans, with the direct link always under it, so a blocked embed still leaves
	 * the title and a way in. Caption in muted small sans. Its tone is a modifier class.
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
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Settings with nothing to load show nothing to visitors, caption and tone's box included; Edit keeps the box and its note.
	const empty = $derived(!parseEmbedUrl(url));

	// The notice can outgrow this minimum. The runtime sizes the live frame.
	const floor = $derived(size === 'fixed'
		? `${Math.max(100, Math.min(1600, Number(height) || 480))}px`
		: size === '1:1' ? '100cqi' : size === '4:3' ? '75cqi' : '56.25cqi');
</script>

{#if !empty || so_editing}
	<figure style:--embed-floor={floor} class={['embed-block', `embed-block--tone-${variant_tone}`, size === 'fixed' && height <= 200 && 'embed-block--compact', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={so_o?.frame} />
		{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['embed-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
	</figure>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	:where(.embed-block) {
		--embed-block-muted: var(--so-color-muted);
	}
	.embed-block {
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		margin: 0;
	}
	/* Each tone paints its ground at no specificity; the base stylesheet reads the tone class to colour links and
	   buttons for it. The card and dark grounds are padded and framed; the default sits on the page. */
	:where(.embed-block--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.embed-block--tone-card) {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		padding: var(--so-space-sm);
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
	}
	:where(.embed-block--tone-inverse) {
		--embed-block-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		padding: var(--so-space-sm);
		border-radius: var(--so-radius-sm);
	}
	/* The frame is drawn by the runtime's EmbedFrame (a fixed ratio, with its own link or button when nothing has loaded),
	   so it is reached through :global; the runtime's rules weigh two classes, these three. */
	/* design-lint-allow-component selector-weight: the runtime's frame rules weigh two classes (its own and Svelte's scope), so the skin that restyles them weighs three; a placement's styles on a part are important and still win */

	.embed-block :global(.so-embed__frame) {
		border: var(--so-border-default);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.embed-block :global(.so-embed__icon) {
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border-radius: 0;
		background: transparent;
		color: var(--so-color-brand);
	}
	.embed-block :global(.so-embed__label) {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.embed-block :global(.so-embed__title) {
		font-family: var(--so-text-h3-family);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-size: var(--so-text-body-size);
	}
	.embed-block :global(.so-embed__note) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 1;
		color: var(--so-color-muted);
	}
	.embed-block :global(.so-embed__links) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.embed-block :global(.so-embed__open) {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.embed-block__caption {
		max-width: 60ch;
		color: var(--embed-block-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* The runtime sets an inline ratio or height for the embedded page.
	   Only its notice gets a flexible height, until the visitor loads it. */
	@media screen {
		.embed-block :global(.so-embed) {
			container-type: inline-size;
		}
		.embed-block :global(.so-embed__frame:has(> .so-embed__show)) {
			container-type: normal;
			aspect-ratio: auto !important;
			height: auto !important;
			min-block-size: max(100px, var(--embed-floor));
		}
		.embed-block:where(.embed-block--compact) :global(.so-embed__show) {
			padding: var(--so-space-2xs) var(--so-space-sm);
			gap: var(--so-space-2xs);
		}
		.embed-block:where(.embed-block--compact) :global(.so-embed__icon) {
			display: none;
		}
	}
</style>
