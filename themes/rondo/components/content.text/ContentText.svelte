<script>
	/**
	 * Text section: the text in a rail. A heavy ink rule opens it; from desktop the heading hangs in the first columns (a third by
	 * default, or the share the owner drags) and stays in view while the body runs in a reading column across the rest. The stacked
	 * layout keeps one reading column with the heading above it. Without a heading the text keeps its column, so it lines up with
	 * the sections around it.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'The studio',
		heading = 'How we work',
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
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if has(body)}
			<!-- The text's column: the whole of its share, whatever measure the text keeps inside it. -->
			<div class={['text__content', so_o?.content]}>
				<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
			</div>
		{/if}
	</div>
</section>

<style>
	.text {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.text:where(.text--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.text:where(.text--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.text__inner {
		--text-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	:where(.text--layout-stacked) .text__inner {
		max-width: var(--so-container-reading);
	}

	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The marker: a square in the brand colour and a mono label. */
	.text__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.text__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.text--tone-inverse) .text__eyebrow::before {
		background: var(--so-color-accent);
	}
	.text__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}

	.text__content {
		min-width: 0;
	}
	:where(.text__content) :global(.text__body) {
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}

	/* From desktop the heading takes its share of twelve (half by default, so the text starts on the half-way column
	   that Rondo's stepped openings share) and the text the rest, in its own column whether or not the heading is there,
	   held to a reading measure. The heading keeps clear of the text and stays in view beside a long one. Stacked, the
	   two stay one above the other. */
	@media (min-width: 1024px) {
		.text__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--text-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.text--layout-stacked) .text__inner {
			display: flex;
		}
		.text__content {
			grid-column: 2;
		}
		/* Beside the text the heading fills its share, short of the text by a column's breath. */
		.text__intro {
			max-width: none;
			padding-inline-end: var(--so-space-2xl);
		}
		.text__heading {
			max-width: none;
		}
		.text__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + 1.5rem);
		}
		:where(.text--layout-stacked) .text__intro {
			position: static;
		}
	}
	@media print {
		.text__intro {
			position: static;
		}
	}
</style>
