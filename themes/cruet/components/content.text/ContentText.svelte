<script>
	/**
	 * Text section, Cruet's way: a printed column. The head (eyebrow and heading) sits in a rail, the
	 * text beside it in a reading column on a dotted rule, its first paragraph set as a standfirst. The stacked layout
	 * puts the head above a single column. The `statement` layout says one thing as large as the page allows, on the
	 * service colour, and the rest under it. The move: the ruled rail and the standfirst.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Our kitchen',
		heading = 'A small kitchen with one long table',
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
	<div class={['text__inner', 'so-container', so_o?.container]}>
		{#if has(eyebrow) || has(heading)}
			<div class={['text__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="text__eyebrow">{eyebrow}</p>{/if}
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

<style>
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
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The head: eyebrow and heading, unruled (the masthead rule is kept for a page's key heads). */
	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.text__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.text__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}

	/*
	 * The Container's split, outside the stacked layout: how many of twelve columns the heading takes beside the text.
	 * Stacked on a phone; side by side from tablet up, each its share of what the gap leaves.
	 */
	.text__inner {
		--text-split: 4;
		display: grid;
		gap: var(--so-space-xl);
	}
	.text__content {
		min-width: 0;
	}
	@media (min-width: 768px) {
		:where(.text:not(.text--layout-stacked, .text--layout-statement)) .text__inner {
			display: flex;
			gap: var(--so-space-2xl);
		}
		:where(.text:not(.text--layout-stacked, .text--layout-statement)) .text__inner > :where(.text__intro) {
			flex: 0 0 calc((100% - var(--so-space-2xl)) * var(--text-split) / 12);
			min-width: 0;
		}
		:where(.text:not(.text--layout-stacked, .text--layout-statement)) .text__inner > :where(.text__content) {
			flex: 1 1 0;
			min-width: 0;
		}
		/* The text's own column hangs from a dotted rule, like a column in a printed menu. */
		:where(.text:not(.text--layout-stacked, .text--layout-statement)) .text__content {
			padding-inline-start: var(--so-space-xl);
			border-inline-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
		}
	}
	:where(.text--layout-stacked) .text__intro {
		max-inline-size: var(--so-container-reading);
	}

	/* The reading column: 700px of reading text with display-face subheadings and a standfirst opening the text. */
	.text__body {
		max-inline-size: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
	}
	:where(.text__body) :global(p:first-child) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.text__body) :global(:is(h3, h4)) {
		margin-block-start: var(--so-space-xl);
	}
	:where(.text__body) :global(.so-rich--check),
	:where(.text__body) :global(.so-rich--bullet),
	:where(.text__body) :global(.so-rich--number) {
		gap: var(--so-space-xs);
	}
	:where(.text--tone-inverse .text__body) :global(blockquote) {
		border-color: var(--so-color-accent);
	}

	.text:where(.text--layout-statement) {
		background-color: var(--so-color-service, var(--so-color-brand));
		color: var(--so-color-on-service, var(--so-color-on-brand));
		--so-surface-ink: currentColor;
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}
	:where(.text--layout-statement) .text__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	:where(.text--layout-statement) .text__eyebrow {
		color: inherit;
	}
	:where(.text--layout-statement) .text__heading {
		max-inline-size: 13em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.text--layout-statement) .text__content {
		max-inline-size: 40rem;
		padding: 0;
		border: 0;
	}
	:where(.text--layout-statement .text__content) > :global(.text__body),
	:where(.text--layout-statement .text__content) > :global(.text__body > p) {
		color: inherit;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
</style>
