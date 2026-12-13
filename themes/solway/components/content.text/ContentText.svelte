<script>
	/**
	 * A reading section: an eyebrow and heading, then rich text set in a column up to the site’s reading width, headings in the display face.
	 * Beside the text the heading is a rail on the start side; stacked, the heading sits above a centred column.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Changing an appointment',
		headingLevel = 'h2',
		lead = '',
		body = [],
		so_editing,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasBody = $derived(body?.some((block) => {
		if (block.spans) return block.spans.some((span) => has(span.text));
		if (block.items) return block.items.some((line) => line.some((span) => has(span.text)));
		return has(block);
	}));
</script>

{#if has(heading) || has(eyebrow) || hasBody || has(lead) || so_editing}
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
		{#if hasBody || has(lead)}
			<div class={['text__content', so_o?.content]}>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['text__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasBody}<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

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
		--text-split: 4;
		--text-measure: 27;
		gap: var(--so-space-lg);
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.text__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: min(var(--so-container-reading), var(--text-measure) * 1em);
	}
	:where(.text__content) :global(.text__body) {
		max-width: min(var(--so-container-reading), var(--text-measure) * 1em);
	}
	:where(.text--layout-stacked, .text--layout-centered) .text__inner {
		max-width: min(var(--so-container-reading), var(--text-measure) * 1em);
	}
	:where(.text--layout-centered) .text__intro {
		align-items: center;
		text-align: center;
	}
	/* Keep enough space for the paragraph when the section is placed in a narrow column. */
	@media (min-width: 1024px) {
		:where(.text--layout-default) .text__inner {
			flex-flow: row wrap;
			column-gap: var(--so-space-2xl);
		}
		:where(.text--layout-default) .text__intro {
			flex: 1 0 max(min(100%, 16rem), (100% - var(--so-space-2xl)) * var(--text-split) / 12);
			min-width: 0;
		}
		:where(.text--layout-default) .text__intro:where(:only-child) {
			flex-basis: 100%;
		}
		:where(.text--layout-default) .text__content {
			flex: 1 1 max(min(100%, 24rem), (100% - var(--so-space-2xl)) * (12 - var(--text-split)) / 12);
		}
	}

	/* Let the site's rich text styles supply the sizes. Keep subheads with the following paragraph. */
	:where(.text__content) :global(.text__body > * + h3) {
		margin-block-start: var(--so-space-xl);
	}
	:where(.text__content) :global(.text__body > * + h4) {
		margin-block-start: var(--so-space-lg);
	}
	:where(.text__content) :global(.text__body h3),
	:where(.text__content) :global(.text__body h4) {
		font-family: var(--so-text-h3-family);
		line-height: var(--so-text-h3-line-height);
		margin-block-end: var(--so-space-xs);
		break-after: avoid;
	}
	:where(.text__content) :global(.text__body blockquote) {
		border-inline-start: 2px solid var(--so-surface-ink, currentColor);
		padding-inline-start: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		break-inside: avoid;
	}
</style>
