<script>
	/**
	 * Broadsheet's pull quote: a line lifted from the article and set between its paragraphs in the Heading 3 style in
	 * italic, its opening quotation mark hung outside the text so the words keep their edge, and the source in small
	 * capitals under it on the article's start edge. It stays in the article's column at every width, as Text section
	 * sets it (from desktop the middle of its start rail, reading measure and end margin); only the mark hangs into the
	 * margin (REVIEW.md D15).
	 */
	import { has } from '../runtime/util.js';

	let {
		quote = 'The bank does not care who paid for it. It only knows whether somebody came back after the last flood.',
		source = 'Ruth Ainsley, What the river keeps',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** A long excerpt wraps for its last line rather than evenly. */
	const long = $derived(has(quote) && String(quote).length > 140);
</script>

<section
	class={['pullquote', 'so-section', `pullquote--tone-${variant_tone}`, long && 'pullquote--long', so_o?.root, className]}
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
		--pullquote-measure: var(--so-container-reading);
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
	 * The quote in the Heading 3 style, in italic: a step up from the text around it (REVIEW.md D15). Its opening mark
	 * hangs outside the text's start edge, and its lines are balanced so a short quote never leaves a word or two
	 * stranded on the last. A face with no italic is never slanted by the browser, and Japanese stands upright in its
	 * own quotation marks. A long excerpt (over 140 characters) wraps for its last line instead, since balancing many
	 * lines still leaves a word alone at the end.
	 */
	.pullquote__quote {
		position: relative;
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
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

	/* On a tablet the article's column stands on the axis, as Text section centres it. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.pullquote__figure {
			margin-inline: auto;
		}
	}
	/* From desktop, Text section's three columns: the quote and its source keep to the reading column. */
	@media (min-width: 1024px) {
		.pullquote__figure {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, var(--pullquote-measure)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			max-width: none;
		}
		.pullquote__blockquote,
		.pullquote__source {
			grid-column: 2;
		}
	}
</style>
