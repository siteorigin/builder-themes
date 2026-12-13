<script>
	/* A ruled title rail for longer copy, or a single reading column. Keep the empty state in Edit. */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'The house',
		heading = 'A quiet base beside the river',
		headingLevel = 'h2',
		note = '',
		stickyIntro = false,
		body = [],
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(note));
	const hasBody = $derived(has(body));
</script>

{#if hasIntro || hasBody || so_editing}
	<section
		class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['text__inner', variant_layout === 'default' && hasIntro && hasBody && 'text__inner--pair', so_o?.container]}>
			{#if hasIntro}
				<div class={['text__intro', stickyIntro && 'text__intro--sticky', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['text__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['text__note', so_o?.note]}>{note}</p>{/if}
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
{:else if so_id}
	<span id={so_id}></span>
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
	.text__note {
		margin-block-start: var(--so-space-xs);
		max-width: 33em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.text--tone-inverse) .text__note {
		color: var(--so-color-on-inverse);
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

	:where(.text--layout-reading) .text__inner {
		max-width: min(var(--so-container-reading), 33em);
	}
	.text__inner:where(.text__inner--pair) {
		container: reading / inline-size;
		flex-direction: row;
		flex-wrap: wrap;
		align-items: flex-start;
		column-gap: var(--so-space-3xl);
	}
	:where(.text__inner--pair) > :is(.text__intro, .text__content) {
		flex: 1 1 100%;
		min-width: 0;
	}
	@container reading (min-width: 54rem) {
		:where(.text__inner--pair) > .text__intro {
			flex: 0 0 calc((100% - var(--so-space-3xl)) * var(--text-split) / 12);
		}
		:where(.text__inner--pair) > .text__content {
			flex: 1 1 0;
			padding-block-start: var(--so-space-lg);
			border-block-start: 1px solid var(--text-rule);
		}
	}
	@media screen {
		@container reading (min-width: 54rem) {
			:where(.text__inner--pair) > .text__intro--sticky {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			}
		}
	}
</style>
