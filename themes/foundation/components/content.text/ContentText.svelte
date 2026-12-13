<script>
	/** A text section or a letter. A WordPress import can supply the body alone. */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'The studio',
		heading = 'How we work',
		headingLevel = 'h2',
		opening = '',
		body = [],
		signature = '',
		actionLabel = '',
		actionLink = null,
		so_editing = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(opening));
	const hasContent = $derived(has(body) || has(signature) || (has(actionLabel) && (has(actionLink) || so_editing)));
</script>

<section
	hidden={!so_editing && !hasIntro && !hasContent}
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['text__intro', so_o?.intro]}>
				<div class="text__words">
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="text__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(opening)}<p data-so-text={so_text?.('opening')} class={['text__opening', so_o?.opening]}>{opening}</p>{/if}
				</div>
			</div>
		{/if}
		{#if hasContent}
			<div class={['text__content', so_o?.content]}>
				{#if has(body)}
					<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
				{/if}
				{#if has(signature)}
					<p data-so-text={so_text?.('signature')} class={['text__signature', so_o?.signature]}>{signature}</p>
				{/if}
				{#if has(actionLabel) && (has(actionLink) || so_editing)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['text__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.text {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.text:where(.text--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.text:where(.text--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.text:where(.text--tone-card) {
		background: var(--so-color-surface);
	}

	/* The Container part. Its split is how many of twelve columns the heading takes beside the text from desktop up;
	   the column gap between them is the layout's own, so the owner's gap is the rows' when they stack. */
	.text__inner {
		--text-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.text--layout-stacked) .text__inner {
		max-width: 30rem;
	}

	:where(.text--layout-reading) .text__inner {
		max-width: var(--so-container-reading);
	}

	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.text__words {
		display: flex;
		flex-direction: column;
		gap: inherit;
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
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.text__opening {
		white-space: pre-line;
		margin-block-start: var(--so-space-sm);
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	.text__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	:where(.text__content) :global(.text__body) {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}

	:where(.text--layout-reading) :global(.text__body) {
		max-width: 100%;
	}
	.text__signature {
		max-width: 100%;
		white-space: pre-line;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.text__content) :global(.text__action) {
		max-width: 100%;
		min-height: 44px;
		justify-content: start;
		text-align: start;
	}

	/* In a letter the greeting takes the display face. The page title is a small heading above it. */
	:where(.text--layout-letter) .text__inner {
		row-gap: var(--so-space-2xl);
	}
	:where(.text--layout-letter) .text__intro {
		max-width: none;
		gap: var(--so-space-lg);
	}
	:where(.text--layout-letter) .text__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.text--layout-letter) .text__opening {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		color: var(--so-color-brand);
	}
	:where(.text--layout-letter) .text__content {
		width: 100%;
		max-width: var(--so-container-reading);
		margin-inline-start: auto;
	}
	:where(.text--layout-letter) :global(.text__body) {
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	:where(.text--layout-letter) .text__signature {
		padding-block-start: var(--so-space-lg);
		color: var(--so-color-brand);
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-style: italic;
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	:where(.text--tone-inverse) .text__opening,
	:where(.text--tone-inverse) .text__signature {
		color: var(--so-color-on-inverse);
	}

	/* Flex wrapping respects a narrower container or larger type. An imported text with
	   no heading takes the reading column instead of leaving half a page empty. */
	@media (min-width: 1024px) {
		:where(.text--layout-default, .text--layout-pinned) .text__inner {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: start;
			column-gap: var(--so-space-3xl);
		}
		:where(.text--layout-default, .text--layout-pinned) .text__intro {
			flex: var(--text-split) 1 0;
			min-width: min(100%, 14rem);
			max-width: none;
		}
		:where(.text--layout-default, .text--layout-pinned) .text__content {
			flex: calc(12 - var(--text-split)) 1 0;
			min-width: min(100%, 22rem);
		}
		.text__content:where(:only-child) {
			max-width: var(--so-container-reading);
			margin-inline: auto;
		}
		/* The title pins inside its column only. When it wraps onto its own row
		   there is no spare height in the column, so it scrolls with the page. */
		:where(.text--layout-pinned) .text__intro {
			align-self: stretch;
		}
		:where(.text--layout-pinned) .text__words {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + 1.5rem);
		}
	}
</style>
