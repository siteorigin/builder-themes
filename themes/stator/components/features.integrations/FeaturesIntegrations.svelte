<script>
	/**
	 * A directory of connections. The original order stays intact when filtered. Category names
	 * come from the entries, so adding a new kind of connection also adds its filter.
	 */
	import { filterCategories, filterKey, has } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Integrations',
		headingLevel = 'h2',
		lead = 'Find out what you can bring into Taskline and where you can send work.',
		items = [],
		showMarks = true,
		showAvailability = true,
		controls = 'both',
		filterStyle = 'auto',
		searchLabel = 'Find an integration',
		placeholder = '',
		filterLabel = '',
		allLabel = '',
		emptyMessage = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'directory',
		so_editing,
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
	const action = $derived(has(actionLabel) && (so_editing || has(actionLink)));
	const linked = (item) => has(item.linkLabel) && (so_editing || has(item.link));
	const shown = (item) => so_editing || has(item.name) || has(item.description) || linked(item);
	const entries = $derived((items ?? []).filter(shown));
	const itemLevel = $derived(has(heading) ? `h${Math.min(Number(headingLevel.slice(1)) + 1, 6)}` : headingLevel);
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const groups = $derived(filterCategories(entries, 'category'));
	const searchable = $derived(entries.length > 1 && (controls === 'both' || controls === 'search'));
	const filterable = $derived((controls === 'both' || controls === 'categories') &&
		(groups.length > 1 || (groups.length === 1 && entries.some((item) => !filterKey(item.category)))));
	const menu = $derived(filterStyle === 'menu' || (filterStyle === 'auto' && groups.length > 5));
	const categoryLabel = $derived(has(filterLabel) ? filterLabel : text().filterLabel);
	const everything = $derived(has(allLabel) ? allLabel : text().filterAll);

	let field;
	let firstFilter;
	let typed = $state('');
	let query = $state('');
	let chosen = $state('');
	const selected = $derived(filterable && groups.some((g) => g.key === chosen) ? chosen : '');
	const fold = (s) => s.toLowerCase().normalize('NFD').replace(/\p{Mark}/gu, '');
	const words = $derived(searchable ? fold(query).split(/\s+/).filter(Boolean) : []);
	const matches = $derived.by(() => {
		const ids = new Set();
		for (const item of entries) {
			if (selected && filterKey(item.category) !== selected) continue;
			const terms = [item.name, item.category, item.description, showAvailability ? item.availability : ''];
			const entry = fold(terms.join(' '));
			if (words.every((word) => entry.includes(word))) ids.add(item.id);
		}
		return ids;
	});

	// Keep unfinished input in the box without moving the results under a composing keyboard.
	function search(event) {
		if (!event.isComposing) query = event.currentTarget.value;
	}
	function clear() {
		typed = query = '';
		field?.focus();
	}
	function reset() {
		chosen = '';
		clear();
		if (!field) firstFilter?.focus();
	}
	function keydown(event) {
		if (event.isComposing || event.key !== 'Escape' || !(typed || selected)) return;
		event.preventDefault();
		if (typed) clear();
		else reset();
	}
	function remember(node) {
		return rememberSearch(node, {
			capture: () => ({ query, chosen }),
			restore(saved) {
				typed = query = typeof saved?.query === 'string' ? saved.query.slice(0, 150) : '';
				chosen = typeof saved?.chosen === 'string' ? saved.chosen : '';
			}
		});
	}
</script>

