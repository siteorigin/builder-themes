<script>
	/**
	 * Text: a heading in a rail at the start, hung from a rule, beside rich text at a reading width (paragraphs,
	 * subheadings, lists, quotes, links). Stacked, the heading sits above the text and both start at the same edge.
	 * Nothing is centred and nothing is boxed: for longer copy, policies, a story or house rules.
	 *
	 * With no eyebrow, heading or text it draws nothing on the page; in Edit it keeps a dashed place to click.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'The house',
		heading = 'A quiet base beside the river',
		headingLevel = 'h2',
		body = [],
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

	const hasIntro = $derived(has(eyebrow) || has(heading));
	const hasBody = $derived(has(body));
</script>

{#if hasIntro || hasBody || so_editing}
	<section
		class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['text__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['text__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="text__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
				</div>
			{/if}
			{#if hasBody}
				<div class={['text__content', so_o?.content]}>
					<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
				</div>
			{:else if !hasIntro}
				<!-- In Edit only: a section with nothing in it yet keeps a place to click, so text can be added. -->
				<p class="text__empty">Add a heading or text to show this section.</p>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* In Edit only, a section with nothing in it yet: a quiet place to click. */
	.text__empty {
		margin: 0;
		padding: var(--so-space-xl);
		border: 1px dashed var(--so-color-border);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: center;
	}
	:where(.text--tone-inverse) .text__empty {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
	}
	.text {
		--text-rule: var(--so-color-text);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.text:where(.text--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.text:where(.text--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--text-rule: var(--so-color-on-inverse);
	}

	/*
	 * The Container's split: how many of twelve columns the heading takes beside the text, from desktop up; each side
	 * its share of what the gap leaves. Stacked below, and always in the stacked layout.
	 */
	.text__inner {
		--text-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The heading hangs from a rule; beside it the text hangs from one too, so they read as two columns of one page. */
	.text__intro {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--text-rule);
	}
	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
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
	.text__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	/*
	 * The text keeps a reading measure (about 65 to 70 characters a line) whichever way the section is laid out. The
	 * measure is the text's own, not its column's, so the rule the text hangs from keeps the column's full width.
	 */
	:where(.text__content) :global(.text__body) {
		max-inline-size: min(var(--so-container-reading), 33em);
	}
	/* A second-level heading written in the text is set as the display face's card heading. */
	:where(.text__content) :global(.text__body h2) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}

	@media (min-width: 1024px) {
		:where(.text--layout-default) .text__inner {
			flex-direction: row;
			align-items: flex-start;
			gap: var(--so-space-3xl);
		}
		:where(.text--layout-default) .text__intro {
			flex: var(--text-split) 1 0;
			min-width: 0;
		}
		:where(.text--layout-default) .text__content {
			flex: calc(12 - var(--text-split)) 1 0;
			min-width: 0;
			padding-block-start: var(--so-space-lg);
			border-block-start: 1px solid var(--text-rule);
		}
	}
</style>
