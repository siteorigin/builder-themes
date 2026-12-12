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
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['site-search__intro', so_o?.intro]}>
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
			<label class={['site-search__label', so_o?.label]} for={uid + '-q'}>{label || text().searchLabel}</label>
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
	/* design-lint-allow-component spacing-budget: a rail, a one-object control row and ruled results are three groups with their own gaps */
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
	.site-search {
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
		min-width: 0;
	}
	.site-search__eyebrow {
		color: color-mix(in srgb, currentColor 68%, transparent);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.site-search--tone-inverse) .site-search__eyebrow::before {
		content: '';
		display: inline-block;
		width: 0.5em;
		height: 0.5em;
		margin-inline-end: 0.75em;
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
		color: color-mix(in srgb, currentColor 68%, transparent);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.site-search__unavailable {
		margin-block-end: var(--so-space-md);
		color: color-mix(in srgb, currentColor 68%, transparent);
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
		display: flex;
		align-items: center;
		min-height: 3.5rem;
		padding: var(--so-space-xs);
		padding-inline-start: var(--so-space-md);
		gap: var(--so-space-sm);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid color-mix(in srgb, var(--so-color-text) 45%, var(--so-color-border));
		border-radius: var(--so-radius-md);
		box-shadow: var(--so-shadow-sm);
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.site-search__field:where(:focus-within) {
		border-color: var(--so-color-focus);
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.site-search__icon {
		flex: none;
		color: var(--so-color-muted);
	}
	.site-search__input {
		flex: 1;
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
	.site-search__input::placeholder {
		color: var(--so-color-muted);
	}
	.site-search__clear {
		flex: none;
		min-height: 2.75rem;
		padding-inline: var(--so-space-sm);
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
		flex: none;
		/* One radius step inside the field's, since the button sits one padding inside it. */
		border-radius: var(--so-radius-sm);
	}
	/* The field is a light surface even in a dark section: its button takes the light ground's colours. */
	:where(.site-search--tone-inverse) .site-search__field {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
	}

	.site-search__status {
		min-height: 1.5em;
		margin-block: var(--so-space-md);
		color: color-mix(in srgb, currentColor 68%, transparent);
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
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	.site-search__link {
		justify-self: start;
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
		color: color-mix(in srgb, currentColor 72%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
	}
	.site-search mark {
		padding-inline: 0.15em;
		margin-inline: -0.15em;
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-brand) 18%, transparent);
		color: inherit;
	}
	:where(.site-search--tone-inverse) mark {
		background: color-mix(in srgb, var(--so-color-accent) 30%, transparent);
	}

	@media (min-width: 1024px) {
		.site-search__inner:where(:has(> .site-search__intro)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-3xl)) * var(--search-split) / 12)) minmax(0, 1fr);
		}
		.site-search__heading {
			font-size: calc(var(--so-text-h2-size) * 0.8);
		}
	}
</style>