{#if so_editing || intro || entries.length || action}
	<section
		class={['integrations', 'so-section', `integrations--tone-${variant_tone}`, `integrations--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['integrations__inner', so_o?.container]}>
			{#if intro}
				<div class={['integrations__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['integrations__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} id="{uid}-heading" data-so-text={so_text?.('heading')} class={['integrations__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['integrations__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if searchable || filterable}
				<div class={['integrations__controls', so_o?.controls]} role={searchable ? 'search' : 'group'}
					aria-labelledby={has(heading) ? uid + '-heading' : undefined} aria-label={has(heading) ? undefined : categoryLabel}
					data-search-ignore {@attach remember}>
					{#if searchable}
						<div class="integrations__search">
							<svg class="integrations__glass" viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.75" /><path d="m10.6 10.6 3.4 3.4" /></svg>
							<input
								type="search"
								class={['integrations__input', so_o?.input]}
								aria-label={has(searchLabel) ? searchLabel : text().browseSearch}
								placeholder={has(placeholder) ? placeholder : has(searchLabel) ? searchLabel : text().browseSearch}
								aria-controls="{uid}-list"
								autocomplete="off"
								maxlength="150"
								enterkeyhint="search"
								dir="auto"
								bind:this={field}
								bind:value={typed}
								oninput={search}
								oncompositionend={search}
								onkeydown={keydown}
							/>
							{#if typed}
								<button class="integrations__clear" type="button" aria-label={text().searchClear} title={text().searchClear} onclick={clear}>
									<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m3 3 10 10M3 13 13 3" /></svg>
								</button>
							{/if}
						</div>
					{/if}
					{#if filterable}
						{#if menu}
							<select class="integrations__select" aria-label={categoryLabel} aria-controls="{uid}-list" value={selected}
								bind:this={firstFilter} onchange={(event) => (chosen = event.currentTarget.value)}>
								<option value="">{everything}</option>
								{#each groups as group (group.key)}
									<option value={group.key}>{group.label}</option>
								{/each}
							</select>
						{:else}
							<div class="integrations__filters" role="group" aria-label={categoryLabel}>
								<button type="button" class="integrations__filter" aria-pressed={!selected} bind:this={firstFilter} onclick={() => (chosen = '')}>{everything}</button>
								{#each groups as group (group.key)}
									<button type="button" class="integrations__filter" aria-pressed={group.key === selected} onclick={() => (chosen = group.key)}>{group.label}</button>
								{/each}
							</div>
						{/if}
					{/if}
					<p class="so-visually-hidden" role="status">{matches.size ? fill(matches.size === 1 ? text().filterOne : text().filterMany, { count: matches.size }) : has(emptyMessage) ? emptyMessage : text().browseNone}</p>
				</div>
			{/if}
			{#if entries.length}
				{#if !matches.size}
					<div class="integrations__empty" data-search-ignore>
						<p>{has(emptyMessage) ? emptyMessage : text().browseNone}</p>
						<button type="button" class="so-btn so-btn--secondary" onclick={reset}>{text().browseClear}</button>
					</div>
				{/if}
				<ul id="{uid}-list" class={['integrations__list', matches.size === 1 && 'integrations__list--single', matches.size === 2 && 'integrations__list--pair', so_o?.list]}>
					{#each items as item (item.id)}
						{#if shown(item)}
							{@const mark = showMarks && (has(item.image) || has(item.icon))}
							<li class={['integrations__item', !matches.has(item.id) && 'so-state-off', so_o?.entry, so_oi?.[item.id]?.entry]}>
								{#if has(item.name) || has(item.category) || mark}
									<div class="integrations__identity">
										{#if mark}
											<div class={['integrations__mark', so_o?.mark, so_oi?.[item.id]?.mark]}>
												{#if has(item.image)}
													<SoImage image={item.image} sizes="64px" class="integrations__image" />
												{:else}
													<SoIcon name={item.icon} class="integrations__icon" />
												{/if}
											</div>
										{/if}
										<div class="integrations__words">
											{#if has(item.category)}<p data-so-text={so_text?.('items.category', item.id)} class={['integrations__category', so_o?.category, so_oi?.[item.id]?.category]}>{item.category}</p>{/if}
											{#if has(item.name)}<svelte:element this={itemLevel} data-so-text={so_text?.('items.name', item.id)} class={['integrations__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</svelte:element>{/if}
										</div>
									</div>
								{/if}
								{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['integrations__description', so_o?.description, so_oi?.[item.id]?.description]}>{item.description}</p>{/if}
								{#if (showAvailability && has(item.availability)) || linked(item)}
									<div class="integrations__access">
										{#if showAvailability && has(item.availability)}
											<p data-so-text={so_text?.('items.availability', item.id)} class={['integrations__availability', so_o?.availability, so_oi?.[item.id]?.availability]}>{item.availability}</p>
										{/if}
										{#if linked(item)}
											<SoLink link={item.link} appearance="text" data-so-text={so_text?.('items.linkLabel', item.id)} class={['integrations__link', so_o?.entryLink, so_oi?.[item.id]?.entryLink]}>{item.linkLabel}</SoLink>
										{/if}
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
			{#if action}
				<SoLink link={actionLink} appearance="secondary" data-so-text={so_text?.('actionLabel')} class={['integrations__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	</section>
{/if}

<style>
	.integrations {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
	}
	:where(.integrations--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.integrations--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.integrations--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.integrations__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		gap: var(--so-space-xl);
	}
	.integrations__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: end;
		gap: var(--so-space-sm);
	}
	.integrations__eyebrow,
	.integrations__category,
	.integrations__availability {
		margin: 0;
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.integrations__eyebrow { grid-column: 1 / -1; }
	.integrations__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.integrations__lead {
		margin: 0;
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@container (min-width: 56rem) {
		.integrations__intro:where(:has(.integrations__heading + .integrations__lead)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
	}

	/* One search field and a row of category names. Long lists can use the native menu. */
	.integrations__controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-xl);
	}
	.integrations__search {
		position: relative;
		min-width: 0;
		flex: 1 1 18rem;
		max-width: var(--so-container-reading);
	}
	.integrations__input,
	.integrations__select {
		width: 100%;
		min-height: 3rem;
		min-width: 0;
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
		font-size: var(--so-text-body-size);
	}
	.integrations__select {
		flex: 1 1 14rem;
		max-width: min(100%, 22rem);
		cursor: pointer;
	}
	.integrations__input { padding-inline: max(3rem, var(--so-space-xl)); }
	.integrations__input::placeholder { color: var(--so-color-muted); }
	.integrations__input::-webkit-search-cancel-button { appearance: none; }
	.integrations__clear,
	.integrations__glass {
		position: absolute;
		inset-block-start: 50%;
		translate: 0 -50%;
		color: var(--so-color-muted);
	}
	.integrations__glass {
		inset-inline-start: var(--so-space-md);
		pointer-events: none;
	}
	.integrations__clear {
		display: grid;
		place-items: center;
		inset-inline-end: 2px;
		width: 2.75rem;
		height: 2.75rem;
		border: 0;
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		cursor: pointer;
	}
	.integrations__filters {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs) var(--so-space-lg);
	}
	.integrations__filter {
		min-width: 2.75rem;
		min-height: 2.75rem;
		max-width: 100%;
		padding: var(--so-space-2xs) 0;
		border: 0;
		border-block-end: 2px solid transparent;
		background: none;
		color: inherit;
		font: inherit;
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-h3-weight);
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	.integrations__filter:where([aria-pressed='true']) {
		border-color: currentColor;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.integrations__filter:where(:focus-visible),
	.integrations__input:where(:focus-visible),
	.integrations__select:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.integrations__clear:where(:focus-visible) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: -3px;
	}
	@media (hover: hover) {
		.integrations__filter:where(:hover:not([aria-pressed='true'])) {
			border-color: color-mix(in srgb, currentColor 54%, transparent);
		}
		.integrations__clear:where(:hover) { background: var(--so-color-surface-alt); }
	}
	.integrations__empty {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-md);
		align-items: center;
	}
	.integrations__empty > p { margin: 0; }

	/* Each row starts with the product name. Only the space left after the plan is used by its link. */
	.integrations__list {
		--integrations-mark: 40;
		--integrations-space: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.integrations__item {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		padding-block: calc(var(--so-space-lg) * var(--integrations-space) / 100);
		border-block-start: var(--so-border-default);
	}
	.integrations__identity,
	.integrations__access {
		display: flex;
		gap: var(--so-space-md);
		align-items: center;
	}
	.integrations__mark {
		flex: none;
		display: grid;
		place-items: center;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		width: calc(var(--integrations-mark) * 1rem / 16);
		max-width: 33%;
		aspect-ratio: 1;
		color: var(--so-color-brand);
	}
	:where(.integrations__mark) :global(.integrations__icon) {
		width: 80%;
		height: auto;
	}
	:where(.integrations__mark) :global(.integrations__image) {
		width: 100%;
		height: 100%;
		min-height: 0;
		object-fit: contain;
	}
	.integrations__words {
		display: grid;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	.integrations__name {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.integrations__description {
		margin: 0;
		max-width: var(--so-container-reading);
		color: var(--so-color-muted);
	}
	.integrations__access {
		flex-wrap: wrap;
		justify-content: space-between;
		margin-block-start: auto;
		row-gap: var(--so-space-2xs);
	}
	:where(.integrations__access) :global(.integrations__link) {
		min-height: 44px;
		min-width: 44px;
		max-width: 100%;
		padding-block: max(0.2em, calc((2.75rem - 1lh) / 2));
	}
	:where(.integrations__inner) > :global(.integrations__action) { align-self: flex-start; }
	:where(.integrations--tone-inverse) :is(.integrations__lead, .integrations__eyebrow, .integrations__description, .integrations__availability, .integrations__category) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 76%, transparent);
	}
	:where(.integrations--tone-inverse) .integrations__item {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
	}
	:where(.integrations--tone-inverse) .integrations__mark { color: var(--so-color-accent); }
	@container (min-width: 40rem) {
		:where(.integrations--layout-grid) .integrations__list:where(:not(.integrations__list--single)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container (min-width: 60rem) {
		:where(.integrations--layout-grid) .integrations__list:where(:not(.integrations__list--single, .integrations__list--pair)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container (min-width: 46rem) {
		:where(.integrations--layout-directory, .integrations__list--single) .integrations__item {
			display: grid;
			grid-template-columns: minmax(0, 4fr) minmax(0, 5fr) minmax(0, 3fr);
			column-gap: var(--so-space-lg);
			align-items: center;
		}
		:where(.integrations--layout-directory, .integrations__list--single) .integrations__description:where(:first-child) {
			grid-column: 1 / 3;
		}
		:where(.integrations--layout-directory, .integrations__list--single) .integrations__description:where(:not(:first-child)) {
			grid-column: 2;
		}
		:where(.integrations--layout-directory, .integrations__list--single) .integrations__access:where(:only-child) {
			grid-column: 1 / -1;
			justify-content: flex-start;
		}
		:where(.integrations--layout-directory, .integrations__list--single) .integrations__access:where(:not(:only-child)) {
			grid-column: 3;
			margin-block-start: 0;
			flex-direction: column;
			align-items: flex-end;
			row-gap: 0;
			text-align: end;
		}
	}

	:where(:global(:root:not(.so-js))) .integrations__controls { display: none; }
	@media print {
		.integrations__controls,
		.integrations__empty { display: none; }
		.integrations__item { break-inside: avoid; }
	}
</style>
