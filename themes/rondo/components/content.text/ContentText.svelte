<script>
	/** A ruled reading column. On desktop the heading can stay in either margin as the words go by. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'The studio',
		heading = 'How we work',
		headingLevel = 'h2',
		body = [],
		variant_tone = 'default',
		variant_layout = 'default',
		variant_sticky = 'pin',
		note = '',
		actionLabel = '',
		actionLink = null,
		showRule = true,
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(note) || has(actionLabel));
	const visibleIntro = $derived(has(eyebrow) || has(heading) || has(note) || (has(actionLabel) && has(actionLink)) || so_editing === true);
</script>

<section
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, `text--sticky-${variant_sticky}`, so_o?.root, className]}
	hidden={!has(body) && !visibleIntro} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', so_o?.container]} data-rule={showRule ? undefined : "none"}>
		{#if hasIntro}
			<div class={['text__intro', so_o?.intro]} hidden={!visibleIntro}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="text__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['text__note', so_o?.note]}>{note}</p>{/if}
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['text__link', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if has(body)}
			<!-- The text's column: the whole of its share, whatever measure the text keeps inside it. -->
			<div class={['text__content', so_o?.content]}>
				<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
			</div>
		{/if}
	</div>
</section>

<style>
	.text {
		padding-block: var(--so-space-section);
		overflow-wrap: anywhere;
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

	.text__inner {
		--text-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	:where(.text--layout-stacked) .text__inner {
		max-width: var(--so-container-reading);
	}

	.text__intro:where(:not([hidden])) {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The eyebrow: a short line in the display face over the heading. */
	.text__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.text__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}

	.text__note {
		max-width: 30em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:where(.text--tone-inverse) .text__note {
		color: var(--so-color-on-inverse);
	}
	:where(.text__intro) :global(.text__link) {
		align-self: start;
		min-height: 44px;
		max-width: 100%;
	}
	.text__inner:where([data-rule='none']) {
		border-block-start: 0;
		padding-block-start: 0;
	}
	.text__content {
		--text-measure: 34;
		min-width: 0;
	}
	:where(.text__content) :global(.text__body) {
		max-width: calc(var(--text-measure) * 1em);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}

	/* A short statement in the heading face steps off the title. Long prose has its own measure. */
	:where(.text--layout-statement .text__content) :global(.text__body) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	@media (min-width: 1024px) {
		:where(.text--layout-default, .text--layout-end) .text__inner {
			--text-heading-width: calc((100% - var(--so-grid-gutter)) * var(--text-split) / 12);
			display: grid;
			grid-template-columns: minmax(0, var(--text-heading-width)) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.text--layout-end) .text__inner {
			grid-template-columns: minmax(0, 1fr) minmax(0, var(--text-heading-width));
		}
		:where(.text--layout-default) .text__content {
			grid-column: 2;
		}
		:where(.text--layout-end) .text__intro {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.text--layout-end) .text__content {
			grid-column: 1;
			grid-row: 1;
		}
		:where(.text--layout-default) .text__intro {
			padding-inline-end: var(--so-space-lg);
		}
		:where(.text--layout-default, .text--layout-end) .text__heading {
			max-width: none;
		}
		:where(.text--sticky-pin.text--layout-default) .text__intro,
		:where(.text--sticky-pin.text--layout-end) .text__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
		:where(.text--layout-statement) .text__content {
			margin-inline-start: 25%;
		}
	}
	@media print {
		.text__intro {
			position: static;
		}
	}
</style>
