<script>
	/**
	 * The article keeps its reading measure. A heading can sit beside it or above it (D37).
	 * Dates are the writer’s words, which lets a place, season or edition stand in for a day.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Editor’s letter',
		heading = 'On the work of repair',
		headingLevel = 'h2',
		byline = '',
		bylineLink = null,
		dateline = '',
		body = [],
		signature = '',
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

	const opening = $derived(has(eyebrow) || has(heading) || has(byline) || has(dateline));
	const copy = $derived(has(body) || has(signature));

	// An initial belongs to the opening paragraph. Leave joined scripts, words set as
	// links and single-word salutations intact, even in a mixed-language edition.
	const initial = $derived.by(() => {
		if (variant_initial === 'plain' || (variant_initial === 'default' && !opening)) return false;
		const start = body?.[0];
		if (start?.type !== 'p' || !start.spans?.length) return false;
		const first = start.spans.find((span) => has(span.text));
		if (!first || first.link) return false;
		const paragraph = start.spans.map((span) => span.text).join('').trim();
		if (paragraph.length < 16 || !/\s/u.test(paragraph)) return false;
		return /^[\p{P}\s]*[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]/u.test(paragraph);
	});
</script>

<section
	class={[
		'text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, `text--initial-${variant_initial}`,
		opening && copy && 'text--paired', initial && 'text--initial', so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__measure', so_o?.measure]}>
		<div class={['text__inner', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(byline) || has(dateline)}
				<div class="text__head">
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['text__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(byline) || has(dateline)}
						<p class="text__meta">
							{#if has(byline)}
								<SoLink data-so-text={so_text?.('byline')} link={bylineLink} appearance="link" class={['text__byline', so_o?.byline]}>{byline}</SoLink>
							{/if}
							{#if has(dateline)}<span data-so-text={so_text?.('dateline')} class={['text__date', so_o?.dateline]}>{dateline}</span>{/if}
						</p>
					{/if}
				</div>
			{/if}
			{#if has(body) || has(signature)}
				<div class="text__column">
					{#if has(body)}<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />{/if}
					{#if has(signature)}<p data-so-text={so_text?.('signature')} class={['text__signature', so_o?.signature]}>{signature}</p>{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	/*
	 * The measure: the theme's reading width, whole, about 76 characters of the body at 20 px (REVIEW.md D4).
	 * content.pullquote sets its columns from the same three values, so a quote lines up with the article around it.
	 */
	.text {
		align-content: center;
		overflow-wrap: anywhere;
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
	.text__measure {
		container: article / inline-size;
		width: 100%;
		margin-inline: auto;
	}
	.text__inner {
		--text-split: 4;
	}

	/* The opening to the text is the item tier, space.2xl, at every width. */
	.text__head {
		max-width: var(--text-measure);
		min-inline-size: 0;
	}
	.text__head:where(:not(:last-child)) {
		margin-block-end: var(--so-space-2xl);
	}
	/* The kicker stands space.lg above the headline (D19). */
	.text__eyebrow {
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
	/* A lone label belongs to the headline above and takes its ink (D7). */
	.text__eyebrow:where(:only-child) {
		color: inherit;
	}
	.text__eyebrow:where(:has(+ .text__heading)) {
		margin-block-end: var(--so-space-lg);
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

	/* As on the front page, the writer in the headline ink, the date quieter (D7). */
	.text__meta {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.text__meta:where(:not(:first-child)) {
		margin-block-start: var(--so-space-lg);
	}
	:where(.text__meta) :global(.text__byline) {
		min-inline-size: 0;
		color: inherit;
	}
	:where(.text__meta) :global(a.text__byline) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
	}
	.text__date {
		min-inline-size: 0;
		color: var(--so-color-muted);
	}
	:where(.text--tone-inverse) .text__date {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.text__column {
		min-inline-size: 0;
	}
	.text__signature {
		max-inline-size: var(--text-measure);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}
	.text__signature:where(:not(:first-child)) {
		margin-block-start: var(--so-space-lg);
	}

	/* The running text: the reading face at text size, on the measure. */
	:where(.text) :global(.text__body) {
		container: prose / inline-size;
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
		font-size: var(--text-drop, 5.6em);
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
			initial-letter: var(--text-depth, 3);
		}
	}
	/* In a narrow reading column two lines are enough. Judge that column
	   itself, including the author’s width and the reader’s type size. */
	:where(.text--initial-small.text--initial) :global(.text__body > p:where(:first-child)::first-letter) {
		--text-depth: 2;
		--text-drop: 3.3em;
	}
	@container prose (width < 25em) {
		:where(.text--initial) :global(.text__body > p:where(:first-child)::first-letter) {
			--text-depth: 2;
			--text-drop: 3.3em;
		}
	}
	:where(.text--initial-large.text--initial) :global(.text__body > p:where(:first-child)::first-letter) {
		color: var(--so-color-brand);
	}
	:where(.text--tone-inverse.text--initial-large.text--initial) :global(.text__body > p:where(:first-child)::first-letter) {
		color: var(--so-color-accent);
	}
	@container prose (width < 12em) {
		:where(.text--initial) :global(.text__body > p:where(:first-child)::first-letter) {
			float: none;
			margin: 0;
			font: inherit;
			letter-spacing: inherit;
			text-transform: inherit;
			color: inherit;
			initial-letter: normal;
		}
	}

	/* An extract: in the column, the body's own type, stepped in space.lg from the start edge with no rule or italic of
	 * its own, and one body line of room above and below (REVIEW.md D15). */
	:where(.text) :global(div.text__body > blockquote) {
		margin-block: 1lh;
		padding-inline-start: var(--so-space-lg);
		border-inline-start: 0;
		font-style: normal;
	}

	/* A byline on its own takes the text’s start edge. */
	@media (min-width: 768px) {
		.text__head,
		.text__signature,
		:where(.text) :global(.text__body) {
			margin-inline: auto;
		}
		.text__head:where(:has(> .text__heading):not(.text--layout-aligned *)) {
			text-align: center;
		}
		.text__meta:where(.text__head:has(> .text__heading) > *):where(:not(.text--layout-aligned *)) {
			justify-content: center;
		}
		.text__heading:where(:not(.text--layout-aligned *)) {
			margin-inline: auto;
		}
	}
	/* The desktop side heading needs 20rem even at its narrowest. Stack when
	   the reading column would be squeezed by a narrow placement or large type. */
	@container article (min-width: 58rem) {
		.text__inner:where(.text--layout-default.text--paired > * > *) {
			display: grid;
			grid-template-columns: minmax(20rem, 1fr) minmax(0, calc(var(--text-measure) + (4 - var(--text-split)) * 100% / 12));
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		/* The column rule between the headline and its text, a seventh of the gutter nearer the headline (REVIEW.md D44). */
		.text__column:where(.text--layout-default.text--paired *) {
			position: relative;
		}
		/* Beside its heading the text fills the column the heading's width leaves it. */
		:where(.text--layout-default.text--paired) :global(.text__body) {
			max-width: none;
			margin-inline: 0;
		}
		:where(.text--layout-default.text--paired) .text__signature {
			max-inline-size: none;
			margin-inline: 0;
		}
		:where(.text--layout-default.text--paired) .text__meta {
			justify-content: start;
		}
		.text__column:where(.text--layout-default.text--paired *)::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-space-2xl) / -2 - var(--so-space-2xl) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
		:where(.text--layout-default.text--paired) .text__head {
			max-width: none;
			margin: 0;
			text-align: start;
		}
		:where(.text--layout-default.text--paired) .text__heading {
			margin-inline: 0;
		}
	}
</style>
