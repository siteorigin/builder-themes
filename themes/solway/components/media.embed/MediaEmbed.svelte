<script>
	/** Keep the provider link available without scripts. The runtime controls the sandbox and the decision to load. */
	import { has } from '../runtime/util.js';
	import EmbedFrame from '../runtime/EmbedFrame.svelte';
	import { parseEmbedUrl } from '../runtime/embed.js';

	let {
		eyebrow = '',
		heading = '',
		headingLevel = 'h2',
		lead = '',
		url = '',
		title = '',
		size = '16:9',
		height = 480,
		clickToLoad = true,
		caption = '',
		variant_tone = 'default',
		variant_layout = 'beside',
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

<!-- Keep a page title even when the embedded page is missing. -->
{#if ready || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['embed-section', 'so-section', `embed-section--tone-${variant_tone}`, `embed-section--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['embed-section__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['embed-section__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['embed-section__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['embed-section__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['embed-section__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if ready || so_editing}
			<figure data-fixed={size === 'fixed' || undefined} data-compact={size === 'fixed' && height <= 200 || undefined} class={['embed-section__body', so_o?.body]}>
				<EmbedFrame {url} {title} {size} {height} {clickToLoad} class={so_o?.frame} />
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['embed-section__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		{/if}
	</div>
</section>
{/if}

<style>
	.embed-section {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.embed-section:where(.embed-section--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.embed-section:where(.embed-section--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.embed-section__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.embed-section__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.embed-section--tone-inverse) .embed-section__eyebrow {
		color: var(--so-color-accent);
	}
	.embed-section__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: var(--so-container-reading);
		text-wrap: balance;
	}
	.embed-section__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		margin-block-start: var(--so-space-xs);
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-inverse) .embed-section__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.embed-section:where(.embed-section--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.embed-section--tone-opening) .embed-section__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.embed-section--tone-opening) .embed-section__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	.embed-section__inner {
		--embed-section-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-grid-gutter);
		max-width: var(--so-container-content);
		width: 100%;
		min-width: 0;
		margin-inline: auto;
	}
	.embed-section__intro {
		max-width: var(--so-container-reading);
	}
	:where(.embed-section--layout-column) .embed-section__inner {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 768px) {
		:where(.embed-section--layout-beside) .embed-section__inner {
			flex-flow: row wrap;
			align-items: start;
		}
		:where(.embed-section--layout-beside) .embed-section__intro {
			flex: 1 0 max(min(100%, 16rem), (100% - var(--so-grid-gutter)) * var(--embed-section-split) / 12);
		}
		:where(.embed-section--layout-beside) .embed-section__body {
			flex: 1 1 max(min(100%, 22rem), (100% - var(--so-grid-gutter)) * (12 - var(--embed-section-split)) / 12);
		}
	}
	.embed-section__body {
		display: grid;
		gap: var(--so-space-sm);
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		min-width: 0;
		width: 100%;
	}
	.embed-section__caption {
		max-width: 32em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.embed-section--tone-default, .embed-section--tone-muted) .embed-section__caption {
		color: var(--so-color-muted);
	}
	:where(.embed-section--tone-opening) .embed-section__caption {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.embed-section--tone-inverse) .embed-section__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	/* The runtime keeps the loaded frame at the chosen height. Before that, reserve enough
	   room for the complete name and provider even when the column is only a few words wide. */
	@media screen {
		.embed-section :global(div:where(.so-embed__frame:has(.so-embed__show))) {
			container-type: inline-size;
			overflow: visible;
			min-height: auto;
		}
		.embed-section :where([data-fixed]) :global(div:where(.so-embed__frame:has(.so-embed__show))) {
			min-height: min-content;
		}
		.embed-section :global(:is(button, div):where(.so-embed__show)) {
			min-height: min-content;
			border-radius: inherit;
		}
		.embed-section :global(span:where(.so-embed__title)),
		.embed-section :global(span:where(.so-embed__note)) {
			max-width: min(100%, 36ch);
			overflow-wrap: anywhere;
		}
		.embed-section :where([data-compact]) :global(:is(button, div):where(.so-embed__show)) {
			gap: var(--so-space-xs);
			padding: var(--so-space-xs) var(--so-space-sm);
			line-height: var(--so-text-small-line-height);
		}
		.embed-section :where([data-compact]) :global(svg:where(.so-embed__icon)) {
			display: none;
		}
	}
	/* The action still works before the visitor loads anything from the provider. */
	.embed-section :global(a:where(.so-embed__open)) {
		max-width: 100%;
		font-weight: var(--so-text-button-weight);
		text-decoration-color: color-mix(in srgb, currentColor 50%, transparent);
	}
	/* On screen the link is a line of text, its arrow a box of its own after the last word, so the underline stays on
	   the words. The arrow counts no width, so it keeps to the last word's line, and draws in the room the link keeps at
	   its end. */
	@media screen {
		.embed-section :global(a:where(.so-embed__open)) {
			display: inline-block;
			align-content: center;
			padding-inline-end: calc(0.4em + 1em + 3px);
		}
		.embed-section :global(a:where(.so-embed__open))::after {
			content: '↗';
			content: '↗' / '';
			display: inline-block;
			contain: inline-size;
			white-space: nowrap;
			text-indent: 0.4em;
		}
		.embed-section :global(a:where(.so-embed__open:dir(rtl)))::after {
			content: '↖';
			content: '↖' / '';
		}
	}
	@media (hover: hover) {
		.embed-section :global(a:where(.so-embed__open:hover)) {
			text-decoration-color: currentColor;
		}
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.embed-section :global(a:where(.so-embed__open))::after {
			transition: text-indent 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.embed-section :global(a:where(.so-embed__open:hover))::after {
			text-indent: calc(0.4em + 3px);
		}
	}
</style>
