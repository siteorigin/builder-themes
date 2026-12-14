<script>
	/**
	 * Site search, Cruet's index search: the heading hangs from the masthead's double rule, and the box, the clear button and
	 * the Search button are one joined hairline rectangle. Results are a list of entries on dotted rules, each title set
	 * as a menu line with its passage beneath and the searched words marked in a pale rust tint.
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
		lead = 'Search for a dish, our opening hours or a note from the kitchen.',
		label = '',
		placeholder = '',
		buttonLabel = '',
		clearLabel = '',
		emptyMessage = '',
		noResultsMessage = '',
		quickLinks,
		variant_layout = 'default',
		variant_tone = 'default',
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
		found = null;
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
	const message = $derived(status === 'empty' ? has(emptyMessage) ? emptyMessage : text().searchEmpty : status === 'searching' ? text().searchSearching : status === 'failed' ? text().searchFailed : '');
	const shown = $derived(found ? found.results.length : 0);
	// How many pages matched, in pieces: the words searched for are set apart, keeping their own direction.
	const outcome = $derived(
		found ? fillParts(found.total === 0 ? text().searchNone : found.total === 1 ? text().searchOne : found.total > shown ? text().searchLimited : text().searchMany, { count: found.total, query: found.words, shown }) : []
	);
</script>

<section
	class={['site-search', 'so-section', `site-search--layout-${variant_layout}`, `site-search--tone-${variant_tone}`, so_o?.root, className]}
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
		<div class={['site-search__index', so_o?.index]}>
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
				<label class={['site-search__label', so_o?.label]} for={uid + '-q'}>{has(label) ? label : text().searchLabel}</label>
				<div class={['site-search__field', so_o?.field]}>
					<div class="site-search__entry">
						<input
							bind:this={input}
							id={uid + '-q'}
							class={['site-search__input', so_o?.query]}
							type="search"
							name="q"
							autocomplete="off"
							dir="auto"
							enterkeyhint="search"
							spellcheck="false"
							placeholder={has(placeholder) ? placeholder : undefined}
							aria-describedby={uid + '-status'}
							bind:value={query}
							onkeydown={keydown}
							oninput={(event) => {
								if (!event.currentTarget.value) {
									if (status !== 'idle') reset();
									address('');
								}
							}}
						/>
						<!-- Only while there is something to clear; Escape does the same from the keyboard. -->
						{#if query}
							<button class="site-search__clear" type="button" onclick={clear} aria-label={has(clearLabel) ? clearLabel : text().searchClear}>
								<span aria-hidden="true">×</span>
							</button>
						{/if}
					</div>
					<button class={['so-btn', 'so-btn--primary', 'site-search__button', so_o?.submit]} type="submit">{has(buttonLabel) ? buttonLabel : text().searchButton}</button>
				</div>
			</form>
			<!-- Stays in the page while it is empty, so screen readers announce what it says next. -->
			<p class={['site-search__status', so_o?.status]} id={uid + '-status'} role="status" data-search-ignore>{message}{#if status === 'done' && found}{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}{#if found.total === 0}{' '}{has(noResultsMessage) ? noResultsMessage : text().searchAdvice}{/if}{/if}</p>
			{#if status === 'done' && found && shown}
				<ol class="site-search__results" aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
					{#each found.results as result (result.route)}
						<li class={['site-search__result', so_o?.result]}>
							<!-- A result found by a search service can open its page at the words found, which takes a fresh load. -->
							<a class={['site-search__link', so_o?.resultTitle]} href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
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
			<ul class={['site-search__shortcuts', so_o?.shortcuts]} role="list" data-search-ignore>
				{#each quickLinks ?? [] as item (item.id)}
					{#if has(item.linkLabel) && has(item.link)}
						<li>
							<SoLink link={item.link} appearance="text" class={['site-search__shortcut', so_o?.shortcut, so_oi?.[item.id]?.shortcut]}
								data-so-text={so_text?.('quickLinks.linkLabel', item.id)}>{item.linkLabel}</SoLink>
						</li>
					{/if}
				{/each}
			</ul>
		</div>
	</div>
</section>

<style>
	/* The tone's colours, at no weight, so each option below replaces them. */
	:where(.site-search) {
		--site-search-ink: var(--so-color-text);
		--site-search-quiet: var(--so-color-muted);
		--site-search-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--site-search-ground: var(--so-color-surface);
		--site-search-field: color-mix(in srgb, var(--so-color-text) 62%, transparent);
	}
	:where(.site-search--tone-inverse) {
		--site-search-ink: var(--so-color-on-inverse);
		--site-search-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--site-search-rule: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--site-search-ground: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--site-search-field: color-mix(in srgb, var(--so-color-on-inverse) 60%, transparent);
	}
	/* The band: the tone's ground, the section's room, and an inner column kept to the page's width. */
	.site-search {
		align-content: center;
		overflow-wrap: anywhere;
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
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.site-search__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-lg);
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-menu, var(--so-container-content)));
		margin-inline: auto;
	}
	.site-search__intro,
	.site-search__index {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-inline-size: 0;
	}
	:where(.site-search--layout-split) .site-search__inner {
		display: flex;
		flex-wrap: wrap;
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-content));
	}
	:where(.site-search--layout-split) .site-search__intro {
		flex: 2 1 18rem;
	}
	:where(.site-search--layout-split) .site-search__index {
		flex: 3 1 27rem;
	}
	/* The section head hangs from the masthead's double rule: eyebrow, heading and a line of lead. */
	.site-search__eyebrow {
		margin: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 3px double var(--site-search-ink);
		color: var(--site-search-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.site-search__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:where(.site-search__eyebrow) + .site-search__heading {
		margin-block-start: calc(-1 * var(--so-space-xs));
	}
	.site-search__heading:where(:first-child) {
		padding-block-start: var(--so-space-md);
		border-block-start: 3px double var(--site-search-ink);
	}
	.site-search__lead {
		margin: 0;
		max-inline-size: 60ch;
		color: var(--site-search-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.site-search__unavailable {
		margin: 0;
		padding: var(--so-space-xs) var(--so-space-sm);
		border: 1px dashed var(--site-search-field);
		border-radius: var(--so-radius-sm);
		color: var(--site-search-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.site-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	@media (scripting: none), print {
		.site-search__form {
			display: none;
		}
	}
	.site-search__label {
		color: var(--site-search-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* One object: the box, the clear button and the Search button share one edge. */
	.site-search__field {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		min-block-size: 3.25rem;
		border: 1px solid var(--site-search-field);
		border-radius: var(--so-radius-sm);
		background-color: var(--site-search-ground);
	}
	.site-search__field:where(:focus-within) {
		border-color: var(--site-search-ink);
	}
	.site-search__entry {
		display: flex;
		min-inline-size: 0;
		min-block-size: 3rem;
		/* A translated button can take a whole line. Let the box have any spare room. */
		flex: 100 1 12rem;
	}
	.site-search__input {
		flex: 1 1 0;
		min-inline-size: 0;
		padding: var(--so-space-xs) var(--so-space-md);
		border: 0;
		background: transparent;
		color: var(--site-search-ink);
		font: inherit;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.site-search__input:where(:focus-visible),
	.site-search__clear:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -4px;
	}
	.site-search__input::-webkit-search-cancel-button {
		appearance: none;
	}
	.site-search__input::placeholder {
		color: var(--site-search-quiet);
		opacity: 1;
	}
	.site-search__clear {
		flex: none;
		min-inline-size: 2.75rem;
		min-block-size: 2.75rem;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--site-search-quiet);
		font: inherit;
		font-size: var(--so-text-h3-size);
		line-height: 1;
		cursor: pointer;
	}
	@media (hover: hover) {
		.site-search__clear:where(:hover) {
			color: var(--site-search-ink);
		}
	}
	/* The Search button closes the row: square on the box's side, the box's corner on the other. */
	.site-search__button {
		flex: 1 1 auto;
		min-inline-size: 0;
		max-inline-size: 100%;
		min-block-size: 3rem;
		overflow-wrap: anywhere;
		border-start-start-radius: 0;
		border-end-start-radius: 0;
		border-start-end-radius: calc(var(--so-radius-sm) - 1px);
		border-end-end-radius: calc(var(--so-radius-sm) - 1px);
		box-shadow: none;
	}
	.site-search__status {
		margin: 0;
		min-block-size: 1.5em;
		color: var(--site-search-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.site-search__status:where(:empty) {
		position: absolute;
		min-block-size: 0;
	}
	.site-search__shortcuts {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		margin: 0;
		padding: var(--so-space-xs) 0 0;
		border-block-start: 1px dotted var(--site-search-rule);
		list-style: none;
	}
	.site-search__shortcuts:where(:empty) {
		display: none;
	}
	.site-search__shortcuts li {
		min-inline-size: 0;
	}
	:global(.site-search__shortcut) {
		max-inline-size: 100%;
		min-block-size: 2.75rem;
	}
	.site-search__results {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--site-search-rule);
	}
	.site-search__result {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
		border-block-end: 1px dotted var(--site-search-rule);
	}
	.site-search__link {
		color: inherit;
		font-family: var(--so-text-menu-item-family, var(--so-text-body-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-body-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-body-line-height));
		font-weight: var(--so-text-menu-item-weight, 600);
		text-decoration: none;
	}
	@media (hover: hover) {
		.site-search__link:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.site-search__excerpt {
		margin: 0;
		max-inline-size: 70ch;
		color: var(--site-search-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* The searched words: a pale rust tint under the same ink, never colour alone (they are also the words themselves). */
	.site-search__link mark,
	.site-search__excerpt mark {
		background-color: color-mix(in srgb, var(--so-color-brand) 11%, transparent);
		color: inherit;
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.site-search--tone-inverse) .site-search__link mark,
	:where(.site-search--tone-inverse) .site-search__excerpt mark {
		background-color: color-mix(in srgb, var(--so-color-on-inverse) 12%, transparent);
	}
</style>
