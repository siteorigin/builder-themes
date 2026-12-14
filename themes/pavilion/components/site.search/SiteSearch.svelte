<script>
	/**
	 * Site search: an intro, then a search form (its label above the box, the box, a button that clears it while
	 * something is typed, and the submit button), a status line that says what the search found, and the pages it
	 * found as one ruled panel of rows, each a link with a passage, the searched words marked in the highlight.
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
	import { has } from '../runtime/util.js';
	import { searchSite, searchWords } from '../runtime/site-search.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, fillParts, visitorLanguage, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Search this site',
		headingLevel = 'h2',
		lead = 'Find a page by its title or by a few words you remember.',
		label = '',
		placeholder = '',
		buttonLabel = '',
		clearLabel = '',
		emptyMessage = '',
		noResultsMessage = '',
		limit = 20,
		topics = [],
		variant_tone = 'default',
		variant_layout = 'stacked',
		variant_results = 'excerpts',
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
	const hasTopics = $derived(topics.some((item) => has(item.term)));
	const count = $derived(Math.min(20, Math.max(1, Math.floor(Number(limit) || 20))));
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
			const answer = await searchSite(words, { signal: mineAsking.signal, language: language(), limit: count });
			if (mine !== run) return;
			found = { words, ...answer };
			status = 'done';
		} catch {
			if (mine === run) status = 'failed';
		} finally {
			if (asking === mineAsking) asking = null;
		}
	}

	function choose(term) {
		query = term;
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
	const messageKey = $derived(status === 'empty' ? 'searchEmpty' : status === 'searching' ? 'searchSearching' : status === 'failed' ? 'searchFailed' : '');
	const customEmpty = $derived(status === 'empty' && has(emptyMessage));
	const shown = $derived(found ? found.results.length : 0);
	// How many pages matched, in pieces: the words searched for are set apart, keeping their own direction.
	const resultKey = $derived(found?.total === 0 ? 'searchNone' : found?.total === 1 ? 'searchOne' : found?.total > shown ? 'searchLimited' : 'searchMany');
	const outcome = $derived(found ? fillParts(text()[resultKey], { count: found.total, query: found.words, shown }) : []);
</script>

<section
	class={['site-search', 'so-section', `site-search--tone-${variant_tone}`, `site-search--layout-${variant_layout}`, `site-search--results-${variant_results}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['site-search__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['site-search__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['site-search__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} id={uid + '-heading'} class={['site-search__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['site-search__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['site-search__panel', so_o?.panel]}>
			{#if !live}
				<p class="site-search__unavailable so-state-off" data-search-ignore dir="auto" lang={textLang('searchUnavailable')}>{text().searchUnavailable}</p>
			{/if}
			<form
				class={['site-search__form', so_o?.form]}
				role="search"
				aria-labelledby={has(heading) ? uid + '-heading' : undefined}
				aria-label={has(heading) ? undefined : text().searchLandmark}
				data-search-ignore
				onsubmit={submit}
			>
				<label class={['site-search__label', so_o?.label]} for={uid + '-q'} lang={has(label) ? undefined : textLang('searchLabel')} dir="auto">{has(label) ? label : text().searchLabel}</label>
				<div class={['site-search__field', 'so-surface', so_o?.field]}>
					<div class="site-search__entry">
						<input
							bind:this={input}
							id={uid + '-q'}
							class={['site-search__input', so_o?.query]}
							type="search"
							dir="auto"
							name="q"
							autocomplete="off"
							enterkeyhint="search"
							spellcheck="false"
							placeholder={placeholder || undefined}
							aria-describedby={uid + '-status'}
							bind:value={query}
							onkeydown={keydown}
							oninput={(event) => {
								if (!event.currentTarget.value) {
									reset();
									address('');
								}
							}}
						/>
						{#if query}
							{@const clearName = has(clearLabel) ? clearLabel : text().searchClear}
							<button class="site-search__clear" type="button" lang={has(clearLabel) ? undefined : textLang('searchClear')} aria-label={clearName} title={clearName} onclick={clear}>
								<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-width="2">
									<path d="M6 6l12 12M18 6 6 18" />
								</svg>
							</button>
						{/if}
					</div>
					<button class={['so-btn', 'so-btn--primary', 'site-search__button', so_o?.submit]} type="submit" lang={has(buttonLabel) ? undefined : textLang('searchButton')}>{has(buttonLabel) ? buttonLabel : text().searchButton}</button>
				</div>
				{#if hasTopics}
					<div class="site-search__topics">
						{#each topics as item (item.id)}
							{#if has(item.term)}
								<button
									type="button"
									class={['so-btn', 'so-btn--secondary', 'site-search__term', so_o?.term, so_oi?.[item.id]?.term]}
									data-so-text={so_text?.('topics.term', item.id)}
									onclick={() => choose(item.term)}
								>{item.term}</button>
							{/if}
						{/each}
					</div>
				{/if}
			</form>
			<!-- Stays in the page while it is empty, so screen readers announce what it says next. -->
			<p class={['site-search__status', so_o?.status]} id={uid + '-status'} role="status" dir="auto" data-search-ignore>
				{#if status === 'done' && found}
					<span lang={textLang(resultKey)}>{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}</span>
					{#if found.total === 0}
						<bdi lang={has(noResultsMessage) ? undefined : textLang('searchAdvice')}>{has(noResultsMessage) ? noResultsMessage : text().searchAdvice}</bdi>
					{/if}
				{:else if messageKey}
					<span lang={customEmpty ? undefined : textLang(messageKey)}>{customEmpty ? emptyMessage : text()[messageKey]}</span>
				{/if}
			</p>
			{#if status === 'done' && found && shown}
				<ol class={['site-search__results', 'so-surface', so_o?.results]} aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
					{#each found.results as result (result.route)}
						<li class="site-search__result">
							<!-- A result found by a search service can open its page at the words found, which takes a fresh load. -->
							<a class={['site-search__link', so_o?.title]} href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
								<span lang={result.lang} dir={result.dir || 'auto'}>{#each result.title as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span>
							</a>
							{#if variant_results !== 'titles' && result.excerpt.length}
								<p class={['site-search__excerpt', so_o?.excerpt]} lang={result.lang} dir={result.dir || 'auto'}>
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
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.site-search {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.site-search:where(.site-search--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.site-search:where(.site-search--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.site-search__inner {
		--search-share: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.site-search__intro {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.site-search__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.site-search--tone-inverse) .site-search__eyebrow {
		color: var(--so-color-accent);
	}
	.site-search__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.site-search__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.site-search--tone-inverse) .site-search__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	:where(.site-search--layout-centered) .site-search__inner {
		align-items: center;
	}
	:where(.site-search--layout-centered) .site-search__intro {
		align-items: center;
		text-align: center;
	}
	/* Flex shares divide only what the chosen gap leaves. With no words the content keeps its full width. */
	@media (min-width: 768px) {
		:where(.site-search--layout-beside) .site-search__inner:where(:has(.site-search__intro)) {
			flex-direction: row;
			align-items: flex-start;
		}
		:where(.site-search--layout-beside) .site-search__intro {
			flex: var(--search-share) 1 0;
		}
		:where(.site-search--layout-beside .site-search__inner:has(.site-search__intro)) .site-search__panel {
			flex: calc(12 - var(--search-share)) 1 0;
		}
	}

	.site-search__panel {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		max-width: 60rem;
	}
	.site-search__unavailable,
	.site-search__status,
	.site-search__excerpt {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.site-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.site-search__label {
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* One bar from edge to edge. The clear button stays inside the entry so typing never
	   pushes Search onto another line, even when the bar sits in a narrow column. */
	.site-search__field {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		overflow: hidden;
		border: 2px solid var(--so-color-brand);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.site-search--tone-inverse) .site-search__field {
		border-color: var(--so-color-accent);
	}
	.site-search__entry {
		display: flex;
		flex: 16 1 17rem;
		min-width: 0;
	}
	.site-search__input {
		flex: 1 1 0;
		min-width: 0;
		min-height: max(3.5rem, 44px);
		padding: 0 var(--so-space-md);
		border: 0;
		border-radius: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: var(--so-text-lead-size);
	}
	.site-search__input::-webkit-search-cancel-button {
		display: none;
	}
	.site-search__input::placeholder {
		color: var(--so-color-muted);
		opacity: 1;
	}
	.site-search__clear {
		display: grid;
		place-items: center;
		flex: 0 0 max(44px, 3rem);
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		cursor: pointer;
	}
	.site-search__button {
		flex: 1 1 auto;
		min-width: 0;
		min-height: max(3.5rem, 44px);
		margin: 0;
		padding-inline: var(--so-space-lg);
		border-radius: 0;
	}
	:where(.site-search__field) :where(input, button):focus-visible {
		outline: 2px solid currentColor;
		outline-offset: -6px;
	}
	.site-search__topics {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	:global(html:where(:not(.so-js))) .site-search__topics {
		display: none;
	}
	.site-search__term {
		min-width: 44px;
		padding-inline: var(--so-space-md);
	}
	:where(.site-search--layout-centered) .site-search__topics {
		justify-content: center;
	}
	.site-search__status {
		color: var(--so-color-muted);
	}
	.site-search__status:where(:empty) {
		position: absolute;
	}
	:where(.site-search--tone-inverse) .site-search__status {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}
	.site-search__results {
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.site-search__result {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		padding: var(--so-space-md) var(--so-space-lg);
	}
	:where(.site-search--results-titles) .site-search__result {
		padding-block: var(--so-space-xs);
	}
	.site-search__result:where(:not(:first-child)) {
		border-block-start: var(--so-border-default);
	}
	.site-search__link {
		display: inline-flex;
		align-items: center;
		align-self: start;
		min-height: 44px;
		min-width: 44px;
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: var(--so-color-brand);
		text-decoration: none;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.site-search__link:where(:hover) {
			color: var(--so-color-brand-strong);
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
		.site-search__clear:where(:hover) {
			background: var(--so-color-surface-alt);
		}
	}
	.site-search__excerpt {
		color: var(--so-color-muted);
	}
	:where(.site-search__result) mark {
		padding-inline: var(--so-space-2xs);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}
	@media print {
		.site-search__form,
		.site-search__unavailable {
			display: none;
		}
		.site-search__result {
			break-inside: avoid;
		}
	}

</style>
