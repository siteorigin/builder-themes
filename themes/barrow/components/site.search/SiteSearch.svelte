<script>
	/**
	 * Site search: visitors search the titles and content of the site's pages and go to the one they want. The pages
	 * it finds are the site's pages that are not hidden from site search, indexed each time the site is generated, or
	 * those the SearchSocket service the site's settings name finds. The search form and its results are no content of
	 * the page, so search services that index the site leave them out (data-search-ignore).
	 */
	import { onDestroy, onMount } from 'svelte';
	import SoLink from '../runtime/Link.svelte';
	import { beforeNavigate, replaceState } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { searchSite, searchWords } from '../runtime/site-search.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, fillParts, visitorLanguage, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Find a page',
		headingLevel = 'h2',
		lead = 'Search by page title or a few words you remember.',
		label = '',
		placeholder = '',
		buttonLabel = '',
		clearLabel = '',
		emptyMessage = '',
		noResultsMessage = '',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_results = 'excerpts',
		shortcutLabel = '',
		shortcuts = [],
		so_oi,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	let query = $state('');
	/** idle, empty (searched for nothing), searching, done or failed. */
	let status = $state('idle');
	/** What the last search found: the words searched for, how many pages matched, and the first of them. */
	let found = $state(null);
	/** The words of the last search sent, while there is one: what Back searches for again if it had not finished. */
	let sent = null;
	// Every search and reset counts up, so a search that finishes after a newer one (or after leaving) is dropped.
	let run = 0;
	// What stops the request of a search still on its way, when a newer search, a reset or leaving drops it.
	let asking = null;

	// The language of the page: the pages in it are what its search finds, while any of them match.
	const language = visitorLanguage();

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

	const connected = (item) => has(item?.label) && has(item?.link);

	// The box can be emptied by deleting its last character or with the native search control.
	// Cancel a pending lookup as soon as the words change so an old reply cannot replace the new search.
	function editQuery(event) {
		if (!event.currentTarget.value) address('');
		if (sent !== null && (!event.currentTarget.value || event.currentTarget.value.trim() !== sent)) reset();
	}

	function submit(event) {
		event.preventDefault();
		address(query.trim());
		search();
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

	let input;

	// Escape clears the search, and the focus stays in the box for the next one.
	function keydown(event) {
		// Escape while an input method is composing belongs to the input method.
		if (event.isComposing || event.key !== 'Escape' || (!query && status === 'idle')) return;
		event.preventDefault();
		query = '';
		reset();
		address('');
	}

	// The clear button empties the box and hands the focus back to it, ready for the next search.
	function clear() {
		query = '';
		reset();
		address('');
		input?.focus();
	}

	// The magnifier and the padding are part of the box: pressing them puts the caret in the query, as pressing the
	// field does. The buttons inside it keep their own presses.
	function focusQuery(event) {
		if (event.target === input || event.target.closest('button')) return;
		event.preventDefault();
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

	// Back and Forward bring the search back as the visitor left it in that entry: the words in the box and what the
	// last search found, ready to open another result (search-history.js keeps it from the layout).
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
		const sent = new URLSearchParams(location.search).get('q');
		if (!sent || !sent.trim()) return;
		query = sent;
		search();
	});

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const shown = $derived(found ? found.results.length : 0);
	// What the search says on its own, in the language of the page.
	const text = visitorText();
	// The pieces of that wording in English on a page in another language are marked as English.
	const textLang = visitorTextLang();
	// How many pages matched, in pieces: the words searched for are set apart, keeping their own direction.
	const outcomeKey = $derived(!found?.total ? 'searchNone' : found.total === 1 ? 'searchOne' : found.total > shown ? 'searchLimited' : 'searchMany');
	const outcome = $derived(
		found ? fillParts(text()[outcomeKey], { count: found.total, query: found.words, shown }) : []
	);
</script>

