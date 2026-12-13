<script>
	/** Native disclosures keep each question keyboard operable, including on a page without scripts. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Before we visit',
		headingLevel = 'h2',
		lead = 'Check where we work, what to send and how we agree a price.',
		items = [],
		actionLabel = '',
		actionLink = null,
		openFirst = false,
		structuredData = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = $derived(has(actionLabel) && (has(actionLink?.href) || so_editing));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || action);

	// An empty paragraph is still a block. Look for words in its spans, lists or table cells, or a picture.
	function hasAnswer(value) {
		if (Array.isArray(value)) return value.some(hasAnswer);
		if (typeof value === 'string') return has(value);
		return Boolean(value && (value.image?.src || has(value.text) || has(value.caption) ||
			hasAnswer(value.spans) || hasAnswer(value.items) || hasAnswer(value.rows)));
	}
	const shown = $derived((items ?? []).filter((item) => so_editing || (has(item.question) && hasAnswer(item.answer))));
</script>

<!-- With no question to show, a published page leaves the section out rather than a heading over nothing. -->
{#if has(shown) || so_editing}
<section
	class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['faq__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['faq__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="faq__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['faq__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['faq__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if action}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['faq__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if has(shown)}
			<div class={['faq__list', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if shown.includes(item)}
						<details open={openFirst && item === shown[0]} class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
							<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
								<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
							</summary>
							<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
								<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
							</div>
						</details>
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/*
	 * Purlin's FAQ: the questions as hairline-ruled rows (native details), a square plus and minus marker at the end edge, the
	 * answer in a reading measure. The heading sits beside them in a wide enough container, its share set by the Container's
	 * --faq-split. Never cards, never an accordion with a shadow.
	 */
	:where(.faq--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.faq--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.faq--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.faq) {
		--faq-rule: var(--so-color-border);
		--faq-quiet: var(--so-color-muted);
	}
	.faq {
		align-content: center;
		container: faq / inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.faq--tone-inverse) {
		--faq-rule: color-mix(in srgb, currentColor 26%, transparent);
		--faq-quiet: color-mix(in srgb, currentColor 80%, transparent);
	}

	.faq__inner {
		--faq-split: 4;
		grid-template-columns: minmax(0, 1fr);
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.faq__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 36rem; }
	.faq__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.faq__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.faq__heading {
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
	.faq__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.faq__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--faq-quiet); text-wrap: pretty; }

	:where(.faq__intro) :global(.faq__action) { justify-self: start; margin-block-start: var(--so-space-xs); max-inline-size: 100%; }
	:where(.faq--layout-stacked) .faq__inner { max-width: calc(var(--so-container-reading) + 2 * var(--so-container-gutter)); }
	:where(.faq--layout-stacked) .faq__intro { max-width: none; }

	/* Hairline-ruled rows: a rule above each, one under the last. The disclosure is the native details element. */
	.faq__list { display: grid; border-block-end: 1px solid var(--faq-rule); min-width: 0; }
	.faq__item { border-block-start: 1px solid var(--faq-rule); }
	.faq__summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-height: max(44px, 3.5rem);
		padding-block: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.faq__question { min-width: 0; text-wrap: balance; }
	/* A square marker: a plus that loses its upright bar when the row opens, and fills in. */
	.faq__summary::after {
		content: '';
		flex: none;
		box-sizing: border-box;
		width: 2rem;
		height: 2rem;
		border: 1.5px solid currentColor;
		border-radius: var(--so-radius-sm);
		--faq-glyph: currentColor;
		background:
			linear-gradient(var(--faq-glyph), var(--faq-glyph)) center / 0.875rem 2px no-repeat,
			linear-gradient(var(--faq-glyph), var(--faq-glyph)) center / 2px 0.875rem no-repeat;
	}
	:where(.faq__item[open]) > .faq__summary::after {
		--faq-glyph: var(--faq-ground);
		background-color: currentColor;
		background-size: 0.875rem 2px, 0 0;
	}
	.faq__answer { max-width: 44rem; padding-block: 0 var(--so-space-lg); padding-inline-end: calc(2rem + var(--so-space-md)); color: var(--faq-quiet); }
	:where(.faq--tone-default) { --faq-ground: var(--so-color-background); }
	:where(.faq--tone-muted) { --faq-ground: var(--so-color-surface-alt); }
	:where(.faq--tone-inverse) { --faq-ground: var(--so-color-inverse); }
	@container faq (max-width: 37.49rem) { .faq__answer { padding-inline-end: 0; } }
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__question { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; }
	}
	@container faq (min-width: 60rem) {
		/* The heading takes its share of the site grid and the questions start across the gutter. */
		:where(.faq--layout-default) .faq__inner {
			--faq-columns: max(2, var(--so-grid-columns));
			--faq-span: round(max(1, min(var(--faq-columns) - 1, var(--faq-columns) * var(--faq-split) / 12)), 1);
			grid-template-columns: repeat(var(--faq-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.faq--layout-default) .faq__intro { grid-column: 1 / span var(--faq-span); max-width: none; grid-row: 1; }
		:where(.faq--layout-default) .faq__list { grid-column: calc(var(--faq-span) + 1) / -1; grid-row: 1; }
		:where(.faq--layout-default) .faq__list:where(:only-child) { grid-column: 1 / span min(8, var(--faq-columns)); }
	}
	@media (forced-colors: active) {
		.faq__eyebrow::before { background: Highlight; }
		/* A background image need not survive forced colours. Keep the sign as a glyph instead. */
		.faq__summary::after { content: '+' / ''; display: grid; place-content: center; background: none; color: ButtonText; }
		:where(.faq__item[open]) > .faq__summary::after { content: '−' / ''; background: none; }
	}
	@media print { .faq__summary::after { display: none; } }
</style>
