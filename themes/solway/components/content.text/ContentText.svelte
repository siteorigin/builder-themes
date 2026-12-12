<script>
	/**
	 * A reading section: an eyebrow and heading, then rich text set in a 680px column, headings in the display face.
	 * Beside the text the heading is a rail on the start side; stacked, the heading sits above a centred column.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'How we handle your information',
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
/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.text {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.text:where(.text--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.text:where(.text--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.text__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
.text__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.text--tone-inverse) .text__eyebrow {
		color: var(--so-color-accent);
	}

	/* The Container's split, outside the stacked layout: how many of twelve columns the heading takes beside the text,
	   from desktop up, each its share of what the gap leaves; the text then holds a 680px reading column. Stacked
	   below, and in the Stacked layout, the heading sits above the column. */
	.text__inner {
		--text-split: 4;
		gap: var(--so-space-lg);
	}
	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.text__heading {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.text__content {
		min-width: 0;
	}
	:where(.text__content) :global(.text__body) {
		max-width: var(--so-container-reading);
	}
	:where(.text--layout-stacked) .text__inner {
		max-width: var(--so-container-reading);
	}
	@media (min-width: 1024px) {
		:where(.text--layout-default) .text__inner {
			flex-direction: row;
			gap: var(--so-space-2xl);
		}
		:where(.text--layout-default) .text__intro {
			flex: 0 0 calc((100% - var(--so-space-2xl)) * var(--text-split) / 12);
			min-width: 0;
		}
		:where(.text--layout-default) .text__content {
			flex: 1 1 0;
		}
	}

	/* Text set for reading: the body's own headings (Heading 3 and 4 in rich text) in the display face, Heading 3 a step
	   above Heading 4, each with room above it and close to the paragraph it introduces; a quote set in the display
	   face too, and lists and paragraphs at the body's rhythm. */
	:where(.text__content) :global(.text__body > * + h3) {
		margin-block-start: var(--so-space-xl);
	}
	:where(.text__content) :global(.text__body > * + h4) {
		margin-block-start: var(--so-space-lg);
	}
	:where(.text__content) :global(.text__body h3),
	:where(.text__content) :global(.text__body h4) {
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		line-height: var(--so-text-h3-line-height);
		margin-block-end: var(--so-space-sm);
	}
	:where(.text__content) :global(.text__body h3) {
		font-size: calc(var(--so-text-h3-size) * 1.12);
	}
	:where(.text__content) :global(.text__body h4) {
		font-size: var(--so-text-lead-size);
	}
	:where(.text__content) :global(.text__body blockquote) {
		padding-inline-start: 0;
		border: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		color: var(--so-color-brand);
	}
	:where(.text--tone-inverse .text__content) :global(.text__body blockquote) {
		color: var(--so-color-accent);
	}
</style>
