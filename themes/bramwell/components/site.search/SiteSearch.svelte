<script>
	/**
	 * Site search. The strong move: the ruled rail made into a search page. The eyebrow, heading and supporting copy
	 * stand in the start rail; the search box hangs from one hairline in the wide column, and what it finds comes back
	 * as numbered, ruled rows whose whole row is the link, the searched words marked in the gold wash. A square field
	 * with its button fused to its end, a status line in small tabular type, and no cards.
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
	// The copy that stands in the start rail; with none of it the search box takes the rail's place.
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	// How many pages matched, in pieces: the words searched for are set apart, keeping their own direction.
	const outcome = $derived(
		found ? fillParts(found.total === 0 ? text().searchNone : found.total === 1 ? text().searchOne : found.total > shown ? text().searchLimited : text().searchMany, { count: found.total, query: found.words, shown }) : []
	);
</script>

<section
	class={['site-search', 'so-section', `site-search--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['site-search__inner', intro && 'site-search__inner--rail', so_o?.container]}>
		{#if intro}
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
				<ol class="site-search__results" role="list" aria-label={fill(text().searchResults, { query: found.words })} data-search-ignore>
					{#each found.results as result (result.route)}
						<li class={['site-search__result', so_o?.result]}>
							<!-- A result found by a search service can open its page at the words found, which takes a fresh load. The whole row is the link. -->
							<a class="site-search__link" href={resolve(result.route) + (result.hash || '')} data-sveltekit-reload={result.reload ? '' : undefined}>
								<span lang={result.lang} dir={result.dir}>{#each result.title as part}{#if part.mark}<mark>{part.text}</mark>{:else}{part.text}{/if}{/each}</span>
							</a>
							{#if result.excerpt.length}
								<p class={['site-search__excerpt', so_o?.resultExcerpt]} lang={result.lang} dir={result.dir}>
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
	.site-search {
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--search-hair: var(--so-color-border);
		--search-quiet: var(--so-color-muted);
		--search-label: var(--so-color-brand);
		--search-field: var(--so-color-surface);
		--search-edge: color-mix(in srgb, var(--so-color-text) 52%, var(--so-color-border));
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.site-search:where(.site-search--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.site-search:where(.site-search--tone-inverse) {
		--search-hair: color-mix(in srgb, currentColor 24%, transparent);
		--search-quiet: color-mix(in srgb, var(--so-color-on-inverse) 86%, var(--search-field));
		--search-label: var(--so-color-accent);
		--search-field: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
		--search-edge: color-mix(in srgb, var(--so-color-on-inverse) 62%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Stacked, the copy then the search; from desktop up the copy stands in the start rail and the search hangs from
	   one hairline beside it. */
	.site-search__inner {
		--search-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.site-search__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.site-search__body {
		display: flex;
		flex-direction: column;
		min-width: 0;
		max-width: 52rem;
	}
	:where(.site-search__inner--rail) > .site-search__body {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}

	.site-search__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--search-label);
	}
	.site-search__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.site-search__lead {
		max-width: 30em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--search-quiet);
	}

	/* The note that says searching needs scripts: a plain ruled note, gone once the scripts start. */
	.site-search__unavailable {
		margin-block-end: var(--so-space-md);
		padding: var(--so-space-sm) var(--so-space-md);
		border: 1px solid var(--search-hair);
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--search-quiet);
	}

	/* The search box: its label above, then one square field, the button fused to its end. */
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
		color: inherit;
	}
	.site-search__field {
		display: flex;
		align-items: stretch;
		min-height: clamp(4rem, 6vw, 5.25rem);
		border: 1px solid var(--search-edge);
		border-radius: var(--so-radius-sm);
		background: var(--search-field);
	}
	.site-search__field:where(:has(.site-search__input:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	.site-search__input {
		flex: 1 1 auto;
		min-width: 0;
		padding-inline: var(--so-space-md);
		border: 0;
		border-radius: var(--so-radius-sm);
		background: transparent;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
	}
	.site-search__input:where(:focus-visible) {
		outline: none;
	}
	.site-search__input::placeholder {
		color: var(--search-quiet);
		opacity: 1;
	}
	.site-search__clear {
		flex: none;
		align-self: center;
		min-height: 44px;
		padding-inline: var(--so-space-sm);
		border: 0;
		background: transparent;
		color: var(--search-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.28em;
		cursor: pointer;
	}
	.site-search__button {
		flex: none;
		align-self: stretch;
		min-height: 0;
		/* Fused to the field's end: its inner corners square, its outer corners the field's less its edge. */
		border-start-start-radius: 0;
		border-end-start-radius: 0;
		border-start-end-radius: calc(var(--so-radius-sm) - 1px);
		border-end-end-radius: calc(var(--so-radius-sm) - 1px);
		padding-inline: var(--so-space-lg);
	}

	/* What the search found, in small tabular type; empty, it takes no room. */
	.site-search__status {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		font-variant-numeric: tabular-nums;
		color: var(--search-quiet);
	}
	.site-search__status:where(:not(:empty)) {
		margin-block-start: var(--so-space-md);
	}

	/* The pages found: numbered rows between hairlines, the whole row one link. */
	.site-search__results {
		counter-reset: result;
		margin-block-start: var(--so-space-md);
		padding: 0;
		list-style: none;
		border-block-end: 1px solid var(--search-hair);
	}
	.site-search__result {
		position: relative;
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		column-gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--search-hair);
		counter-increment: result;
	}
	.site-search__result::before {
		content: counter(result, decimal-leading-zero) / '';
		grid-row: 1 / span 2;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-lead-line-height);
		font-variant-numeric: tabular-nums;
		color: var(--search-quiet);
	}
	.site-search__link {
		grid-column: 2;
		color: inherit;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	/* The link's box is the whole row. */
	.site-search__link::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.site-search__excerpt {
		grid-column: 2;
		max-width: 42em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--search-quiet);
		overflow-wrap: anywhere;
	}
	:where(.site-search__link, .site-search__excerpt) mark {
		padding-inline: 1px;
		border-radius: calc(var(--so-radius-sm) / 2);
		background: color-mix(in srgb, var(--so-color-accent) 38%, transparent);
		color: inherit;
	}

	@media (min-width: 1024px) {
		.site-search__inner {
			--search-columns: max(2, var(--so-grid-columns));
			--search-rail: round(max(1, min(var(--search-columns) - 1, var(--search-columns) * var(--search-split) / 12)), 1);
			grid-template-columns: repeat(var(--search-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.site-search__inner--rail) > .site-search__intro {
			grid-column: 1 / span var(--search-rail);
		}
		:where(.site-search__inner) > .site-search__body {
			grid-column: 1 / span round(var(--search-columns) * 2 / 3, 1);
		}
		:where(.site-search__inner--rail) > .site-search__body {
			grid-column: calc(var(--search-rail) + 1) / -1;
			max-width: none;
		}
	}
	@media (max-width: 479.98px) {
		.site-search__field {
			flex-wrap: wrap;
		}
		.site-search__input {
			flex-basis: 100%;
			min-height: 4rem;
		}
		.site-search__button {
			flex: 1 1 auto;
			min-height: 48px;
			border-radius: 0 0 calc(var(--so-radius-sm) - 1px) calc(var(--so-radius-sm) - 1px);
		}
		.site-search__result {
			grid-template-columns: 2rem minmax(0, 1fr);
		}
	}

	@media (hover: hover) {
		.site-search__result:where(:hover) {
			background: color-mix(in srgb, currentColor 4%, transparent);
		}
		:where(.site-search__result:hover) .site-search__link {
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.2em;
		}
		.site-search__clear:where(:hover) {
			color: inherit;
			text-decoration-thickness: 2px;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.site-search__result {
			transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* The link's own ring is drawn round its row, which is its box. */
	.site-search__link:where(:focus-visible) {
		outline: none;
	}
	.site-search__link:where(:focus-visible)::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: -2px;
	}
</style>
