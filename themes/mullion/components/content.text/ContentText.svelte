<script>
	/**
	 * Text section: a short caption and heading in the margin rail, the text beside it in a reading column. The
	 * stacked layout puts the same column under the heading, still on the start edge. Without a heading the text keeps
	 * its column, so it lines up with the sections around it. With nothing to say (no caption, heading or text) the
	 * section draws nothing on the page, so an entry's note left empty leaves no band; while the page is edited it
	 * stays, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Approach',
		heading = 'How a project begins',
		headingLevel = 'h2',
		body = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();
</script>

{#if has(eyebrow) || has(heading) || has(body) || so_editing === true}
<section
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, so_o?.root, className]}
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
{/if}
<style>
	/* In a column of Mullion's split the split owns the band, and sets --nested-band to 0 so this section adds none. */
	.text {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--text-quiet: var(--so-color-muted);
		/* Words are read on the look's reading sheet, where it has one (the page's own ground otherwise). */
		background: var(--nested-ground, var(--so-color-sheet, var(--so-color-background)));
		color: var(--so-color-text);
	}
	.text:where(.text--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.text:where(.text--tone-inverse) {
		--text-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part. Its split is how many of twelve columns the heading rail takes beside the text, from tablet
	   up; the text takes the rest. Stacked, or narrow, the two sit one above the other. */
	.text__inner {
		--text-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	/* The caption: a small medium line in the quiet ink, at the head of the rail like a label beside a picture. */
	.text__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--text-quiet);
	}
	.text__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.text__content {
		min-width: 0;
	}
	/* The reading column: the theme's reading width, but never more than about seventy characters a line, its leading
	   as the body style sets it. The cap is in em: a zero, which `ch` measures, is wider than the average letter, so a
	   cap in `ch` lets longer lines through. */
	:where(.text__content) :global(.text__body) {
		max-width: min(var(--so-container-reading), 32em);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}

	/* A label alone (an eyebrow with no heading) sits close over its text, as a caption over what it names. */
	.text__inner:where(:has(.text__eyebrow):not(:has(.text__heading))) {
		row-gap: var(--so-space-sm);
	}
	@media (min-width: 768px) {
		.text__inner {
			flex-direction: row;
			column-gap: var(--so-grid-gutter);
		}
		/* Alone, either side takes the whole width. Together, the heading takes exactly its share and the text what is
		   left, so padding on the text column never moves the line between them. */
		:where(.text--layout-default) .text__intro,
		:where(.text--layout-default) .text__content {
			flex: 1 1 0;
		}
		:where(.text--layout-default) .text__intro:where(:has(+ .text__content)) {
			flex: 0 0 calc((100% - var(--so-grid-gutter)) * var(--text-split) / 12);
		}
		/* Stacked: the heading above, the text under it, both on the start edge. */
		:where(.text--layout-stacked, .text--layout-reading) .text__inner {
			flex-direction: column;
			row-gap: var(--so-space-xl);
		}
		/* Centre the column while keeping the type aligned to the reading edge. */
		:where(.text--layout-reading) .text__inner {
			width: min(100%, var(--so-container-reading), calc(32 * var(--so-text-body-size)));
		}
		/* A label alone (an eyebrow with no heading, as a project's Notes) sits close over its text, as a caption over
		   what it names, rather than a heading's distance away. */
		:where(.text--layout-stacked, .text--layout-reading) .text__inner:where(:has(.text__eyebrow):not(:has(.text__heading))) {
			row-gap: var(--so-space-sm);
		}
	}
</style>
