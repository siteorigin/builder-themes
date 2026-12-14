<script>
	/**
	 * Site search: an eyebrow, a heading and supporting copy (a rail at the start), then a search form (its label, the
	 * box, a button that clears it while something is typed, and the submit button) drawn as one control row, a status
	 * line that says what the search found, and the pages it found as ruled rows, each a link with a passage, the
	 * searched words marked.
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
	import SoLink from '../runtime/Link.svelte';
	import { searchSite, searchWords } from '../runtime/site-search.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, fillParts, visitorLanguage, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Search this site',
		headingLevel = 'h2',
		lead = 'Search titles and page text for a word or phrase.',
		label = '',
		placeholder = '',
		buttonLabel = '',
		clearLabel = '',
		emptyMessage = '',
		noResultsMessage = '',
		searchAsYouType = false,
		suggestions = [],
		resultLimit = 20,
		showExcerpts = true,
		linkLabel = '',
		link = null,
		variant_tone = 'default',
		variant_layout = 'default',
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
	// What the search says on its own, in the language of the page, and the pieces of it in English on a page in another.
	const text = visitorText();
	const textLang = visitorTextLang();
	// The pages in the page's language are what its search finds, while any of them match.
	const language = visitorLanguage();

	const help = $derived(has(linkLabel) && (so_editing || has(link)));
	const useful = (item) => has(item?.query) && searchWords(item.query).length > 0;
	const limit = $derived(Math.max(1, Math.min(20, Math.round(Number(resultLimit) || 20))));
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

	let pending;
	function stopAsking() {
		clearTimeout(pending);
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
			const answer = await searchSite(words, { signal: mineAsking.signal, language: language(), limit });
			if (mine !== run) return;
			found = { words, ...answer };
			status = 'done';
		} catch {
			if (mine === run) status = 'failed';
		} finally {
			if (asking === mineAsking) asking = null;
		}
	}

	// Remove stale results right away. Wait for a pause in typing (and the end of IME composition)
	// before asking the index or sending the query to a configured search service.
	function typed(event) {
		if (!event.currentTarget.value) address('');
		const words = event.currentTarget.value.trim();
		if (words === sent && (status === 'done' || status === 'searching')) return;
		reset();
		if (!searchAsYouType || event.isComposing || !searchWords(words).length) return;
		sent = words;
		// A search run as the visitor pauses is sent too: the address names it, never each key.
		pending = setTimeout(() => {
			address(words);
			search(words);
		}, 350);
	}

	function tryQuery(words) {
		query = words.trim();
		address(query.trim());
		search();
		input?.focus();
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
	const message = $derived.by(() => {
		if (status === 'empty') return has(emptyMessage) ? emptyMessage : text().searchEmpty;
		if (status === 'searching') return text().searchSearching;
		if (status === 'failed') return text().searchFailed;
		return '';
	});
	const shown = $derived(found ? found.results.length : 0);
	// Keep a different writing direction for the visitor's words and the result count.
	const outcome = $derived.by(() => {
		if (!found) return [];
		const { total, words } = found;
		const message = total === 0 ? text().searchNone : total === 1 ? text().searchOne : total > shown ? text().searchLimited : text().searchMany;
		return fillParts(message, { count: total, query: words, shown });
	});
</script>

<section
	class={['site-search', 'so-section', `site-search--tone-${variant_tone}`, `site-search--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['site-search__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['site-search__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['site-search__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} id={uid + '-heading'} data-so-text={so_text?.('heading')} class={['site-search__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['site-search__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['site-search__main', so_o?.body]}>
			<!-- Shown where the page's scripts never run, and gone once they start, so it never prints from a working page. -->
			{#if !live}
				<p class={['site-search__unavailable', 'so-state-off']} data-search-ignore lang={textLang('searchUnavailable')}>{text().searchUnavailable}</p>
			{/if}
			<form
				class="site-search__form"
				role="search"
				aria-labelledby={has(heading) ? uid + '-heading' : undefined}
				aria-label={has(heading) ? undefined : text().searchLandmark}
				data-search-ignore
				onsubmit={submit}
			>
				<label class={['site-search__label', so_o?.label]} for={uid + '-q'} data-so-text={so_text?.('label')}
					lang={has(label) ? undefined : textLang('searchLabel')}>{has(label) ? label : text().searchLabel}</label>
				<div class={['site-search__field', so_o?.field]}>
					<svg class="site-search__icon" viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.75" /><path d="m10.6 10.6 3.4 3.4" /></svg>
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
						oninput={typed}
						oncompositionend={typed}
						onkeydown={keydown}
					/>
					<!-- Only while there is something to clear; Escape does the same from the keyboard. -->
					{#if query}
						<button class="site-search__clear" type="button" onclick={clear}
							aria-label={has(clearLabel) ? clearLabel : text().searchClear}
							title={has(clearLabel) ? clearLabel : text().searchClear}
							lang={has(clearLabel) ? undefined : textLang('searchClear')}>
							<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="m3 3 10 10M3 13 13 3" /></svg>
						</button>
					{/if}
					<button class={['so-btn', 'so-btn--primary', 'site-search__button', so_o?.submit]} type="submit"
						data-so-text={so_text?.('buttonLabel')} lang={has(buttonLabel) ? undefined : textLang('searchButton')}>{has(buttonLabel) ? buttonLabel : text().searchButton}</button>
				</div>
				{#if (suggestions ?? []).some(useful)}
					<ul class={['site-search__topics', so_o?.topics]}>
						{#each suggestions as item (item.id)}
							{#if useful(item)}
								<li>
									<button class={['site-search__topic', so_o?.topic, so_oi?.[item.id]?.topic]} type="button"
										onclick={() => tryQuery(item.query)}>
										<svg class="site-search__icon" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.75" /><path d="m10.6 10.6 3.4 3.4" /></svg>
										<bdi data-so-text={so_text?.('suggestions.query', item.id)}>{item.query}</bdi>
									</button>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
			</form>
			<!-- Stays in the page while it is empty, so screen readers announce what it says next. -->
			<p class="site-search__status" id={uid + '-status'} role="status" data-search-ignore>
				{#if status === 'done' && found}
					{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}
					{#if found.total === 0}{' '}{has(noResultsMessage) ? noResultsMessage : text().searchAdvice}{/if}
				{:else}{message}{/if}
			</p>
			{#if help && (so_editing || status === 'failed' || (status === 'done' && !shown))}
				<SoLink appearance="text" {link} class={['site-search__help', so_o?.link]} data-so-text={so_text?.('linkLabel')}>{linkLabel}</SoLink>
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
								<div>
									<p class={['site-search__excerpt', so_o?.excerpt]} lang={result.lang} dir={result.dir}>
										{#each result.excerpt as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}
									</p>
								</div>
							{/if}
						</li>
					{/each}
				</ol>
			{/if}
		</div>
	</div>
</section>

<style>
	/*
	 * A rail at the start (eyebrow, heading, lead) beside one wide column: the search drawn as a single control row, a
	 * mono status line, and results as ruled rows with the matched words marked. Stacked below desktop.
	 */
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
	}
	:where(.site-search--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-link: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.site-search {
		--search-focus: var(--so-surface-ink, var(--so-color-focus));
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.site-search__inner {
		--search-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-3xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.site-search__intro {
		display: flex;
		min-width: 0;
		flex-direction: column;
		gap: var(--so-space-sm);
		align-self: start;
	}
	.site-search__main {
		container-type: inline-size;
		min-width: 0;
	}
	.site-search__eyebrow {
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.site-search--tone-inverse, .site-search--tone-stage) .site-search__eyebrow::before {
		content: '';
		display: inline-block;
		width: 0.5em;
		height: 0.5em;
		margin-inline-end: var(--so-space-xs);
		border-radius: calc(var(--so-radius-sm) / 6);
		background: var(--so-color-accent);
		vertical-align: 0.05em;
	}
	.site-search__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.site-search__lead {
		max-width: 30em;
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.site-search__unavailable {
		margin-block-end: var(--so-space-md);
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-size: var(--so-text-small-size);
	}

	/* The form: label above, then the field and its button as one object. */
	.site-search__label {
		display: block;
		margin-block-end: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	.site-search__field {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		gap: var(--so-space-xs);
		--so-surface-link: initial;
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		align-items: center;
		min-height: 3.5rem;
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 55%, var(--so-color-border));
		border-radius: var(--so-radius-md);
		box-shadow: var(--so-shadow-sm);
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.site-search__field:where(:focus-within) {
		border-color: var(--so-color-focus);
		outline: 2px solid var(--search-focus);
		outline-offset: 2px;
	}
	.site-search__icon {
		flex: none;
		color: var(--so-color-muted);
	}
	:where(.site-search__field) .site-search__icon {
		margin-inline-start: var(--so-space-xs);
	}
	.site-search__input {
		width: 100%;
		min-width: 0;
		min-height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-size: var(--so-text-body-size);
		outline: none;
	}
	.site-search__input::-webkit-search-cancel-button {
		appearance: none;
	}
	.site-search__input::placeholder {
		color: var(--so-color-muted);
	}
	.site-search__clear {
		display: grid;
		place-items: center;
		width: 2.75rem;
		min-height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: var(--so-radius-sm);
		background: none;
		color: var(--so-color-muted);
		font: inherit;
		font-size: var(--so-text-small-size);
		cursor: pointer;
	}
	@media (hover: hover) {
		.site-search__clear:where(:hover) {
			color: var(--so-color-text);
			background: var(--so-color-surface-alt);
		}
	}
	.site-search__button {
		grid-column: 1 / -1;
		width: 100%;
		border-radius: var(--so-radius-sm);
	}
	@container (min-width: 32rem) {
		.site-search__field {
			grid-template-columns: auto minmax(0, 1fr) auto fit-content(40%);
		}
		.site-search__button {
			grid-column: 4;
			grid-row: 1;
		}
	}

	/* A few queries the author knows will find useful pages. */
	.site-search__topics {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-md);
	}
	:where(:global(:root:not(.so-js))) .site-search__topics {
		display: none;
	}
	.site-search__topic {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 2.75rem;
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 1px solid color-mix(in srgb, currentColor 58%, transparent);
		border-radius: var(--so-radius-button);
		background: none;
		color: inherit;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: start;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	:where(.site-search__topic) .site-search__icon {
		color: inherit;
	}
	@media (hover: hover) {
		.site-search__topic:where(:hover) {
			background: color-mix(in srgb, currentColor 7%, transparent);
			border-color: currentColor;
		}
	}
	:where(.site-search__main) :global(.site-search__help) {
		min-height: 2.75rem;
	}
	@media print {
		.site-search__topics,
		.site-search__clear,
		.site-search__button {
			display: none;
		}
	}

	.site-search__status {
		min-height: 1.5em;
		margin-block: var(--so-space-md);
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.site-search__status:where(:empty) {
		margin-block: 0;
		min-height: 0;
	}

	/* Results: ruled rows, the title a link, the passage beneath. */
	.site-search__results {
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.site-search__result {
		display: grid;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.site-search__link {
		justify-self: start;
		min-width: 2.75rem;
		max-width: 100%;
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		color: inherit;
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration: none;
	}
	@media (hover: hover) {
		.site-search__link:where(:hover) {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.2em;
		}
	}
	.site-search__excerpt {
		max-width: 60ch;
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
	}
	.site-search :where(mark) {
		padding-inline: calc(var(--so-space-xs) / 4);
		border-radius: calc(var(--so-radius-sm) / 2);
		box-decoration-break: clone;
		background: var(--so-color-highlight, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}

	.site-search__inner:where(.site-search--layout-stacked *, :not(:has(> .site-search__intro))) {
		max-width: min(calc(52rem + 2 * var(--so-container-gutter)), calc(var(--so-container-content) + 2 * var(--so-container-gutter)));
	}

	@media (min-width: 1024px) {
		:where(.site-search--layout-default) .site-search__inner:where(:has(> .site-search__intro)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-3xl)) * var(--search-split) / 12)) minmax(0, 1fr);
		}
		:where(.site-search--layout-default) .site-search__heading {
			font-size: calc(var(--so-text-h2-size) * 0.8);
		}
	}
</style>
