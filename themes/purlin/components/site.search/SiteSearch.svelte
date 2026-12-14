<script>
	/** Site search with optional suggested terms. Back restores a search and Escape clears the box. */
	import { onDestroy, onMount } from 'svelte';
	import { beforeNavigate, replaceState } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import { searchSite, searchWords } from '../runtime/site-search.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, fillParts, visitorLanguage, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Search this site',
		headingLevel = 'h2',
		lead = 'Enter a service, a place or a few words from a page.',
		label = '',
		placeholder = '',
		buttonLabel = '',
		clearLabel = '',
		emptyMessage = '',
		noResultsMessage = '',
		suggestions = [],
		showExcerpts = true,
		actionLabel = '',
		actionLink = null,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const choices = $derived((suggestions ?? []).filter((item) => has(item.term) && /[\p{L}\p{N}]/u.test(item.term)));
	// What the search says on its own, in the language of the page, and the pieces of it in English on a page in another.
	const text = visitorText();
	const textLang = visitorTextLang();
	// The pages in the page's language are what its search finds, while any of them match.
	const language = visitorLanguage();

	let input;
	let query = $state('');
	/** idle, empty (searched for nothing), searching, done or failed. */
	let status = $state('idle');
	/** What the last search found: the words searched for, how many pages matched, and the first of them. */
	let found = $state(null);
	/** The words of the last search sent, while there is one: what Back searches for again if it had not finished. */
	let sent = null;
	// Every search and reset counts up, so a search that finishes after a newer one (or after leaving) is dropped.
	let run = 0;
	// What stops the request of a search still on its way.
	let asking = null;
	// Until the script starts (or where it never runs) the section says that searching needs it.
	let live = $state(false);

	function stopAsking() {
		asking?.abort();
		asking = null;
	}

	function reset() {
		run++;
		stopAsking();
		sent = null;
		status = 'idle';
		found = null;
	}

	// A link's page loads while this one is still on screen: the entry being left is marked, so that a search sent
	// meanwhile is written there, and never on the entry of the next page.
	beforeNavigate(({ type }) => {
		if (type !== 'popstate') history.replaceState({ ...history.state, soSearchLeft: true }, '');
	});

	// The address names the search sent, so a reload or a copied link runs that one, and none once it is cleared. The
	// entry is replaced, never added to, so Back stays as it was.
	function address(searched) {
		// Back and Forward have already moved to another entry, as has a link once its own entry is in the history.
		if (navigating.type === 'popstate' || (navigating.type && !history.state?.soSearchLeft)) return;
		const url = new URL(location.href);
		if (searched) url.searchParams.set('q', searched);
		else url.searchParams.delete('q');
		// While a link is still loading, the entry is still this search's and is written at once: SvelteKit's write lands
		// a tick later, which could be on the next page's entry.
		if (navigating.type) history.replaceState(history.state, '', url);
		else replaceState(url, page.state);
	}

	async function search(words = query.trim()) {
		const mine = ++run;
		stopAsking();
		sent = words;
		// Nothing to search for: no words, or only marks and spaces that search leaves out.
		if (!searchWords(words).length) {
			found = null;
			status = 'empty';
			return;
		}
		status = 'searching';
		const mineAsking = (asking = new AbortController());
		try {
			const answer = await searchSite(words, { signal: mineAsking.signal, language: language() });
			if (mine !== run) return;
			found = { words, ...answer };
			status = 'done';
		} catch {
			if (mine === run) status = 'failed';
		} finally {
			if (asking === mineAsking) asking = null;
		}
	}

	function suggest(term) {
		query = term.trim();
		address(query.trim());
		search(query);
	}

	function submit(event) {
		event.preventDefault();
		address(query.trim());
		search();
	}

	// Escape clears the search, and the focus stays in the box for the next one.
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || (!query && status === 'idle')) return;
		event.preventDefault();
		query = '';
		reset();
		address('');
	}

	// The clear button empties the box and hands the focus back to it.
	function clear() {
		query = '';
		reset();
		address('');
		input?.focus();
	}

	// A search in the header or footer stays on screen from page to page: each page starts it afresh.
	let searchedOn;
	$effect(() => {
		const path = page.url.pathname;
		if (searchedOn !== undefined && path !== searchedOn) {
			query = '';
			reset();
		}
		searchedOn = path;
	});
	onDestroy(() => {
		run++;
		stopAsking();
	});

	// Back and Forward bring the search back as the visitor left it in that entry (search-history.js keeps it).
	function capture() {
		return { query, sent, status, found: status === 'done' ? $state.snapshot(found) : null };
	}
	function restore(kept) {
		query = typeof kept.query === 'string' ? kept.query : '';
		if (kept.status === 'done' && kept.found) {
			run++;
			stopAsking();
			sent = kept.sent;
			found = kept.found;
			status = 'done';
		} else if (typeof kept.sent === 'string') search(kept.sent);
		else reset();
	}
	onMount(() => rememberSearch(input, { capture, restore }));

	// A search sent before the page's scripts started (or a link to one) arrives in the address as ?q=: run it now.
	onMount(() => {
		live = true;
		const words = new URLSearchParams(location.search).get('q');
		if (!words || !words.trim()) return;
		query = words;
		search();
	});

	// What the status line says while there is no outcome to give: nothing typed, a search on its way, or one that failed.
	const messageKey = $derived(status === 'empty' ? 'searchEmpty' : status === 'searching' ? 'searchSearching' : status === 'failed' ? 'searchFailed' : null);
	const ownMessage = $derived(status === 'empty' && has(emptyMessage));
	const shown = $derived(found ? found.results.length : 0);
	const countKey = $derived(!found || !found.total ? 'searchNone' : found.total === 1 ? 'searchOne' : found.total > shown ? 'searchLimited' : 'searchMany');
	const outcome = $derived(found ? fillParts(text()[countKey], { count: found.total, query: found.words, shown }) : []);
