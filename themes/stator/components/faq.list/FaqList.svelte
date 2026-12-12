<script>
	/**
	 * FAQ: the heading, lead and eyebrow in a rail at the start (it stays in view beside a long list from desktop up),
	 * the questions as one hairline list beside it, a plus at the end of each row that turns to a cross when it opens.
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. Whether the rows are offered to search engines as questions and answers (`structuredData`) is
	 * the placement's choice, which the Builder reads from it: the markup is the same either way.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Questions',
		heading = 'Before you start',
		headingLevel = 'h2',
		lead = 'How Taskline plans, billing and moving over from another tool work. Not here? Write to us and we will answer.',
		items,
		structuredData = true,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['faq', 'so-section', `faq--tone-${variant_tone}`, !hasIntro && 'faq--bare', so_o?.root, className]}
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
			</div>
		{/if}
		{#if has(items)}
			<div class={['faq__list', so_o?.list]}>
				{#each items as item (item.id)}
					<details class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
						<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
							<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
							<span class="faq__glyph" aria-hidden="true"></span>
						</summary>
						<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
							<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
						</div>
					</details>
				{/each}
			</div>
		{/if}
	</div>
</section>

<style>
	:where(.faq--tone-default) {
		--faq-muted: var(--so-color-muted);
		--faq-line: var(--so-color-border);
		--faq-rule: var(--so-color-text);
		--faq-label: var(--so-color-brand);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.faq--tone-muted) {
		--faq-muted: var(--so-color-muted);
		--faq-line: color-mix(in srgb, var(--so-color-border) 100%, var(--so-color-text) 8%);
		--faq-rule: var(--so-color-text);
		--faq-label: var(--so-color-brand);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.faq--tone-inverse) {
		--faq-muted: color-mix(in srgb, var(--so-color-on-inverse) 70%, var(--so-color-inverse));
		--faq-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, var(--so-color-inverse));
		--faq-rule: var(--so-color-on-inverse);
		--faq-label: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.faq {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	/* The heading's share of the twelve, beside the questions, from desktop up. */
	.faq__inner {
		--faq-split: 4;
		display: grid;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.faq__intro {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.faq__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--faq-muted);
	}
	.faq__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.faq__lead {
		max-width: 28em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--faq-muted);
	}

	/* The list: a strong rule above, hairlines between rows. */
	.faq__list {
		min-width: 0;
		border-block-start: 1px solid var(--faq-rule);
	}
	/* With no heading beside it, the list keeps the width it has beside one, on the start edge, so a short question and
	   its glyph stay close. */
	:where(.faq--bare) .faq__list {
		max-width: 52rem;
	}
	.faq__item { border-block-end: 1px solid var(--faq-line); }
	.faq__summary {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-lg);
	}
	.faq__question {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__question { color: var(--faq-label); }
	}
	/* The plus: two bars in the text's colour, one turning the glyph into a cross as the row opens. */
	.faq__glyph {
		position: relative;
		flex: none;
		inline-size: 1rem;
		block-size: 1rem;
		align-self: center;
		color: var(--faq-muted);
	}
	.faq__glyph::before, .faq__glyph::after {
		content: '';
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: 0;
		inline-size: 100%;
		border-block-start: 2px solid currentColor;
		border-radius: var(--so-radius-sm);
		translate: 0 -50%;
	}
	.faq__glyph::after { rotate: 90deg; }
	:where(.faq__item[open]) .faq__glyph { rotate: 45deg; color: var(--faq-label); }
	@media (prefers-reduced-motion: no-preference) {
		.faq__glyph { transition: rotate 200ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1); }
	}
	.faq__answer {
		max-width: 40em;
		padding-block-end: var(--so-space-lg);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--faq-muted);
	}

	@media (min-width: 1024px) {
		.faq__inner {
			display: flex;
			align-items: flex-start;
			column-gap: var(--so-space-2xl);
		}
		.faq__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			flex: var(--faq-split) 1 0;
		}
		.faq__list { flex: calc(12 - var(--faq-split)) 1 0; }
	}
</style>
