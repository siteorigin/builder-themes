<script>
	/** A line from the article, the mark hanging outside the reading edge (D15). */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';

	let {
		quote = 'The bank does not care who paid for it. It only knows whether somebody came back after the last flood.',
		source = 'Ruth Ainsley, What the river keeps',
		sourceLink = null,
		marks = 'auto',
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
	// Preserve punctuation in pasted excerpts. The author can still quote a line of dialogue.
	const quoted = /^[“‘"'«‹「『„‚»《][\s\S]*[”’"'»›」』“‘«》]$/u;
	const marked = $derived(marks === 'always' || (marks === 'auto' && !quoted.test(String(quote).trim())));
</script>

<section
	class={['pullquote', 'so-section', `pullquote--tone-${variant_tone}`, long && 'pullquote--long', marked && 'pullquote--marked', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(quote)}
		<figure class={['pullquote__figure', so_o?.figure]}>
			<blockquote class="pullquote__blockquote">
				<p data-so-text={so_text?.('quote')} class={['pullquote__quote', so_o?.quote]}>{quote}</p>
			</blockquote>
			{#if has(source)}
				<figcaption class={['pullquote__source', so_o?.source]}>
					<SoLink data-so-text={so_text?.('source')} link={sourceLink} appearance="link" class="pullquote__credit">{source}</SoLink>
				</figcaption>
			{/if}
		</figure>
	{/if}
</section>

<style>
	/* The article's measure, as Text section sets it, so the quote lines up with the text around it. */
	.pullquote {
		align-content: center;
		overflow-wrap: anywhere;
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
		margin: 0 auto;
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
	.pullquote__quote:where(:lang(ja), :lang(zh), :lang(ko)) {
		font-style: normal;
	}
	.pullquote__quote:where(:lang(ja)) {
		quotes: '「' '」' '『' '』';
	}
	.pullquote__quote:where(:not(.pullquote--marked *)) {
		hanging-punctuation: first;
	}
	.pullquote__quote:where(.pullquote--long *) {
		text-wrap: pretty;
	}
	:where(.pullquote--marked) .pullquote__quote::before {
		content: open-quote;
		white-space: nowrap;
		position: absolute;
		inset-block-start: 0;
		inset-inline-end: 100%;
	}
	:where(.pullquote--marked) .pullquote__quote::after {
		content: close-quote;
	}

	/* The source: a sentence in the label face, regular and in the ground's own ink, on the text's start edge, so a
	 * credit that runs over two lines still reads (REVIEW.md D24). */
	.pullquote__source {
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		text-wrap: pretty;
	}

	:where(.pullquote__source) :global(.pullquote__credit) {
		color: inherit;
	}
	:where(.pullquote__source) :global(a.pullquote__credit) {
		display: inline-flex;
		align-items: center;
		min-inline-size: min(44px, 100%);
		min-block-size: 44px;
		max-inline-size: 100%;
	}
</style>
