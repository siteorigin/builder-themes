<script>
	/**
	 * FAQ, plain: an eyebrow, a heading and supporting copy, then rows that each open to their formatted text (questions
	 * and answers, a syllabus, an itinerary). It keeps the contract and carries no design: redesign it in the theme's own
	 * language.
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. Whether the rows are offered to search engines as questions and answers (`structuredData`) is
	 * the placement's choice, which the Builder reads from it: the markup is the same either way.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'A sentence or two that introduces this section and says who it is for.',
		items,
		startOpen = 'none',
		oneAtATime = false,
		marker = 'plus',
		density = 'default',
		structuredData = true,
		variant_layout = 'default',
		so_editing = false,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The browser groups disclosures by name across the entire page.
	const uid = $props.id();
	const group = $derived(oneAtATime && startOpen !== 'all' ? `faq-${uid}` : undefined);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, `faq--density-${density}`, `faq--marker-${marker}`, so_editing && 'faq--editing', so_o?.root, className]}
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
				{#each items as item, i (item.id)}
					{#if so_editing || (has(item.question) && has(item.answer))}
						<details
							name={group}
							open={startOpen === 'all' || (startOpen === 'first' && i === 0)}
							class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}
						>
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

<style>
	/*
	 * Each tone option paints its ground, from the core tokens and at no specificity. The base stylesheet gives every
	 * tone class the link and button colours of its own ground (the default's is the page's), even inside a darker
	 * section, so the block paints that ground under them. Besides the split the contract
	 * declares (below), the only styles a plain template has: everything else is the theme's to design.
	 */
	:where(.faq--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.faq--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.faq--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/*
	 * The Container's split: how many of twelve columns the heading takes beside the questions. Plainly: side by side
	 * from tablet up, each its share of what the gap leaves; stacked below.
	 */
	:where(.faq__inner) {
		--faq-split: 4;
	}
	@media (min-width: 768px) {
		:where(.faq__inner) {
			display: flex;
		}
		:where(.faq__inner > .faq__intro) {
			flex: var(--faq-split) 1 0;
			min-width: 0;
		}
		:where(.faq__inner > .faq__list) {
			flex: calc(12 - var(--faq-split)) 1 0;
			min-width: 0;
		}
	}
</style>
