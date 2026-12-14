<script>
	/**
	 * Broadsheet's search: the kicker, heading and an italic standfirst on one start edge, then the box and its button as
	 * one object, square and edged in the ink, the button set flush inside the box's end. What it finds is an index: each
	 * page's section in small capitals (the first part of its address under a page of its own), its title in the
	 * headline face with the searched words underlined in red, and the passage that matched in italics, the searched
	 * words set upright in it. From tablet the section takes a start column, as an index's running heads do.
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
		heading = 'Search every issue',
		headingLevel = 'h2',
		lead = 'Every essay, dispatch and letter since the first issue in the autumn of 2023. Search by title, by a writer or by a line you remember.',
		label = '',
		placeholder = 'A title or a writer',
		buttonLabel = '',
		clearLabel = '',
		suggestionLabel = 'Try',
		suggestions = [],
		showSections = true,
		showExcerpts = true,
		resultLimit = 20,
		emptyMessage = '',
		noResultsMessage = '',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	// The words the author gave the box and its buttons, trimmed: words that are only spaces would leave a control with no
	// name, so they give way to the page's own.
	const words = (value) => String(value ?? '').trim();
	// An example short enough to sit in the box is its placeholder; a longer one would be cut off on a phone, so it is
	// said in full under the box instead, and the box reads it with its name.
	const LONG_EXAMPLE = 20;
	const example = $derived(words(placeholder).length <= LONG_EXAMPLE ? words(placeholder) : '');
	const hint = $derived(words(placeholder).length > LONG_EXAMPLE ? words(placeholder) : '');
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
			const answer = await searchSite(words, { signal: mineAsking.signal, language: language(), limit: resultLimit });
			if (mine !== run) return;
			found = { words, ...answer };
			status = 'done';
		} catch {
			if (mine === run) status = 'failed';
		} finally {
			if (asking === mineAsking) asking = null;
		}
	}

	// Choosing a suggestion runs the same search as typing it. Return focus to the box before the list goes.
	function choose(value) {
		query = words(value);
		input?.focus();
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
	const message = $derived(status === 'empty' ? words(emptyMessage) || text().searchEmpty : status === 'searching' ? text().searchSearching : status === 'failed' ? text().searchFailed : '');
	const suggest = $derived(suggestions.some((item) => has(item.term)) &&
		(status === 'idle' || status === 'empty' || (status === 'done' && found?.total === 0)));
	const shown = $derived(found ? found.results.length : 0);
	// How many pages matched, in pieces: the words searched for are set apart, keeping their own direction.
	const outcome = $derived(
		found ? fillParts(found.total === 0 ? text().searchNone : found.total === 1 ? text().searchOne : found.total > shown ? text().searchLimited : text().searchMany, { count: found.total, query: found.words, shown }) : []
	);

	/**
	 * The section a found page sits in, read from its address: the first part of it when the page sits under another,
	 * after a language's own part where the address starts with one. "/essays/nine-bridges/" is in "essays"; a page at
	 * the top of the site is in none.
	 */
	function sectionOf(result) {
		const parts = String(result?.route ?? '').split(/[?#]/)[0].split('/').filter(Boolean);
		const lang = String(result?.lang ?? '').toLowerCase();
		const from = lang && parts[0]?.toLowerCase() === lang ? 1 : 0;
		if (parts.length - from < 2) return '';
		let part = parts[from];
		try {
			part = decodeURIComponent(part);
		} catch {
			// An address that is not encoded as one is read as it is.
		}
		return part.replace(/[-_]+/g, ' ').trim();
	}
</script>

<section
	class={['site-search', 'so-section', `site-search--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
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
		<label data-so-text={so_text?.('label')} class={['site-search__label', so_o?.label]} for={uid + '-q'}>{words(label) || text().searchLabel}</label>
		<!-- A long example, said in full between the label and the box, so it is read before the box is reached. -->
		{#if hint}<p class="site-search__hint" data-so-text={so_text?.('placeholder')} id={uid + '-hint'}>{hint}</p>{/if}
		<!-- The box, the clear button and the submit button are one shape. -->
		<div class={['site-search__row', so_o?.field]}>
			<!-- The query keeps a fingertip's room at its end for Clear, there or not, so the words never move under it. -->
			<div class="site-search__query">
				<input
					bind:this={input}
					id={uid + '-q'}
					class={['site-search__input', so_o?.query]}
					type="search"
					name="q"
					autocomplete="off"
					enterkeyhint="search"
					spellcheck="false"
					placeholder={example || undefined}
					aria-describedby={[hint && uid + '-hint', uid + '-status'].filter(Boolean).join(' ')}
					bind:value={query}
					onkeydown={keydown}
					oninput={(event) => { if (!event.isComposing && !event.currentTarget.value) { reset(); address(''); } }}
				/>
				<!-- Only while there is something to clear; Escape does the same from the keyboard. -->
				{#if query}
					<button class="site-search__clear" type="button" aria-label={words(clearLabel) || text().searchClear} onclick={clear}>
						<svg class="site-search__cross" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
					</button>
				{/if}
			</div>
			<button class={['so-btn', 'so-btn--primary', 'site-search__button', so_o?.submit]} type="submit" data-so-text={so_text?.('buttonLabel')}>{words(buttonLabel) || text().searchButton}</button>
		</div>
		{#if suggest}
			<div class={['site-search__suggestions', so_o?.suggestions]}>
				{#if has(suggestionLabel)}
					<span data-so-text={so_text?.('suggestionLabel')} class="site-search__try">{suggestionLabel}</span>
				{/if}
				{#each suggestions as item (item.id)}
					{#if has(item.term)}
						<button
							type="button"
							class={['site-search__term', so_o?.term, so_oi?.[item.id]?.term]}
							onclick={() => choose(item.term)}
						><bdi data-so-text={so_text?.('suggestions.term', item.id)}>{item.term}</bdi></button>
					{/if}
				{/each}
			</div>
		{/if}
	</form>
	<!-- Stays in the page while it is empty, so screen readers announce what it says next. -->
	<p class="site-search__status" id={uid + '-status'} role="status" aria-atomic="true" data-search-ignore>{message}{#if status === 'done' && found}{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}{#if found.total === 0}{' '}{words(noResultsMessage) || text().searchAdvice}{/if}{/if}</p>
	{#if status === 'done' && found && shown}
		<ol class={['site-search__results', showSections && found.results.some((result) => sectionOf(result)) && 'site-search__results--sectioned', so_o?.results]} aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
			{#each found.results as result (result.route)}
				{@const section = showSections && sectionOf(result)}
				<li class="site-search__result">
					{#if section}<p class="site-search__section"><bdi>{section}</bdi></p>{/if}
					<!-- A result found by a search service can open its page at the words found, which takes a fresh load. A page with no title is named by its address. -->
					<a class="site-search__link" href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
						<span lang={result.lang} dir={result.dir}>{#if result.title.some((part) => String(part.text ?? '').trim())}{#each result.title as part}{#if part.mark}<mark class="site-search__mark">{part.text}</mark>{:else}{part.text}{/if}{/each}{:else}{result.route}{/if}</span>
					</a>
					{#if showExcerpts && result.excerpt.length}
						<p class="site-search__excerpt" lang={result.lang} dir={result.dir}>
							{#each result.excerpt as part}{#if part.mark}<mark class="site-search__mark">{part.text}</mark>{:else}{part.text}{/if}{/each}
						</p>
					{/if}
				</li>
			{/each}
		</ol>
	{/if}
</section>

<style>
	.site-search {
		align-content: center;
		--search-ink: var(--so-color-text);
		--search-quiet: var(--so-color-muted);
		--search-field: var(--so-color-background);
		/* The box's edge, not a hairline: 3:1 against the field and the ground on every tone. */
		--search-edge: color-mix(in srgb, currentColor 64%, transparent);
		--search-kicker: var(--so-color-brand);
		container: site-search / inline-size;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--search-ink);
	}
	.site-search:where(.site-search--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.site-search:where(.site-search--tone-inverse) {
		--search-ink: var(--so-color-on-inverse);
		--search-quiet: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--search-field: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
		--search-kicker: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color-scheme: dark;
	}

	/* The kicker, heading and an italic standfirst on one start edge, their gaps opening up going down (REVIEW.md D19):
	   the kicker `space.lg` over the heading, the heading `space.md` over the standfirst, the box `space.xl` under it. */
	.site-search__eyebrow {
		margin-block-end: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--search-kicker);
	}
	.site-search__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* As the page's title (Heading 1) it opens the page, at the size of one. */
	.site-search__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.site-search__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}
	/* Said in place of a box that would find nothing, where the page's scripts never run. */
	.site-search__unavailable {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--search-quiet);
	}
	/* The gap under the intro is there only when there is an intro: a box on its own starts at the section's inset. */
	.site-search__unavailable:where(.site-search__eyebrow ~ *, .site-search__heading ~ *, .site-search__lead ~ *),
	.site-search__form:where(.site-search__eyebrow ~ *, .site-search__heading ~ *, .site-search__lead ~ *) {
		margin-block-start: var(--so-space-xl);
	}
	/* Searching needs the page's scripts: where none run (<html> never takes so-js), the form that would find nothing is
	   left out and the notice above says why in its place. The weight of an id no element has outweighs a placement's own
	   (important) styles, as Foundation's does. */
	/* design-lint-allow selector-weight: the id's weight, as the comment above says */
	.site-search__unavailable:not(#so-no-js) {
		display: none;
	}
	/* design-lint-allow selector-weight: the id's weight, as the comment above says */
	@media not print {
		:where(:global(:root:not(.so-js))) .site-search__unavailable:not(#so-no-js) {
			display: block;
		}
	}
	/* design-lint-allow selector-weight: the id's weight, as the comment above says */
	:where(:global(:root:not(.so-js))) .site-search__form:not(#so-no-js) {
		display: none !important;
	}

	/* The label over the box in the label face at `text.label`, the box's x-height, at 600 and in sentence case (REVIEW.md
	   D20); the box, its clear button and the search button one square shape edged in the ink. */
	.site-search__form {
		max-width: var(--so-container-reading);
	}
	.site-search__label {
		display: block;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: none;
	}
	/* The query and its Clear keep at least a dozen characters' room; a submit label too long to fit beside them drops
	   to a full-width second line inside the same edge. */
	.site-search__row {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		border: 1px solid var(--search-edge);
		background-color: var(--search-field);
	}
	@media (hover: hover) {
		.site-search__row:where(:hover) {
			border-color: currentColor;
		}
	}
	/* The box takes the focus ring around the whole shape, so the ring is never cut by the button beside it. */
	.site-search__row:where(:has(.site-search__input:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* The query: a dozen characters of room after its padding and the Clear slot, set in the box's own type so ch is
	   the query's. */
	.site-search__query {
		--search-clear: 44px;
		position: relative;
		display: flex;
		flex: 1000 1 calc(12ch + var(--so-space-sm) + var(--search-clear));
		min-inline-size: min(100%, 12ch + var(--so-space-sm) + var(--search-clear));
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	.site-search__input {
		flex: 1 1 auto;
		box-sizing: border-box;
		inline-size: 100%;
		min-inline-size: 0;
		min-height: 50px;
		margin: 0;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-sm) var(--search-clear);
		border: 0;
		border-radius: 0;
		background: transparent;
		color: inherit;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		appearance: none;
	}
	/* While the placeholder shows there is nothing to clear, so its words run to the ordinary inset. */
	.site-search__input:where(:placeholder-shown) {
		padding-inline-end: var(--so-space-sm);
	}
	.site-search__input:where(:focus-visible) {
		outline: none;
	}
	.site-search__input::placeholder {
		color: var(--search-quiet);
		opacity: 1;
	}
	/* The browser's own clear mark gives way to the section's. */
	.site-search__input::-webkit-search-cancel-button {
		appearance: none;
	}
	/* Clear: a thin cross in the slot kept for it at the query's end, a fingertip square; its name is the words. */
	.site-search__clear {
		position: absolute;
		inset-block: 0;
		inset-inline-end: 0;
		display: grid;
		place-items: center;
		inline-size: var(--search-clear);
		margin: 0;
		padding: 0;
		border: 0;
		background: none;
		color: var(--search-quiet);
		cursor: pointer;
	}
	.site-search__cross {
		inline-size: 1em;
		block-size: 1em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
	}
	@media (hover: hover) {
		.site-search__clear:where(:hover) {
			color: var(--search-ink);
		}
	}
	.site-search__clear:where(:focus-visible) {
		outline-offset: -4px;
	}
	/* The theme's button set square and flush in the box's end, on any host; alone on a second line it takes the width. */
	:where(.site-search__row) .site-search__button {
		flex: 1 0 auto;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
		min-height: 44px;
		margin: 0;
		border-radius: 0;
		white-space: normal;
		text-align: center;
	}

	/* A long example, said in full under the label and close to it, a small step over the box. */
	.site-search__hint {
		max-width: 40em;
		margin-block: calc(var(--so-space-2xs) - var(--so-space-xs)) var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--search-quiet);
	}

	/* What it found: small and quiet under the box. */
	.site-search__status {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--search-quiet);
	}
	.site-search__status:where(:not(:empty)) {
		margin-block-start: var(--so-space-sm);
	}

	/* The results: an index, one page an entry, entries parted by space. */
	.site-search__results {
		display: grid;
		row-gap: var(--so-space-2xl);
		margin: 0;
		margin-block-start: var(--so-space-xl);
		padding: 0;
		list-style: none;
	}
	.site-search__result {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
	}
	.site-search__section {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--search-kicker);
	}
	.site-search__link {
		justify-self: start;
		display: flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		max-width: min(100%, 28em);
		color: inherit;
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	/* A title is a heading: it answers the pointer in the masthead red alone (the kicker's red on the dark ground), never
	   an underline (REVIEW.md D9). */
	@media (hover: hover) {
		.site-search__link:where(:hover) {
			color: var(--search-kicker);
		}
	}
	/* The passage is a sentence the reader reads: the body size in the full ink (REVIEW.md D8), on the reading measure
	   (D4), in italics as the brief's index sets it. */
	.site-search__excerpt {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-style: italic;
		color: var(--search-ink);
		text-wrap: pretty;
	}
	/* The searched words: underlined in red in a title, upright and in full ink in an italic passage. */
	.site-search__mark {
		background: none;
		color: inherit;
	}
	.site-search__mark:where(.site-search__link *) {
		text-decoration: underline;
		text-decoration-color: var(--search-kicker);
		text-decoration-thickness: 2px;
		text-underline-offset: 0.18em;
	}
	.site-search__mark:where(.site-search__excerpt *) {
		font-style: normal;
		color: var(--search-ink);
	}
	@media (forced-colors: active) {
		.site-search__mark {
			color: Highlight;
		}
	}

	/* Where the section has room for a 10rem rail, its gap and 24rem of reading beside it, and any result names its
	   section, the list takes a start column for the sections, as an index's running heads do: every title and passage on
	   the one reading track beside it, a page at the top of the site leaving its cell empty. With less room, or no
	   sections at all, the section, title and passage stack on the box's own edge. */
	@container site-search (min-width: 35.5rem) {
		.site-search__result:where(.site-search__results--sectioned *) {
			grid-template-columns: 10rem minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: baseline;
		}
		.site-search__section {
			grid-column: 1;
			grid-row: 1 / span 2;
			margin-block-end: 0;
		}
		:where(.site-search__results--sectioned .site-search__result) > :where(.site-search__link, .site-search__excerpt) {
			grid-column: 2;
		}
	}

	.site-search__lead:where(:first-child) {
		margin-block-start: 0;
	}
	.site-search__suggestions {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-md);
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.site-search__try {
		color: var(--search-quiet);
	}
	.site-search__term {
		min-block-size: 44px;
		min-inline-size: 44px;
		max-inline-size: 100%;
		padding: 0;
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: start;
		text-decoration: underline;
		text-underline-offset: 0.21em;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	@media (hover: hover) {
		.site-search__term:where(:hover) {
			text-decoration-thickness: 2px;
			color: var(--search-kicker);
		}
	}
</style>
