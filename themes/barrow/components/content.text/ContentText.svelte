<script>
	/** A shop story, a single reading column or a short note with the next step at the end. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'In the workroom',
		heading = 'A pocket you can use',
		headingLevel = 'h2',
		body = [],
		linkLabel = '',
		link = null,
		pinTitle = false,
		ruled = false,
		variant_size = 'default',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Clearing the field can leave an empty paragraph or an empty list.
	const readable = (value) => Array.isArray(value) ? value.some(readable)
		: typeof value === 'string' ? has(value) : !!value && (value.type === 'image' || value.type === 'hr' || readable(value.spans ?? value.items ?? value.rows ?? value.text));
	const hasBody = $derived(readable(body));
	const hasIntro = $derived(has(eyebrow) || has(heading));
	const linked = $derived(has(linkLabel) && has(link));
	const empty = $derived(!hasIntro && !hasBody && !linked);
</script>

<section
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, `text--size-${variant_size}`, pinTitle && 'text--pinned', ruled && 'text--ruled', empty && 'text--empty', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['text__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['text__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
			</div>
		{/if}
		{#if hasBody || linked}
			<!-- The text's column: the whole of its share, whatever measure the text keeps inside it. -->
			<div class={['text__content', so_o?.content]}>
				{#if hasBody}<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />{/if}
				{#if linked}
					<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['text__link', so_o?.link]}>{linkLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	:global(:where(html:not([data-so-editing]))) .text--empty {
		display: none !important;
	}
	.text {
		container: story / inline-size;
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
		max-width: var(--so-container-reading);
	}

	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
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
	.text__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	:where(.text__content) :global(.text__body) {
		width: 100%;
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}

	:where(.text--layout-stacked) :global(.text__body) {
		max-width: none;
	}
	:where(.text--size-lead) :global(.text__body) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}
	:where(.text__content) :global(.text__link) {
		max-width: 100%;
		min-height: 44px;
		white-space: normal;
	}
	.text:where(.text--ruled) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.text:where(.text--layout-notice) {
		padding-block: var(--so-space-lg);
	}
	:where(.text--layout-notice) .text__heading {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	:where(.text--layout-notice) .text__inner {
		row-gap: var(--so-space-sm);
	}

	/* A heading in its own column can follow a long policy. A lone passage starts at the page edge. */
	@container story (min-width: 52rem) {
		.text__inner:where(:not(.text--layout-stacked *):has(.text__intro):has(.text__content)) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--text-split) / 12)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-2xl);
		}
		:where(.text--layout-default.text--pinned) .text__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.text--layout-notice) .text__inner {
			align-items: center;
		}
		:where(.text--layout-notice) .text__content {
			flex-direction: row;
			flex-wrap: wrap;
			gap: var(--so-space-lg);
			align-items: center;
			justify-content: space-between;
		}
		:where(.text--layout-notice) :global(.text__body) {
			flex: 1 1 18rem;
		}
	}
	@media print {
		:where(.text--layout-default.text--pinned) .text__intro {
			position: static;
		}
	}
</style>
