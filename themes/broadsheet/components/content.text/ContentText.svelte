<script>
	/**
	 * Broadsheet's article: running text on the reading measure, container.reading taken whole (REVIEW.md D4). The
	 * kicker and headline stand centred over the article's column; in the other layout they take a wide column of their
	 * own beside it from desktop (REVIEW.md D37). Under a headline the first paragraph
	 * opens with a drop cap; text without one continues an article and opens plainly, unless its first letter is set. A quote block in the text
	 * is an extract that stays in the article's column: the body's type, stepped in space.lg from its start edge, with a
	 * body line of room above and below; nothing moves into the margin (D15).
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Editor’s letter',
		heading = 'On the work of repair',
		headingLevel = 'h2',
		body = [],
		variant_tone = 'default',
		variant_layout = 'stacked',
		variant_initial = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, `text--initial-${variant_initial}`, (has(eyebrow) || has(heading)) && 'text--opening', (variant_initial === 'large' || (variant_initial === 'default' && (has(eyebrow) || has(heading)))) && 'text--initial', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading)}
			<div class="text__head">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['text__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if has(body)}<div class="text__column"><SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} /></div>{/if}
	</div>
</section>

<style>
	/*
	 * The measure: the theme's reading width, whole, about 76 characters of the body at 20 px (REVIEW.md D4).
	 * content.pullquote sets its columns from the same three values, so a quote lines up with the article around it.
	 */
	.text {
		align-content: center;
		--text-measure: var(--so-container-reading);
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.text:where(.text--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.text:where(.text--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The heading and the text. The heading's width is how many of twelve parts it takes beside the text, from desktop
	   up: at its default the text has the article's measure whole, and each step gives a twelfth to one or the other. */
	.text__inner {
		--text-split: 4;
	}

	/* The opening to the text is the item tier, space.2xl, at every width. */
	.text__head {
		max-width: var(--so-container-reading);
		margin-block-end: var(--so-space-2xl);
	}
	/* The dateline `space.lg` over the headline, so it reads at a glance and is not stuck to it (REVIEW.md D19). */
	.text__eyebrow {
		margin-block-end: var(--so-space-lg);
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
	/* A label with no headline under it is the piece's byline (an article's author, the lead essay's "By …"): it takes
	   its headline's ink, the ground's primary ink, which it inherits, so the name reads with the headline above it
	   rather than as a kicker (REVIEW.md D7). */
	.text__eyebrow:where(:only-child) {
		color: inherit;
	}
	.text__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.text__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	/* The running text: the reading face at text size, on the measure. */
	:where(.text) :global(.text__body) {
		max-width: var(--text-measure);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}

	/*
	 * The drop cap: the first letter of an opening paragraph in the headline face, sunk three lines deep (two on a phone).
	 * Where the browser sets initial letters it fits them to the lines; elsewhere a floated letter comes close, its size
	 * worked from the body's line height (three lines of 1.6 and a cap height), not a type step.
	 */
	/* The opening paragraph holds its letter, so a short one never pushes the next paragraph's first line in. */
	:where(.text--initial) :global(.text__body > p:where(:first-child)) {
		display: flow-root;
	}
	:where(.text--initial) :global(.text__body > p:where(:first-child)::first-letter) {
		float: inline-start;
		margin-block-start: 0.04em;
		margin-inline-end: 0.08em;
		font-family: var(--so-text-display-family);
		font-size: 5.6em;
		line-height: 0.74;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}
	@supports (initial-letter: 3) {
		:where(.text--initial) :global(.text__body > p:where(:first-child)::first-letter) {
			float: none;
			margin-block-start: 0;
			margin-inline-end: var(--so-space-2xs);
			font-size: inherit;
			line-height: inherit;
			initial-letter: 3;
		}
	}
	/* On a phone's narrow column the letter sinks two lines, so it never takes a third of the measure. */
	@media (max-width: 599.98px) {
		:where(.text--initial) :global(.text__body > p:where(:first-child)::first-letter) {
			font-size: 3.3em;
		}
		@supports (initial-letter: 2) {
			:where(.text--initial) :global(.text__body > p:where(:first-child)::first-letter) {
				font-size: inherit;
				initial-letter: 2;
			}
		}
	}
	/* Japanese, Chinese and Korean have no first letter to drop. */
	:where(.text--initial) :global(.text__body:where(:lang(ja), :lang(zh), :lang(ko)) > p:where(:first-child)::first-letter) {
		float: none;
		margin: 0;
		font: inherit;
		initial-letter: normal;
	}

	:where(.text--initial-large) :global(.text__body > p:where(:first-child)::first-letter) {
		color: var(--so-color-brand);
	}

	/* An extract: in the column, the body's own type, stepped in space.lg from the start edge with no rule or italic of
	 * its own, and one body line of room above and below (REVIEW.md D15). */
	:where(.text) :global(div.text__body > blockquote) {
		margin-block: 1lh;
		padding-inline-start: var(--so-space-lg);
		border-inline-start: 0;
		font-style: normal;
	}

	/* From tablet the article's column stands on the masthead's axis, its opening centred over it and its lines
	 * start-aligned. */
	@media (min-width: 768px) {
		.text__head {
			margin-inline: auto;
			text-align: center;
		}
		.text__heading {
			margin-inline: auto;
		}
		/* A byline alone belongs to the text under it, so it takes the text's start edge. */
		.text__head:where(:not(:has(> .text__heading))) {
			text-align: start;
		}
		:where(.text) :global(.text__body) {
			margin-inline: auto;
		}
	}
	/* Heading beside text, from desktop: the opening takes all the room beside the article's column, at least 20rem,
	 * on its own start edge, so a headline keeps its lines. Text with no opening stays on the axis. */
	@media (min-width: 1024px) {
		.text__inner:where(.text--layout-default.text--opening > *) {
			display: grid;
			grid-template-columns: minmax(20rem, 1fr) minmax(0, calc(var(--text-measure) + (4 - var(--text-split)) * 100% / 12));
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		/* The column rule between the headline and its text, a seventh of the gutter nearer the headline (REVIEW.md D44). */
		.text__column:where(.text--layout-default.text--opening *) {
			position: relative;
		}
		/* Beside its heading the text fills the column the heading's width leaves it. */
		:where(.text--layout-default.text--opening) :global(.text__body) {
			max-width: none;
		}
		.text__column:where(.text--layout-default.text--opening *)::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-space-2xl) / -2 - var(--so-space-2xl) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		:where(.text--layout-default) .text__head {
			max-width: none;
			margin: 0;
			text-align: start;
		}
		:where(.text--layout-default) .text__heading {
			margin-inline: 0;
		}
	}
</style>
