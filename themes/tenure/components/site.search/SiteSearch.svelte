<script>
	/** Search the generated index or the site's search service. Every entry point,
	 * including a suggested query and a link to ?q=, uses the same search and
	 * history. Keep a way out when the search is empty or unavailable.
	 */
	import SoLink from '../runtime/Link.svelte';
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
		suggestionsLabel = '',
		helpLabel = '',
		helpLink = null,
		numbered = false,
		includeCurrent = false,
		limit = 12,
		variant_tone = 'default',
		variant_layout = 'default',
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
	// What the search says on its own, in the language of the page, and the pieces of it in English on a page in another.
	const text = visitorText();
	const textLang = visitorTextLang();
	// The pages in the page's language are what its search finds, while any of them match.
	const language = visitorLanguage();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const help = $derived(has(helpLabel) && has(helpLink));
	const usable = (item) => has(item.words) && /[^\s\p{P}]/u.test(item.words) && searchWords(item.words).length > 0;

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

	// Suggestions are themselves text on the page. Fetch a spare result so
	// excluding a match on this page still leaves room for a full list.
	const path = (url) => url.pathname.replace(/\/+$/, '');
	const here = (result) => path(new URL(resolve(result.route), page.url)) === path(page.url);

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
			const answer = await searchSite(words, {
				signal: mineAsking.signal, language: language(), limit: includeCurrent ? limit : limit + 1
			});
			if (mine !== run) return;
			const matches = includeCurrent ? answer.results : answer.results.filter((result) => !here(result));
			const total = answer.total - (answer.results.length - matches.length);
			found = { words, total, results: matches.slice(0, limit) };
			status = 'done';
		} catch {
			if (mine === run) status = 'failed';
		} finally {
			if (asking === mineAsking) asking = null;
		}
	}

	// A draft must not keep showing the previous query's results. This also
	// covers a browser or mobile keyboard clearing a search field on its own.
	function draft(event) {
		if (!event.currentTarget.value) address('');
		if (status !== 'idle' && event.currentTarget.value.trim() !== sent) reset();
	}

	function suggest(words) {
		query = words.trim();
		input?.focus({ preventScroll: true });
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
		query = words.trim();
		search();
	});

	// What the status line says while there is no outcome to give: nothing typed, a search on its way, or one that failed.
	const message = $derived(status === 'empty' ? (has(emptyMessage) ? emptyMessage : text().searchEmpty) : status === 'searching' ? text().searchSearching : status === 'failed' ? text().searchFailed : '');
	const shown = $derived(found ? found.results.length : 0);
	// How many pages matched, in pieces: the words searched for are set apart, keeping their own direction.
	const outcome = $derived(
		found ? fillParts(found.total === 0 ? text().searchNone : found.total === 1 ? text().searchOne : found.total > shown ? text().searchLimited : text().searchMany, { count: found.total, query: found.words, shown }) : []
	);
</script>

