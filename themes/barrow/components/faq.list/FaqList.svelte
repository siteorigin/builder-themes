<script>
	/** A column of ruled questions. The help desk adds a local filter over the same native disclosures. */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'Order help',
		headingLevel = 'h2',
		lead = '',
		items = [],
		structuredData = true,
		initial = 'closed',
		exclusive = false,
		searchLabel = 'Search this list',
		noMatch = 'No matches. Try a different word.',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_spacing = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const text = visitorText();
	const textLang = visitorTextLang();
	let mounted = $state(false);
	let input = $state();
	let query = $state('');
	onMount(() => { mounted = true; });

	// Join the spans of one word across emphasis. Separate paragraphs and list items with a space.
	const words = (v) => Array.isArray(v) ? v.map(words).join(' ') : typeof v === 'string' ? v
		: v?.spans ? v.spans.map((span) => span.text).join('')
		: v?.items ? v.items.map((row) => row.map((span) => span.text).join('')).join(' ') : '';
	const fold = (v) => v.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
	const entries = $derived.by(() => {
		const index = new Map();
		for (const item of items ?? []) {
			const answer = words(item.answer);
			if (has(item.question) && has(answer)) index.set(item.id, fold(item.question + ' ' + answer));
		}
		return index;
	});
	const first = $derived(entries.keys().next().value);
	const searchable = $derived(mounted && variant_layout === 'directory' && entries.size > 1);
	const terms = $derived(searchable ? fold(query).split(/\s+/).filter(Boolean) : []);
	const matches = $derived(new Set(Array.from(entries).filter(([, value]) => terms.every((term) => value.includes(term))).map(([id]) => id)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	function clear() {
		query = '';
		input?.focus();
	}
	function keydown(event) {
		if (event.key !== 'Escape' || event.isComposing || !query) return;
		event.preventDefault();
		clear();
	}
</script>

<section class={['faq', 'so-section', `faq--tone-${variant_tone}`, `faq--layout-${variant_layout}`, `faq--spacing-${variant_spacing}`, !hasIntro && !entries.size && 'faq--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['faq__inner', so_o?.container]}>
		{#if hasIntro || searchable}
			<div class={['faq__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['faq__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['faq__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['faq__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if searchable}
					<div class={['faq__search', so_o?.filter]} data-search-ignore>
						<label class="faq__label" for={uid + '-query'}>{has(searchLabel) ? searchLabel : text().searchLabel}</label>
						<div class="faq__field">
							<input
								class="faq__input" type="search" id={uid + '-query'} autocomplete="off"
								enterkeyhint="search" aria-describedby={uid + '-count'} bind:this={input} bind:value={query} onkeydown={keydown}
							/>
							{#if query}
								<button type="button" class="faq__clear" onclick={clear} aria-label={text().searchClear} lang={textLang('searchClear')}>
									<span class="faq__mark faq__mark--clear" aria-hidden="true"></span>
								</button>
							{/if}
						</div>
						<p class="faq__status" role="status" id={uid + '-count'} aria-atomic="true">
							{#if !matches.size && has(noMatch)}{noMatch}{:else}<bdi>{matches.size} / {entries.size}</bdi>{/if}
						</p>
					</div>
				{/if}
			</div>
		{/if}
		{#if entries.size}
			<div class={['faq__list', !matches.size && 'faq__list--empty', so_o?.list]}>
				{#each items as item (item.id)}
					{#if entries.has(item.id)}
						<details
							class={['faq__item', so_o?.item, so_oi?.[item.id]?.item]}
							hidden={!matches.has(item.id)}
							name={exclusive && initial !== 'all' ? uid + '-questions' : undefined}
							open={initial === 'all' || (initial === 'first' && item.id === first)}
						>
							<summary class={['faq__summary', so_o?.summary, so_oi?.[item.id]?.summary]}>
								<span data-so-text={so_text?.('items.question', item.id)} class={['faq__question', so_o?.question, so_oi?.[item.id]?.question]}>{item.question}</span>
								<span class="faq__mark" aria-hidden="true"></span>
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
	:global(:where(html:not([data-so-editing]))) .faq--empty {
		display: none !important;
	}
	.faq {
		container: questions / inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.faq:where(.faq--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.faq:where(.faq--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part. Its split is how many of twelve columns the heading takes beside the questions from desktop
	   up. */
	.faq__inner {
		--faq-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The eyebrow sits on the heading; the lead takes a step of its own. */
	.faq__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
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
	.faq__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.faq__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 38rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.85;
	}

	/* The field filters this list alone. A clear button and Escape both return focus to it. */
	.faq__search {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-md);
	}
	.faq__label,
	.faq__status {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.faq__field {
		display: flex;
		border: 1px solid color-mix(in srgb, currentColor 60%, transparent);
		border-radius: var(--so-radius-sm);
	}
	.faq__field:where(:focus-within) {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
	.faq__input {
		flex: 1;
		min-width: 0;
		min-height: 46px;
		padding-inline: var(--so-space-md);
		border: 0;
		outline: 0;
		background: none;
		color: inherit;
		font: inherit;
		/* design-lint-allow literal-font-size: keep mobile browsers from zooming when the field takes focus */
		font-size: max(var(--so-text-body-size), 16px);
		appearance: none;
	}
	.faq__input::-webkit-search-cancel-button {
		display: none;
	}
	.faq__clear {
		display: grid;
		place-items: center;
		min-width: 44px;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		cursor: pointer;
	}
	.faq__clear:where(:focus-visible) {
		outline-offset: -4px;
	}

	.faq__list {
		display: flex;
		flex-direction: column;
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.faq__list:where(.faq__list--empty) {
		border: none;
	}
	.faq__item:where([hidden]) {
		display: none;
	}
	.faq__item {
		border-block-end: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.faq__summary {
		display: flex;
		align-items: start;
		justify-content: space-between;
		min-height: 44px;
		gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		cursor: pointer;
		list-style: none;
	}
	.faq__summary::-webkit-details-marker {
		display: none;
	}
	.faq__question {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.faq__mark {
		position: relative;
		flex: none;
		width: 1rem;
		height: 1lh;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.faq__mark::before,
	.faq__mark::after {
		content: '';
		position: absolute;
		inset-block-start: calc(50% - 1px);
		inset-inline: 0;
		border-block-start: 2px solid;
	}
	.faq__mark::after {
		transform: rotate(90deg);
	}
	.faq__mark--clear {
		transform: rotate(45deg);
	}
	:where(.faq__item[open]) .faq__mark::after {
		content: none;
	}
	@media (hover: hover) {
		:where(.faq__summary:hover) .faq__question {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
	.faq__answer {
		padding-block-end: var(--so-space-lg);
		max-width: 38em;
		color: var(--so-color-muted);
	}
	:where(.faq--tone-inverse) .faq__answer {
		color: var(--so-color-on-inverse);
	}
	:where(.faq--spacing-compact) .faq__summary {
		padding-block: var(--so-space-md);
	}
	:where(.faq__item[open]) .faq__summary {
		padding-block-end: var(--so-space-xs);
	}
	:where(.faq--spacing-compact) .faq__question,
	:where(.faq--spacing-compact) .faq__mark {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	:where(.faq--spacing-compact) .faq__answer {
		padding-block-end: var(--so-space-md);
	}

	:where(.faq--layout-stacked) .faq__inner,
	.faq__inner:where(:not(:has(.faq__intro))) {
		max-width: var(--so-container-reading);
	}
	@container questions (min-width: 52rem) {
		.faq__inner:where(:not(.faq--layout-stacked *)) {
			flex-direction: row;
			align-items: start;
			gap: var(--so-space-2xl);
		}
		.faq__intro {
			flex: var(--faq-split) 1 0;
			min-width: 0;
		}
		.faq__intro:where(:not(:only-child)) {
			max-width: none;
		}
		.faq__lead {
			margin-block-start: var(--so-space-md);
		}
		.faq__list {
			flex: calc(12 - var(--faq-split)) 1 0;
		}
		:where(.faq--layout-directory) .faq__intro {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
	}
	@media print {
		.faq__intro {
			position: static;
		}
		.faq__search,
		.faq__mark {
			display: none;
		}
		.faq__item:where([hidden]) {
			display: block;
		}
		.faq__item::details-content {
			content-visibility: visible;
		}
	}
</style>
