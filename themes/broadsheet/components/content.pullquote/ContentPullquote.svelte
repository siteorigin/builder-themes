<script>
	/**
	 * Broadsheet's pull quote: a line lifted from the article and set large between its paragraphs, its opening
	 * quotation mark hung outside the text so the words keep their edge, and the source in small capitals under it.
	 * From desktop it sits on the article's three columns (Text section's start rail, reading measure and end margin):
	 * Into the margin, the quote projects from the reading column across the start rail at heading size while the
	 * source stays on the article's start edge; In the column, both keep to the reading column. Below desktop, both come
	 * back into the reading column, and the mark still hangs.
	 */
	import { has } from '../runtime/util.js';

	let {
		quote = 'The bank does not care who paid for it. It only knows whether somebody came back after the last flood.',
		source = 'Ruth Ainsley, What the river keeps',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** A long excerpt keeps the heading size even when it projects, and wraps for its last line rather than evenly. */
	const long = $derived(has(quote) && String(quote).length > 140);
</script>

<section
	class={['pullquote', 'so-section', `pullquote--tone-${variant_tone}`, `pullquote--layout-${variant_layout}`, long && 'pullquote--long', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(quote)}
		<figure class="pullquote__figure">
			<blockquote class="pullquote__blockquote">
				<p data-so-text={so_text?.('quote')} class={['pullquote__quote', so_o?.quote]}>{quote}</p>
			</blockquote>
			{#if has(source)}<figcaption data-so-text={so_text?.('source')} class={['pullquote__source', so_o?.source]}>{source}</figcaption>{/if}
		</figure>
	{/if}
</section>

<style>
	/* The article's measure, as Text section sets it, so the quote lines up with the text around it. */
	.pullquote {
		--pullquote-measure: min(var(--so-container-reading), 32rem);
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.pullquote:where(.pullquote--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.pullquote:where(.pullquote--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.pullquote__figure {
		max-width: var(--pullquote-measure);
		margin: 0;
	}
	.pullquote__blockquote {
		margin: 0;
		padding: 0;
		border: 0;
	}

	/*
	 * The quote in the headline face at a heading's size, but italic at the standfirst's reading weight: a voice from
	 * the text, not another headline. Its opening mark hangs outside the text's start edge, and its lines are balanced
	 * so a short quote never leaves a word or two stranded on the last. A face with no italic is never slanted by the
	 * browser, and Japanese stands upright in its own quotation marks. A long excerpt (over 140 characters) wraps for
	 * its last line instead, since balancing many lines still leaves a word alone at the end.
	 */
	.pullquote__quote {
		position: relative;
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-style: italic;
		font-synthesis-style: none;
		text-wrap: balance;
	}
	/* Japanese has no italic: the quote stands upright, in corner brackets, the opening one still hanging. */
	.pullquote__quote:where(:lang(ja)) {
		font-style: normal;
		quotes: '「' '」' '『' '』';
	}
	.pullquote__quote:where(.pullquote--long *) {
		text-wrap: pretty;
	}
	.pullquote__quote::before {
		content: open-quote;
		position: absolute;
		inset-block-start: 0;
		inset-inline-end: 100%;
	}
	.pullquote__quote::after {
		content: close-quote;
	}

	/* The source: small capitals in the label face, quiet, on the text's start edge, with the small text's leading so
	 * a long credit keeps its lines apart. */
	.pullquote__source {
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.pullquote--tone-inverse) .pullquote__source {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/*
	 * From desktop, Text section's three columns. Into the margin, the quote runs from the start rail's edge to the end
	 * of the reading column at the page-title size (a long excerpt keeps the heading size); the source keeps to the
	 * reading column.
	 */
	@media (min-width: 1024px) {
		.pullquote__figure {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, var(--pullquote-measure)) minmax(0, 0.8fr);
			column-gap: var(--so-space-2xl);
			max-width: none;
		}
		.pullquote__blockquote {
			grid-column: 2;
		}
		.pullquote__source {
			grid-column: 2;
		}
		:where(.pullquote--layout-default) .pullquote__blockquote {
			grid-column: 1 / 3;
		}
		:where(.pullquote--layout-default:not(.pullquote--long)) .pullquote__quote {
			font-family: var(--so-text-h1-family);
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
			letter-spacing: var(--so-text-h1-tracking);
			text-transform: var(--so-text-h1-transform, none);
		}
	}
</style>
