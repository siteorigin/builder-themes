<script>
	/**
	 * Broadsheet's article: running text on a reading measure of about 64 characters. From desktop the section is set
	 * on three columns, a start rail, the article and an end margin. Beside text, the kicker and headline take the rail;
	 * above it, they stand over the article on its start edge, and the rail stays open for a pull quote to project into.
	 * Under a headline the first paragraph opens with a drop cap; text without one continues an article and opens
	 * plainly. A quote block in the text becomes a margin note, set small beside the paragraph before it from desktop and
	 * in line, indented, below that; a note right after another note, or at the end of the text, stays in line there too.
	 * Until the page's script runs, a margin note sizes its row of the text's grid, so notes never overlap. Once it runs,
	 * a margin note takes no height, so a long one never opens a gap in the prose, and a note that would run past the
	 * next note's paragraph, or past the end of the text, stays in line instead. A text box narrowed below room for a
	 * margin keeps every note in line.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Editor’s letter',
		heading = 'On the work of repair',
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

	let root = $state();

	/*
	 * Once placed, a margin note takes no height, so a long one could run into the next note or out of the section. In
	 * the same pass that places the notes, each one in the margin that would reach the next margin note's top, or the
	 * end of the text, is marked to stay in line. Placed again when the text's own box changes size (the window, the Text
	 * part's Max width, or type that moves the paragraphs), when the fonts arrive and when the text changes; until the
	 * first pass, the notes size their own rows.
	 */
	$effect(() => {
		void body;
		const section = root;
		const text = section?.querySelector(':scope > .text__body');
		if (!text || typeof ResizeObserver !== 'function') return;
		const MARK = 'data-text-note';
		const PLACED = 'data-text-placed';
		/** The text's box as the last pass left it, so the pass's own changes do not start another. */
		let settled = '';
		const size = () => {
			const box = text.getBoundingClientRect();
			return `${Math.round(box.width)}x${Math.round(box.height)}`;
		};
		const place = () => {
			const notes = [...text.querySelectorAll(':scope > blockquote')];
			for (const note of notes) note.removeAttribute(MARK);
			section.setAttribute(PLACED, '');
			for (const [i, note] of notes.entries()) {
				if (note.offsetHeight > 0) continue;
				const top = note.getBoundingClientRect().top;
				const next = notes.slice(i + 1).find((later) => !later.hasAttribute(MARK) && later.offsetHeight === 0);
				const limit = next ? next.getBoundingClientRect().top : text.getBoundingClientRect().bottom;
				const room = parseFloat(getComputedStyle(note).fontSize) || 0;
				if (top + note.scrollHeight + room > limit) note.setAttribute(MARK, 'in-line');
			}
			settled = size();
		};
		// Any change to the text's box, its width or its height (a type override moves the paragraphs at the same
		// width), places the notes again; the box the last pass left is skipped.
		const observer = new ResizeObserver(() => {
			if (size() !== settled) place();
		});
		observer.observe(text);
		let live = true;
		document.fonts?.ready.then(() => live && place());
		return () => {
			live = false;
			observer.disconnect();
			section.removeAttribute(PLACED);
			for (const note of text.querySelectorAll(':scope > blockquote')) note.removeAttribute(MARK);
		};
	});
</script>

