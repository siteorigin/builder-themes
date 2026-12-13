<script>
	/**
	 * A page of a letter: an ink rule across the measure, the heading under it in the margin (sticky beside the text
	 * from desktop up, or above it), and the text in one readable column whose first paragraph opens a size larger, as
	 * a standfirst does.
	 *
	 * As a statement, the first paragraph is the section: set at display size across the page, its bold words in the
	 * marking colour rather than heavier, so the figures or names in it stand out of a sentence that reads aloud. What
	 * follows it is ordinary text.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Our approach',
		heading = 'Why we start with your life, not your money',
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
	.text {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.text) {
		--text-mark: var(--so-color-brand);
	}
	:where(.text--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.text--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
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
		--text-mark: var(--so-color-accent);
	}

	.text__inner {
		--text-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.text__intro {
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.text__eyebrow {
		color: var(--text-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.text__eyebrow) + .text__heading {
		margin-block-start: var(--so-space-xs);
	}
	.text__heading {
		max-width: 14em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}

	.text__content {
		--text-lead-measure: 24;
		--text-rest-measure: 38;
		min-width: 0;
	}
	/* About 70 characters of 17px Inter a line, the measure docs/DESIGN.md allows. */
	:where(.text__content) :global(.text__body) {
		max-width: 33em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	/* The first paragraph opens a size larger, as a standfirst. */
	:where(.text__content) :global(.text__body > p:where(:first-child)) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* Beside the text from desktop up: both columns hang from the rule, and the heading holds its place as the text
	   scrolls past it. */
	@media (min-width: 1024px) {
		:where(.text--layout-default) .text__inner {
			flex-direction: row;
			gap: var(--so-grid-gutter);
		}
		:where(.text--layout-default) .text__intro {
			position: sticky;
			/* Below the sticky site header, which publishes its height, as the FAQ's and the steps' rails do. */
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			align-self: flex-start;
			flex: 0 0 calc((100% - var(--so-grid-gutter)) * var(--text-split) / 12);
		}
		:where(.text--layout-default) .text__content {
			flex: 1 1 0;
			padding-block-start: var(--so-space-lg);
			border-block-start: 1px solid currentColor;
		}
	}

	/* A statement: the first paragraph at display size, its bold words marked by colour. */
	.text__inner:where(.text--layout-statement .text__inner) {
		gap: var(--so-space-md);
	}
	.text__intro:where(.text--layout-statement .text__intro) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	.text__heading:where(.text--layout-statement .text__heading) {
		max-width: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.text--layout-statement .text__content) :global(.text__body > p:where(:first-child)) {
		max-width: calc(var(--text-lead-measure) * 1em);
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-h2-size) * 1.06);
		font-weight: var(--so-text-display-weight);
		line-height: 1.2;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: pretty;
	}
	:where(.text--layout-statement .text__content) :global(.text__body) {
		max-width: none;
	}
	:where(.text--layout-statement .text__content) :global(.text__body > p:where(:not(:first-child))) {
		max-width: calc(var(--text-rest-measure) * 1em);
		margin-block-start: var(--so-space-lg);
	}
	:where(.text--layout-statement .text__content) :global(.text__body > p:where(:first-child) strong) {
		color: var(--text-mark);
		font-weight: inherit;
	}
	@media (min-width: 768px) {
		:where(.text--layout-statement .text__content) :global(.text__body > p:where(:first-child)) {
			font-size: calc(var(--so-text-display-size) * 0.92);
			line-height: 1.16;
		}
	}
</style>
