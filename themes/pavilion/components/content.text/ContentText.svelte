<script>
	/**
	 * Text section: rich text at the site’s reading width. By default the eyebrow and heading sit in a rail beside it
	 * (from desktop; above it on smaller screens); stacked places them above, and reading centres the whole column.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'About us',
		heading = 'A table for the neighbourhood',
		headingLevel = 'h2',
		body = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasTitle = $derived(has(eyebrow) || has(heading));
	// The editor can leave one empty paragraph after the last word is deleted. Lists carry runs of their own.
	const hasWords = (spans) => spans.some((span) => has(span.text));
	const hasBody = $derived((body ?? []).some((block) => {
		if (block.spans) return hasWords(block.spans);
		if (block.items) return block.items.some(hasWords);
		return has(block);
	}));
</script>

{#if hasTitle || hasBody || so_editing}
<section
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', so_o?.container]}>
		{#if hasTitle}
			<div class={['text__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['text__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if hasBody}
			<div class={['text__content', so_o?.content]}>
				<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.text {
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.text:where(.text--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.text:where(.text--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * The Container's split, in the side-by-side layout: how many of twelve columns the heading takes beside the text,
	 * from desktop up. The rail has a fixed basis and the text takes the rest, so the text's own padding never moves it.
	 */
	.text__inner {
		--text-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.text__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-color-brand);
	}
	:where(.text--tone-inverse) .text__eyebrow {
		color: var(--so-color-on-inverse);
	}
	.text__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		max-width: 20em;
	}
	.text__content {
		min-width: 0;
	}
	/* The reading layout centres the column, leaving the words aligned to their start edge. */
	:where(.text--layout-reading) .text__inner,
	:where(.text__content) :global(.text__body) {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 1024px) {
		:where(.text--layout-default) .text__inner {
			flex-direction: row;
			column-gap: var(--so-space-xl);
			align-items: flex-start;
		}
		:where(.text--layout-default) .text__intro {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--text-split) / 12);
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.text--layout-default) .text__content {
			flex: 1 1 0;
		}
		/* A lone heading can use the whole reading measure. */
		:where(.text--layout-default) .text__intro:where(:only-child) {
			flex-basis: 100%;
		}
	}
	@media (min-width: 768px) {
		.text__inner {
			gap: var(--so-space-xl);
		}
	}
</style>
