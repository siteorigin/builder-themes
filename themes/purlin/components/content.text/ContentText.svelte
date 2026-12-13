<script>
	/** Reading copy, a heading beside the text or a job record with a ruled line at each subheading. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Before the visit',
		heading = 'Help us plan the repair',
		headingLevel = 'h2',
		body,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = $derived(has(actionLabel) && (so_editing || actionLink?.href));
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
		{#if has(body) || action}
			<div class={['text__content', so_o?.content]}>
				{#if has(body)}
					<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
				{/if}
				{#if action}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['text__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * A text section: the heading at the start edge, the body in a reading measure beside it from 1024 px (or stacked,
	 * or as labelled sections: below).
	 * The body is rich text, styled by the base stylesheet's `.so-rich`.
	 */
	:where(.text--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.text--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.text--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.text--tone-inverse) { --text-rule: color-mix(in srgb, currentColor 26%, transparent); }
	/* The opening sign for a section that opens its page. */
	:where(.text--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--text-rule: color-mix(in srgb, currentColor 30%, transparent);
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}

	.text { container: copy / inline-size; align-content: center; padding-block: var(--so-space-section); }
	.text__inner {
		--text-split: 4;
		--text-measure: 100;
		--text-width: calc(var(--so-container-reading) * var(--text-measure) / 100);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.text:where(:not(:has(.text__intro, .text__content))) { padding-block: 0; }
	.text__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; }
	.text__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.text__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.text__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	/* As a page's title the heading takes the page title's size. */
	.text__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	:where(.text:not(.text--layout-record) .text__content) > :global(.text__body) { max-width: var(--text-width); }
	.text__content { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-lg); min-width: 0; max-width: var(--text-width); }
	:where(.text__content) > :global(.text__action) { justify-self: start; }
	:where(.text--layout-reading) .text__inner { max-width: calc(var(--text-width) + 2 * var(--so-container-gutter)); }
	:where(.text--layout-stacked) .text__intro { max-width: var(--text-width); }
	@container copy (min-width: 64rem) {
		:where(.text--layout-default) .text__inner {
			--text-columns: max(2, var(--so-grid-columns));
			--text-span: round(max(1, min(var(--text-columns) - 1, var(--text-columns) * var(--text-split) / 12)), 1);
			grid-template-columns: repeat(var(--text-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.text--layout-default) .text__intro { grid-column: 1 / span var(--text-span); }
		:where(.text--layout-default) .text__content { grid-column: calc(var(--text-span) + 1) / -1; max-width: none; }
		:where(.text--layout-default) .text__intro:where(:only-child) { grid-column: 1 / -1; }
		:where(.text--layout-default) .text__content:where(:only-child) { grid-column: 1 / span min(9, var(--text-columns)); }
	}

	/*
	 * Labelled sections, the way a job sheet is ruled: every subheading in the text starts a section under a hairline,
	 * and from 768 px the subheading stands in a label column at the start with its text beside it, so "The brief",
	 * "What we did" and "Scope" read down one edge, as wide as Heading width sets. Text before the first subheading spans
	 * both columns.
	 */
	:where(.text--layout-record) .text__content { max-width: none; grid-column: 1 / -1; }
	:where(.text--layout-record .text__content) > :global(.text__body > :is(h2, h3)) {
		margin-block: var(--so-space-xl) 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--text-rule, var(--so-color-border));
	}
	:where(.text--layout-record .text__content) > :global(.text__body > :is(h2, h3):where(:first-child)) { margin-block-start: 0; }
	:where(.text--layout-record .text__content) > :global(.text__body > :is(p, ul, ol, blockquote)) { max-width: min(var(--text-width), 38rem); }
	@container copy (min-width: 48rem) {
		:where(.text--layout-record .text__content) > :global(.text__body) {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.text--layout-record .text__content) > :global(.text__body > *) { grid-column: 1 / -1; margin-block-start: var(--so-space-sm); }
		:where(.text--layout-record .text__content) > :global(.text__body > :where(:first-child)) { margin-block-start: 0; }
		/* A subheading takes the label column; whatever follows it, up to the next one, sits in the text column. */
		:where(.text--layout-record .text__content) > :global(.text__body > :is(h2, h3)) { grid-column: 1 / span var(--text-split); margin-block-start: var(--so-space-xl); }
		:where(.text--layout-record .text__content) > :global(.text__body > :is(h2, h3):where(:first-child)) { margin-block-start: 0; }
		:where(.text--layout-record .text__content) > :global(.text__body > :is(h2, h3) ~ *) { grid-column: calc(var(--text-split) + 1) / -1; }
		:where(.text--layout-record .text__content) > :global(.text__body > :is(h2, h3) ~ :is(h2, h3)) { grid-column: 1 / span var(--text-split); }
		/* The first block after a subheading shares its row and its rule, so the hairline runs across both columns. */
		:where(.text--layout-record .text__content) > :global(.text__body > :is(h2, h3) + :not(h2, h3)) {
			margin-block-start: var(--so-space-xl);
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid var(--text-rule, var(--so-color-border));
		}
		:where(.text--layout-record .text__content) > :global(.text__body > :is(h2, h3):where(:first-child) + :not(h2, h3)) { margin-block-start: 0; }
	}
</style>
