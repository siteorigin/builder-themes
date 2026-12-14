<script>
	/**
	 * Site search: an eyebrow, a heading and supporting copy, then a search form (its label, the box, a button
	 * that clears it while something is typed, and the submit button), a status line that says what the search found,
	 * and the pages it found, each a link with a passage, the searched words marked.
	 *
	 * The strong move: a ruled, square field (one 1px ink edge around the box and its button, the theme's focus ring
	 * around the whole of it) over results set as ruled rows, a headline link over a serif passage, the way an archive
	 * lists stories. Its behaviour is the runtime's and is untouched.
	 *
	 * Finish the sentence sets the heading as the start of a line and the box as the rest of it, at the size of a
	 * headline on a cover ink, so that a search is written rather than filled in. What it finds lies on a sheet of the
	 * page's own paper under it, each title large.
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
		lead = 'Find a page by its title, or by words you remember from it.',
		label = '',
		placeholder = '',
		buttonLabel = '',
		clearLabel = '',
		emptyMessage = '',
		noResultsMessage = '',
		suggestions = [],
		limit = 20,
		showExcerpts = true,
		showNumbers = false,
		variant_tone = 'default',
		variant_layout = 'box',
		variant_ink = 'first',
		so_oi,
		so_text,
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
			const answer = await searchSite(words, { signal: mineAsking.signal, language: language(), limit: Math.min(40, Math.max(1, Math.trunc(limit) || 20)) });
			if (mine !== run) return;
			found = { words, ...answer };
			status = 'done';
		} catch {
			if (mine === run) status = 'failed';
		} finally {
			if (asking === mineAsking) asking = null;
		}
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
	const message = $derived(status === 'empty' ? emptyMessage?.trim() || text().searchEmpty : status === 'searching' ? text().searchSearching : status === 'failed' ? text().searchFailed : '');
	const shown = $derived(found ? found.results.length : 0);
	// How many pages matched, in pieces: the words searched for are set apart, keeping their own direction.
	const outcome = $derived(
		found ? fillParts(found.total === 0 ? text().searchNone : found.total === 1 ? text().searchOne : found.total > shown ? text().searchLimited : text().searchMany, { count: found.total, query: found.words, shown }) : []
	);

	// Search controls are not page copy. In particular, a suggested term must
	// not send the reader straight back to this same page in the results.
	const useful = (item) => has(item.term) && !/^[\s\p{P}]+$/u.test(item.term) && searchWords(item.term).length > 0;
	const suggested = $derived(suggestions.some(useful));

	function suggest(term) {
		query = term.trim();
		address(query.trim());
		search(query);
	}
</script>

<section
	class={['site-search', 'so-section', `site-search--tone-${variant_tone}`, `site-search--layout-${variant_layout}`, variant_layout === 'sentence' && `site-search--ink-${variant_ink}`, so_o?.root, className]}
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
			<label class={['site-search__label', so_o?.label]} for={uid + '-q'}>{label?.trim() || text().searchLabel}</label>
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
					placeholder={placeholder?.trim() || undefined}
					aria-describedby={uid + '-status'}
					bind:value={query}
					onkeydown={keydown}
					oninput={(event) => { if (!event.currentTarget.value) { reset(); address(''); } }}
				/>
				<div class="site-search__actions">
					<!-- Only while there is something to clear; Escape does the same from the keyboard. -->
					{#if query}
						<button class="site-search__clear" type="button" onclick={clear}>{String(clearLabel ?? '').trim() || text().searchClear}</button>
					{/if}
					<button class={['so-btn', 'so-btn--primary', 'site-search__button', so_o?.submit]} type="submit">{buttonLabel?.trim() || text().searchButton}</button>
				</div>
			</div>
			{#if suggested}
				<div class={['site-search__suggestions', so_o?.suggestions]}>
					{#each suggestions as item (item.id)}
						{#if useful(item)}
							<button
								type="button"
								class={['site-search__term', so_o?.term, so_oi?.[item.id]?.term]}
								disabled={!live}
								onclick={() => suggest(item.term)}
							><bdi>{item.term}</bdi></button>
						{/if}
					{/each}
				</div>
			{/if}
		</form>
		<!-- Stays in the page while it is empty, so screen readers announce what it says next. -->
		<p class={['site-search__status', so_o?.status]} id={uid + '-status'} role="status" data-search-ignore>{message}{#if status === 'done' && found}{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}{#if found.total === 0}{' '}{noResultsMessage?.trim() || text().searchAdvice}{/if}{/if}</p>
		{#if status === 'done' && found && shown}
			<ol role="list" class={['site-search__results', showNumbers && 'site-search__results--numbered', so_o?.results]} aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
				{#each found.results as result (result.route)}
					<li class={['site-search__result', so_o?.result]}>
						<!-- A result found by a search service can open its page at the words found, which takes a fresh load. -->
						<a class={['site-search__link', so_o?.link]} href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
							<span lang={result.lang} dir={result.dir}>{#each result.title as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span>
						</a>
						{#if showExcerpts && result.excerpt.length}
							<p class={['site-search__excerpt', so_o?.excerpt]} lang={result.lang} dir={result.dir}>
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
	/* Each tone paints its ground from the core tokens and sets the quiet colours its ground needs. */
	.site-search {
		container-type: inline-size;
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--search-quiet: var(--so-color-muted);
		--search-rule: var(--so-color-border);
		--search-edge: var(--so-color-text);
		--search-field: var(--so-color-surface);
		--search-mark: color-mix(in srgb, var(--so-color-accent) 20%, transparent);
	}
	.site-search:where(.site-search--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.site-search:where(.site-search--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--search-quiet: var(--so-color-on-inverse);
		--search-rule: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
		--search-edge: var(--so-color-on-inverse);
		--search-field: transparent;
		--search-mark: color-mix(in srgb, currentColor 8%, transparent);
	}

	.site-search__inner {
		--search-scale: 100;
		--search-size: calc(clamp(3rem, 1.2rem + 9.4cqi, 9rem) * var(--search-scale) / 100);
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.site-search__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-brand);
	}
	:where(.site-search--tone-inverse) .site-search__eyebrow {
		color: var(--so-color-on-inverse);
	}
	.site-search__heading {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.site-search__lead {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		color: var(--search-quiet);
		overflow-wrap: anywhere;
	}
	.site-search__unavailable {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--search-quiet);
	}

	/* The form: a kicker-style label over one square field holding the box, a clear button and the submit button. */
	.site-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		width: 100%;
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-xs);
	}
	.site-search__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.site-search__field {
		display: flex;
		align-items: stretch;
		flex-wrap: wrap;
		border: 1px solid var(--search-edge);
		border-radius: var(--so-radius-sm);
		background: var(--search-field);
	}
	/* The ring sits around the whole field, so the box inside draws none of its own. */
	.site-search__field:where(:focus-within) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.site-search__input {
		flex: 1 1 min(12rem, 100%);
		min-width: 0;
		max-width: 100%;
		min-height: 48px;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-md);
		border: 0;
		background: transparent;
		color: inherit;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		appearance: none;
	}
	.site-search__input:where(:focus-visible) {
		outline: none;
	}
	/* The browser's own cross would stand beside the button that clears the box. */
	.site-search__input::-webkit-search-cancel-button {
		display: none;
	}
	.site-search__input::placeholder {
		color: var(--search-quiet);
		opacity: 1;
	}
	.site-search__clear {
		flex: 0 1 auto;
		max-inline-size: 100%;
		white-space: normal;
		overflow-wrap: anywhere;
		min-inline-size: 2.75rem;
		min-block-size: 2.75rem;
		align-self: center;
		padding-inline: var(--so-space-sm);
		border: 0;
		background: none;
		color: inherit;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-decoration: underline;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}
	/* The submit button takes the field's whole height and squares off against its edge. */
	.site-search__button {
		flex: 0 1 auto;
		max-inline-size: 100%;
		white-space: normal;
		overflow-wrap: anywhere;
		min-height: 48px;
		border-radius: 0;
	}

	.site-search__status {
		max-width: var(--so-container-reading);
		min-height: 1.5em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--search-quiet);
		overflow-wrap: anywhere;
	}

	/* Results are ruled rows, as an archive lists stories: the headline link, then the passage. */
	.site-search__results {
		--search-result-scale: 100;
		counter-reset: result;
		margin: 0;
		padding: 0;
		list-style: none;
		width: 100%;
		max-width: var(--so-container-reading);
		border-block-start: 1px solid var(--search-edge);
	}
	.site-search__result {
		counter-increment: result;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--search-rule);
	}
	.site-search__link {
		max-inline-size: 100%;
		min-inline-size: 2.75rem;
		display: inline-flex;
		align-items: center;
		min-block-size: 2.75rem;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 35%, transparent);
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		.site-search__link:where(:hover) {
			text-decoration-color: currentColor;
			text-decoration-thickness: 2px;
		}
	}
	.site-search__excerpt {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--search-quiet);
		overflow-wrap: anywhere;
	}
	/*
	 * Finish the sentence: the heading, then the box as the next words of it, on one ink. The box is only the line it is
	 * written on. Each ink sets every colour the shared buttons and links read on a ground of its own.
	 */
	.site-search:where(.site-search--layout-sentence) {
		--search-ground: var(--so-color-cover, var(--so-color-inverse));
		--search-ink: var(--so-color-on-cover, var(--so-color-on-inverse));
		--search-quiet: var(--search-ink);
		--search-edge: currentColor;
		--search-field: transparent;
		--so-surface-ink: var(--search-ink);
		--so-surface-ink-text: var(--search-ground);
		--so-surface-ink-hover: color-mix(in srgb, var(--search-ink) 88%, var(--search-ground));
		--so-surface-ink-secondary: var(--search-ink);
		--so-surface-ink-secondary-edge: var(--search-ink);
		padding-block: var(--so-space-xl);
		background-color: var(--search-ground);
		color: var(--search-ink);
	}
	.site-search:where(.site-search--layout-sentence.site-search--ink-second) {
		--search-ground: var(--so-color-cover-2, var(--so-color-inverse));
		--search-ink: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	.site-search:where(.site-search--layout-sentence.site-search--ink-third) {
		--search-ground: var(--so-color-cover-3, var(--so-color-inverse));
		--search-ink: var(--so-color-on-cover-3, var(--so-color-on-inverse));
	}
	:where(.site-search--layout-sentence) .site-search__eyebrow {
		color: inherit;
	}
	.site-search__heading:where(.site-search--layout-sentence *) {
		max-width: 100%;
		font-family: var(--so-text-display-family);
		font-size: var(--search-size);
		line-height: 0.95;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	.site-search__lead:where(.site-search--layout-sentence *) {
		order: 1;
	}
	.site-search__form:where(.site-search--layout-sentence *) {
		max-width: 100%;
		margin-block-start: calc(-1 * var(--so-space-xs));
	}
	.site-search__label:where(.site-search--layout-sentence *) {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.site-search__field:where(.site-search--layout-sentence *) {
		flex-wrap: wrap;
		align-items: flex-end;
		gap: var(--so-space-sm);
		border: 0;
		border-radius: 0;
	}
	.site-search__field:where(.site-search--layout-sentence *):where(:focus-within) {
		outline: none;
	}
	.site-search__input:where(.site-search--layout-sentence *) {
		flex: 1 1 12rem;
		padding: 0 0 var(--so-space-xs);
		border-block-end: 3px solid currentColor;
		border-radius: 0;
		font-family: var(--so-text-display-family);
		font-size: var(--search-size);
		line-height: 1.1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	.site-search__input:where(.site-search--layout-sentence *):where(:focus) {
		outline: none;
		box-shadow: inset 0 -3px currentColor;
	}
	:where(.site-search--layout-sentence) .site-search__input::placeholder {
		color: color-mix(in srgb, var(--search-ink) 90%, var(--search-ground));
	}
	.site-search__clear:where(.site-search--layout-sentence *) {
		min-height: 48px;
		align-self: flex-end;
		padding-inline: 0;
	}
	/* Where the line is short the words have all of it, and the buttons stand under it. */
	@container (width < 42rem) {
		.site-search__input:where(.site-search--layout-sentence *) {
			flex-basis: 100%;
		}
		.site-search__clear:where(.site-search--layout-sentence *) {
			order: 1;
			margin-inline-start: auto;
		}
	}
	.site-search__button:where(.site-search--layout-sentence *) {
		border-radius: var(--so-radius-sm);
	}
	.site-search__status:where(.site-search--layout-sentence *) {
		order: 2;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.site-search__results:where(.site-search--layout-sentence *) {
		order: 3;
		box-sizing: border-box;
		max-width: 100%;
		padding-inline: clamp(var(--so-space-md), 4cqi, var(--so-space-xl));
		border-block-start: 0;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--search-quiet: var(--so-color-muted);
		--so-surface-ink: var(--so-color-focus);
		--so-surface-ink-text: var(--so-color-background);
		--so-surface-ink-hover: var(--so-color-focus);
		--so-surface-ink-secondary: var(--so-color-text);
		--so-surface-ink-secondary-edge: var(--so-color-text);
	}
	.site-search__result:where(.site-search--layout-sentence *) {
		padding-block: var(--so-space-lg);
	}
	.site-search__result:where(.site-search--layout-sentence *):where(:last-child) {
		border-block-end: 0;
	}
	.site-search__link:where(.site-search--layout-sentence *) {
		font-family: var(--so-text-h1-family);
		font-size: calc(var(--so-text-h1-size) * 0.85 * var(--search-result-scale) / 100);
		line-height: 1.08;
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-decoration: none;
		text-wrap: balance;
	}
	.site-search__excerpt:where(.site-search--layout-sentence *) {
		max-width: 44em;
	}
	@media (hover: hover) {
		.site-search__link:where(.site-search--layout-sentence *):where(:hover) {
			text-decoration: underline;
			text-decoration-thickness: 2px;
		}
	}

	/* The searched words are marked by a tint and an underline, so the mark is never colour alone. */
	.site-search__link :global(mark),
	.site-search__excerpt :global(mark) {
		background: var(--search-mark);
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.18em;
	}

	/* The label and both actions may be long translations. Give the input its own
	   line before the actions can squeeze the words out of it. */
	.site-search__actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		flex: 0 1 auto;
		min-inline-size: 0;
		max-inline-size: 100%;
		margin-inline-start: auto;
	}
	.site-search__clear {
		min-inline-size: 2.75rem;
		text-wrap: balance;
	}
	.site-search__button {
		min-inline-size: 2.75rem;
		text-wrap: balance;
	}
	:where(.site-search--layout-sentence) .site-search__actions {
		gap: var(--so-space-sm);
	}
	@container (width < 42rem) {
		:where(.site-search--layout-sentence) .site-search__actions {
			flex-basis: 100%;
			justify-content: start;
		}
	}
	@container (width < 23rem) {
		:where(.site-search--layout-box) .site-search__actions {
			flex-basis: 100%;
		}
		:where(.site-search--layout-box) .site-search__button {
			flex: 1 1 auto;
		}
	}

	.site-search__suggestions {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-md);
		align-items: baseline;
	}
	.site-search__term {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		min-inline-size: 2.75rem;
		min-block-size: 2.75rem;
		max-inline-size: 100%;
		padding: 0;
		background: transparent;
		border: 0;
		border-radius: 0;
		text-align: start;
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	@media (hover: hover) {
		.site-search__term:where(:hover) {
			text-decoration-thickness: 2px;
		}
	}
	.site-search__result:where(.site-search__results--numbered *) {
		display: grid;
		align-items: start;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-sm);
	}
	:where(.site-search__results--numbered) .site-search__result::before {
		content: counter(result, decimal-leading-zero);
		content: counter(result, decimal-leading-zero) / '';
		grid-row: 1;
		display: flex;
		align-items: center;
		min-block-size: 2.75rem;
		font-family: var(--so-text-small-family);
		font-weight: var(--so-text-h3-weight);
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
	}
	:where(.site-search__results--numbered) .site-search__excerpt {
		grid-column: 2;
	}
	@media (scripting: none), print {
		.site-search__form {
			display: none;
		}
	}
	@media (forced-colors: active) {
		.site-search__input:where(:focus) {
			outline: 2px solid Highlight;
		}
	}
</style>
