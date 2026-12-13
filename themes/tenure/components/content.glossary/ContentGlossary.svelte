<script>
	/**
	 * A dictionary in the practice’s order. The index takes its initials from complete entries.
	 * One radio group puts the whole alphabet at a single Tab stop. Without scripts and on paper
	 * the full list remains in the page.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'For reference',
		heading = 'Words we use',
		headingLevel = 'h2',
		lead = 'A short guide to the words you will come across in a meeting or in a letter from us.',
		items,
		termsOnly = false,
		searchLabel = '',
		clearLabel = '',
		indexLabel = '',
		allLabel = '',
		countLabel = '',
		emptyLabel = '',
		note = '',
		variant_tone = 'default',
		variant_layout = 'ledger',
		variant_filter = 'both',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const text = visitorText();
	const complete = (item) => has(item.term) && has(item.meaning);
	const action = (item) => has(item.linkLabel) && (has(item.link) || so_editing);
	const entries = $derived((items ?? []).filter(complete));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const empty = $derived(!entries.length && !intro && !has(note));

	// Match accents in names and vowel marks in Arabic without changing the spelling in the ledger.
	const fold = (value) => String(value ?? '').trim().toLowerCase().normalize('NFD')
		.replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670]/g, '').normalize('NFC');
	const initial = (term) => Array.from(fold(term))[0]?.toUpperCase() ?? '';
	const index = $derived(entries.map((item) => ({
		id: item.id,
		letter: initial(item.term),
		words: fold(termsOnly ? item.term : [item.term, item.meaning, item.example].join(' '))
	})));
	const letters = $derived([...new Set(index.map((row) => row.letter).filter(Boolean))]);

	let ready = $state(false);
	let query = $state('');
	let chosen = $state('');
	let input;
	onMount(() => {
		ready = true;
	});
	const searchable = $derived(variant_filter === 'both' || variant_filter === 'search');
	const indexed = $derived((variant_filter === 'both' || variant_filter === 'initials') && letters.length > 1);
	const controls = $derived(ready && entries.length > 1 && (searchable || indexed));
	const letter = $derived(controls && indexed && letters.includes(chosen) ? chosen : '');
	const words = $derived(controls && searchable ? fold(query).split(/\s+/).filter(Boolean) : []);
	const matches = $derived(new Set(index.filter((row) =>
		(!letter || row.letter === letter) && words.every((word) => row.words.includes(word))
	).map((row) => row.id)));
	const count = $derived(fill(has(countLabel) ? countLabel : matches.size === 1 ? text().filterOne : text().filterMany, {
		count: matches.size, total: entries.length
	}));

	function choose(value) {
		query = '';
		chosen = value;
	}

	function clear() {
		choose('');
		input?.focus();
	}

	function keydown(event) {
		if (event.isComposing || event.key !== 'Escape' || (!query && !letter)) return;
		event.preventDefault();
		clear();
	}
</script>

<section
	class={['glossary', !empty && 'so-section', `glossary--tone-${variant_tone}`, `glossary--layout-${variant_layout}`, so_o?.root, className]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['glossary__inner', so_o?.container]}>
		{#if intro}
			<div class={['glossary__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['glossary__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['glossary__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['glossary__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}

		{#if controls}
			<div class={['glossary__controls', so_o?.controls]} data-search-ignore>
				{#if searchable}
					<div class="glossary__search">
						<label for={uid + '-q'}>
							<span class={['glossary__label', so_o?.searchLabel]}>{has(searchLabel) ? searchLabel : text().searchLabel}</span>
						</label>
						<input
							bind:this={input} id={uid + '-q'} class={['glossary__input', so_o?.field]}
							type="search" autocomplete="off" spellcheck="false" maxlength="200"
							aria-controls={uid + '-list'} onkeydown={keydown} value={query}
							oninput={(event) => {
								chosen = '';
								query = event.currentTarget.value;
							}}
						/>
					</div>
				{/if}
				{#if indexed}
					<fieldset class={['glossary__letters', so_o?.letters]}>
						<legend class="so-visually-hidden">{has(indexLabel) ? indexLabel : text().filterLabel}</legend>
						{#each ['', ...letters] as value (value)}
							<label class="glossary__choice">
								<input type="radio" name={uid + '-letter'} {value} checked={!words.length && value === letter} onchange={() => choose(value)} aria-controls={uid + '-list'} />
								<span>{value || (has(allLabel) ? allLabel : text().filterAll)}</span>
							</label>
						{/each}
					</fieldset>
				{/if}
				<div class="glossary__result">
					<p class={['glossary__count', so_o?.count]} role="status" aria-atomic="true">
						{!matches.size && has(emptyLabel) ? fill(emptyLabel, { query }) : count}
					</p>
					{#if searchable && query}
						<button type="button" class={['glossary__clear', so_o?.clear]} onclick={clear}>{has(clearLabel) ? clearLabel : text().searchClear}</button>
					{/if}
				</div>
			</div>
		{/if}

		{#if entries.length}
			<dl class={['glossary__list', so_o?.list]} id={uid + '-list'}>
				{#each items as item (item.id)}
					{#if complete(item)}
						<div class={['glossary__entry', !matches.has(item.id) && 'so-state-off', so_o?.entry, so_oi?.[item.id]?.entry]}>
							<dt class="glossary__word">
								<span data-so-text={so_text?.('items.term', item.id)} class={['glossary__term', so_o?.term, so_oi?.[item.id]?.term]}>{item.term}</span>
							</dt>
							<dd class="glossary__copy">
								<p data-so-text={so_text?.('items.meaning', item.id)} class={['glossary__meaning', so_o?.meaning, so_oi?.[item.id]?.meaning]}>{item.meaning}</p>
								{#if has(item.example)}
									<p data-so-text={so_text?.('items.example', item.id)} class={['glossary__example', so_o?.example, so_oi?.[item.id]?.example]}>{item.example}</p>
								{/if}
								{#if action(item)}
									<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['glossary__link', so_o?.link, so_oi?.[item.id]?.link]}>{item.linkLabel}</SoLink>
								{/if}
							</dd>
						</div>
					{/if}
				{/each}
			</dl>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['glossary__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>


<style>
	.glossary {
		container: glossary / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
		align-content: center;
	}
	.glossary:where([hidden]) {
		display: none;
	}
	:where(.glossary) {
		--glossary-mark: var(--so-color-brand);
		--glossary-quiet: var(--so-color-muted);
		--glossary-rule: var(--so-color-border);
	}
	:where(.glossary--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.glossary--tone-sheet) {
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
	:where(.glossary--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.glossary--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--glossary-mark: var(--so-color-accent);
		--glossary-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--glossary-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.glossary__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
		align-items: start;
	}
	:where(.glossary--layout-reading) .glossary__inner {
		max-width: var(--so-container-reading);
	}
	.glossary__intro {
		display: grid;
		row-gap: var(--so-space-xs);
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-reading);
	}
	.glossary__eyebrow, .glossary__label {
		color: var(--glossary-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.glossary__heading {
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.glossary__lead {
		text-wrap: pretty;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.glossary__controls, .glossary__search {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-sm);
	}
	.glossary__search {
		row-gap: var(--so-space-xs);
	}
	.glossary__result {
		align-items: center;
		justify-content: space-between;
		min-height: max(44px, 2.75rem);
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-md);
	}
	.glossary__input {
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		padding: var(--so-space-xs) var(--so-space-sm);
		width: 100%;
		min-width: 0;
		min-height: max(44px, 2.75rem);
		background-color: transparent;
		color: inherit;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* The clear action stays legible on deep paper and takes the reader back to the field. */
	.glossary__input::-webkit-search-cancel-button {
		appearance: none;
	}
	.glossary__clear {
		max-width: 100%;
		padding: 0;
		min-height: max(44px, 2.75rem);
		background: transparent;
		border: 0;
		color: var(--glossary-mark);
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 0.18em;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: var(--so-text-button-line-height);
		letter-spacing: var(--so-text-button-tracking);
	}
	.glossary__letters {
		min-width: 0;
		padding: 0;
		border: 0;
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.glossary__choice {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: max(44px, 2.75rem);
		min-height: max(44px, 2.75rem);
		max-width: 100%;
		text-align: center;
		cursor: pointer;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.glossary__choice) input {
		inset: 0;
		position: absolute;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	:where(.glossary__choice) span {
		display: grid;
		place-items: center;
		border-radius: var(--so-radius-sm);
		padding-inline: var(--so-space-xs);
	}
	:where(.glossary__choice input:checked + span) {
		background-color: var(--glossary-mark);
		color: var(--so-color-on-brand);
	}
	:where(.glossary--tone-inverse .glossary__choice input:checked + span) {
		color: var(--so-color-inverse);
	}
	:where(.glossary__choice input:focus-visible + span) {
		outline: 2px solid var(--glossary-mark);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		:where(.glossary__choice:hover span, .glossary__clear:hover) {
			text-decoration: underline;
			text-underline-offset: 0.18em;
		}
	}
	@media (forced-colors: active) {
		:where(.glossary__choice input:checked + span) {
			border: 2px solid Highlight;
			text-decoration: underline;
		}
	}
	.glossary__count {
		color: var(--glossary-quiet);
		font-variant-numeric: tabular-nums;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	.glossary__list {
		--glossary-term: 33;
		container: definitions / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		grid-column: 1 / -1;
		border-block-start: 1px solid currentColor;
	}
	.glossary__entry {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--glossary-rule);
	}
	.glossary__term {
		display: block;
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.glossary__copy {
		margin: 0;
	}
	.glossary__meaning, .glossary__example, .glossary__note {
		max-width: 38em;
		white-space: pre-line;
		text-wrap: pretty;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.glossary__example {
		border-inline-start: 1px solid var(--glossary-mark);
		padding-inline-start: var(--so-space-md);
		margin-block-start: var(--so-space-sm);
	}
	:where(.glossary__copy) :global(.glossary__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		max-width: 100%;
		margin-block-start: var(--so-space-xs);
	}
	.glossary__note {
		grid-column: 1 / -1;
	}

	@container definitions (min-width: 38rem) {
		:where(.glossary--layout-ledger) .glossary__entry {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--glossary-term) / 100)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
	}
	@container glossary (min-width: 50rem) {
		.glossary__inner:where(:not(.glossary--layout-reading *):has(.glossary__intro + .glossary__controls)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.glossary--layout-pairs) .glossary__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}

	@media print {
		.glossary__controls {
			display: none;
		}
		.glossary__entry {
			break-inside: avoid;
		}
	}
</style>
