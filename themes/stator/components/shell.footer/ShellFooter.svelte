<script>
	/**
	 * Footer, plain: the site's name, its tagline and social links, then up to four columns of page links, each under
	 * its heading (a link shows in the column its Column names), and the contact details under theirs, then the
	 * copyright and the policy links. With One row, every page link is in one list, in list order, with no column
	 * headings or contact details. A Signup form in the Newsletter sign-up slot comes before the small print. A link to
	 * the page being shown is marked as the current page. It keeps the contract
	 * and carries no design: redesign it in the theme's own language.
	 *
	 * With Show logo, the logo (the footer's own, or else the shared header's, which the editor hands it) stands before
	 * the name, decorative beside it; with Show site name off the name is still there for screen readers.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
	 *
	 * Standard (the default) and Soft sit on light grounds; Dark paints its own ground and sets the colours drawn on it
	 * (the --so-surface-ink properties), which the base stylesheet leaves to the component for a tone it doesn't name.
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Taskline',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'Plan, assign and review work in one place.',
		linksHeading = 'Product',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact,
		copyright = `© ${new Date().getFullYear()} Taskline. All rights reserved.`,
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
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		<div class={['footer__columns', so_o?.columns]}>
			<div class={['footer__brand', so_o?.brandGroup]}>
				{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />
				{:else if named && showSiteName}<span class="footer__mark" aria-hidden="true">{Array.from(String(siteName).trim())[0]}</span>{/if}
				<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && named && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
				{#if has(tagline)}<div class="footer__tagline-cell"><p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p></div>{/if}
				{#if has(social)}
					<ul class={['footer__social', so_o?.social]}>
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
					<ul class={['footer__list', so_o?.linkList]}>
						{#each column.items as item (item.id)}
							<li><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				</nav>
			{/each}
			{#if has(contact) && !oneRow}
				<div class="footer__column footer__column--contact">
					{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
					<ul class={['footer__list', 'footer__contact', so_o?.linkList]}>
						{#each contact as item (item.id)}
							<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>
		{#if slot_newsletter}<div class={['footer__newsletter', so_o?.newsletter]}>{@render slot_newsletter()}</div>{/if}
		<div class="footer__base">
			<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>
			{#if has(legal)}
				<ul class={['footer__legal', so_o?.legal]}>
					{#each legal as item (item.id)}
						<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</footer>

<style>
	/* design-lint-allow-component spacing-budget: a footer hangs brand, up to five columns, a form and the small print, each its own group */
	/*
	 * Stator's footer: the columns hang from one strong rule, the brand takes the widest column, and a mono small-print
	 * row closes the page above a hairline. Standard sits on the page's ground, Soft on the alternate ground, Dark on
	 * the dark one (which sets the colours drawn on it, as the base stylesheet does for the tones it names).
	 */
	:where(.footer) {
		--footer-ground: var(--so-color-background);
		--footer-ink: var(--so-color-text);
		--footer-line: var(--so-color-border);
		--footer-rule: var(--so-color-text);
		/* The headings and small print: the theme's muted ink, which its contrast pairs hold on both light grounds. */
		--footer-quiet: var(--so-color-muted);
	}
	:where(.footer--tone-light) {
		--footer-ground: var(--so-color-surface-alt);
	}
	:where(.footer--tone-dark) {
		--footer-ground: var(--so-color-inverse);
		--footer-ink: var(--so-color-on-inverse);
		--footer-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--footer-rule: var(--so-color-on-inverse);
		--footer-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}
	.footer {
		align-content: center;
		background: var(--footer-ground);
		color: var(--footer-ink);
		border-block-start: 1px solid var(--footer-rule);
		padding-block: var(--so-space-2xl) var(--so-space-xl);
	}
	.footer__inner {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The columns: the brand, then each list. Two to a row on a phone, one row from tablet. */
	.footer__columns {
		--footer-brand-width: 100;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	.footer__brand {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
	}
	/* The mark stands before the name on one line, as in the header. */
	.footer__brand:where(:has(.footer__mark)) {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		align-content: start;
		gap: var(--so-space-sm);
	}
	.footer__brand:where(:has(.footer__mark)) > :where(:not(.footer__mark, .footer__name)) {
		grid-column: 1 / -1;
	}
	.footer__mark {
		display: grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: var(--so-radius-sm);
		background: var(--so-surface-ink, var(--so-color-brand));
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		font-size: var(--so-text-small-size);
		line-height: 1;
		font-weight: var(--so-text-h3-weight);
		text-transform: uppercase;
	}
	:where(.footer__brand) :global(.footer__logo) {
		width: auto;
		height: 2rem;
		max-width: 12rem;
		object-fit: contain;
	}
	.footer__name {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.footer__tagline-cell { display: contents; }
	:where(.footer__brand:has(.footer__mark)) .footer__tagline-cell { display: flow-root; }
	.footer__tagline {
		max-width: 30ch;
		color: color-mix(in srgb, currentColor 72%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin: var(--so-space-xs) 0 0;
		padding: 0;
		list-style: none;
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 1px solid var(--footer-line);
		border-radius: var(--so-radius-sm);
		color: color-mix(in srgb, currentColor 72%, transparent);
		text-decoration: none;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		:where(.footer__social) :global(.footer__social-link:where(:hover)) {
			border-color: color-mix(in srgb, currentColor 40%, transparent);
			color: var(--footer-ink);
		}
	}

	/* A column: a mono heading over a plain list of links. */
	.footer__column {
		min-width: 0;
	}
	.footer__heading {
		margin: 0 0 var(--so-space-md);
		color: var(--footer-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.footer__list,
	.footer__legal {
		display: grid;
		gap: 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.footer__column, .footer__base) :global(.footer__link) {
		display: flex;
		align-items: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		color: color-mix(in srgb, currentColor 78%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-decoration: none;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		/* design-lint-allow selector-weight: has to outweigh the base stylesheet's .so-plain-link:hover underline */
		:where(.footer__column, .footer__base) :global(.footer__link.so-plain-link:hover) {
			color: var(--footer-ink);
			text-decoration: none;
		}
	}
	:where(.footer__column, .footer__base) :global(.footer__link:where([aria-current='page'])) {
		color: var(--footer-ink);
		font-weight: var(--so-text-button-weight);
	}

	/* A sign-up form: the row between the columns and the small print. */
	.footer__newsletter {
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid var(--footer-line);
	}

	/* The small print: a mono row above a hairline, the copyright first and the policy links after it. */
	.footer__base {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-lg);
		margin-block-start: var(--so-space-2xl);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--footer-line);
		color: var(--footer-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
	}
	:where(.footer__base) :global(.footer__link) {
		font-family: inherit;
		color: inherit;
	}

	/* One row: the brand, then every link in one line. */
	:where(.footer--layout-minimal) .footer__columns {
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.footer--layout-minimal) .footer__list {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
	}
	:where(.footer--layout-minimal) .footer__brand {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-sm);
	}
	:where(.footer--layout-minimal) .footer__tagline {
		flex-basis: 100%;
	}

	/* The contact column spans a phone's two columns, and two of a tablet's four, so an address is not broken across
	   lines. From desktop the columns share the row, and none is narrower than its longest word, so an email address stays
	   whole; only one longer than 20rem breaks. */
	:where(.footer__column--contact) {
		grid-column: 1 / -1;
	}
	@media (min-width: 768px) {
		:where(.footer__column--contact) {
			grid-column: span 2;
		}
		.footer__columns {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.footer__column, .footer__base) :global(.footer__link) {
			min-height: 2rem;
		}
		:where(.footer__social) :global(.footer__social-link) {
			width: 2.5rem;
			height: 2.5rem;
		}
	}
	@media (min-width: 1024px) {
		.footer {
			padding-block: var(--so-space-3xl) var(--so-space-xl);
		}
		.footer__columns {
			grid-template-columns: minmax(calc(16rem * var(--footer-brand-width) / 100), calc(22rem * var(--footer-brand-width) / 100));
			grid-auto-flow: column;
			grid-auto-columns: minmax(min-content, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.footer__brand {
			grid-column: auto;
			padding-inline-end: var(--so-space-xl);
		}
		:where(.footer__column--contact) {
			grid-column: auto;
		}
		:where(.footer__columns) li {
			max-width: 20rem;
			overflow-wrap: break-word;
		}
		:where(.footer--layout-minimal) .footer__columns {
			grid-template-columns: minmax(0, calc(max(16rem, (100% - var(--so-grid-gutter)) / 3) * var(--footer-brand-width) / 100)) minmax(0, 1fr);
			grid-auto-flow: row;
			grid-auto-columns: auto;
			align-items: start;
		}
		:where(.footer--layout-minimal) .footer__list {
			justify-content: flex-end;
		}
	}
</style>
