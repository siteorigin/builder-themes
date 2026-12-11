<script>
	/**
	 * The strong move: the long-form rail. The heading group sits in a start rail and the text hangs from one strong
	 * rule in the wide column, held to a reading measure, its first paragraph set as a lead, with a rhythm that gives
	 * subheadings, lists, quotes and links room. Stacked below desktop, the same rule under the heading.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'A first conversation, then a plan you can use',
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
			<!-- The text's column: the whole of its share, with the rule on top; the text keeps its measure inside it. -->
			<div class={['text__content', so_o?.content]}>
				<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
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
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
	}

	/* The Container part. Its split is how many of twelve columns the heading takes beside the text, from desktop up. */
	.text__inner {
		--text-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.text--layout-stacked) .text__inner {
		max-width: 46rem;
	}

	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	/* A small gold square before the label: a mark, never the label's colour. */
	.text__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.text__eyebrow::before {
		content: '';
		flex: none;
		width: 7px;
		height: 7px;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 7px) / 2);
		background: var(--so-color-accent);
	}
	:where(.text--tone-inverse) .text__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.text__heading {
		max-width: 20ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}

	/* The one strong rule the text hangs from. */
	.text__content {
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	:where(.text__content) :global(.text__body) {
		max-width: 38em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}

	/* The rhythm of long text: a lead paragraph, subheadings that belong to what follows them, hairline-ruled quotes. */
	:global(.text__body > :where(p:first-child)) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:global(.text__body > :where(h2)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:global(.text__body > :where(h3)) {
		font-size: 1.125em;
	}
	:global(.text__body > :where(blockquote)) {
		margin-top: var(--so-space-lg);
		padding-inline-start: var(--so-space-lg);
		border-inline-start: 1px solid currentColor;
		font-size: 1.0625em;
	}
	:global(.text__body :where(strong)) {
		font-weight: var(--so-text-h3-weight);
	}
	:global(.text__body :where(.so-rich--number)) {
		font-variant-numeric: tabular-nums;
	}

	/* From desktop the heading takes its share of twelve and the text the rest, in its own column. */
	@media (min-width: 1024px) {
		.text__inner {
			--text-columns: max(2, var(--so-grid-columns));
			--text-span: round(max(1, min(var(--text-columns) - 1, var(--text-columns) * var(--text-split) / 12)), 1);
			--text-line: calc(var(--text-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--text-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		.text__intro {
			grid-column: 1 / var(--text-line);
		}
		:where(.text--layout-stacked) .text__inner {
			display: flex;
		}
		.text__content {
			grid-column: var(--text-line) / -1;
		}
		.text__heading {
			max-width: none;
		}
	}
</style>
