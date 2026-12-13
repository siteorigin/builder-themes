<script>
	/**
	 * Broadsheet's FAQ: after the heading and italic standfirst (on the page's axis from tablet width, on the start edge
	 * on a phone; one opening line, so no kicker over the heading by default, REVIEW.md D11), each question stands in the
	 * headline face's semibold in a centred column, with no mark before it. The answer opens beneath in text size, on
	 * the question's edge, on the reading measure taken whole, as the standfirst is (D4); the heading is no wider than
	 * 1.2 times it (D5). The rows are parted by hairlines, as every list that opens is (REVIEW.md D34, D50).
	 *
	 * Each row is a native disclosure (`details` and `summary`), so it opens with the keyboard and reads correctly
	 * without any script. A small
	 * plus at the question's end, in the question's own colour (REVIEW.md D34), turns to a cross while it is open. Printed, every answer is on the sheet. Whether the
	 * rows are offered to search engines as questions and answers (`structuredData`) is the placement's choice, which
	 * the Builder reads from it: the markup is the same either way.
	 */
	import { onMount } from 'svelte';
	import { fill, visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import { has, richParagraphs } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Questions readers ask before subscribing',
		headingLevel = 'h2',
		lead = 'If yours is not here, write to the managing editor. We answer within two working days.',
		items,
		opening = 'closed',
		oneAtATime = false,
		searchable = false,
		searchLabel = 'Search these questions',
		so_editing,
		structuredData = true,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** A printed notice: every question runs into its answer, all of them open, with nothing to press. */
	const notice = $derived(variant_layout === 'notice');
	/** A question in a notice sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	const uid = $props.id();
	const text = visitorText();
	const language = visitorTextLang();
	const single = $derived(oneAtATime && opening !== 'all');
	const answered = (item) => has(item.question) && (so_editing || has(item.answer));
	const entries = $derived((items ?? []).filter(answered));
	const first = $derived(entries[0]?.id);
	const canSearch = $derived(searchable && entries.length > 1);
	let ready = $state(false);
	let query = $state('');
	let search = $state();
	onMount(() => { ready = true; });

	// Search the readable words in paragraphs and lists. A search for "cafe" also finds "café".
	const normal = (value) => String(value ?? '').trim().toLowerCase().normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1').normalize('NFC').replace(/\s+/gu, ' ');
	const index = $derived(canSearch ? entries.map((item) => ({
		id: item.id,
		text: normal([item.question, ...richParagraphs(item.answer ?? [])].join(' '))
	})) : []);
	const terms = $derived(canSearch && !so_editing ? normal(query).split(' ').filter(Boolean) : []);
	const matches = $derived(new Set(index.filter((row) => terms.every((term) => row.text.includes(term))).map((row) => row.id)));
	const count = $derived(matches.size === 1 ? 'filterOne' : 'filterMany');
	const miss = (item) => terms.length > 0 && !matches.has(item.id);

	function clear() {
		query = '';
		search?.focus();
	}
</script>

<section class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		{#if entries.length}
			<div class={['faq__column', so_o?.questionsColumn]}>
				{#if ready && canSearch}
					<div class={['faq__finder', so_o?.finder]} role="search" aria-label={has(heading) ? heading : text().searchLandmark}>
						<label class="faq__label" for={uid + '-find'}>
							{#if has(searchLabel)}<span data-so-text={so_text?.('searchLabel')}>{searchLabel}</span>{:else}<span lang={language('searchLabel')}>{text().searchLabel}</span>{/if}
						</label>
						<input
							id={uid + '-find'} class={['faq__search', so_o?.search]} type="search" dir="auto" autocomplete="off"
							aria-controls={uid + '-list'} bind:this={search} bind:value={query} disabled={so_editing}
						/>
						<div class="faq__results">
							<p role="status" aria-atomic="true" dir="auto" lang={language(count)} class={['faq__feedback', so_o?.feedback]}>
								{fill(text()[count], { count: matches.size })}
							</p>
							{#if query && !so_editing}
								<button class="faq__clear" type="button" dir="auto" lang={language('searchClear')} onclick={clear}>{text().searchClear}</button>
							{/if}
						</div>
						{#if !matches.size}<p class="faq__advice" dir="auto" lang={language('searchAdvice')}>{text().searchAdvice}</p>{/if}
					</div>
				{/if}
				<div id={uid + '-list'} class={['faq__list', so_o?.list]}>
					{#each items as item (item.id)}
						{#if answered(item) && notice}
							<div data-miss={miss(item)} class={['faq__entry', so_o?.item, so_oi?.[item.id]?.item]}>
								<svelte:element this={itemHeading} data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</svelte:element>
								<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
									<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
								</div>
							</div>
						{:else if answered(item)}
							<details
								class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}
								name={single ? uid + '-questions' : undefined}
								open={opening === 'all' || (opening === 'first' && first === item.id)}
								data-miss={miss(item)}
							>
								<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
									<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
									<span class="faq__mark" aria-hidden="true"><SoIcon name="plus" class="faq__toggle-icon" /></span>
								</summary>
								<div class={['faq__answer', so_o?.answer, so_oi?.[item.id]?.answer]}>
									<SoRichText data-so-text={so_text?.('items.answer', item.id)} value={item.answer} />
								</div>
							</details>
						{/if}
					{/each}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	/* A taller section than its content (the Section part's minimum height) holds the content on its middle. */
	.faq {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.faq:where(.faq--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.faq:where(.faq--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening over what it introduces at `space.xl`, under the item tier (`space.2xl`) its entries keep, so the
	   heading reads as theirs (REVIEW.md D1). */
	.faq__inner {
		--faq-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.faq__eyebrow:where(:not(:last-child)) {
		margin-block-end: var(--so-space-lg);
	}
	.faq__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.faq--tone-inverse) .faq__eyebrow {
		color: var(--so-color-accent);
	}
	/* No wider than 1.2 times the standfirst's measure (REVIEW.md D5). */
	.faq__heading {
		max-width: calc(1.2 * var(--so-container-reading));
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.faq__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.faq__lead:where(.faq__heading + *) {
		margin-block-start: var(--so-space-md);
	}
	.faq__lead {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	.faq__intro,
	.faq__column {
		min-width: 0;
	}
	.faq__finder {
		max-width: var(--so-container-reading);
		margin-inline: auto;
		margin-block-end: var(--so-space-lg);
	}
	.faq__label {
		display: block;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.faq__search {
		display: block;
		width: 100%;
		min-width: 0;
		min-height: 44px;
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		background-color: transparent;
		color: inherit;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	/* Use one labelled, keyboard-reachable clear control at every size. */
	.faq__search::-webkit-search-cancel-button {
		display: none;
	}
	.faq__results {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		column-gap: var(--so-space-sm);
		min-height: 44px;
	}
	.faq__feedback, .faq__clear, .faq__advice {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.faq__clear {
		background: none;
		border: 0;
		color: inherit;
		padding: 0;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}
	@media screen {
		.faq__item:where([data-miss='true']), .faq__entry:where([data-miss='true']) {
			display: none;
		}
	}
	@media print {
		.faq__finder {
			display: none;
		}
	}

	/* One column on the reading measure, each question and its answer over a hairline (REVIEW.md D50). */
	.faq__list {
		display: flex;
		flex-direction: column;
		--faq-notice-scale: 100;
		/* The plus stands in one end column close to the questions, at the end of a row that is clickable across. */
		max-width: var(--so-container-reading);
	}
	.faq__item {
		border-block-end: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}

	/* The question, then the plus, level with its first line. */
	.faq__summary {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: baseline;
		align-content: center;
		column-gap: 0;
		/* A question on one line is still a full touch target. */
		min-block-size: 44px;
		padding-block: var(--so-space-sm);
		cursor: pointer;
		list-style: none;
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	.faq__question {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: pretty;
		max-width: 24em;
	}
	/* One line of the question tall, so the plus sits level with its first line however the question wraps. */
	.faq__mark {
		display: flex;
		align-items: center;
		align-self: start;
		height: 1lh;
		padding-inline-start: var(--so-space-md);
		/* A plus turned through 45 degrees reaches past the edge of its square. */
		padding-inline-end: calc(var(--so-text-small-size) / 4);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	:where(.faq__mark) :global(.faq__toggle-icon) {
		font-size: var(--so-text-small-size);
	}
	/* Under the pointer the question and its plus turn the brand's red, as a plain link does. */
	@media (hover: hover) {
		.faq__question:where(.faq__summary:hover *),
		.faq__mark:where(.faq__summary:hover *) {
			color: var(--so-color-brand);
		}
		.faq__question:where(.faq--tone-inverse .faq__summary:hover *),
		.faq__mark:where(.faq--tone-inverse .faq__summary:hover *) {
			color: var(--so-color-accent);
		}
	}

	/* The answer in text size on the question's edge, below the focus ring's reach, on the reading measure taken whole
	 * (REVIEW.md D4). */
	.faq__answer {
		max-width: var(--so-container-reading);
		padding-block: var(--so-space-xs) var(--so-space-lg);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}

	/* On a desktop the rows take the reading width, with a space.xl gutter
	 * before the plus's end column; the question and the answer each keep their own measure inside it. */
	/* From tablet width the section opens on the page's axis, as every section front does under the centred masthead,
	 * and the interview stands centred under it as one bounded column, its rows still reading from their start edge. */
	@media (min-width: 768px) {
		/* The opening stands `space.2xl` over the questions, as it does over the plans and the tables on a pricing page
		 * (REVIEW.md D45, D50). */
		.faq__inner {
			row-gap: var(--so-space-2xl);
		}
		.faq__intro {
			display: flex;
			flex-direction: column;
			align-items: center;
			text-align: center;
		}
		.faq__lead {
			text-wrap: balance;
		}
		.faq__list {
			margin-inline: auto;
		}
	}
	@media (min-width: 1024px) {
		.faq__list, .faq__finder {
			max-width: calc(var(--so-container-reading) + var(--so-space-xl));
		}
		.faq__mark {
			padding-inline-start: var(--so-space-xl);
		}
		/* Heading beside the questions: the heading holds the start column while the questions run down the wider one
		 * across the gutter, parted by the column rule, so a page of questions opens on its questions. */
		.faq__inner:where(.faq--layout-beside *:has(> .faq__intro):has(> .faq__column)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--faq-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.faq__intro:where(.faq--layout-beside *) {
			align-items: start;
			text-align: start;
		}
		.faq__lead:where(.faq--layout-beside *) {
			text-wrap: pretty;
		}
		.faq__finder:where(.faq--layout-beside .faq__intro + * > *),
		.faq__list:where(.faq--layout-beside .faq__intro + * > *) {
			max-width: none;
			margin-inline: 0;
		}
		.faq__column:where(.faq--layout-beside .faq__intro + *) {
			position: relative;
		}
		.faq__column:where(.faq--layout-beside .faq__intro + *)::after {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--so-grid-gutter) / 7);
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
		}
	}

	/* Printed notice: the terms as a paper prints them, in two columns of large type on a desktop, each question in bold
	 * running straight into its answer. An answer of several paragraphs runs on from its first. */
	.faq__intro:where(.faq--layout-notice *) {
		align-items: start;
		text-align: start;
	}
	.faq__finder:where(.faq--layout-notice *) {
		margin-inline: 0;
	}
	.faq__list:where(.faq--layout-notice *) {
		--faq-notice-size: calc(var(--so-text-h3-size) * var(--faq-notice-scale) / 100);
		display: block;
		max-width: none;
		margin-inline: 0;
		columns: 22em 2;
		column-gap: var(--so-grid-gutter);
		font-size: var(--faq-notice-size);
	}
	.faq__entry {
		break-inside: avoid;
		padding-block-end: 1em;
		line-height: 1.45;
		text-wrap: pretty;
	}
	.faq__question:where(.faq__entry > *),
	.faq__answer:where(.faq__entry > *) {
		display: inline;
		padding: 0;
		font-size: inherit;
		line-height: inherit;
	}
	:where(.faq__entry .faq__answer) :global(.so-rich),
	:where(.faq__entry .faq__answer) :global(:where(.so-rich) > p:where(:first-child)) {
		display: inline;
	}
</style>
