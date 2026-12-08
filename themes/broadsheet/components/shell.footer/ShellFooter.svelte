<script>
	/**
	 * Footer, Broadsheet's colophon: the publication's name, its tagline and social links in the first column, then up
	 * to four columns of page links, each under its heading (a link shows in the column its Column names), and the
	 * contact details under theirs, the columns parted by vertical rules as a newspaper's are; then the copyright and the
	 * policy links in a last row of small print. With One row, the name, every page link in one line, and the small
	 * print. A link to the page being shown is marked as the current page.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
	 *
	 * Its Dark tone (the default) is the page's one ink band: the base stylesheet gives the default tone the light
	 * ground's link and button colours, so the footer sets the dark ground's itself (the --so-surface-ink properties).
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'The Lantern Review',
		tagline = 'A quarterly of essays on work, place and public life.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact,
		copyright = `© ${new Date().getFullYear()} The Lantern Review. All rights reserved.`,
		legal = [],
		social = [],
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
	// A link has to have words to be named, so one whose label is blank is left out, and a group left empty goes too.
	const contactShown = $derived((Array.isArray(contact) ? contact : []).filter((item) => has(item?.label)));
	const legalShown = $derived((Array.isArray(legal) ? legal : []).filter((item) => has(item?.label)));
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
		// A link has to have words to be named, so one whose label is blank is left out.
		const items = (Array.isArray(links) ? links : []).filter((item) => has(item?.label));
		if (oneRow) return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class="footer__inner">
		<div class="footer__masthead">
			<p data-so-text={so_text?.('siteName')} class={['footer__name', so_o?.brand]}>{siteName}</p>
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
		{#if contactShown.length && !oneRow}
			<div class="footer__column footer__column--contact">
				{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
				<ul class="footer__list">
					{#each contactShown as item (item.id)}
						<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
					{/each}
				</ul>
			</div>
		{/if}
	</div>
	<div class="footer__imprint">
			<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>
			{#if legalShown.length}
				<ul class="footer__legal">
					{#each legalShown as item (item.id)}
						<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
					{/each}
				</ul>
			{/if}
	</div>
</footer>

<style>
	/*
	 * Each tone paints its ground. Dark (the default) is ink, with the dark ground's link and button colours, which the
	 * base stylesheet gives only to section tones; Light is the alternate paper. --footer-ground is the ground the
	 * quieter text is mixed towards.
	 */
	.footer {
		--footer-ground: var(--so-color-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		padding-block: var(--so-space-2xl) var(--so-space-xl);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.footer:where(.footer--tone-light) {
		--footer-ground: var(--so-color-surface-alt);
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}

	.footer__inner {
		--footer-rule: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		display: grid;
		gap: var(--so-space-xl) var(--so-space-lg);
		grid-template-columns: repeat(2, minmax(0, 1fr));
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The publication's name, its tagline and its social marks lead the colophon. */
	.footer__masthead {
		grid-column: 1 / -1;
		display: grid;
		align-content: start;
		gap: var(--so-space-sm);
	}
	.footer__name {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		overflow-wrap: anywhere;
	}
	.footer__tagline {
		margin: 0;
		max-width: 30ch;
		color: color-mix(in srgb, currentColor 80%, var(--footer-ground));
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-style: italic;
		line-height: var(--so-text-body-line-height);
	}
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs);
		margin: var(--so-space-xs) 0 0;
		margin-inline-start: calc(-1 * var(--so-space-sm));
		padding: 0;
		list-style: none;
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		color: inherit;
	}

	/* A column of links under its heading in tracked capitals. */
	.footer__column {
		min-width: 0;
	}
	.footer__heading {
		margin: 0 0 var(--so-space-sm);
		color: color-mix(in srgb, currentColor 80%, var(--footer-ground));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.footer__list {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.footer__list) :global(.footer__link) {
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		color: inherit;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	:where(.footer__inner) :global(.footer__link:where([aria-current='page'])) {
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.3em;
	}

	/* The small print: the copyright, then the policies, in the label face, quieter than the columns. */
	.footer__imprint {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-lg);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin: var(--so-space-xl) auto 0;
		padding-inline: var(--so-container-gutter);
		color: color-mix(in srgb, currentColor 80%, var(--footer-ground));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.footer__copyright {
		margin: 0;
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.footer__legal) :global(.footer__link) {
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}

	/* Phone: link columns pair up under the name; the contact details take a whole row, and so does a link column left
	 * alone in its row, at the end or before the contact details. */
	@media (max-width: 767.98px) {
		.footer__column:where(:nth-child(even):last-child, :nth-child(even):has(+ .footer__column--contact), .footer__column--contact) {
			grid-column: 1 / -1;
		}
	}

	/* Tablet: up to two groups sit in one row beside the name; three or more go under it, three to a row. A rule
	 * parts a column from the one before it in its row, never from nothing. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		/* The end column a little wider: it is where the contact details go, and an address of 25 characters should keep
		   to one line rather than break inside a word. */
		.footer__inner {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.3fr);
		}
		.footer__column {
			padding-inline-start: var(--so-space-lg);
			border-inline-start: var(--footer-rule);
		}
		.footer__column:where(:nth-child(3n + 2)) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.footer__inner:where(:not(:has(> :nth-child(4)))) {
			grid-template-columns: minmax(0, 1.4fr) repeat(2, minmax(0, 1fr));
		}
		.footer__inner:where(:not(:has(> :nth-child(3)))) {
			grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
		}
		.footer__inner:where(:not(:has(> :nth-child(2)))) {
			grid-template-columns: minmax(0, 1fr);
		}
		.footer__masthead:where(.footer__inner:not(:has(> :nth-child(4))) > *) {
			grid-column: auto;
		}
		.footer__column:where(.footer__inner:not(:has(> :nth-child(4))) > *) {
			padding-inline-start: var(--so-space-lg);
			border-inline-start: var(--footer-rule);
		}
	}
	@media (min-width: 768px) {
		.footer__name {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			font-weight: var(--so-text-h2-weight);
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
		}
	}

	/* Desktop: one row of columns, the name's column wider, every column after it parted by a rule. */
	@media (min-width: 1024px) {
		.footer__inner {
			grid-template-columns: minmax(0, 1.4fr);
			grid-auto-columns: minmax(auto, 1fr);
			column-gap: var(--so-space-md);
			grid-auto-flow: column;
		}
		.footer__masthead,
		.footer__column {
			grid-row: 1;
			grid-column: auto;
		}
		.footer__column {
			padding-inline-start: var(--so-space-lg);
			border-inline-start: var(--footer-rule);
		}
		:where(.footer__list) :global(.footer__link) {
			overflow-wrap: break-word;
		}
		/* With four groups or more the name's column is narrow, so the name balances its lines. */
		.footer__name:where(.footer__inner:has(> :nth-child(5)) *) {
			text-wrap: balance;
		}
	}

	/* One row: the name, then every link on one line, then the small print. */
	.footer__inner:where(.footer--layout-minimal *) {
		grid-template-columns: none;
		grid-auto-flow: row;
	}
	.footer__masthead:where(.footer--layout-minimal *) {
		grid-row: auto;
		grid-column: auto;
	}
	.footer__column:where(.footer--layout-minimal *) {
		grid-row: auto;
		grid-column: auto;
		padding-inline-start: 0;
		border-inline-start: 0;
	}
	.footer__list:where(.footer--layout-minimal *) {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
	}
</style>
