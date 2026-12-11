<script>
	/**
	 * Footer, a colophon: the site's name, its tagline and social links, then up to four columns of page links, each
	 * under its heading (a link shows in the column its Column names), and the contact details under theirs, then the
	 * copyright and the policy links in one small-print row. With One row, every page link is in one list, in list
	 * order, with no column headings or contact details. A Signup form in the Newsletter sign-up slot comes before the
	 * small print. A link to the page being shown is marked as the current page.
	 *
	 * The strong move: the footer hangs from the masthead's own strong rule. It is a colophon, not a sitemap: square,
	 * ruled, in the page's colours, with the name first, the topic, publication and contact lists beside it, and the
	 * small print on one hairline row. Nothing in it is decorated.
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
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	// Route IDs ("/about") do not depend on the base path the site is published under.
	const current = $derived(page.route.id);
	/** Whether a link goes to the page being shown. */
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && (link.href.length > 1 && link.href.endsWith('/') ? link.href.slice(0, -1) : link.href) === current;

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
		const items = Array.isArray(links) ? links : [];
		if (oneRow) return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
	// How many link columns the grid has: its columns of links, and the contact details when they show.
	const contactShown = $derived(has(contact) && !oneRow);
	const count = $derived(columns.length + (contactShown ? 1 : 0));
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		<div class={['footer__columns', so_o?.columns]} style={count ? `--footer-columns: ${count}` : undefined}>
			<div class="footer__identity">
				{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
				<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && named && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
				{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class="footer__tagline">{tagline}</p>{/if}
				{#if has(social)}
					<ul class="footer__social">
						{#each social as item (item.id)}
							{#if has(item.link)}
								<li>
									<SoLink link={item.link} card="span" class="footer__social-link" aria-label={has(item.label) ? item.label : undefined}>
										<SoIcon name={item.icon} />
									</SoLink>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
			</div>
			{#each columns as column (column.key)}
				<nav class="footer__column" aria-label={has(column.heading) ? column.heading : column.name}>
					{#if has(column.heading) && !oneRow}
						{#if column.key === '1'}<h2 data-so-text={so_text?.('linksHeading')} class="footer__heading">{linksHeading}</h2>
						{:else if column.key === '2'}<h2 data-so-text={so_text?.('links2Heading')} class="footer__heading">{links2Heading}</h2>
						{:else if column.key === '3'}<h2 data-so-text={so_text?.('links3Heading')} class="footer__heading">{links3Heading}</h2>
						{:else}<h2 data-so-text={so_text?.('links4Heading')} class="footer__heading">{links4Heading}</h2>{/if}
					{/if}
					<ul class="footer__list">
						{#each column.items as item (item.id)}
							<li><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				</nav>
			{/each}
			{#if contactShown}
				<div class="footer__column footer__column--contact">
					{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
					<ul class="footer__list footer__contact">
						{#each contact as item (item.id)}
							<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>
		{#if slot_newsletter}<div class="footer__newsletter">{@render slot_newsletter()}</div>{/if}
		<div class="footer__small">
			<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>
			{#if has(legal)}
				<ul class="footer__legal">
					{#each legal as item (item.id)}
						<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</footer>

<style>
	/* Both tones are light and sit on the page's own ground or the soft one; the strong rule above them is the masthead's. */
	.footer {
		padding-block: var(--so-space-xl) var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
		border-block-start: var(--so-border-strong);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.footer:where(.footer--tone-light) {
		background-color: var(--so-color-surface-alt);
	}

	.footer__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The colophon grid: the name and tagline first, then a column for each list. */
	.footer__columns {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-lg) var(--so-space-lg);
	}
	.footer__identity {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xs);
		grid-column: 1 / -1;
		min-width: 0;
	}
	.footer__column {
		min-width: 0;
	}
	.footer__column--contact {
		grid-column: 1 / -1;
	}
	@media (min-width: 768px) {
		.footer__columns {
			grid-template-columns: repeat(var(--footer-columns, 3), minmax(0, 1fr));
		}
		.footer__identity {
			grid-column: 1 / -1;
		}
		.footer__column--contact {
			grid-column: auto;
		}
	}
	@media (min-width: 1024px) {
		.footer__columns {
			grid-template-columns: minmax(0, 1.5fr) repeat(var(--footer-columns, 3), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.footer__identity {
			grid-column: auto;
			padding-inline-end: var(--so-space-lg);
		}
	}

	.footer__logo {
		max-width: 160px;
		height: auto;
	}
	.footer__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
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
		color: var(--so-color-muted);
		overflow-wrap: anywhere;
	}
	/* Light on soft ground: the muted ink is still readable there (the pair is checked), the rule a little firmer. */
	:where(.footer--tone-light) .footer__heading {
		border-block-end-color: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}

	.footer__social {
		display: flex;
		flex-wrap: wrap;
		margin-inline-start: calc(-1 * var(--so-space-xs));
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
		:where(.footer__social) :global(.footer__social-link):where(:hover) {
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
		color: inherit;
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
		overflow-wrap: anywhere;
	}
	/* A fine pointer needs less room than a fingertip: the rows tighten where there is a mouse. */
	@media (min-width: 768px) and (pointer: fine) {
		:where(.footer__list) :global(.footer__link),
		:where(.footer__legal) :global(.footer__link) {
			min-block-size: 2rem;
		}
	}
	@media (hover: hover) {
		:where(.footer__list) :global(.footer__link):where(:hover),
		:where(.footer__legal) :global(.footer__link):where(:hover) {
			text-decoration: underline;
		}
	}
	:where(.footer__list) :global(.footer__link):where([aria-current='page']),
	:where(.footer__legal) :global(.footer__link):where([aria-current='page']) {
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
		padding-block-start: var(--so-space-sm);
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

	/* One row: the identity at the start, one list of links beside it, wrapping as it must. */
	@media (min-width: 768px) {
		.footer__columns:where(.footer--layout-minimal *) {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			justify-content: space-between;
			gap: var(--so-space-md) var(--so-space-xl);
		}
	}
	:where(.footer--layout-minimal) .footer__inner {
		gap: var(--so-space-md);
	}
	:where(.footer--layout-minimal) .footer__list {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
	}
	:where(.footer--layout-minimal) .footer__column {
		grid-column: 1 / -1;
	}
</style>
