<script>
	/** Keep the provider link available without scripts. The runtime controls the sandbox and the decision to load. */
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
	const ready = $derived(!!parseEmbedUrl(url));
</script>

{#if ready || so_editing}
<figure data-fixed={size === 'fixed' || undefined} data-compact={size === 'fixed' && height <= 200 || undefined} class={['embed-block', `embed-block--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={so_o?.frame} />
	{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['embed-block__caption', so_o?.caption]}>{caption}</figcaption>{/if}
</figure>
{/if}

<style>
	.embed-block {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		gap: var(--so-space-sm);
		margin: 0;
	}
	.embed-block:where(.embed-block--tone-default) {
		color: inherit;
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.embed-block:where(.embed-block--tone-card, .embed-block--tone-inverse) {
		padding: var(--so-space-md);
		border-radius: var(--so-radius-lg);
	}
	.embed-block:where(.embed-block--tone-card) {
		border: 1px solid var(--so-color-border);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.embed-block:where(.embed-block--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.embed-block__caption {
		max-width: 32em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.embed-block--tone-card) .embed-block__caption {
		color: var(--so-color-muted);
	}
	:where(.embed-block--tone-inverse) .embed-block__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	/* The runtime keeps the loaded frame at the chosen height. Before that, reserve enough
	   room for the complete name and provider even when the column is only a few words wide. */
	@media screen {
		.embed-block :global(div:where(.so-embed__frame:has(.so-embed__show))) {
			container-type: inline-size;
			overflow: visible;
			min-height: auto;
		}
		.embed-block:where([data-fixed]) :global(div:where(.so-embed__frame:has(.so-embed__show))) {
			min-height: min-content;
		}
		.embed-block :global(:is(button, div):where(.so-embed__show)) {
			min-height: min-content;
			border-radius: inherit;
		}
		.embed-block :global(span:where(.so-embed__title)),
		.embed-block :global(span:where(.so-embed__note)) {
			max-width: min(100%, 36ch);
			overflow-wrap: anywhere;
		}
		.embed-block:where([data-compact]) :global(:is(button, div):where(.so-embed__show)) {
			gap: var(--so-space-xs);
			padding: var(--so-space-xs) var(--so-space-sm);
			line-height: var(--so-text-small-line-height);
		}
		.embed-block:where([data-compact]) :global(svg:where(.so-embed__icon)) {
			display: none;
		}
	}
	/* The action still works before the visitor loads anything from the provider. */
	.embed-block :global(a:where(.so-embed__open)) {
		max-width: 100%;
		font-weight: var(--so-text-button-weight);
		text-decoration-color: color-mix(in srgb, currentColor 50%, transparent);
	}
	/* On screen the link is a line of text, its arrow a box of its own after the last word, so the underline stays on
	   the words. The arrow counts no width, so it keeps to the last word's line, and draws in the room the link keeps at
	   its end. */
	@media screen {
		.embed-block :global(a:where(.so-embed__open)) {
			display: inline-block;
			align-content: center;
			padding-inline-end: calc(0.4em + 1em + 3px);
		}
		.embed-block :global(a:where(.so-embed__open))::after {
			content: '↗';
			content: '↗' / '';
			display: inline-block;
			contain: inline-size;
			white-space: nowrap;
			text-indent: 0.4em;
		}
		.embed-block :global(a:where(.so-embed__open:dir(rtl)))::after {
			content: '↖';
			content: '↖' / '';
		}
	}
	@media (hover: hover) {
		.embed-block :global(a:where(.so-embed__open:hover)) {
			text-decoration-color: currentColor;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.embed-block :global(a:where(.so-embed__open))::after {
			transition: text-indent 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.embed-block :global(a:where(.so-embed__open:hover))::after {
			text-indent: calc(0.4em + 3px);
		}
	}
</style>
