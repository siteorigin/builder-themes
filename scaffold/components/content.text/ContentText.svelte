<script>
	/**
	 * Text section, plain: an eyebrow and a heading, then rich text. Its layout (the heading beside the text or above
	 * it) is a modifier class for the theme to design. It keeps the contract and carries no design: redesign it in the
	 * theme's own language.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Short label',
		heading = 'A heading for this section',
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
	<div class={['text__inner', so_o?.container]}>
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
	/*
	 * The Container's split, outside the stacked layout: how many of twelve columns the heading takes beside the text.
	 * Plainly: side by side from tablet up, each its share of what the gap leaves; stacked below.
	 */
	:where(.text__inner) {
		--text-split: 4;
	}
	@media (min-width: 768px) {
		:where(.text:not(.text--layout-stacked) .text__inner) {
			display: flex;
		}
		:where(.text:not(.text--layout-stacked) .text__inner > .text__intro) {
			flex: var(--text-split) 1 0;
			min-width: 0;
		}
		:where(.text:not(.text--layout-stacked) .text__inner > .text__content) {
			flex: calc(12 - var(--text-split)) 1 0;
			min-width: 0;
		}
	}
</style>
