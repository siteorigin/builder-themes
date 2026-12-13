<script>
	/**
	 * Questions in a ledger: the heading in a rail at the start, and beside it the questions hung from an ink rule,
	 * parted by hairlines, each a serif question with a thin plus at its end that opens to its answer. Stacked on
	 * phones and tablets, the heading above.
	 *
	 * A native disclosure opens from the keyboard without any script. An open list is a definition list, either
	 * in columns or as a ledger with the answer beside its question. The same complete pairs appear in each.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Questions',
		heading = 'What people ask before a first meeting',
		headingLevel = 'h2',
		lead = 'Can’t find your question? Call the office and ask to speak to a planner.',
		items,
		openFirst = false,
		oneAtATime = false,
		pinHeading = true,
		numbered = false,
		// Importers distinguish questions from other disclosures with this flag.
		structuredData = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const uid = $props.id();
	const open = $derived(variant_layout !== 'default');
	const complete = (item) => has(item.question) && item.answer?.some((line) =>
		line?.spans ? line.spans.some((span) => has(span.text)) : has(line)
	);
	const questions = $derived((items ?? []).filter(complete));
	const numbers = $derived(new Map(questions.map((item, index) => [item.id, String(index + 1).padStart(2, '0')])));
	const unseen = $derived(!hasIntro && !questions.length && !so_editing);
</script>

<section
	class={[
		'faq', !unseen && 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`,
		!open && hasIntro && questions.length > 0 && 'faq--beside',
		pinHeading && 'faq--pinned', so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	hidden={unseen}
>
	<div class={['faq__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['faq__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['faq__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['faq__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['faq__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if questions.length}
			<svelte:element this={open ? 'dl' : 'div'} class={['faq__list', so_o?.list]}>
				{#each items as item (item.id)}
					{#if complete(item)}
						<svelte:element
							this={open ? 'div' : 'details'}
							class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}
							name={!open && oneAtATime ? uid : undefined}
							open={!open && openFirst && item.id === questions[0].id ? true : undefined}
						>
							<svelte:element this={open ? 'dt' : 'summary'} class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
								{#if numbered}<span class="faq__number" aria-hidden="true">{numbers.get(item.id)}</span>{/if}
								<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
								{#if !open}<span class="faq__toggle-icon" aria-hidden="true"></span>{/if}
							</svelte:element>
							<svelte:element this={open ? 'dd' : 'div'} class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
								<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
							</svelte:element>
						</svelte:element>
					{/if}
				{/each}
			</svelte:element>
		{/if}
	</div>
</section>

<style>
	.faq {
		display: grid;
		align-content: center;
		grid-template-columns: minmax(0, 1fr);
		container: questions / inline-size;
		overflow-wrap: anywhere;
		padding: var(--so-space-section) var(--so-container-gutter);
	}
	.faq:where([hidden]) {
		display: none;
	}

	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.faq) {
		--faq-rule: var(--so-color-border);
		--faq-mark: var(--so-color-brand);
	}
	:where(.faq--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.faq--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.faq--tone-muted) {
		--faq-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.faq--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--faq-rule: color-mix(in srgb, currentColor 22%, transparent);
		--faq-mark: var(--so-color-accent);
	}

	.faq__inner {
		--faq-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		column-gap: var(--so-grid-gutter);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.faq__eyebrow {
		color: var(--faq-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.faq__eyebrow) + .faq__heading {
		margin-block-start: var(--so-space-xs);
	}
	.faq__heading {
		max-width: 16em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.faq__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.faq__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}

	/* The ledger of questions: an ink rule at its head, hairlines between. */
	.faq__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
		align-content: start;
		border-block-start: 1px solid currentColor;
	}
	.faq__item {
		border-block-end: 1px solid var(--faq-rule);
	}
	.faq__summary {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-md);
		min-height: 44px;
		padding-block: var(--so-space-lg);
		cursor: pointer;
	}
	.faq__number {
		flex: none;
		color: var(--faq-mark);
		font-variant-numeric: lining-nums tabular-nums;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		line-height: calc(var(--so-text-h3-size) * var(--so-text-h3-line-height));
	}
	.faq__question {
		min-width: 0;
		max-width: 32em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* A thin plus, one line tall beside the question's first line; its upright folds away when the answer is open. */
	.faq__toggle-icon {
		position: relative;
		flex: none;
		margin-inline-start: auto;
		width: 1rem;
		height: calc(var(--so-text-h3-size) * var(--so-text-h3-line-height));
		color: var(--faq-mark);
	}
	.faq__toggle-icon::before,
	.faq__toggle-icon::after {
		content: '';
		position: absolute;
		inset-inline-start: 0;
		inset-block-start: 50%;
		width: 1rem;
		height: 0;
		/* Drawn as a border, which forced colours keep in the text colour, where a background would be dropped. */
		border-block-start: 1px solid currentColor;
	}
	.faq__toggle-icon::after {
		transform: rotate(90deg);
	}
	:where(.faq__item[open]) .faq__toggle-icon::after {
		transform: rotate(0deg);
	}
	@media (prefers-reduced-motion: no-preference) {
		.faq__toggle-icon::after {
			transition: transform 200ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	@media (hover: hover) {
		:where(summary.faq__summary:hover) .faq__question {
			color: var(--faq-mark);
		}
	}
	.faq__summary:where(:focus-visible) {
		outline-offset: -2px;
	}

	.faq__answer {
		min-width: 0;
		margin: 0;
		max-width: 36em;
		padding-block-end: var(--so-space-lg);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}

	/* When the title and list are both present, leave a margin for the title. */
	@container questions (min-width: 56rem) {
		:where(.faq--beside) .faq__inner {
			--faq-columns: max(2, var(--so-grid-columns));
			--faq-span: round(max(1, min(var(--faq-columns) - 1, var(--faq-columns) * var(--faq-split) / 12)), 1);
			grid-template-columns: repeat(var(--faq-columns), minmax(0, 1fr));
		}
		:where(.faq--beside) .faq__intro {
			grid-column: 1 / span var(--faq-span);
			align-self: start;
		}
		:where(.faq--beside) .faq__list {
			grid-column: calc(var(--faq-span) + 1) / -1;
		}
		@media screen and (min-height: 36rem) {
			:where(.faq--beside.faq--pinned) .faq__intro {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
			}
		}
	}

	/* The first ink rule runs the width of the page. A thin rule closes each answer below it. */
	:where(.faq--layout-open) .faq__list {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
		column-gap: var(--so-grid-gutter);
	}
	:where(.faq--layout-open, .faq--layout-ledger) .faq__summary {
		min-height: 0;
		padding-block-end: var(--so-space-xs);
		cursor: auto;
	}
	@container questions (min-width: 44rem) {
		:where(.faq--layout-ledger) .faq__item {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
		}
		:where(.faq--layout-ledger) .faq__summary {
			padding-block-end: var(--so-space-lg);
		}
		:where(.faq--layout-ledger) .faq__answer {
			padding-block-start: var(--so-space-lg);
		}
	}
</style>
