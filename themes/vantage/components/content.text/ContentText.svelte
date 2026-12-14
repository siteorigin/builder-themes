<script>
	/** A text section or a letter. A WordPress import can supply the body alone. */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Short label',
		heading = 'A heading for this section',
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
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="text__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(opening)}<p data-so-text={so_text?.('opening')} class={['text__opening', so_o?.opening]}>{opening}</p>{/if}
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
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. Besides the split the contract
	 * declares (below), the only styles a plain template has: everything else is the theme's to design.
	 */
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
	:where(.text--tone-card) {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	/*
	 * The Container's split, outside the stacked layout: how many of twelve columns the heading takes beside the text.
	 * Plainly: side by side from tablet up, each its share of what the gap leaves; stacked below.
	 */
	:where(.text__inner) {
		--text-split: 4;
	}
	@media (min-width: 768px) {
		:where(.text:is(.text--layout-default, .text--layout-pinned) .text__inner) {
			display: flex;
		}
		:where(.text:is(.text--layout-default, .text--layout-pinned) .text__inner > .text__intro) {
			flex: var(--text-split) 1 0;
			min-width: 0;
		}
		:where(.text:is(.text--layout-default, .text--layout-pinned) .text__inner > .text__content) {
			flex: calc(12 - var(--text-split)) 1 0;
			min-width: 0;
		}
	}
</style>
