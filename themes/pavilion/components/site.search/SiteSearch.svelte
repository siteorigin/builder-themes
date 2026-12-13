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
		<div class="site-search__intro">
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
		</div>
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
			<label class={['site-search__label', so_o?.label]} for={uid + '-q'}>{label || text().searchLabel}</label>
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
			<ol class="site-search__results so-surface" aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
				{#each found.results as result (result.route)}
					<li class="site-search__result">
						<!-- A result found by a search service can open its page at the words found, which takes a fresh load. -->
						<a class="site-search__link" href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
							<span lang={result.lang} dir={result.dir}>{#each result.title as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span>
						</a>
						{#if result.excerpt.length}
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
	/* The section: the theme's ground, one inner column at the content width, the intro above it. */
	.site-search {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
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
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.site-search__intro {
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
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	.site-search__form,
	.site-search__status,
	.site-search__results {
		width: 100%;
		max-width: 44rem;
	}
	/* The inner column is a flex stack: the intro, the form, the status and the results sit a little closer than sections do. */
	.site-search__inner {
		gap: var(--so-space-md);
	}
	.site-search__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
		margin-block-end: var(--so-space-md);
	}
	.site-search__unavailable {
		max-width: 44rem;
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
	/* The box, then Clear while there is something to clear, then Search: one row that wraps only on the narrowest phone. */
	.site-search__field {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: var(--so-space-xs);
	}
	.site-search__input {
		flex: 1 1 12rem;
		min-width: 0;
		min-height: 48px;
		padding: 0 var(--so-space-md);
		/* A control's edge, not a hairline: 3:1 against the ground around it, the soft one included, in every variation. */
		border: 1px solid color-mix(in srgb, var(--so-color-text) 65%, transparent);
		border-radius: var(--so-radius-button);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
	}
	.site-search__input::placeholder {
		color: var(--so-color-muted);
	}
	.site-search__clear {
		min-height: 48px;
		padding-inline: var(--so-space-sm);
		border: 0;
		background: transparent;
		color: inherit;
		font: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		cursor: pointer;
	}
	.site-search__status {
		min-height: 1.5em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.site-search--tone-inverse) .site-search__status {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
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
	.site-search__result:where(:not(:first-child)) {
		border-block-start: var(--so-border-default);
	}
	.site-search__link {
		display: inline-flex;
		align-items: center;
		align-self: start;
		min-height: 44px;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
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
	}
	.site-search__excerpt {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	/* The words searched for, in the highlight with dark text. */
	:where(.site-search__result) mark {
		padding-inline: var(--so-space-2xs);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}

	/* The search is one large bar: the box and its button joined on a single edge, the full width of the results. */
	.site-search__form,
	.site-search__status,
	.site-search__results {
		max-width: 60rem;
	}
	.site-search__field {
		gap: 0;
		border: 2px solid var(--so-color-brand);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.site-search__field:where(.site-search--tone-inverse *) {
		border-color: var(--so-color-accent);
	}
	.site-search__input {
		min-height: 4rem;
		border: 0;
		border-radius: var(--so-radius-md);
		background: transparent;
		font-size: var(--so-text-lead-size);
	}
	.site-search__clear {
		padding-inline: var(--so-space-md);
	}
	.site-search__button {
		min-height: 4rem;
		margin: 0;
		padding-inline: var(--so-space-xl);
		/* Rounded where it meets the bar's corners: a pixel under its 2px edge, so no ground shows between them. */
		border-radius: 0;
		border-start-end-radius: calc(var(--so-radius-md) - 3px);
		border-end-end-radius: calc(var(--so-radius-md) - 3px);
	}
	@media (max-width: 479.98px) {
		.site-search__button {
			flex: 1 1 100%;
			min-height: 3.5rem;
			border-start-end-radius: 0;
			border-end-start-radius: calc(var(--so-radius-md) - 3px);
		}
	}
</style>
