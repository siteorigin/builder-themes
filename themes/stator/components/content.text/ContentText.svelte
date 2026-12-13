<script>
	/**
	 * Text section: an eyebrow and a heading, then rich text. The heading is a rail at the start with the text at
	 * reading width beside it (the rail stays in view while a long text scrolls), or stacked above the text.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'How it works',
		heading = 'Follow a task from start to finish',
		headingLevel = 'h2',
		body = [],
		pinHeading = true,
		leadParagraph = false,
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
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, pinHeading && 'text--pin', leadParagraph && 'text--lead', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading)}
			<div class={['text__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['text__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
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
	/*
	 * A heading rail beside text held to reading width. The rail pins under the header while a long text scrolls, so
	 * the page's title stays with its answer. Stacked, the heading sits above the text on the same start edge. The
	 * split (Heading width, in twelfths of what the gap leaves) is read from the container's own variable.
	 */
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
	}
	.text__inner {
		--text-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-space-3xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.text__eyebrow {
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.text--tone-inverse) .text__eyebrow {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(.text--tone-inverse) .text__eyebrow::before {
		content: '';
		display: inline-block;
		width: 0.5em;
		height: 0.5em;
		margin-inline-end: 0.75em;
		border-radius: calc(var(--so-radius-sm) / 6);
		background: var(--so-color-accent);
		vertical-align: 0.05em;
	}
	.text__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.text__content {
		min-width: 0;
	}
	.text__body {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-weight: var(--so-text-body-weight);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* In a guide, the title and text share the reading column. A first paragraph can stand as a lead. */
	:where(.text--layout-reading) .text__inner {
		max-width: calc(var(--so-container-reading) + 2 * var(--so-container-gutter));
	}
	:where(.text--lead) :global(.text__body > :where(p:first-child)) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* Stacked, the heading keeps a measure of its own so a long one breaks into balanced lines. */
	:where(.text--layout-stacked) .text__heading {
		max-width: 20em;
	}
	@media (min-width: 1024px) {
		:where(.text--layout-default) .text__inner {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.text--layout-default) .text__heading {
			font-size: calc(var(--so-text-h2-size) * 0.8);
		}
		.text__intro:where(.text--layout-default .text__inner > *) {
			flex: 1 1 0;
		}
		.text__content:where(.text--layout-default .text__inner > *) {
			flex: 1 1 0;
		}
		:where(.text--layout-default .text__inner:has(> .text__content)) > .text__intro {
			flex: 0 0 calc((100% - var(--so-space-3xl)) * var(--text-split) / 12);
		}
	}
	@media screen and (min-width: 1024px) and (min-height: 480px) {
		.text__intro:where(.text--layout-default.text--pin .text__inner > :not(:only-child)) {
			position: sticky;
			top: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
		}
	}
</style>