<section class={['so-search', 'so-section', `so-search--tone-${variant_tone}`, `so-search--layout-${variant_layout}`, `so-search--results-${variant_results}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['so-search__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['so-search__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['so-search__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['so-search__heading', so_o?.heading]} id={uid + '-heading'}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['so-search__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class="so-search__desk" data-search-ignore>
			<!-- Keep the page links available even if search cannot run. -->
			<p class="so-search__unavailable" lang={textLang('searchUnavailable')}>{text().searchUnavailable}</p>
			<div class="so-search__body">
				<form class={['so-search__form', so_o?.form]} role="search" aria-labelledby={has(heading) ? uid + '-heading' : undefined} aria-label={has(heading) ? undefined : text().searchLandmark} onsubmit={submit}>
					<label class={['so-search__label', so_o?.label]} for={uid + '-q'} lang={has(label) ? undefined : textLang('searchLabel')}>{has(label) ? label : text().searchLabel}</label>
					<!-- The magnifier and the padding also focus the input. -->
					<!-- svelte-ignore a11y_no_static_element_interactions -->
					<div class={['so-search__row', so_o?.field]} onpointerdown={focusQuery}>
						<svg class="so-search__glass" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.75" /><path d="m10.5 10.5 3 3" /></svg>
						<input
							bind:this={input}
							id={uid + '-q'}
							class={['so-search__input', so_o?.query]}
							type="search"
							name="q"
							dir={query ? 'auto' : undefined}
							autocomplete="off"
							enterkeyhint="search"
							spellcheck="false"
							placeholder={has(placeholder) ? placeholder : undefined}
							aria-describedby={uid + '-status'}
							bind:value={query}
							oninput={editQuery}
							onkeydown={keydown}
						/>
						{#if query}
							<button class="so-search__clear" type="button" aria-label={has(clearLabel) ? clearLabel : text().searchClear} lang={has(clearLabel) ? undefined : textLang('searchClear')} onclick={clear}>
								<span class="so-search__clear-mark">
									<svg class="so-search__cross" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="m4.5 4.5 7 7m0-7-7 7" /></svg>
								</span>
							</button>
						{/if}
						<button class={['so-btn', 'so-btn--primary', 'so-search__button', so_o?.submit]} type="submit" aria-label={has(buttonLabel) ? buttonLabel : text().searchButton} lang={has(buttonLabel) ? undefined : textLang('searchButton')}>
							<svg class="so-search__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10m-4-4 4 4-4 4" /></svg>
							<span class="so-search__button-label">{has(buttonLabel) ? buttonLabel : text().searchButton}</span>
						</button>
					</div>
				</form>
				<p class={['so-search__status', so_o?.status]} id={uid + '-status'} role="status" aria-atomic="true">
					{#if status === 'empty'}
						<span lang={has(emptyMessage) ? undefined : textLang('searchEmpty')}>{has(emptyMessage) ? emptyMessage : text().searchEmpty}</span>
					{:else if status === 'searching'}
						<span lang={textLang('searchSearching')}>{text().searchSearching}</span>
					{:else if status === 'failed'}
						<span lang={textLang('searchFailed')}>{text().searchFailed}</span>
					{:else if status === 'done' && found}
						<span lang={textLang(outcomeKey)}>{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}</span>
						{#if found.total === 0}
							<span lang={has(noResultsMessage) ? undefined : textLang('searchAdvice')}>{has(noResultsMessage) ? noResultsMessage : text().searchAdvice}</span>
						{/if}
					{/if}
				</p>
				{#if status === 'done' && found && shown}
					<ol class={['so-search__results', so_o?.results]} aria-label={fill(text().searchResults, { query: found.words })}>
						{#each found.results as result (result.route)}
							<li class="so-search__result">
								<!-- A result from a search service can open at the words found, which takes a fresh load. -->
								<a class={['so-search__link', so_o?.resultTitle]} href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
									<span lang={result.lang} dir={result.dir}>{#each result.title as part}{#if part.mark}<mark class="so-search__mark">{part.text}</mark>{:else}{part.text}{/if}{/each}</span>
									<svg class="so-search__go" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 8h13M9 3l5 5-5 5" /></svg>
								</a>
								{#if variant_results !== 'titles' && result.excerpt.length}
									<p class={['so-search__excerpt', so_o?.excerpt]} lang={result.lang} dir={result.dir}>
										{#each result.excerpt as part}{#if part.mark}<mark class="so-search__mark">{part.text}</mark>{:else}{part.text}{/if}{/each}
									</p>
								{/if}
							</li>
						{/each}
					</ol>
				{/if}
			</div>
			{#if Array.isArray(shortcuts) && shortcuts.some(connected)}
				<div class={['so-search__help', so_o?.help]}>
					{#if has(shortcutLabel)}
						<p class={['so-search__caption', so_o?.caption]} data-so-text={so_text?.('shortcutLabel')}>{shortcutLabel}</p>
					{/if}
					<ul class="so-search__shortcuts">
						{#each shortcuts as shortcut (shortcut.id)}
							{#if connected(shortcut)}
								<li class="so-search__item">
									<SoLink link={shortcut.link} appearance="text" data-so-text={so_text?.('shortcuts.label', shortcut.id)} class={['so-search__shortcut', so_o?.shortcut, so_oi?.[shortcut.id]?.shortcut]}>
										<span>{shortcut.label}</span>
										<svg class="so-link__icon so-link__icon--end so-search__go" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 8h13M9 3l5 5-5 5" /></svg>
									</SoLink>
								</li>
							{/if}
						{/each}
					</ul>
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	/*
	 * The colours the search box draws in, each from the theme's tokens, so the dark tone (or another theme) retones
	 * the box by setting these on .so-search.
	 */
	.so-search {
		overflow-wrap: anywhere;
		--so-search-ink: var(--so-color-text);
		--so-search-muted: var(--so-color-muted);
		--so-search-field: var(--so-color-surface);
		/* The box's edge, not a hairline: 3:1 against the field and the section (WCAG 1.4.11). */
		--so-search-edge: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--so-search-edge-hover: color-mix(in srgb, var(--so-color-text) 80%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-search-ink);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	/* Searching needs the page's scripts: where none run (<html> never takes so-js), a form that finds nothing is left
	   out, and the section says that search needs them instead. The weight of an id no element has outweighs a
	   placement's own (important) styles. */
	/* design-lint-allow selector-weight: the id's weight, as the comment above says */
	.so-search__unavailable:not(#so-no-js) {
		display: none;
	}
	/* design-lint-allow selector-weight: the id's weight, as the comment above says */
	@media not print {
		:where(:global(:root:not(.so-js))) .so-search__unavailable:not(#so-no-js) {
			display: block;
		}
	}
	/* design-lint-allow selector-weight: the id's weight, as the comment above says */
	:where(:global(:root:not(.so-js))) .so-search__body:not(#so-no-js) {
		display: none !important;
	}
	.so-search:where(.so-search--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	/* On a dark section the box is a step above the ground rather than a white hole in it, and its quieter text is a
	   solid mix rather than an opacity. */
	.so-search:where(.so-search--tone-inverse) {
		--so-search-ink: var(--so-color-on-inverse);
		--so-search-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--so-search-field: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--so-search-edge: color-mix(in srgb, var(--so-color-on-inverse) 45%, transparent);
		--so-search-edge-hover: color-mix(in srgb, var(--so-color-on-inverse) 75%, transparent);
		background: var(--so-color-inverse);
		color-scheme: dark;
	}
	.so-search__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	.so-search__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
	}
	.so-search__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.so-search--tone-inverse) .so-search__eyebrow {
		color: var(--so-color-accent);
	}
	.so-search__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.so-search__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.so-search--tone-inverse) .so-search__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	.so-search__form {
		container: so-search / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.so-search__label {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-weight: var(--so-text-button-weight);
	}
	/*
	 * One shape: the row carries the edge, the fill and the focus ring; the query inside it is clear; the submit is
	 * seated against the row's inner edge, its corners the row's less the inset so they share a centre. The magnifier
	 * sits where the query starts, so the field reads as search before anything is typed.
	 */
	.so-search__row {
		display: flex;
		align-items: center;
		gap: var(--so-space-2xs);
		min-width: 0;
		padding: var(--so-space-2xs);
		padding-inline-start: var(--so-space-md);
		border: 1px solid var(--so-search-edge);
		border-radius: var(--so-radius-button);
		background: var(--so-search-field);
		cursor: text;
	}
	/* Hover: the edge a step darker, as on every field of the theme. */
	@media (hover: hover) {
		.so-search__row:where(:hover) {
			border-color: var(--so-search-edge-hover);
		}
	}
	/* The theme's focus ring goes round the whole shape while the query has focus; the buttons ring themselves. */
	.so-search__row:where(:has(.so-search__input:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.so-search__glass {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		margin-inline-end: var(--so-space-2xs);
		color: var(--so-search-muted);
	}
	.so-search__input {
		flex: 1 1 auto;
		min-width: 0;
		min-height: 46px;
		margin: 0;
		padding-block: 0;
		padding-inline: var(--so-space-2xs);
		border: 0;
		background: transparent;
		color: var(--so-search-ink);
		font: inherit;
		/* design-lint-allow literal-font-size: at least 16px, so phones do not zoom in when the box is tapped */
		font-size: max(var(--so-text-body-size), 16px);
	}
	.so-search__input:where(:focus-visible) {
		outline: none;
	}
	.so-search__input::placeholder {
		color: var(--so-search-muted);
		opacity: 1;
	}
	/* The browsers' own clear cross on a search field: the box has its own, which it can name and ring. */
	.so-search__input::-webkit-search-cancel-button,
	.so-search__input::-webkit-search-decoration {
		-webkit-appearance: none;
		appearance: none;
	}
	/* A 44px target round a quiet 28px disc, which fills a little and takes the ink under the pointer. */
	.so-search__clear {
		display: grid;
		place-items: center;
		flex: none;
		width: 44px;
		height: 44px;
		margin: 0;
		padding: 0;
		border: 0;
		background: none;
		color: var(--so-search-muted);
		cursor: pointer;
	}
	.so-search__clear-mark {
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		border-radius: var(--so-radius-pill);
	}
	.so-search__cross {
		width: 0.875rem;
		height: 0.875rem;
	}
	@media (hover: hover) {
		:where(.so-search__clear:hover) .so-search__clear-mark {
			background: color-mix(in srgb, var(--so-search-ink) 7%, transparent);
			color: var(--so-search-ink);
		}
	}
	.so-search__clear:where(:focus-visible) {
		outline: none;
	}
	:where(.so-search__clear:focus-visible) .so-search__clear-mark {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	/* Seated in the row, the button changes tone and presses, but does not lift out of it. A long label wraps within
	   two fifths of the row rather than squeezing the query. Its focus ring sits in the row's inset, clear of its edge. */
	.so-search__button {
		flex: 0 1 auto;
		max-width: 40%;
		white-space: normal;
		overflow-wrap: anywhere;
		min-height: 46px;
		border-radius: calc(var(--so-radius-button) - var(--so-space-2xs) - 1px);
		box-shadow: none;
	}
	.so-search__button:where(:focus-visible) {
		outline-offset: 1px;
	}
	.so-search__arrow {
		display: none;
		width: 1.125rem;
		height: 1.125rem;
	}
	.so-search__arrow:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	/* Under 24rem the label gives way to an arrow in a round button, and stays its name for screen readers. */
	@container so-search (max-width: 23.99rem) {
		.so-search__button {
			flex: none;
			width: 46px;
			max-width: none;
			padding: 0;
		}
		.so-search__arrow {
			display: block;
		}
		.so-search__button-label {
			display: none;
		}
	}
	/* The status stays in the page while it is empty, so screen readers announce what it says next; it takes room only
	   while it says something. */
	.so-search__body {
		display: flex;
		flex-direction: column;
	}
	.so-search__status {
		margin: 0;
	}
	.so-search__status:where(:not(:empty)) {
		margin-block-start: var(--so-space-md);
	}
	.so-search__results {
		margin-block-start: var(--so-space-md);
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.so-search__result {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		padding-block-end: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	/* The last result ends the list: no rule under it to separate it from nothing. */
	.so-search__result:where(:last-child) {
		padding-block-end: 0;
		border-block-end: 0;
	}
	/* A title, not prose: no underline at rest, one under the pointer, where the click lands. */
	.so-search__link {
		min-width: 0;
		width: 100%;
		justify-content: space-between;
		gap: var(--so-space-md);
		/* A tap target of at least 44px tall, however short the title. */
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.18em;
		text-decoration-color: transparent;
	}
	@media (hover: hover) {
		.so-search__link:where(:hover) {
			text-decoration-color: currentColor;
		}
	}
	.so-search__link:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.so-search__excerpt {
		margin: 0;
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-search-muted);
		overflow-wrap: anywhere;
	}
	.so-search__mark {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	:where(.so-search--tone-inverse) .so-search__mark {
		background: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}
	:where(.so-search--layout-counter) .so-search__inner {
		max-width: var(--so-container-content);
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 25rem), 1fr));
		align-items: start;
	}
	.so-search__desk {
		min-width: 0;
	}
	.so-search__help {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
		padding-block-start: var(--so-space-md);
		margin-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.so-search__caption {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.so-search__shortcuts {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
	}
	.so-search__item {
		max-width: 100%;
	}
	:where(.so-search__item) :global(.so-search__shortcut) {
		min-width: min(100%, 44px);
		min-height: 44px;
		max-width: 100%;
		text-align: start;
	}
	:where(.so-search--tone-inverse .so-search__item) :global(.so-search__shortcut) {
		color: var(--so-color-on-inverse);
	}
	@container so-search (max-width: 17rem) {
		.so-search__glass {
			display: none;
		}
		.so-search__row {
			padding-inline-start: var(--so-space-2xs);
		}
	}
	.so-search__go {
		width: 1em;
		height: 1em;
		flex: none;
	}
	.so-search__go:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	:where(.so-search--results-titles) .so-search__results {
		gap: var(--so-space-xs);
	}
	:where(.so-search--results-titles) .so-search__result {
		padding-block-end: var(--so-space-xs);
	}
	:where(.so-search--results-titles) .so-search__result:where(:last-child) {
		padding-block-end: 0;
	}
	@media (prefers-reduced-motion: no-preference) {
		.so-search__row {
			transition:
				border-color 150ms cubic-bezier(0.2, 0, 0, 1),
				box-shadow 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.so-search__clear-mark {
			transition:
				background-color 150ms cubic-bezier(0.2, 0, 0, 1),
				color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.so-search__link {
			transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* Forced colours drop fills and shadows: the focus ring round the box becomes a system-colour outline. */
	@media (forced-colors: active) {
		.so-search__row:where(:has(.so-search__input:focus-visible)) {
			outline-color: Highlight;
		}
	}
</style>
