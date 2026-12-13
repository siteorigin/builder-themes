<script>
	/**
	 * Footer, a colophon: the site's name, its tagline and social links, then up to four columns of page links, each
	 * under its heading (a link shows in the column its Column names), and the contact details under theirs, then the
	 * copyright and the policy links in one small-print row. With One row, every page link is in one list, in list
	 * order, with no column headings or contact details. A Signup form in the Newsletter sign-up slot comes before the
	 * small print. A link to the page being shown is marked as the current page.
	 *
	 * The strong move: the masthead again, at the foot. The footer hangs from one ink rule and sets the name in the
	 * nameplate's own cut, three quarters its size, so a page is closed by the name that opened it. It is a
	 * directory, not a sitemap: square, ruled, in the page's colours. The name and tagline hang in the same start rail
	 * as every headed band's heading, and the lists begin on the column-4 seam, each on a column line, so the end of a
	 * long article and its colophon share one edge. The small print follows the same split. Nothing in it is decorated.
	 *
	 * With Show logo, the logo (the footer's own, or else the shared header's, which the editor hands it) stands before
	 * the name, decorative beside it; with Show site name off the name is still there for screen readers.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
	 *
	 * Both tones are light: the default sits on the page's paper and Light on the soft ground, so the base
	 * stylesheet's light-ground link and button colours are the right ones for both.
	 */
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Field Notes Quarterly',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'A small quarterly about everyday design and the places we share.',
		linksHeading = 'Topics',
		links2Heading = 'The publication',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact,
		copyright = `© ${new Date().getFullYear()} Field Notes Quarterly`,
		legal = [],
		social = [],
		slot_newsletter = undefined,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	// The page's path as the address bar spells it, without a trailing slash (except the root itself). A link is resolved
	// and then read against the page's own address, since resolve() gives a relative path while a page is prerendered.
	const trim = (path) => (path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path);
	const here = $derived(trim(page.url.pathname));
	/** A site path as the address bar spells it: resolved, then read against the page's own address. */
	const absolute = (path) => trim(new URL(resolve(path), page.url).pathname);
	/*
	 * The page's query, read in the browser only: a prerendered page has none, and reading it while prerendering throws,
	 * so a link that names a query (an entry link with ?mode=...) would stop the export.
	 */
	let search = $state('');
	$effect(() => {
		search = page.url.search;
	});
	/** Whether a link leads to the page being shown: a site page, the same path, and the same query where it names one. */
	const leadsHere = (link) => {
		const href = link?.href;
		if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//') || href.includes('#')) return false;
		// Split at the first ? only, so a ? inside the query's own value stays part of it.
		const at = href.indexOf('?');
		const path = at < 0 ? href : href.slice(0, at);
		const query = at < 0 ? '' : href.slice(at);
		return absolute(path) === here && (!query || query === search);
	};
	// A contact line can be plain text. Only a named, linked profile makes a usable icon.
	const labelled = (items) => (Array.isArray(items) ? items.filter((item) => has(item?.label)) : []);
	const pages = $derived(labelled(links));
	const details = $derived(labelled(contact));
	const policies = $derived(labelled(legal));
	const profiles = $derived(labelled(social).filter((item) => has(item.icon) && has(item.link)));

	/** The one row in the colophon that carries aria-current: the first that leads here, preferring one naming the query. */
	const currentKey = $derived.by(() => {
		// Only the rows this layout shows: One row leaves out the contact column, so it never takes the mark from a visible link.
		const rows = Object.entries({ links: pages, contact: oneRow ? [] : details, legal: policies })
			.flatMap(([list, items]) => items.map((item) => ({ key: `${list}:${item.id}`, link: item.link })))
			.filter(({ link }) => leadsHere(link));
		return (rows.find(({ link }) => link.href.includes('?')) ?? rows[0])?.key ?? null;
	});
	/** Whether the row with this key (its list and item ID) is the one that carries aria-current. */
	const isCurrent = (list, item) => currentKey !== null && `${list}:${item?.id}` === currentKey;

	const oneRow = $derived(variant_layout === 'minimal');
	/**
	 * The columns of page links: each one that has links, in order, under its heading and named by it for screen
	 * readers (by its number while it has none). A link with no column of its own is in the first. One row is a single
	 * list of every link, named by the first column's heading.
	 */
	const columns = $derived.by(() => {
		const all = [
			{ key: '1', heading: linksHeading, name: 'Links' },
			{ key: '2', heading: links2Heading, name: 'Links, column 2' },
			{ key: '3', heading: links3Heading, name: 'Links, column 3' },
			{ key: '4', heading: links4Heading, name: 'Links, column 4' }
		];
		if (oneRow) return pages.length ? [{ ...all[0], items: pages }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: pages.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
	// How many link columns the grid has: its columns of links, and the contact details when they show.
	const contactShown = $derived(details.length > 0 && !oneRow);
	const count = $derived(columns.length + (contactShown ? 1 : 0));
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	const identity = $derived(logoShown || named || has(tagline) || profiles.length > 0);
	const smallPrint = $derived(has(copyright) || policies.length > 0);
</script>

{#if identity || count || slot_newsletter || smallPrint || so_editing}
	<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
		<div class={['footer__inner', so_o?.container]}>
			<div class={['footer__columns', so_o?.columns]} style={count ? `--footer-columns: ${count}; --footer-tracks: ${Math.max(3, count)}` : undefined}>
				{#if identity}
					<div class={['footer__identity', so_o?.identity]}>
						{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
						{#if named}
							<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
						{/if}
						{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
						{#if profiles.length}
							<ul class="footer__social">
								{#each profiles as item (item.id)}
									<li>
										<SoLink link={item.link} card="span" class="footer__social-link" aria-label={item.label}>
											<SoIcon name={item.icon} />
										</SoLink>
									</li>
								{/each}
							</ul>
						{/if}
					</div>
				{/if}
				{#if count}
					<div class={['footer__links', so_o?.linkGroups]}>
						{#each columns as column (column.key)}
							<nav class="footer__column" aria-label={has(column.heading) ? column.heading : column.name}>
								{#if has(column.heading) && !oneRow}
									{#if column.key === '1'}<h2 data-so-text={so_text?.('linksHeading')} class={['footer__heading', so_o?.heading]}>{linksHeading}</h2>
									{:else if column.key === '2'}<h2 data-so-text={so_text?.('links2Heading')} class={['footer__heading', so_o?.heading]}>{links2Heading}</h2>
									{:else if column.key === '3'}<h2 data-so-text={so_text?.('links3Heading')} class={['footer__heading', so_o?.heading]}>{links3Heading}</h2>
									{:else}<h2 data-so-text={so_text?.('links4Heading')} class={['footer__heading', so_o?.heading]}>{links4Heading}</h2>{/if}
								{/if}
								<ul class="footer__list">
									{#each column.items as item (item.id)}
										<li><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="plain" lang={item.lang} dir={item.dir} aria-current={isCurrent('links', item) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent('links', item) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
									{/each}
								</ul>
							</nav>
						{/each}
						{#if contactShown}
							<div class="footer__column footer__column--contact">
								{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class={['footer__heading', so_o?.heading]}>{contactHeading}</h2>{/if}
								<ul class="footer__list footer__contact">
									{#each details as item (item.id)}
										<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" lang={item.lang} dir={item.dir} aria-current={isCurrent('contact', item) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent('contact', item) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
									{/each}
								</ul>
							</div>
						{/if}
					</div>
				{/if}
				{#if slot_newsletter}<div class="footer__newsletter">{@render slot_newsletter()}</div>{/if}
				{#if smallPrint}
					<div class="footer__small">
						{#if has(copyright)}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
						{#if policies.length}
							<ul class="footer__legal">
								{#each policies as item (item.id)}
									<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" lang={item.lang} dir={item.dir} aria-current={isCurrent('legal', item) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent('legal', item) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
								{/each}
							</ul>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</footer>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Both tones are light and sit on the page's own ground or the soft one; the strong rule above them is the masthead's. */
	.footer {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-lg) var(--so-space-md);
		padding-inline: var(--so-container-gutter);
		border-block-start: var(--so-border-strong);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.footer:where(.footer--tone-light) {
		background-color: var(--so-color-surface-alt);
	}

	.footer__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/*
	 * The colophon grid: the name and tagline, the lists, then the newsletter and the small print. The name and the lists
	 * stand closer to each other than the rows after them do.
	 */
	.footer__columns {
		--footer-brand-split: 3;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
	}
	/* A column for each list, two to a row on a phone. */
	.footer__links {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-lg);
		min-width: 0;
		margin-block-start: calc(var(--so-space-lg) - var(--so-space-xl));
	}
	/* A single directory or an odd contact column gets a complete line on a phone. */
	.footer__column:where(:only-child),
	.footer__column:where(.footer__column--contact:nth-child(odd)) {
		grid-column: 1 / -1;
	}
	.footer__identity {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.footer__column {
		min-width: 0;
	}
	@container (min-width: 44rem) {
		.footer__links {
			grid-template-columns: repeat(var(--footer-columns, 3), minmax(0, 1fr));
		}
		/*
		 * Side by side, every column's heading shares one row, set on its foot, so the rules under them run level however
		 * many lines a heading takes, and every list starts on one line.
		 */
		:where(.footer:not(.footer--layout-minimal)) .footer__column {
			display: grid;
			grid-column: auto;
			grid-row: span 2;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		:where(.footer:not(.footer--layout-minimal)) .footer__heading {
			align-self: end;
		}
		.footer__list:where(.footer:not(.footer--layout-minimal) .footer__column > :first-child) {
			grid-row: 2;
		}
	}
	/*
	 * Wide enough for the page's grid: the name and tagline hang in the start rail (three of twelve columns to begin
	 * with), as every headed band's heading does, and the lists begin on the next column line. The lists divide what is
	 * left into at least three equal tracks, so one, two or three lists each start on a column line (the 4th, 7th and
	 * 10th of twelve) and a short colophon keeps its columns rather than stretching one list across the page.
	 */
	@container (min-width: 56rem) {
		.footer__columns {
			--footer-cols: max(2, var(--so-grid-columns));
			--footer-rail: round(max(1, min(var(--footer-cols) - 1, var(--footer-cols) * var(--footer-brand-split) / 12)), 1);
			grid-template-columns: repeat(var(--footer-cols), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.footer__identity {
			grid-column: 1 / span var(--footer-rail);
		}
		.footer__links {
			grid-column: calc(var(--footer-rail) + 1) / -1;
			grid-template-columns: repeat(var(--footer-tracks, 3), minmax(0, 1fr));
			/* The headings' row is only as tall as the tallest heading; the name and tagline's extra height goes to the lists' row. */
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
			margin-block-start: 0;
		}
		.footer__newsletter {
			grid-column: 1 / -1;
		}
	}

	/* The logo is the runtime image's own element, outside this component's scope, so the cap reaches it through :global. */
	:where(.footer__identity) :global(.footer__logo) {
		max-inline-size: min(100%, 10rem);
		max-block-size: 6rem;
		inline-size: auto;
		block-size: auto;
		object-fit: contain;
		object-position: center;
	}
	.footer__name {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 0.64);
		line-height: 1.04;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.footer__tagline {
		max-width: 32ch;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-body-line-height);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}

	/* A column's heading is a kicker over a hairline, so the lists read as a ruled index. */
	.footer__heading {
		padding-block-end: var(--so-space-xs);
		border-block-end: 1px solid var(--so-color-border);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	/* Light on soft ground: the muted ink is still readable there (the pair is checked), the rule a little firmer. */
	:where(.footer--tone-light) .footer__heading {
		border-block-end-color: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}

	/* The icons' 44px targets reach past the text edge, so the glyphs themselves start on it. */
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		margin-inline-start: calc((1.25rem - 44px) / 2);
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		color: inherit;
	}
	:where(.footer__social) :global(svg) {
		width: 1.25rem;
		height: 1.25rem;
	}
	@media (hover: hover) {
		:where(.footer__social) :global(.footer__social-link:where(:hover)) {
			color: var(--so-color-brand);
		}
	}

	/* Links are plain text on a hairline-free list; the page being read is heavier and underlined as well as coloured. */
	:where(.footer__list) :global(.footer__link),
	:where(.footer__legal) :global(.footer__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		padding-block: var(--so-space-2xs);
		color: inherit;
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
		overflow-wrap: anywhere;
	}
	/* Under a mouse the lists close up into a directory; under a finger each link keeps its 44px. */
	@media (min-width: 768px) and (hover: hover) and (pointer: fine) and (not (any-pointer: coarse)) {
		:where(.footer__list) :global(.footer__link) {
			min-block-size: 2rem;
		}
	}
	@media (hover: hover) {
		:where(.footer__list) :global(.footer__link:where(a:hover)),
		:where(.footer__legal) :global(.footer__link:where(a:hover)) {
			text-decoration: underline;
		}
	}
	:where(.footer__list) :global(.footer__link:where([aria-current='page'])),
	:where(.footer__legal) :global(.footer__link:where([aria-current='page'])) {
		font-weight: var(--so-text-eyebrow-weight);
		text-decoration: underline;
		text-decoration-thickness: 2px;
	}

	.footer__newsletter {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
	}

	/* The small print: one hairline row, the copyright first and the policy links after it. */
	.footer__small {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		column-gap: var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--so-color-border);
	}
	.footer__copyright {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
	}

	/* One row: the identity at the start, one list of links beside it, wrapping as it must; the small print close under. */
	.footer__columns:where(.footer--layout-minimal *) {
		row-gap: var(--so-space-md);
	}
	.footer__links:where(.footer--layout-minimal *) {
		margin-block-start: calc(var(--so-space-lg) - var(--so-space-md));
	}
	@container (min-width: 44rem) {
		.footer__columns:where(.footer--layout-minimal *) {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			justify-content: space-between;
			column-gap: var(--so-space-xl);
		}
		.footer__links:where(.footer--layout-minimal *) {
			display: contents;
		}
		:where(.footer--layout-minimal) :is(.footer__newsletter, .footer__small) {
			flex: 1 0 100%;
		}
	}
	:where(.footer--layout-minimal) .footer__list {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
	}
	:where(.footer--layout-minimal) .footer__column {
		grid-column: 1 / -1;
	}
	/* Wide enough for the page's grid, the small print follows it too: the copyright in the rail, the policies on the seam. */
	@container (min-width: 56rem) {
		.footer__small {
			grid-column: 1 / -1;
			display: grid;
			grid-template-columns: subgrid;
		}
		.footer__copyright {
			grid-column: 1 / span var(--footer-rail);
		}
		.footer__legal {
			grid-column: calc(var(--footer-rail) + 1) / -1;
		}
		/* One row keeps the seam as well: the identity in the rail, the one list of links wrapping from the next column. */
		.footer__columns:where(.footer--layout-minimal *) {
			display: grid;
			align-items: center;
			column-gap: var(--so-grid-gutter);
		}
		.footer__links:where(.footer--layout-minimal *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: none;
			align-self: start;
			row-gap: var(--so-space-md);
			margin-block-start: 0;
		}
	}

	/* Clearing the name and the small print should leave neither an empty rail nor a second rule. */
	.footer__links:where(:first-child) {
		grid-column: 1 / -1;
		margin-block-start: 0;
	}
	.footer__newsletter:where(:first-child),
	.footer__small:where(:first-child) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	.footer__legal:where(:only-child),
	.footer__copyright:where(:only-child) {
		grid-column: 1 / -1;
	}
</style>