<section
	bind:this={root}
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, (has(eyebrow) || has(heading)) && 'text--opening', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow) || has(heading)}
		<div class="text__head">
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="text__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
		</div>
	{/if}
	{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />{/if}
</section>

<style>
	/*
	 * The measure: the theme's reading width, held to about 64 characters whatever the host's reading width is.
	 * content.pullquote sets its columns from the same three values, so a quote lines up with the article around it.
	 */
	.text {
		--text-measure: min(var(--so-container-reading), 32rem);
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

	/* The opening to the text is the item tier, space.2xl, at every width. */
	.text__head {
		max-width: 40rem;
		margin-block-end: var(--so-space-2xl);
	}
	.text__eyebrow {
		margin-block-end: var(--so-space-xs);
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
	.text__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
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

	/* design-lint-allow-component spacing-budget: the drop cap's two small em nudges set the letter to the lines and the text, not the section's rhythm. */
	/*
	 * The drop cap: the first letter of an opening paragraph in the headline face, sunk three lines deep (two on a phone).
	 * Where the browser sets initial letters it fits them to the lines; elsewhere a floated letter comes close, its size
	 * worked from the body's line height (three lines of 1.6 and a cap height), not a type step.
	 */
	:where(.text--opening) :global(.text__body > p:where(:first-child)::first-letter) {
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
		:where(.text--opening) :global(.text__body > p:where(:first-child)::first-letter) {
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
		:where(.text--opening) :global(.text__body > p:where(:first-child)::first-letter) {
			font-size: 3.3em;
		}
		@supports (initial-letter: 2) {
			:where(.text--opening) :global(.text__body > p:where(:first-child)::first-letter) {
				font-size: inherit;
				initial-letter: 2;
			}
		}
	}
	/* Japanese, Chinese and Korean have no first letter to drop. */
	:where(.text--opening) :global(.text__body:where(:lang(ja), :lang(zh), :lang(ko)) > p:where(:first-child)::first-letter) {
		float: none;
		margin: 0;
		font: inherit;
		initial-letter: normal;
	}

	/* A margin note: the label face, small and quiet, with no rule or italic of its own. In line, it steps in. */
	:where(.text) :global(div.text__body > blockquote) {
		padding-inline-start: var(--so-space-lg);
		border-inline-start: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-style: normal;
		color: var(--so-color-muted);
	}
	:where(.text--tone-inverse) :global(div.text__body > blockquote) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* On a tablet every layout stands on the axis (the title rail only opens at desktop width): the centred opening over
	 * the article's column, the column centred, its lines start-aligned and its notes in line. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.text__head {
			margin-inline: auto;
			text-align: center;
		}
		:where(.text) :global(.text__body) {
			max-width: var(--text-measure);
			margin-inline: auto;
		}
	}
	/*
	 * From desktop: the start rail, the article and the end margin. The text takes the article and the margin, as a grid
	 * of its own whose quote blocks sit in the margin beside the paragraph before them.
	 */
	@media (min-width: 1024px) {
		.text {
			display: grid;
			/* Equal outer tracks keep the article's column on the masthead's axis. */
			grid-template-columns: minmax(0, 1fr) minmax(0, var(--text-measure)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		.text__head {
			grid-column: 1;
			margin-block-end: 0;
		}
		/* Heading above text: the dateline and headline centred over the article's column, the lead essay's opening. */
		:where(.text--layout-stacked) .text__head {
			grid-column: 2;
			margin-block-end: var(--so-space-2xl);
			text-align: center;
		}
		:where(.text) :global(.text__body) {
			grid-column: 2 / -1;
			container: text-body / inline-size;
			display: grid;
			grid-template-columns: minmax(0, var(--text-measure)) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
			max-width: none;
		}
		:where(.text) :global(.text__body > *) {
			grid-column: 1;
		}
		/* A note in the margin, beside the paragraph before it. Until the script places it, it sizes its row, so no
		 * two notes overlap; once placed, it takes no height of its own in the grid, so however long it runs it never
		 * pushes the next paragraph down: the row is the paragraph's. */
		:where(.text) :global(div.text__body > blockquote) {
			grid-column: 2;
			margin-block-start: 0;
			padding-inline-start: 0;
		}
		:where(.text:global([data-text-placed])) :global(div.text__body > blockquote) {
			block-size: 0;
		}
		/* A note that follows another note, or ends the text, has no paragraph to sit beside: it stays in line. So does
		 * one the script found would run into the next note or past the end of the text. */
		:where(.text) :global(div.text__body > blockquote:where(blockquote + blockquote, :last-child, [data-text-note='in-line'])) {
			grid-column: 1;
			block-size: auto;
			margin-block-start: 1em;
			padding-inline-start: var(--so-space-lg);
		}
	}
	/*
	 * A text box narrowed (the Text part's Max width) below room for a margin: the text runs across the whole box and
	 * every note stays in line, indented, as on a phone.
	 */
	@container text-body (max-width: 41.99rem) {
		:where(.text) :global(div.text__body > *) {
			grid-column: 1 / -1;
		}
		:where(.text) :global(div.text__body > blockquote) {
			grid-column: 1 / -1;
			block-size: auto;
			margin-block-start: 1em;
			padding-inline-start: var(--so-space-lg);
		}
	}
</style>
