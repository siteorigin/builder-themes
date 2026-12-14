<script>
	/**
	 * Site search, Mullion's finder: the heading group in a start rail and, beside it from desktop up, one search field
	 * (label above, a hairline-edged box holding the query, a quiet Clear and the one primary button), the status line
	 * and the pages it found as ruled rows, each a title link with a passage, the searched words marked. Stacked on a
	 * phone. Where the page's scripts never run the form is left out and the section says that searching needs them.
	 *
	 * It searches through the runtime: the site's pages that are not hidden from site search, indexed each time the site
	 * is generated, or the search service the site's settings name. It runs a search a link sends in the address (?q=),
	 * clears with Escape, starts afresh on another page, and comes back as the visitor left it with Back. The form and
	 * its results are no content of the page, so search services that index the site leave them out (data-search-ignore).
	 */
	import { onDestroy, onMount } from 'svelte';
	import { beforeNavigate, replaceState } from '$app/navigation';
	import { navigating, page } from '$app/state';
	import { resolve } from '$app/paths';
	import SoIcon from '../runtime/Icon.svelte';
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
		showExcerpts = true,
		variant_layout = 'default',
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
	const message = $derived(status === 'empty' ? (has(emptyMessage) ? emptyMessage : text().searchEmpty) : status === 'searching' ? text().searchSearching : status === 'failed' ? text().searchFailed : '');
	const shown = $derived(found ? found.results.length : 0);
	// How many pages matched, in pieces: the words searched for are set apart, keeping their own direction.
	const outcome = $derived(
		found ? fillParts(found.total === 0 ? text().searchNone : found.total === 1 ? text().searchOne : found.total > shown ? text().searchLimited : text().searchMany, { count: found.total, query: found.words, shown }) : []
	);
</script>