</script>

<section
	class={['site-search', 'so-section', `site-search--tone-${variant_tone}`, `site-search--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['site-search__inner', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['site-search__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} id={uid + '-heading'} class={['site-search__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['site-search__lead', so_o?.lead]}>{lead}</p>{/if}
		<!-- Shown where the page's scripts never run, and gone once they start, so it never prints from a working page. -->
		{#if !live}
			<p class={['site-search__unavailable', 'so-state-off']} data-search-ignore lang={textLang('searchUnavailable')}>{text().searchUnavailable}</p>
		{/if}
		<form
			class={['site-search__form', so_o?.form]}
			role="search"
			aria-labelledby={has(heading) ? uid + '-heading' : undefined}
			aria-label={has(heading) ? undefined : text().searchLandmark}
			data-search-ignore
			onsubmit={submit}
		>
			<label class={['site-search__label', so_o?.label]} for={uid + '-q'} lang={has(label) ? undefined : textLang('searchLabel')}>{has(label) ? label : text().searchLabel}</label>
			<div class={['site-search__field', so_o?.field]}>
				<input
					bind:this={input}
					id={uid + '-q'}
					class={['site-search__input', so_o?.query]}
					type="search"
					name="q"
					autocomplete="off"
					enterkeyhint="search"
					spellcheck="false"
					placeholder={has(placeholder) ? placeholder : undefined}
					dir="auto"
					aria-describedby={uid + '-status'}
					bind:value={query}
					onkeydown={keydown}
					oninput={(event) => { if (!event.currentTarget.value) { reset(); address(''); } }}
				/>
				<!-- Only while there is something to clear; Escape does the same from the keyboard. -->
				{#if query}
					<button class="site-search__clear" type="button" onclick={clear} lang={has(clearLabel) ? undefined : textLang('searchClear')}>{has(clearLabel) ? clearLabel : text().searchClear}</button>
				{/if}
				<button class={['so-btn', 'so-btn--primary', 'site-search__button', so_o?.submit]} type="submit" lang={has(buttonLabel) ? undefined : textLang('searchButton')}>{has(buttonLabel) ? buttonLabel : text().searchButton}</button>
			</div>
			{#if choices.length}
				<div class={['site-search__suggestions', so_o?.suggestions]}>
					{#each choices as item (item.id)}
						<button type="button" class="site-search__term" onclick={() => suggest(item.term)}>{item.term}</button>
					{/each}
				</div>
			{/if}
		</form>
		<!-- Stays in the page while it is empty, so screen readers announce what it says next. -->
		<p class="site-search__status" id={uid + '-status'} role="status" data-search-ignore dir="auto">
			{#if messageKey}
				<span lang={ownMessage ? undefined : textLang(messageKey)}>{ownMessage ? emptyMessage : text()[messageKey]}</span>
			{:else if status === 'done' && found}
				<span lang={textLang(countKey)}>{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}</span>
				{#if !found.total}
					<bdi lang={has(noResultsMessage) ? undefined : textLang('searchAdvice')}>{has(noResultsMessage) ? noResultsMessage : text().searchAdvice}</bdi>
				{/if}
			{/if}
		</p>
		{#if (status === 'failed' || (status === 'done' && !shown)) && has(actionLabel) && has(actionLink?.href)}
			<SoLink link={actionLink} appearance="secondary" class={['site-search__action', so_o?.action]} data-search-ignore>{actionLabel}</SoLink>
		{/if}
		{#if status === 'done' && found && shown}
			<ol class="site-search__results" aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
				{#each found.results as result (result.route)}
					<li class={['site-search__result', so_o?.result]}>
						<!-- A result found by a search service can open its page at the words found, which takes a fresh load. -->
						<a class="site-search__link" href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
							<span lang={result.lang} dir={result.dir}>{#each result.title as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span>
						</a>
						{#if showExcerpts && result.excerpt.length}
							<p class="site-search__excerpt" lang={result.lang} dir={result.dir}>
								{#each result.excerpt as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}
							</p>
						{/if}
					</li>
				{/each}
			</ol>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's site search: a labelled box, a clear button and the search button on one row (wrapping on a phone), a status
	 * line, and the pages found as hairline rows with the searched words marked in the highlight. The box's edge is a
	 * control edge (3:1), never a hairline.
	 */
	:where(.site-search--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.site-search--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.site-search--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.site-search) {
		--site-search-edge: color-mix(in srgb, currentColor 62%, transparent);
		--site-search-rule: var(--so-color-border);
		--site-search-quiet: var(--so-color-muted);
		--site-search-field: var(--so-color-surface);
	}
	.site-search {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.site-search--tone-inverse) {
		--site-search-rule: color-mix(in srgb, currentColor 26%, transparent);
		--site-search-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--site-search-field: color-mix(in srgb, currentColor 8%, transparent);
	}

	.site-search__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.site-search__inner > * { max-width: 48rem; min-width: 0; }
	.site-search__eyebrow {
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
	.site-search__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.site-search__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.site-search__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.site-search__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--site-search-quiet); text-wrap: pretty; }

	.site-search__unavailable { padding: var(--so-space-sm) var(--so-space-md); border: 1px solid var(--site-search-rule); border-inline-start: 4px solid var(--so-color-accent); border-radius: var(--so-radius-sm); }
	:where(.site-search--layout-center) .site-search__inner { max-width: calc(48rem + 2 * var(--so-container-gutter)); }
	:where(.site-search--layout-center) :is(.site-search__eyebrow, .site-search__heading, .site-search__lead) { justify-content: center; text-align: center; margin-inline: auto; }
	.site-search__form { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-xs); margin-block-start: var(--so-space-sm); }
	.site-search__label { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); font-weight: var(--so-text-h3-weight); }
	.site-search__field { display: flex; flex-wrap: wrap; gap: var(--so-space-xs); }
	.site-search__input {
		flex: 1 1 14rem;
		min-width: 0;
		min-height: 3rem;
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 1.5px solid var(--site-search-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--site-search-field);
		color: inherit;
		font: inherit;
		appearance: none;
	}
	.site-search__input::-webkit-search-cancel-button { appearance: none; }
	.site-search__suggestions { display: flex; flex-wrap: wrap; gap: var(--so-space-xs); }
	.site-search__term {
		padding: var(--so-space-2xs) var(--so-space-sm);
		min-height: 44px;
		min-width: 44px;
		max-width: 100%;
		border: 1px solid var(--site-search-rule);
		background: none;
		border-radius: var(--so-radius-sm);
		font: inherit;
		font-size: var(--so-text-small-size);
		color: var(--so-surface-ink, var(--so-color-brand));
		cursor: pointer;
	}
	@media (hover: hover) { .site-search__term:where(:hover) { text-decoration: underline; text-underline-offset: 0.16em; } }
	@container (max-width: 36rem) {
		.site-search__input { flex-basis: 100%; }
		:is(.site-search__button, .site-search__clear) { flex: 1 1 auto; }
	}
	.site-search__input::placeholder { color: var(--site-search-quiet); opacity: 1; }
	.site-search__input:where(:focus-visible) { border-color: currentColor; outline: 2px solid var(--so-surface-ink, var(--so-color-focus)); outline-offset: 2px; }
	@media (hover: hover) { .site-search__input:where(:hover:not(:focus-visible)) { border-color: currentColor; } }
	.site-search__clear {
		min-width: 44px;
		max-width: 100%;
		min-height: 3rem;
		padding-inline: var(--so-space-md);
		border: 1.5px solid var(--site-search-edge);
		border-radius: var(--so-radius-sm);
		background: transparent;
		color: inherit;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		cursor: pointer;
	}
	@media (hover: hover) { .site-search__clear:where(:hover) { background: color-mix(in srgb, currentColor 8%, transparent); } }
	.site-search__status { min-height: 1.5em; margin-block-start: var(--so-space-xs); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: var(--site-search-quiet); }
	.site-search__status:where(:empty) { min-height: 0; margin: 0; }
	/* The pages found, as hairline rows: the title as the link, the passage under it, the searched words marked. */
	.site-search__results { display: grid; margin: 0; padding: 0; list-style: none; border-block-end: 1px solid var(--site-search-rule); }
	.site-search__result { position: relative; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-2xs); padding-block: var(--so-space-md); border-block-start: 1px solid var(--site-search-rule); }
	.site-search__link {
		justify-self: start;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.site-search__link::after { content: ''; position: absolute; inset: 0; }
	:where(.site-search__inner) :global(.site-search__action) { justify-self: start; }
	@media (hover: hover) { :where(.site-search__result:hover) .site-search__link { text-decoration: underline; text-underline-offset: 4px; text-decoration-thickness: 1.5px; } }
	.site-search__excerpt { max-width: 40em; margin: 0; color: var(--site-search-quiet); }
	:where(.site-search__result) mark { background: var(--so-color-accent); color: var(--so-color-on-accent, var(--so-color-text)); }
	:where(:global(html:not(.so-js))) .site-search__form { display: none; }
	@media print { .site-search__form { display: none; } .site-search__result { break-inside: avoid; } }
	@media (forced-colors: active) { .site-search__eyebrow::before { background: Highlight; } }
</style>