<section
	class={[
		'site-search', 'so-section', `site-search--tone-${variant_tone}`, `site-search--layout-${variant_layout}`,
		numbered && 'site-search--numbered', so_o?.root, className
	]}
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
		<div class={['site-search__main', so_o?.search]}>
			{#if !live}
				<p class="site-search__unavailable so-state-off" data-search-ignore lang={textLang('searchUnavailable')}>{text().searchUnavailable}</p>
			{/if}
			<form
				class="site-search__form"
				role="search"
				aria-labelledby={has(heading) ? uid + '-heading' : undefined}
				aria-label={has(heading) ? undefined : text().searchLandmark}
				data-search-ignore
				onsubmit={submit}
			>
				<label class={['site-search__label', so_o?.label]} for={uid + '-q'}>
					<span class="site-search__prompt" data-so-text={so_text?.('label')}>{has(label) ? label : text().searchLabel}</span>
				</label>
				<div class={['site-search__field', 'so-surface', so_o?.field]}>
					<div class="site-search__entry">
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
							oninput={draft}
							aria-describedby={uid + '-status'}
							bind:value={query}
							onkeydown={keydown}
						/>
						<!-- Only while there is something to clear; Escape does the same from the keyboard. -->
						{#if query}
							<button class={['site-search__clear', so_o?.clear]} type="button" onclick={clear}>{String(clearLabel ?? '').trim() || text().searchClear}</button>
						{/if}
					</div>
					<button class={['so-btn', 'so-btn--primary', 'site-search__button', so_o?.submit]} data-so-text={so_text?.('buttonLabel')} type="submit">{has(buttonLabel) ? buttonLabel : text().searchButton}</button>
				</div>
			</form>
			{#if suggestions?.some(usable)}
				<div class={['site-search__suggestions', so_o?.suggestions]} data-search-ignore>
					{#if has(suggestionsLabel)}
						<p data-so-text={so_text?.('suggestionsLabel')} class={['site-search__hint', so_o?.hint]}>{suggestionsLabel}</p>
					{/if}
					{#each suggestions as item (item.id)}
						{#if usable(item)}
							<button
								type="button"
								class={['site-search__term', so_o?.term, so_oi?.[item.id]?.term]}
								onclick={() => suggest(item.words)}
							>
								<span dir="auto" class="site-search__words" data-so-text={so_text?.('suggestions.words', item.id)}>{item.words}</span>
							</button>
						{/if}
					{/each}
				</div>
			{/if}
			<!-- Keep this live region mounted even when there is no message. -->
			<p class={['site-search__status', so_o?.status]} id={uid + '-status'} role="status" data-search-ignore>
				{message}{#if status === 'done' && found}{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}{#if found.total === 0}{' '}{has(noResultsMessage) ? noResultsMessage : text().searchAdvice}{/if}{/if}
			</p>
			{#if help && (!live || status === 'failed' || (status === 'done' && found?.total === 0))}
				<div class={['site-search__help', !live && 'so-state-off']} data-search-ignore>
					<SoLink data-so-text={so_text?.('helpLabel')} link={helpLink} appearance="text" class={['site-search__action', so_o?.help]}>{helpLabel}</SoLink>
				</div>
			{/if}
			{#if status === 'done' && found && shown}
				<ol class="site-search__results" aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
					{#each found.results as result (result.route)}
						<li class={['site-search__result', so_o?.result]}>
							<!-- A result found by a search service can open its page at the words found, which takes a fresh load. -->
							<a class={['site-search__link', so_o?.resultTitle]} href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
								<span lang={result.lang} dir={result.dir}>{#each result.title as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span>
							</a>
							{#if variant_results === 'excerpts' && result.excerpt.length}
								<p class={['site-search__excerpt', so_o?.excerpt]} lang={result.lang} dir={result.dir}>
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
	:where(.site-search) {
		--site-search-mark: var(--so-color-brand);
		--site-search-quiet: var(--so-color-muted);
		--site-search-rule: var(--so-color-border);
	}
	:where(.site-search--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.site-search--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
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
		--site-search-mark: var(--so-color-accent);
		--site-search-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--site-search-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.site-search {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		container: finder / inline-size;
	}
	.site-search__inner {
		--site-search-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-reading);
		row-gap: var(--so-space-xl);
		margin-inline: auto;
	}
	.site-search__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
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
		max-width: 17em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.site-search__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.site-search__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}
	.site-search__main {
		min-width: 0;
	}
	@container finder (min-width: 56rem) {
		:where(.site-search--layout-beside) .site-search__inner:where(:has(.site-search__intro)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--site-search-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			max-width: var(--so-container-content);
		}
		:where(.site-search--layout-beside) .site-search__intro,
		:where(.site-search--layout-beside .site-search__intro + *).site-search__main {
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid currentColor;
		}
	}
	.site-search__unavailable,
	.site-search__hint {
		color: var(--site-search-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.site-search__help {
		margin-block-start: var(--so-space-sm);
	}
	:where(.site-search__help) :global(.site-search__action) {
		min-height: 44px;
		max-width: 100%;
	}
	.site-search__suggestions {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: 0 var(--so-space-md);
		margin-block-start: var(--so-space-sm);
	}
	.site-search__term {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: 44px;
		max-width: 100%;
		padding: 0;
		background: none;
		border: 0;
		text-align: start;
		color: var(--site-search-mark);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		overflow-wrap: anywhere;
		cursor: pointer;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	@media (hover: hover) {
		.site-search__term:where(:hover) {
			text-decoration-thickness: 2px;
		}
	}
	@media (scripting: none) {
		.site-search__form,
		.site-search__suggestions {
			display: none;
		}
	}
	.site-search__input::-webkit-search-cancel-button {
		appearance: none;
	}
	.site-search__clear:where(:focus-visible),
	.site-search__button:where(:focus-visible) {
		outline: 2px solid currentColor;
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
		border: 1px solid color-mix(in srgb, var(--so-color-text) 54%, transparent);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.site-search__field:where(:has(:focus-visible)) {
		outline: 2px solid var(--so-color-focus);
		outline-offset: 2px;
	}
	:where(.site-search--tone-inverse) .site-search__field:where(:has(:focus-visible)) {
		outline-color: var(--so-color-on-inverse);
	}
	.site-search__entry {
		display: flex;
		align-items: stretch;
		flex: 1000 1 15rem;
		min-width: 0;
	}
	.site-search__input {
		flex: 1 1 0;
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
		flex: 0 1 auto;
		min-width: 44px;
		max-width: 44%;
		overflow-wrap: anywhere;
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
			color: var(--so-color-text);
			text-decoration: underline;
		}
	}
	.site-search__button {
		flex: 1 1 auto;
		max-width: 100%;
		min-width: 0;
		overflow-wrap: anywhere;
		min-height: 3rem;
		border-radius: 0;
		box-shadow: none;
	}
	.site-search__button:where(:focus-visible) {
		outline-offset: -4px;
	}

	.site-search__status {
		margin-block-start: var(--so-space-md);
		color: var(--site-search-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.site-search__status:where(:empty) {
		margin-block-start: 0;
	}

	/* What it found: a ruled list under an ink rule, serif titles over their passages. */
	.site-search__results {
		margin: var(--so-space-lg) 0 0;
		counter-reset: search-result;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.site-search__result {
		position: relative;
		counter-increment: search-result;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--site-search-rule);
	}
	:where(.site-search--numbered) .site-search__result {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		align-items: baseline;
		column-gap: var(--so-space-md);
	}
	:where(.site-search--numbered) .site-search__result::before {
		content: counter(search-result, decimal-leading-zero);
		content: counter(search-result, decimal-leading-zero) / '';
		font-variant-numeric: tabular-nums;
		color: var(--site-search-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.site-search--numbered) .site-search__excerpt {
		grid-column: 2;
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
			color: var(--site-search-mark);
			text-decoration: underline;
		}
	}
	.site-search__excerpt {
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
		color: var(--site-search-quiet);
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