<section
	class={['site-search', 'so-section', `site-search--tone-${variant_tone}`, `site-search--layout-${variant_layout}`, so_o?.root, className]}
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
		<div class={['site-search__body', so_o?.body]}>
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
				<label class={['site-search__label', so_o?.label]} for={uid + '-q'}>{has(label) ? label : text().searchLabel}</label>
				<div class={['site-search__field', so_o?.field]}>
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
					/>
					<!-- Only while there is something to clear; Escape does the same from the keyboard. -->
					{#if query}
						{@const clearName = has(clearLabel) ? clearLabel : text().searchClear}
						<button class="site-search__clear" type="button" aria-label={clearName} title={clearName} onclick={clear}>
							<SoIcon name="x" />
						</button>
					{/if}
					<button class={['so-btn', 'so-btn--primary', 'site-search__button', so_o?.submit]} type="submit">{has(buttonLabel) ? buttonLabel : text().searchButton}</button>
				</div>
			</form>
			<!-- Stays in the page while it is empty, so screen readers announce what it says next. -->
			<p class={['site-search__status', so_o?.status]} id={uid + '-status'} role="status" dir="auto" data-search-ignore>{message}{#if status === 'done' && found}{#each outcome as part}{#if part.name === 'query'}<bdi>{part.text}</bdi>{:else}{part.text}{/if}{/each}{#if found.total === 0}{' '}{has(noResultsMessage) ? noResultsMessage : text().searchAdvice}{/if}{/if}</p>
			{#if status === 'done' && found && shown}
				<ol class="site-search__results" aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
					{#each found.results as result (result.route)}
						<li class={['site-search__result', so_o?.result]}>
							<!-- A result found by a search service can open its page at the words found, which takes a fresh load. -->
							<a class={['site-search__link', so_o?.resultTitle]} href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
								<span lang={result.lang} dir={result.dir || 'auto'}>{#each result.title as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span>
							</a>
							{#if showExcerpts && result.excerpt.length}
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
	/*
	 * The colours the search draws in, each from the theme's tokens, so the dark tone retones the box by setting these.
	 */
	.site-search {
		container: finder / inline-size;
		--search-ink: var(--so-color-text);
		--search-muted: var(--so-color-muted);
		--search-field: var(--so-color-surface);
		--search-rule: color-mix(in srgb, currentColor 20%, transparent);
		/* The box's edge is not a hairline: 3:1 against the field and the section (WCAG 1.4.11). */
		--search-edge: color-mix(in srgb, var(--so-color-text) 60%, transparent);
		--search-edge-hover: color-mix(in srgb, var(--so-color-text) 80%, transparent);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		align-content: center;
		background: var(--so-color-background);
		color: var(--search-ink);
	}
	.site-search:where(.site-search--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	/* On the dark tone the box is a step above the ground rather than a white hole in it. */
	.site-search:where(.site-search--tone-inverse) {
		--search-ink: var(--so-color-on-inverse);
		--search-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--search-field: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--search-edge: color-mix(in srgb, var(--so-color-on-inverse) 55%, transparent);
		--search-edge-hover: color-mix(in srgb, var(--so-color-on-inverse) 75%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		color-scheme: dark;
	}
	/* Searching needs the page's scripts: where none run (<html> never takes so-js) the form is left out and the
	   section says that search needs them instead. The weight of an id no element has outweighs a placement's own
	   (important) styles. */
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

	/* The Container part, hung from a hairline: the heading group above the search on a phone, in a rail beside it from
	   desktop up. */
	.site-search__inner {
		--search-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--search-rule);
	}
	.site-search__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.site-search__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--search-muted);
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
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--search-muted);
	}
	.site-search__body {
		container: query / inline-size;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.site-search__form {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.site-search__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* The Search box part is one shape: it carries the edge, the fill and the focus ring; the query inside it is clear;
	   the button is seated against its inner edge, its corners the box's less the inset so they share a centre. */
	.site-search__field {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto fit-content(48%);
		align-items: center;
		gap: var(--so-space-2xs);
		min-width: 0;
		padding: var(--so-space-2xs);
		padding-inline-start: var(--so-space-sm);
		border: 1px solid var(--search-edge);
		border-radius: var(--so-radius-sm);
		background: var(--search-field);
		cursor: text;
	}
	@media (hover: hover) {
		.site-search__field:where(:hover) {
			border-color: var(--search-edge-hover);
		}
	}
	.site-search__field:where(:has(.site-search__input:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.site-search__input {
		width: 100%;
		min-width: 0;
		min-height: 46px;
		margin: 0;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--search-ink);
		font: inherit;
		/* design-lint-allow literal-font-size: at least 16px, so phones do not zoom in when the box is tapped */
		font-size: max(var(--so-text-body-size), 16px);
	}
	.site-search__input:where(:focus-visible) {
		outline: none;
	}
	.site-search__input::placeholder {
		color: var(--search-muted);
		opacity: 1;
	}
	/* The browsers' own clear cross on a search field: the box has its own, which it can name. */
	.site-search__input::-webkit-search-cancel-button,
	.site-search__input::-webkit-search-decoration {
		-webkit-appearance: none;
		appearance: none;
	}
	.site-search__clear {
		display: grid;
		place-items: center;
		min-width: 44px;
		min-height: 44px;
		margin: 0;
		padding: 0;
		border: 0;
		background: none;
		color: var(--search-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		cursor: pointer;
	}
	@media (hover: hover) {
		.site-search__clear:where(:hover) {
			color: var(--search-ink);
		}
	}
	/* Seated in the box, the button changes tone but does not lift out of it. */
	.site-search__button {
		grid-column: 3;
		min-width: 0;
		max-width: 100%;
		min-height: 46px;
		/* design-lint-allow literal-radius: the box's radius less its inset, floored at square so the corners share a centre */
		border-radius: max(0px, calc(var(--so-radius-button) - var(--so-space-2xs) - 1px));
		box-shadow: none;
	}
	.site-search__button:where(:focus-visible) {
		outline-offset: 1px;
	}

	/* Below this measure the actions would leave very little room to type. */
	@container query (width < 19rem) {
		.site-search__field {
			grid-template-columns: minmax(0, 1fr) auto;
			padding-inline-start: var(--so-space-2xs);
		}
		.site-search__input {
			padding-inline: var(--so-space-xs);
		}
		.site-search__button {
			grid-column: 1 / -1;
			width: 100%;
		}
	}

	/* The status stays in the page while it is empty, so screen readers announce what it says next; it takes room only
	   while it says something. */
	.site-search__status {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--search-muted);
	}
	.site-search__status:where(:not(:empty)) {
		margin-block-start: var(--so-space-md);
	}
	/* The results are ruled rows: a hairline over each, the title as the link, the passage under it. */
	.site-search__results {
		margin-block-start: var(--so-space-md);
	}
	.site-search__result {
		display: flex;
		flex-direction: column;
		align-items: start;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--search-rule);
	}
	.site-search__result:where(:last-child) {
		border-block-end: 1px solid var(--search-rule);
	}
	/* A title, not prose: no underline at rest, one under the pointer, where the click lands. */
	.site-search__link {
		display: inline-flex;
		min-width: min(44px, 100%);
		max-width: 100%;
		overflow-wrap: anywhere;
		align-items: center;
		min-height: 44px;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.18em;
		text-decoration-color: transparent;
	}
	@media (hover: hover) {
		.site-search__link:where(:hover) {
			text-decoration-color: currentColor;
		}
	}
	.site-search__excerpt {
		max-width: 36em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--search-muted);
		overflow-wrap: anywhere;
	}
	.site-search__excerpt :global(mark),
	.site-search__link :global(mark) {
		background: color-mix(in srgb, var(--so-color-accent) 28%, transparent);
		color: var(--search-ink);
	}
	@media (prefers-reduced-motion: no-preference) {
		.site-search__field {
			transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.site-search__link {
			transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* Forced colours drop fills: the focus ring round the box becomes a system-colour outline. */
	@media (forced-colors: active) {
		.site-search__field:where(:has(.site-search__input:focus-visible)) {
			outline-color: Highlight;
		}
	}

	:where(.site-search--layout-stack) .site-search__inner {
		max-width: var(--so-container-reading);
	}
	@container finder (width >= 55rem) {
		:where(.site-search--layout-default) .site-search__inner {
			--search-columns: max(2, var(--so-grid-columns));
			--search-rail: clamp(round(up, (var(--search-columns) - 0.5) / 4, 1), round(var(--search-columns) * var(--search-split) / 12, 1), var(--search-columns) - 1);
			display: grid;
			grid-template-columns: repeat(var(--search-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.site-search__intro {
			grid-column: 1 / span var(--search-rail);
		}
		.site-search__body {
			grid-column: calc(var(--search-rail) + 1) / -1;
		}
		/* A search with no heading group beside it takes the whole width. */
		.site-search__body:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
