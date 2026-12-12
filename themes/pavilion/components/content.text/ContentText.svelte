<script>
	/**
	 * Text section: rich text in a 720px reading column. By default the eyebrow and heading sit in a rail beside it
	 * (from desktop; above it on smaller screens); the stacked layout puts them above the column.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'About us',
		heading = 'Who we are and what we do',
		headingLevel = 'h2',
		body = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading)}
			<div class={['text__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="text__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if has(body)}
			<div class={['text__content', so_o?.content]}>
				<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
			</div>
		{/if}
	</div>
</section>

<style>
	:where(.text--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.text--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.text--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.text {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	/*
	 * The Container's split, outside the stacked layout: how many of twelve columns the heading takes beside the text,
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
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.text__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		color: var(--so-surface-ink, var(--so-color-brand));
		margin-block-end: calc(var(--so-space-xs) - var(--so-space-sm));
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
	/* The reading column: 720px at most, started at the content's own edge. */
	:where(.text__content) :global(.text__body) {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 1024px) {
		:where(.text:not(.text--layout-stacked)) .text__inner {
			flex-direction: row;
			column-gap: var(--so-space-xl);
			align-items: flex-start;
		}
		:where(.text:not(.text--layout-stacked)) .text__intro {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--text-split) / 12);
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.text:not(.text--layout-stacked)) .text__content {
			flex: 1 1 0;
		}
	}
	@media (min-width: 768px) {
		.text__inner {
			gap: var(--so-space-xl);
		}
	}
</style>
