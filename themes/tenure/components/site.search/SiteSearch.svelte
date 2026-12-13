<script>
	/**
	 * Site search, in a reading column: the heading group, then one control row treated as a single object (the label
	 * above, a square white box with the submit button set into its end, 2px corners; the box is a light surface of
	 * its own, so on the deep ground its button keeps the light ground's colours), a status line in small Inter,
	 * and the pages found as a ruled list under an ink rule, each a serif title over a passage with the searched words
	 * marked on a faint wash of the brand colour.
	 *
	 * It searches through the runtime: the site's pages that are not hidden from site search, indexed each time the site
	 * is generated, or the search service the site's settings name. It runs a search a link sends in the address (?q=),
	 * clears with Escape, starts afresh on another page, and comes back as the visitor left it with Back. Where the
	 * page's scripts never run, it says that searching needs them. The form and its results are no content of the page,
	 * so search services that index the site leave them out (data-search-ignore).
	 */
	import { onDestroy, onMount } from 'svelte';
	import { page } from '$app/state';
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
		variant_tone = 'default',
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

	function submit(event) {
		event.preventDefault();
		search();
	}

	// Escape clears the search, and the focus stays in the box for the next one.
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || (!query && status === 'idle')) return;
		event.preventDefault();
		query = '';
		reset();
	}

	// The clear button empties the box and hands the focus back to it.
	function clear() {
		query = '';
		reset();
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
	const message = $derived(status === 'empty' ? emptyMessage || text().searchEmpty : status === 'searching' ? text().searchSearching : status === 'failed' ? text().searchFailed : '');
	const shown = $derived(found ? found.results.length : 0);
	// How many pages matched, in pieces: the words searched for are set apart, keeping their own direction.
	const outcome = $derived(
		found ? fillParts(found.total === 0 ? text().searchNone : found.total === 1 ? text().searchOne : found.total > shown ? text().searchLimited : text().searchMany, { count: found.total, query: found.words, shown }) : []
	);
</script>

<section
	class={['site-search', 'so-section', `site-search--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['site-search__inner', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['site-search__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		<!-- The heading's level is the placement's choice; a literal tag for each, as the assistant's code check requires. -->
		{#if has(heading)}
			{#if headingLevel === 'h1'}<h1 data-so-text={so_text?.('heading')} id={uid + '-heading'} class={['site-search__heading', so_o?.heading]}>{heading}</h1>
			{:else if headingLevel === 'h3'}<h3 data-so-text={so_text?.('heading')} id={uid + '-heading'} class={['site-search__heading', so_o?.heading]}>{heading}</h3>
			{:else if headingLevel === 'h4'}<h4 data-so-text={so_text?.('heading')} id={uid + '-heading'} class={['site-search__heading', so_o?.heading]}>{heading}</h4>
			{:else if headingLevel === 'h5'}<h5 data-so-text={so_text?.('heading')} id={uid + '-heading'} class={['site-search__heading', so_o?.heading]}>{heading}</h5>
			{:else if headingLevel === 'h6'}<h6 data-so-text={so_text?.('heading')} id={uid + '-heading'} class={['site-search__heading', so_o?.heading]}>{heading}</h6>
			{:else}<h2 data-so-text={so_text?.('heading')} id={uid + '-heading'} class={['site-search__heading', so_o?.heading]}>{heading}</h2>
			{/if}
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['site-search__lead', so_o?.lead]}>{lead}</p>{/if}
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
			<label class={['site-search__label', so_o?.label]} for={uid + '-q'}>{label || text().searchLabel}</label>
			<div class={['site-search__field', 'so-surface', so_o?.field]}>
				<input
					bind:this={input}
					id={uid + '-q'}
					class={['site-search__input', so_o?.query]}
					type="search"
					name="q"
					autocomplete="off"
					enterkeyhint="search"
					spellcheck="false"
					placeholder={placeholder || undefined}
					aria-describedby={uid + '-status'}
					bind:value={query}
					onkeydown={keydown}
				/>
				<!-- Only while there is something to clear; Escape does the same from the keyboard. -->
				{#if query}
					<button class="site-search__clear" type="button" onclick={clear}>{String(clearLabel ?? '').trim() || text().searchClear}</button>
				{/if}
				<button class={['so-btn', 'so-btn--primary', 'site-search__button', so_o?.submit]} type="submit">{buttonLabel || text().searchButton}</button>
			</div>
		</form>
		<!-- Stays in the page while it is empty, so screen readers announce what it says next. -->
		<p class="site-search__status" id={uid + '-status'} role="status" data-search-ignore>{message}{#if status === 'done' && found}{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}{#if found.total === 0}{' '}{noResultsMessage || text().searchAdvice}{/if}{/if}</p>
		{#if status === 'done' && found && shown}
			<ol class="site-search__results" aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
				{#each found.results as result (result.route)}
					<li class={['site-search__result', so_o?.result]}>
						<!-- A result found by a search service can open its page at the words found, which takes a fresh load. -->
						<a class="site-search__link" href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
							<span lang={result.lang} dir={result.dir}>{#each result.title as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span>
						</a>
						{#if result.excerpt.length}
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
	/* The ground's colours, weightless, so each tone below overrides them. */
	:where(.site-search) {
		--site-search-rule: var(--so-color-border);
		--site-search-edge: var(--so-color-text);
		--site-search-mark: var(--so-color-brand);
		--site-search-soft: var(--so-color-muted);
		--site-search-hover: var(--so-color-brand);
		--site-search-box: var(--so-color-surface);
		--site-search-box-text: var(--so-color-text);
		--site-search-box-edge: color-mix(in srgb, var(--so-color-text) 45%, transparent);
	}
	.site-search {
		align-content: center;
		padding-block: var(--so-space-section);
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
		--site-search-rule: color-mix(in srgb, currentColor 20%, transparent);
		--site-search-edge: currentColor;
		--site-search-mark: var(--so-color-accent);
		--site-search-soft: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		--site-search-hover: var(--so-color-accent);
		--site-search-box-edge: transparent;
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.site-search__inner {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		width: 100%;
		max-width: calc(var(--so-container-reading) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.site-search__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--site-search-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.site-search__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.site-search__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.site-search__unavailable,
	.site-search__form {
		margin-block-start: var(--so-space-xl);
	}
	.site-search__unavailable {
		color: var(--site-search-soft);
	}

	/* The control row: label above, then one box holding the words, the clear button and the submit button. */
	.site-search__label {
		display: block;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.site-search__field {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		min-height: 3rem;
		overflow: hidden;
		border: 1px solid var(--site-search-box-edge);
		border-radius: var(--so-radius-sm);
		background-color: var(--site-search-box);
		color: var(--site-search-box-text);
	}
	.site-search__field:where(:has(:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
	}
	:where(.site-search--tone-inverse) .site-search__field:where(:has(:focus-visible)) {
		outline-color: currentColor;
	}
	.site-search__input {
		/* Grows a thousand times faster than the button, so the button keeps its size beside it and fills a row of its
		   own when a long label wraps it under the words. */
		flex: 1000 1 12rem;
		min-width: 0;
		min-height: 3rem;
		padding-inline: var(--so-space-md);
		border: 0;
		background: none;
		color: inherit;
		font-family: var(--so-text-body-family);
		/* design-lint-allow literal-font-size: the box keeps 16px or more, or phones zoom the page when it takes focus */
		font-size: max(var(--so-text-body-size), 16px);
		line-height: var(--so-text-body-line-height);
	}
	.site-search__input:where(:focus-visible) {
		outline: none;
	}
	.site-search__input::placeholder {
		color: var(--so-color-muted);
		opacity: 1;
	}
	.site-search__clear {
		flex: none;
		min-height: 3rem;
		padding-inline: var(--so-space-md);
		border: 0;
		background: none;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		cursor: pointer;
	}
	.site-search__clear:where(:focus-visible) {
		outline-offset: -4px;
	}
	@media (hover: hover) {
		.site-search__clear:where(:hover) {
			color: var(--site-search-box-text);
			text-decoration: underline;
		}
	}
	.site-search__button {
		flex: 1 0 auto;
		min-height: 3rem;
		border-radius: 0;
		box-shadow: none;
	}
	.site-search__button:where(:focus-visible) {
		outline-offset: -4px;
	}

	.site-search__status {
		margin-block-start: var(--so-space-md);
		color: var(--site-search-soft);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.site-search__status:where(:empty) {
		display: none;
	}

	/* What it found: a ruled list under an ink rule, serif titles over their passages. */
	.site-search__results {
		margin: var(--so-space-lg) 0 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--site-search-edge);
	}
	.site-search__result {
		position: relative;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--site-search-rule);
	}
	.site-search__link {
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration: none;
		text-underline-offset: 0.18em;
		text-decoration-thickness: 1px;
	}
	.site-search__link::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		.site-search__link:where(.site-search__result:hover *) {
			color: var(--site-search-hover);
			text-decoration: underline;
		}
	}
	.site-search__excerpt {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--site-search-soft);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.site-search__results :global(mark) {
		padding-inline: 0.1em;
		border-radius: var(--so-radius-sm);
		background-color: color-mix(in srgb, var(--site-search-mark) 16%, transparent);
		color: inherit;
	}
</style>
