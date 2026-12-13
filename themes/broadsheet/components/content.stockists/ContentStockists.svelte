<script>
	/**
	 * A list of outlets a reader can search without sending their location anywhere. Keep the supplied order.
	 * The address and stock note share a line with the name in a wide directory. The two-column list sets
	 * them underneath, like short notices. Without scripting and in print every location is on the page.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import { fill, visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		heading = 'Find a copy',
		headingLevel = 'h2',
		lead = 'These shops carry the quarterly. Two reading rooms keep a copy for anyone to read.',
		items,
		filters = 'both',
		searchLabel = 'Shop, street or postcode',
		areaLabel = 'Neighbourhood',
		note = 'For a particular issue, please check with the shop before you travel.',
		variant_tone = 'default',
		variant_layout = 'directory',
		so_text,
		so_oi,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const uid = $props.id();
	const words = visitorText();
	const textLang = visitorTextLang();

	// Fold accents in Latin names (cafe, café) without dropping marks from other scripts.
	const normal = (value) => String(value ?? '').trim().toLowerCase().normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1').normalize('NFC').replace(/\s+/gu, ' ');
	const present = (item) => has(item.name) || has(item.address);
	const entries = $derived((items ?? []).filter(present));
	const areas = $derived.by(() => {
		const distinct = new Map();
		for (const entry of entries) {
			const key = normal(entry.area);
			if (key && !distinct.has(key)) distinct.set(key, entry.area.trim());
		}
		return distinct;
	});
	const index = $derived(entries.map((entry) => ({
		id: entry.id,
		area: normal(entry.area),
		text: normal([entry.name, entry.area, entry.address, entry.stock].join(' ')),
		address: normal(entry.address).replace(/\s/g, '')
	})));

	let ready = $state(false);
	let query = $state('');
	let selected = $state('');
	let search = $state();
	let picker = $state();
	onMount(() => { ready = true; });
	const byText = $derived(entries.length > 1 && (filters === 'both' || filters === 'search'));
	const byArea = $derived(areas.size > 1 && (filters === 'both' || filters === 'area'));
	// A postcode also matches without its space. Quoted phrases keep adjacent words together.
	const terms = $derived(byText && !so_editing
		? [...normal(query).matchAll(/"([^"]+)"|[^"\s]+/gu)].map((match) => match[1] || match[0])
		: []);
	const area = $derived(byArea && !so_editing && areas.has(selected) ? selected : '');
	const matches = $derived(new Set(index
		.filter((entry) => (!area || entry.area === area) && terms.every((term) => entry.text.includes(term) || entry.address.includes(term)))
		.map((entry) => entry.id)));
	const active = $derived(!!area || (!!query && byText && !so_editing));
	const totalKey = $derived(matches.size === 1 ? 'filterOne' : 'filterMany');

	function reset() {
		selected = '';
		query = '';
		(search ?? picker)?.focus();
	}
</script>

{#if entries.length || has(heading) || has(lead) || has(note) || so_editing}
<section
	class={['stockists', 'so-section', `stockists--tone-${variant_tone}`, `stockists--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(heading) || has(lead)}
		<div class={['stockists__intro', so_o?.intro]}>
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['stockists__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}
				<p data-so-text={so_text?.('lead')} class={['stockists__lead', so_o?.lead]}>{lead}</p>
			{/if}
		</div>
	{/if}
	{#if ready && (byText || byArea)}
		<div class={['stockists__filter', so_o?.filter]} role="search" aria-label={has(heading) ? heading : words().searchLandmark}>
			{#if byText}
				<div class="stockists__field">
					<label class="stockists__label" for={uid + '-find'}>
						{#if has(searchLabel)}<span data-so-text={so_text?.('searchLabel')}>{searchLabel}</span>{:else}<span lang={textLang('searchLabel')}>{words().searchLabel}</span>{/if}
					</label>
					<div class="stockists__input">
						<SoIcon name="search" class="stockists__icon" />
						<input id={uid + '-find'} class="stockists__search" type="search" dir="auto" bind:this={search} bind:value={query} aria-controls={uid + '-shops'} autocomplete="off" disabled={so_editing} />
					</div>
				</div>
			{/if}
			{#if byArea}
				<div class="stockists__field">
					<label class="stockists__label" for={uid + '-area'}>
						{#if has(areaLabel)}<span data-so-text={so_text?.('areaLabel')}>{areaLabel}</span>{:else}<span lang={textLang('filterLabel')}>{words().filterLabel}</span>{/if}
					</label>
					<select class="stockists__select" id={uid + '-area'} bind:this={picker} bind:value={selected} aria-controls={uid + '-shops'} disabled={so_editing}>
						<option value="" lang={textLang('filterAll')}>{words().filterAll}</option>
						{#each areas as [key, label] (key)}
							<option value={key}>{label}</option>
						{/each}
					</select>
				</div>
			{/if}
			<div class="stockists__feedback">
				<p class="stockists__count" role="status" aria-atomic="true" dir="auto" lang={textLang(totalKey)}>{fill(words()[totalKey], { count: matches.size })}</p>
				{#if active}
					<button class="stockists__clear" type="button" dir="auto" onclick={reset} lang={textLang('searchClear')}>{words().searchClear}</button>
				{/if}
			</div>
		</div>
	{/if}
	{#if entries.length}
		<ul class={['stockists__list', !matches.size && 'stockists__list--empty', so_o?.list]} role="list" id={uid + '-shops'}>
			{#each items as item (item.id)}
				{#if present(item)}
					<li class={['stockists__entry', !matches.has(item.id) && 'stockists__entry--hidden', so_o?.entry, so_oi?.[item.id]?.entry]}>
						<div class="stockists__identity">
							{#if has(item.area)}<p data-so-text={so_text?.('items.area', item.id)} class={['stockists__area', so_o?.area, so_oi?.[item.id]?.area]}>{item.area}</p>{/if}
							{#if has(item.name)}
								<svelte:element this={itemHeading} class={['stockists__name', so_o?.name, so_oi?.[item.id]?.name]}>
									<SoLink link={item.link} appearance="plain" class="stockists__link"><span data-so-text={so_text?.('items.name', item.id)}>{item.name}</span>{#if has(item.link)}<span class="stockists__tail" aria-hidden="true">&#8288;<SoIcon name="arrow-right" class="stockists__arrow" /></span>{/if}</SoLink>
								</svelte:element>
							{/if}
						</div>
						{#if has(item.address)}<p data-so-text={so_text?.('items.address', item.id)} class={['stockists__address', so_o?.address, so_oi?.[item.id]?.address]} dir="auto">{item.address}</p>{/if}
						{#if has(item.stock)}<p data-so-text={so_text?.('items.stock', item.id)} class={['stockists__stock', so_o?.stock, so_oi?.[item.id]?.stock]}>{item.stock}</p>{/if}
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
	{#if has(note)}<p data-so-text={so_text?.('note')} class={['stockists__note', so_o?.note]}>{note}</p>{/if}
</section>
{/if}

<style>
	.stockists {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		row-gap: var(--so-space-xl);
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		container: stockists / inline-size;
		min-inline-size: 0;
		overflow-wrap: anywhere;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--stockists-quiet: var(--so-color-muted);
		--stockists-red: var(--so-color-brand);
	}
	.stockists:where(.stockists--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.stockists:where(.stockists--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--stockists-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--stockists-red: var(--so-color-accent);
		--so-surface-link-hover: var(--so-color-accent);
	}
	.stockists__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
	}
	.stockists__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-inline-size: 18em;
		text-wrap: balance;
	}
	.stockists__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.stockists__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-inline-size: var(--so-container-reading);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The query and place are written on rules, as on a library request slip. A long label has room above
	   its own rule. The result count is live even when there is no match. */
	.stockists__filter {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: end;
		row-gap: var(--so-space-md);
		column-gap: var(--so-grid-gutter);
	}
	.stockists__field {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
	}
	.stockists__label,
	.stockists__area {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* A district repeats down the directory. Give it the quiet ink of a date (REVIEW.md D32). */
	.stockists__area {
		color: var(--stockists-quiet);
	}
	.stockists__input {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
	}
	.stockists__input,
	.stockists__select {
		border: 0;
		border-block-end: 1px solid;
	}
	:where(.stockists__input) :global(.stockists__icon) {
		flex: none;
		inline-size: 1em;
		block-size: 1em;
	}
	.stockists__search,
	.stockists__select {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		background: transparent;
		color: inherit;
		padding: 0;
		inline-size: 100%;
		min-inline-size: 0;
		min-block-size: 44px;
		border-radius: 0;
	}
	.stockists__search {
		border: 0;
	}
	.stockists__input:where(:focus-within) {
		outline: 2px solid var(--stockists-red);
		outline-offset: 3px;
	}
	.stockists__search:where(:focus-visible) {
		outline-color: transparent;
	}
	.stockists__select {
		cursor: pointer;
		text-overflow: ellipsis;
	}
	:where(.stockists__select) option {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.stockists__feedback {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		min-block-size: 44px;
	}
	.stockists__clear {
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--stockists-red);
		font: inherit;
		text-align: start;
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.stockists__clear:where(:focus-visible) {
		text-decoration-thickness: 2px;
	}
	@media (hover: hover) {
		.stockists__clear:where(:hover) {
			text-decoration-thickness: 2px;
		}
	}

	/* A ruled directory. On a short line each address and its availability follow the shop's name. */
	.stockists__list {
		--stockists-name: 4;
		container: shops / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		inline-size: 100%;
		padding: 0;
		margin: 0 auto;
		list-style: none;
	}
	.stockists__entry {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.stockists__identity {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-xs);
	}
	.stockists__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	:where(.stockists__name) :global(a.stockists__link) {
		display: block;
		inline-size: fit-content;
		max-inline-size: 100%;
		min-inline-size: min(44px, 100%);
		min-block-size: 44px;
		--so-plain-link-line: underline;
	}
	.stockists__tail {
		white-space: nowrap;
	}
	:where(.stockists__tail) :global(.stockists__arrow) {
		display: inline-block;
		inline-size: 0.75em;
		block-size: 0.75em;
		margin-inline-start: var(--so-space-xs);
		vertical-align: -0.05em;
		color: var(--stockists-red);
	}
	:where(.stockists__tail) :global(.stockists__arrow:where(:dir(rtl))) {
		scale: -1 1;
	}
	.stockists__address,
	.stockists__stock {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		white-space: pre-line;
		text-wrap: pretty;
	}
	.stockists__stock {
		font-style: italic;
	}
	.stockists__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--stockists-quiet);
		max-inline-size: var(--so-container-reading);
		text-wrap: pretty;
		font-style: italic;
	}

	@container stockists (width >= 42rem) {
		.stockists__intro {
			justify-items: center;
			text-align: center;
		}
		.stockists__filter {
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
		}
		.stockists__field:where(:first-child:nth-last-child(2)) {
			grid-column: 1 / -1;
		}
		.stockists__feedback {
			grid-column: 1 / -1;
		}
		.stockists__list:where(.stockists--layout-columns *:has(> :nth-child(2))) {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(18rem, (100% - var(--so-grid-gutter)) / 2)), 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	/* Put the first address line on the shop name’s baseline, below its area. */
	@container shops (width >= 42rem) {
		.stockists__entry:where(.stockists--layout-directory *) {
			grid-template-columns: minmax(0, calc((100% - 2 * var(--so-grid-gutter)) * var(--stockists-name) / 12)) repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
		}
		.stockists__identity:where(.stockists--layout-directory *) {
			grid-column: 1;
			grid-row: 1 / 3;
			grid-template-rows: subgrid;
		}
		.stockists__name:where(.stockists--layout-directory *),
		.stockists__address:where(.stockists--layout-directory *),
		.stockists__stock:where(.stockists--layout-directory *) {
			grid-row: 2;
		}
		.stockists__identity:where(.stockists--layout-directory *:only-child) {
			grid-column: 1 / -1;
		}
		.stockists__address:where(.stockists--layout-directory *:last-child),
		.stockists__stock:where(.stockists--layout-directory *:nth-child(2)) {
			grid-column: 2 / -1;
		}
	}
	@container stockists (width >= 60rem) {
		.stockists__filter {
			grid-template-columns: minmax(0, 5fr) minmax(0, 4fr) minmax(0, 3fr);
		}
		.stockists__field:where(:first-child:nth-last-child(2)) {
			grid-column: span 2;
		}
		.stockists__feedback {
			grid-column: 3;
		}
	}
	@media screen {
		.stockists__list:where(.stockists__list--empty),
		.stockists__entry:where(.stockists__entry--hidden) {
			display: none;
		}
	}
	@media print {
		.stockists__filter {
			display: none;
		}
		.stockists__entry {
			break-inside: avoid;
		}
	}
</style>
