<script>
	/**
	 * Site search: an eyebrow, a heading and supporting copy, then a search form (its label, the box, a button that
	 * clears it while something is typed, and the submit button), a status line that says what the search found, and the
	 * pages it found as a calm list, each a link with a passage and the searched words marked.
	 *
	 * It searches through the runtime: the site's pages that are not hidden from site search, indexed each time the site
	 * is generated, or the search service the site's settings name. It runs a search a link sends in the address (?q=),
	 * clears with Escape, starts afresh on another page, and comes back as the visitor left it with Back. Where the
	 * page's scripts never run, it says that searching needs them. The form and its results are no content of the page,
	 * so search services that index the site leave them out (data-search-ignore).
	 */
	import { onDestroy, onMount } from 'svelte';
	import { beforeNavigate, replaceState } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import { resolve } from '$app/paths';
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';
	import { searchSite, searchWords } from '../runtime/site-search.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, fillParts, visitorLanguage, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Search this site',
		headingLevel = 'h2',
		lead = 'Find a page by its title, or by words you remember from it.',
		label = '',
		placeholder = '',
		buttonLabel = '',
		clearLabel = '',
		emptyMessage = '',
		noResultsMessage = '',
		suggestions = [],
		resultsLimit = 20,
		showExcerpts = true,
		helpLabel = '',
		helpLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_oi,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const helpful = $derived(has(helpLabel) && has(helpLink));
	const examples = $derived(suggestions.filter((item, index) => {
		const word = String(item.query ?? '').trim().toLowerCase();
		return word && suggestions.findIndex((other) => String(other.query ?? '').trim().toLowerCase() === word) === index;
	}));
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
			const answer = await searchSite(words, { signal: mineAsking.signal, language: language(), limit: resultsLimit });
			if (mine !== run) return;
			found = { words, ...answer };
			status = 'done';
		} catch {
			if (mine === run) status = 'failed';
		} finally {
			if (asking === mineAsking) asking = null;
		}
	}

	function suggest(words) {
		query = words.trim();
		address(query.trim());
		search();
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
	// How many pages matched, in pieces: the words searched for are set apart, keeping their own direction.
	const outcomeKey = $derived(found?.total === 0 ? 'searchNone' : found?.total === 1 ? 'searchOne' : found?.total > shown ? 'searchLimited' : 'searchMany');
	const outcome = $derived(found ? fillParts(text()[outcomeKey], { count: found.total, query: found.words, shown }) : []);
</script>

<section
	class={['site-search', 'so-section', `site-search--tone-${variant_tone}`, `site-search--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['site-search__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['site-search__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['site-search__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} id={uid + '-heading'} class={['site-search__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['site-search__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['site-search__content', so_o?.content]}>
			<!-- Shown where the page's scripts never run, and gone once they start, so it never prints from a working page. -->
			{#if !live}
				<p class={['site-search__unavailable', 'so-state-off']} data-search-ignore lang={textLang('searchUnavailable')} dir="auto">{text().searchUnavailable}</p>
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
						aria-describedby={uid + '-status'}
						bind:value={query}
						dir="auto"
						oninput={(event) => {
							if (!event.currentTarget.value) {
								reset();
								address('');
							}
						}}
						onkeydown={keydown}
					/>
					<button class={['so-btn', 'so-btn--primary', 'site-search__button', so_o?.submit]} type="submit" lang={has(buttonLabel) ? undefined : textLang('searchButton')}>{has(buttonLabel) ? buttonLabel : text().searchButton}</button>
					{#if query}
						<button class={['site-search__clear', so_o?.clear]} type="button" onclick={clear} lang={has(clearLabel) ? undefined : textLang('searchClear')}>{has(clearLabel) ? clearLabel : text().searchClear}</button>
					{/if}
				</div>
				<!-- Keep suggested queries in the inspector. Marking them as page text would match this page on every suggestion. -->
				{#if examples.length}
					<div class={['site-search__suggestions', so_o?.suggestions]}>
						{#each suggestions as item (item.id)}
							{#if examples.includes(item)}
								<button
									type="button"
									class={['site-search__suggestion', so_o?.suggestion, so_oi?.[item.id]?.suggestion]}
									onclick={() => suggest(item.query)}
									disabled={!live}
								>{item.query}</button>
							{/if}
						{/each}
					</div>
				{/if}
			</form>
			<!-- Stays in the page while it is empty, so screen readers announce what it says next. -->
			<p class={['site-search__status', so_o?.status]} id={uid + '-status'} role="status" data-search-ignore>
				{#if messageKey}
					<bdi lang={ownMessage ? undefined : textLang(messageKey)}>{ownMessage ? emptyMessage : text()[messageKey]}</bdi>
				{:else if status === 'done' && found}
					<bdi lang={textLang(outcomeKey)}>{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}</bdi>
					{#if found.total === 0}{' '}<bdi lang={has(noResultsMessage) ? undefined : textLang('searchAdvice')}>{has(noResultsMessage) ? noResultsMessage : text().searchAdvice}</bdi>{/if}
				{/if}
			</p>
			{#if helpful && (!live || status === 'failed' || (status === 'done' && !shown))}
				<SoLink
					data-search-ignore
					link={helpLink}
					appearance="text"
					class={['site-search__help', !live && 'so-state-off', so_o?.help]}
				>{helpLabel}</SoLink>
			{/if}
			{#if status === 'done' && found && shown}
				<ol class={['site-search__results', so_o?.results]} aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
					{#each found.results as result (result.route)}
						<li class={['site-search__result', so_o?.result]}>
							<!-- A result found by a search service can open its page at the words found, which takes a fresh load. -->
							<a class={['site-search__link', so_o?.resultTitle]} href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
								<span lang={result.lang} dir={result.dir}>{#each result.title as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span>
							</a>
							{#if showExcerpts && result.excerpt.length}
								<p class={['site-search__excerpt', so_o?.passage]} lang={result.lang} dir={result.dir}>
									{#each result.excerpt as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}
								</p>
							{/if}
						</li>
					{/each}
				</ol>
			{/if}
		</div>
	</div>
</section>

<style>
	/* Each tone paints its ground; the quiet text, hairline and panel ground follow it. */
	:where(.site-search) {
		--sx-quiet: var(--so-color-muted);
		--sx-rule: var(--so-color-border);
	}
	:where(.site-search--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.site-search--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.site-search--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--sx-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--sx-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
	}
	.site-search:where(.site-search--tone-opening) {
		background-color: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		--sx-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		--sx-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.site-search {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The intro: a sentence-case eyebrow, a modest heading, one orienting sentence. */
	.site-search__inner {
		--search-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl) var(--so-grid-gutter);
	}
	.site-search__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
		min-width: 0;
	}
	.site-search__eyebrow {
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.site-search__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.site-search__lead {
		max-width: 27em;
		color: var(--sx-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.site-search__content {
		min-width: 0;
	}
	@media (min-width: 768px) {
		:where(.site-search--layout-rail) .site-search__inner {
			flex-flow: row wrap;
			align-items: start;
		}
		:where(.site-search--layout-rail) .site-search__intro {
			flex: 1 1 max(min(100%, 15rem), (100% - var(--so-grid-gutter)) * var(--search-split) / 12);
			max-width: none;
		}
		:where(.site-search--layout-rail) .site-search__content {
			flex: 1 1 max(min(100%, 21rem), (100% - var(--so-grid-gutter)) * (12 - var(--search-split)) / 12);
		}
	}
	.site-search__form {
		max-width: var(--so-container-reading);
	}
	:where(:global(:root:not(.so-js))) .site-search__form {
		display: none;
	}
	.site-search__label {
		display: block;
		margin-block-end: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	/* Keep the submit button next to the box in the tab order, even while clearing is available. */
	.site-search__field {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs);
	}
	.site-search__input {
		box-sizing: border-box;
		flex: 1 1 min(100%, 15rem);
		min-width: 0;
		max-width: 100%;
		min-height: max(44px, 3rem);
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 66%, transparent);
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
	}
	.site-search__input::placeholder {
		color: var(--so-color-muted);
		opacity: 1;
	}
	.site-search__input::-webkit-search-cancel-button {
		display: none;
	}
	.site-search__clear {
		max-width: 100%;
		min-width: min(100%, 44px);
		min-height: max(44px, 2.75rem);
		padding-inline: var(--so-space-md);
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		text-decoration: underline;
		cursor: pointer;
	}
	.site-search__button {
		min-height: max(44px, 3rem);
	}
	.site-search__suggestions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-md);
	}
	.site-search__suggestion {
		min-height: max(44px, 2.75rem);
		min-width: min(100%, 44px);
		max-width: 100%;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid color-mix(in srgb, currentColor 56%, transparent);
		background: transparent;
		color: inherit;
		border-radius: var(--so-radius-button);
		font: inherit;
		font-size: var(--so-text-small-size);
		cursor: pointer;
	}
	@media (hover: hover) {
		.site-search__suggestion:where(:hover) {
			border-color: currentColor;
			background: color-mix(in srgb, currentColor 6%, transparent);
		}
	}
	:global(.site-search__help) {
		max-width: 100%;
		min-height: max(44px, 2.75rem);
	}
	.site-search__status {
		max-width: var(--so-container-reading);
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.site-search__status:where(:not(:empty)) {
		margin-block-start: var(--so-space-md);
	}
	.site-search__unavailable {
		max-width: 27em;
		margin-block-end: var(--so-space-md);
	}
	/* Results: a hairline list at a reading width, the title a link and the passage beneath. */
	.site-search__results {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--sx-rule);
	}
	.site-search__result {
		display: grid;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--sx-rule);
	}
	.site-search__link {
		display: block;
		align-content: center;
		text-underline-offset: 0.16em;
		min-height: max(44px, 2.75rem);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		overflow-wrap: anywhere;
	}
	.site-search__excerpt {
		max-width: 31em;
		color: var(--sx-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.site-search__excerpt :where(mark),
	.site-search__link :where(mark) {
		border-radius: min(0.18em, var(--so-radius-sm));
		background-color: color-mix(in srgb, var(--so-surface-ink, var(--so-color-brand)) 16%, transparent);
		color: var(--so-surface-ink, var(--so-color-text));
		font-weight: var(--so-text-eyebrow-weight);
	}
	@media print {
		.site-search__form {
			display: none;
		}
		.site-search__result {
			break-inside: avoid;
		}
	}
</style>
