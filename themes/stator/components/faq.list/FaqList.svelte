<script>
	/**
	 * FAQ: the heading, lead and eyebrow in a rail at the start (it stays in view beside a long list from desktop up),
	 * the questions as one hairline list beside it, a plus at the end of each row that turns to a cross when it opens.
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. Whether the rows are offered to search engines as questions and answers (`structuredData`) is
	 * the placement's choice, which the Builder reads from it: the markup is the same either way.
	 *
	 * Answers open is for a page that is read: nothing to press, each question over its whole answer in the page's own ink.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Questions',
		heading = 'Before you start',
		headingLevel = 'h2',
		lead = 'Find out how to bring your projects over, change plans and choose who can see your work.',
		linkLabel = '',
		link = null,
		pinHeading = true,
		disclosure = 'auto',
		items,
		structuredData = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = undefined,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const linked = $derived(has(linkLabel) && (so_editing || has(link)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || linked);
	const cards = $derived(variant_layout === 'cards');
	const split = $derived(variant_layout === 'split' && hasIntro);
	// Native disclosure groups work before scripts load. Each FAQ on a page has its own name.
	const group = $props.id();
	const shown = (item) => so_editing || (has(item.question) && has(item.answer));
	const visible = $derived((items ?? []).filter(shown));
	const startOpen = (item) => disclosure === 'all' || (disclosure === 'auto' && cards)
		|| ((disclosure === 'first' || disclosure === 'single') && item === visible[0]);
</script>

<section
	class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, !hasIntro && 'faq--bare', split && 'faq--ends-on-stage', pinHeading && variant_layout === 'default' && 'faq--pinned', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['faq__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['faq__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['faq__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['faq__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['faq__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if linked}
					<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['faq__link', so_o?.link]}>{linkLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if visible.length}
			<svelte:element this={variant_layout === 'open' ? 'dl' : 'div'} class={['faq__list', so_o?.list]}>
				{#each items as item (item.id)}
					{#if shown(item)}
						{#if variant_layout === 'open'}
							<div class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}>
								<dt data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</dt>
								<dd class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
									<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
								</dd>
							</div>
						{:else}
							<details open={startOpen(item)} name={disclosure === 'single' ? group : undefined}
								class={['faq__item', cards && 'so-surface', so_o?.item, so_oi?.[item.id]?.item]}>
								<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
									<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
									<span class="faq__glyph" aria-hidden="true"></span>
								</summary>
								<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
									<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
								</div>
							</details>
						{/if}
					{/if}
				{/each}
			</svelte:element>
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

	:where(.faq__intro) :global(.faq__link) {
		justify-self: start;
		min-height: 44px;
		max-width: 100%;
	}
	/* The list: a strong rule above, hairlines between rows. */
	.faq__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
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
		min-width: 0;
		overflow-wrap: anywhere;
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
			flex: var(--faq-split) 1 0;
		}
		.faq__list { flex: calc(12 - var(--faq-split)) 1 0; }
	}

	@media (min-width: 1024px) and (min-height: 38rem) {
		:where(.faq--pinned) .faq__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
		}
	}

	/* Product stage: the section opens a page on the theme's stage colour. */
	:where(.faq--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at var(--faq-origin, 12%) 120%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--faq-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--faq-line: color-mix(in srgb, currentColor 28%, transparent);
		--faq-rule: currentColor;
		--faq-label: currentColor;
	}
	:where(.faq:dir(rtl)) { --faq-origin: 88%; --faq-rail-origin: 70%; }
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.faq__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.faq__heading:where(h1):where(.faq--layout-split *) {
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	/* Split: the heading's share of the section is the stage itself, out to the page's edge, the questions on the
	   page beside it. On a phone the heading's stage sits across the top. */
	.faq:where(.faq--layout-split:not(.faq--bare)) {
		overflow: clip;
	}
	.faq__intro:where(.faq--layout-split *) {
		--faq-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--so-surface-link: var(--so-color-on-stage, var(--so-color-on-brand));
		position: relative;
		isolation: isolate;
		color: var(--so-color-on-stage, var(--so-color-on-brand));
	}
	.faq__intro:where(.faq--layout-split *)::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: -200vh calc(var(--so-space-xl) * -1);
		inset-inline: -100vw;
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at var(--faq-rail-origin, 30%) 100%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	.faq__list:where(.faq--layout-split:not(.faq--bare) *) {
		padding-block-start: var(--so-space-xs);
		border-block-start: 0;
	}
	@media (min-width: 1024px) {
		.faq__inner:where(.faq--layout-split:not(.faq--bare) *) {
			column-gap: calc(var(--so-space-xl) * 2);
			min-height: 26rem;
		}
		/* Stretch the coloured rail to the last answer, however many are open. */
		.faq__intro:where(.faq--layout-split *) { align-self: stretch; }
		.faq__intro:where(.faq--layout-split *)::before {
			inset-block-end: -200vh;
			inset-inline: -100vw calc(var(--so-space-xl) * -1);
		}
		.faq__list:where(.faq--layout-split:not(.faq--bare) *) {
			padding-block-start: 0;
		}
	}

	/* Cards open by default, with the heading across the top. */
	.faq__inner:where(.faq--layout-cards *) {
		display: grid;
		row-gap: var(--so-space-xl);
	}
	.faq__intro:where(.faq--layout-cards *) {
		position: static;
		max-width: var(--so-container-reading);
	}
	.faq__list:where(.faq--layout-cards *) {
		gap: var(--so-space-md);
		max-width: none;
		border: 0;
	}
	.faq__item:where(.faq--layout-cards *) {
		padding-inline: var(--so-space-lg);
		border: 1px solid var(--faq-line);
		border-radius: var(--so-radius-lg);
		background-color: color-mix(in srgb, var(--so-color-surface) 100%, transparent);
		color: var(--so-color-text);
	}
	.faq__item:where(.faq--layout-cards.faq--tone-inverse *, .faq--layout-cards.faq--tone-stage *) {
		--faq-muted: var(--so-color-muted);
		--faq-label: var(--so-color-brand);
		border-color: transparent;
	}
	.faq__summary:where(.faq--layout-cards [open] > *) {
		padding-block-end: var(--so-space-xs);
	}
	@media (min-width: 768px) {
		.faq__list:where(.faq--layout-cards *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Open cards share a bottom edge. A closed one shrinks to its question. */
		.faq__item:where(.faq--layout-cards :not([open])) { align-self: start; }
	}

	/* A single answer keeps its reading measure. */
	.faq__item:where(.faq--layout-cards :only-child) {
		grid-column: 1 / -1;
		max-width: var(--so-container-reading);
	}
	@media print {
		.faq__glyph { display: none; }
		.faq__intro { position: static; }
	}

	/* Answers open: each question over its whole answer, as many columns as hold a comfortable line, with space between
	   them and no rules or boxes. */
	.faq__inner:where(.faq--layout-open *) {
		display: grid;
		row-gap: var(--so-space-xl);
	}
	.faq__intro:where(.faq--layout-open *) {
		position: static;
		max-width: var(--so-container-reading);
	}
	.faq__list:where(.faq--layout-open *) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: var(--so-space-2xl);
		max-width: none;
		margin: 0;
		border: 0;
	}
	.faq__item:where(.faq--layout-open *) {
		min-width: 0;
		border: 0;
	}
	.faq__question:where(.faq--layout-open *) {
		text-wrap: balance;
	}
	.faq__answer:where(.faq--layout-open *) {
		max-width: 34em;
		margin: var(--so-space-xs) 0 0;
		padding: 0;
		color: inherit;
	}
	/* On a phone answers with no heading over them are one long column: larger questions, closer together, are
	   what a thumb stops at. */
	@media (max-width: 767px) {
		.faq__list:where(.faq--layout-open:not(:has(.faq__intro)) *) {
			row-gap: var(--so-space-xl);
		}
		.faq__question:where(.faq--layout-open:not(:has(.faq__intro)) *) {
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
		}
		.faq__answer:where(.faq--layout-open:not(:has(.faq__intro)) *) {
			margin-block-start: var(--so-space-xs);
		}
	}
</style>
