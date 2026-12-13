<script>
	/**
	 * A page of a letter: an ink rule across the measure, the heading under it in the margin (sticky beside the text
	 * on a wide page, or above it). A notice has a quiet single column with room below for its review date.
	 *
	 * As a statement, the first paragraph is the section: set at display size across the page, its bold words in the
	 * marking colour rather than heavier, so the figures or names in it stand out of a sentence that reads aloud. What
	 * follows it is ordinary text.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Our approach',
		heading = 'What would you like to keep doing?',
		headingLevel = 'h2',
		body = [],
		note = '',
		enlargeFirst = true,
		pinHeading = true,
		showRule = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const intro = $derived(has(eyebrow) || has(heading));
	const prose = $derived(body?.some((line) =>
		line?.spans ? line.spans.some((span) => has(span.text)) : has(line)
	));
	const content = $derived(prose || has(note));
	const empty = $derived(!intro && !content);
</script>

<section
	class={[
		'text', !empty && 'so-section',
		showRule && variant_layout !== 'statement' && 'text--ruled',
		pinHeading && 'text--pinned',
		enlargeFirst && 'text--lead',
		intro && content && variant_layout === 'default' && 'text--beside',
		`text--tone-${variant_tone}`, `text--layout-${variant_layout}`, so_o?.root, className
	]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', so_o?.container]}>
		{#if intro}
			<div class={['text__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['text__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if content}
			<div class={['text__content', so_o?.content]}>
				{#if prose}<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['text__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.text {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		container: prose / inline-size;
		overflow-wrap: anywhere;
		align-content: center;
		padding: var(--so-space-section) var(--so-container-gutter);
	}
	.text:where([hidden]) {
		display: none;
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
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.text__intro {
		min-width: 0;
	}
	:where(.text--ruled) .text__intro {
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
		max-width: 18em;
		text-wrap: balance;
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
	/* The line stays readable on a wide page, even without a heading. */
	:where(.text__content) :global(.text__body) {
		max-width: 33em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.text__note {
		max-width: 38em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.text__note:where(:not(:first-child)) {
		margin-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 32%, transparent);
		padding-block-start: var(--so-space-sm);
	}
	/* The first paragraph opens a size larger, as a standfirst. */
	:where(.text--lead .text__content) :global(.text__body > p:where(:first-child)) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The heading and prose share a rule only when both columns are present. */
	@container prose (min-width: 56rem) {
		:where(.text--beside) .text__inner {
			--text-columns: max(2, var(--so-grid-columns));
			--text-span: round(max(1, min(var(--text-columns) - 1, var(--text-columns) * var(--text-split) / 12)), 1);
			grid-template-columns: repeat(var(--text-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.text--beside) .text__intro {
			grid-column: 1 / span var(--text-span);
			align-self: start;
		}
		:where(.text--beside) .text__heading {
			max-width: 14em;
		}
		:where(.text--beside) .text__content {
			grid-column: calc(var(--text-span) + 1) / -1;
		}
		:where(.text--beside.text--ruled) .text__content {
			padding-block-start: var(--so-space-lg);
			border-block-start: 1px solid currentColor;
		}
		@media screen and (min-height: 36rem) {
			:where(.text--beside.text--pinned) .text__intro {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			}
		}
	}

	/* A notice reads down the middle of a sheet. */
	:where(.text--layout-reading) .text__inner {
		max-width: min(var(--so-container-reading), 33em);
		font-size: var(--so-text-body-size);
	}

	/* A statement: the first paragraph at display size, its bold words marked by colour. */
	:where(.text--layout-statement, .text--layout-reading) .text__inner {
		gap: var(--so-space-md);
	}
	:where(.text--layout-statement, .text--layout-reading) .text__heading {
		max-width: 24em;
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
	:where(.text--layout-statement .text__content) :global(.text__body > :where(:not(p:first-child))) {
		max-width: calc(var(--text-rest-measure) * var(--so-text-body-size));
	}
	:where(.text--layout-statement .text__content) :global(.text__body > p:where(:first-child + p)) {
		margin-block-start: var(--so-space-lg);
	}
	:where(.text--layout-statement .text__content) :global(.text__body > p:where(:first-child) strong) {
		color: var(--text-mark);
		font-weight: inherit;
	}
	@container prose (min-width: 44rem) {
		:where(.text--layout-statement .text__content) :global(.text__body > p:where(:first-child)) {
			font-size: calc(var(--so-text-display-size) * 0.92);
			line-height: 1.16;
		}
	}
</style>
