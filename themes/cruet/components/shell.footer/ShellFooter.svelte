<script>
	/**
	 * Footer, Cruet's dark band: the site's name, its tagline and social links, then up to four columns of page links, each
	 * under its heading (a link shows in the column its Column names), and the contact details (address, phone, hours) under
	 * theirs, then the copyright and the policy links. The columns hang from the same double rule as the header's masthead
	 * (a heavy line over a hairline), and the small print sits under a dotted one. With One row, every page link is in one
	 * list, in list order, with no column headings or contact details. Centered sets everything on the page's middle line,
	 * the contact details as one line of type; Letterhead gives the contact details the size of a heading beside the name,
	 * with the links in a line under them; Poster sets the name as wide as the page. A Signup form in the Newsletter sign-up slot comes
	 * before the small print. A link to the page being shown is marked as the current page.
	 *
	 * With Show logo, the logo (the footer's own, or else the shared header's, which the editor hands it) stands before
	 * the name, decorative beside it; with Show site name off the name is still there for screen readers.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore). Its Dark tone
	 * (the default) sets the dark ground's own link and button colours (the --so-surface-ink properties).
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Juniper Table',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'Seasonal plates, a long table and a short wine list, cooked in the open kitchen on Juniper Lane.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Find us',
		contact,
		copyright = `© ${new Date().getFullYear()} Juniper Table. All rights reserved.`,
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

	// Keep plain addresses, opening times and page names. An icon on its own needs a destination.
	const namedItems = (items) => Array.isArray(items) ? items.filter((item) => has(item?.label)) : [];
	const details = $derived(namedItems(contact));
	const policies = $derived(namedItems(legal));
	const profiles = $derived(namedItems(social).filter((item) => has(item.icon) && has(item.link)));
	const oneRow = $derived(variant_layout === 'minimal');
	const showHeadings = $derived(!oneRow && has(links));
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
		const items = namedItems(links);
		if (oneRow) return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	const contactShown = $derived(!oneRow && has(contact) && details.length > 0);
	const aboutShown = $derived(logoShown || named || has(tagline) || profiles.length > 0);
	const printShown = $derived(has(copyright) || policies.length > 0);
	// The letters of the name's longest word: scale down to the heading size, then let the name wrap.
	const word = $derived(Math.max(1, ...String(siteName ?? '').split(/\s+/).map((part) => part.length)));
	// The letters of the whole name, which a poster sets across the page on one line where it can.
	const letters = $derived(Math.max(word, String(siteName ?? '').trim().length));
	// How many columns hang beside the name on a wide screen: the link columns and the contact column.
	const count = $derived(columns.length + (contactShown ? 1 : 0));
	const columnsShown = $derived(aboutShown || count > 0);
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore style:--footer-word={word} style:--footer-letters={letters} style:--footer-count={Math.max(count, 1)} style:--footer-tablet-count={Math.max(1, Math.min(count, 3))} hidden={!columnsShown && !slot_newsletter && !printShown}>
	<div class={['footer__inner', so_o?.container]}>
		{#if columnsShown}
			<div class={['footer__columns', so_o?.columns]}>
				{#if aboutShown}
					<div class={['footer__about', so_o?.about, variant_layout === 'letter' && so_o?.letterName]}>
						{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
						{#if named}<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>{/if}
						{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
						{#if profiles.length}
							<ul class={['footer__social', so_o?.social]}>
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
				{#each columns as column (column.key)}
					<nav class="footer__column" aria-label={has(column.heading) ? column.heading : column.name}>
						{#if has(column.heading) && showHeadings}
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
					<div class={['footer__column', 'footer__column--contact', so_o?.contact, variant_layout === 'letter' && so_o?.letterContact]}>
						{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
						<ul class="footer__contact">
							{#each details as item (item.id)}
								<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		{/if}
		{#if slot_newsletter}<div class="footer__newsletter">{@render slot_newsletter()}</div>{/if}
		{#if printShown}
			<div class="footer__print">
				{#if has(copyright)}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
				{#if policies.length}
					<ul class="footer__legal">
						{#each policies as item (item.id)}
							<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</div>
</footer>

<style>
	/*
	 * Each tone paints its ground and the colours drawn on it. The dark tone (the default) is the deep warm brown with ivory
	 * text, so it sets the ink the base stylesheet would otherwise take from a tone class of its own (buttons, links,
	 * focus); the light one is the tan alternate paper with the page's own colours.
	 */
	:where(.footer--tone-default) {
		--footer-ink: var(--so-color-on-inverse);
		--footer-edge: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--footer-label: var(--so-color-accent);
		--footer-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.footer--tone-light) {
		--footer-ink: var(--so-color-text);
		--footer-edge: var(--so-color-border);
		--footer-label: var(--so-color-brand);
		--footer-quiet: var(--so-color-muted);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}

	/* The brand tone is the ground of the look's service bands (the brand colour on a theme without one). */
	:where(.footer--tone-brand) {
		--footer-ink: var(--so-color-on-service, var(--so-color-on-brand));
		--footer-edge: color-mix(in srgb, var(--footer-ink) 45%, transparent);
		--footer-label: var(--footer-ink);
		--footer-quiet: var(--footer-ink);
		--so-surface-ink: var(--so-color-service-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-service-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-color-service, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		background-color: var(--so-color-service, var(--so-color-brand));
		color: var(--footer-ink);
	}

	.footer {
		align-content: center;
		padding-block: var(--so-space-section) var(--so-space-xl);
		overflow-wrap: anywhere;
	}
	.footer__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The double rule the columns hang from: a heavy line over a hairline, as under the header's masthead. */
	.footer__inner:where(:has(> .footer__columns))::before {
		content: '';
		display: block;
		block-size: 6px;
		margin-block-end: var(--so-space-xl);
		border-block-start: 2px solid var(--footer-ink);
		border-block-end: 1px solid var(--footer-edge);
	}

	/* The columns: the name and tagline first, then one column for each list of links and one for the contact details. */
	/* How wide the name's column is beside the others, in tenths of one of them. */
	/* How many of eleven shares the name takes beside the contact details on the letterhead. */
	.footer__columns {
		--footer-brand-weight: 19;
		--footer-letter-split: 5;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	.footer__about {
		container-type: inline-size;
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.footer__column--contact {
		grid-column: 1 / -1;
	}
	/* On a phone link columns go two to a row; the last of an odd number takes the whole row, so its heading's rule runs
	   the full width like the contact column's beneath it. */
	@media (max-width: 767.98px) {
		nav.footer__column:where(:last-of-type:nth-of-type(odd)) {
			grid-column: 1 / -1;
		}
		.footer__columns {
			row-gap: var(--so-space-lg);
		}
	}
	/* The runtime image is its own element, reached from the about column at one class of weight. */
	:where(.footer__about) :global(.footer__logo) {
		width: auto;
		max-width: min(100%, 10rem);
		height: auto;
		max-height: var(--so-space-2xl);
		margin-block-end: var(--so-space-sm);
		object-fit: contain;
	}
	.footer__name {
		max-inline-size: 100%;
		font-family: var(--so-text-display-family);
		font-size: min(var(--so-text-display-size), max(var(--so-text-h3-size), 100cqi / (var(--footer-word) * 0.62)));
		text-wrap: balance;
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	.footer__tagline {
		max-width: min(24em, 100%);
		margin-block-start: var(--so-space-sm);
		color: var(--footer-quiet);
	}
	.footer__social {
		max-inline-size: 100%;
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-sm);
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		inline-size: 44px;
		block-size: 44px;
		/* A control's edge, so it clears 3:1 on the footer's ground where the dividers stay quiet. */
		border: 1px solid color-mix(in srgb, currentColor 62%, transparent);
		border-radius: var(--so-radius-sm);
		color: inherit;
		text-decoration: none;
	}

	/* A column's heading: the label of a printed menu's section, in small capitals over a dotted hairline. */
	.footer__heading {
		padding-block-end: var(--so-space-sm);
		margin-block-end: var(--so-space-sm);
		border-block-end: 1px dotted var(--footer-edge);
		color: var(--footer-label);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.footer__list,
	.footer__contact {
		display: flex;
		flex-direction: column;
	}
	@media (max-width: 767.98px) {
		/* One list alone sets its links two to a row, so a short site map is a few lines and not a screen. */
		:where(nav.footer__column:only-of-type) .footer__list {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}
	.footer__column {
		min-width: 0;
	}
	/* A long site map (eight links or more) stands in two columns, so the footer is never mostly a list. */
	@media (min-width: 1024px) {
		:where(nav.footer__column) > .footer__list:where(:has(> :nth-child(8))) {
			display: block;
			columns: 10rem 2;
			column-gap: var(--so-space-lg);
		}
	}
	.footer__list > :where(li),
	.footer__contact > :where(li),
	.footer__legal > :where(li) {
		min-inline-size: 0;
		max-inline-size: 100%;
		break-inside: avoid;
	}
	:where(.footer__column, .footer__legal) :global(.footer__link:where([aria-current='page'])) {
		text-decoration: underline;
		text-underline-offset: 0.22em;
	}
	/* Each link is a 44 px row; the contact details read as plain lines (a detail without a destination is text). */
	:where(.footer__column, .footer__legal) :global(.footer__link) {
		outline-offset: var(--so-space-2xs);
		max-inline-size: 100%;
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		/* Room above and below a title long enough to wrap; a one-line link is still centred in its 44 px. */
		padding-block: var(--so-space-2xs);
		color: inherit;
	}
	/* Where and when, with the weight a menu's back page gives them: the display face, a size up from the links. */
	:where(.footer__contact) :global(.footer__link) {
		text-wrap: balance;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-display-weight);
		min-height: 0;
		padding-block: var(--so-space-2xs);
	}
	:where(.footer__contact) :global(a.footer__link) {
		min-height: 44px;
	}

	/* The small print: the copyright and the policy links on one row, under a dotted hairline. */
	.footer__newsletter {
		margin-block-start: var(--so-space-2xl);
	}
	.footer__print {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 var(--so-space-lg);
		margin-block-start: var(--so-space-2xl);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted var(--footer-edge);
	}
	@media (max-width: 767.98px) {
		.footer__print {
			margin-block-start: var(--so-space-lg);
		}
	}
	.footer__print:where(:first-child),
	.footer__newsletter:where(:first-child) {
		margin-block-start: 0;
		border-block-start: 0;
		padding-block-start: 0;
	}
	.footer__copyright {
		color: var(--footer-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		color: var(--footer-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* One row: the name and tagline at the start, every link in one wrapping list beside them. */
	:where(.footer--layout-minimal) .footer__columns {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--so-space-lg) var(--so-space-2xl);
	}
	:where(.footer--layout-minimal) .footer__about {
		flex: 0 1 22rem;
	}
	:where(.footer--layout-minimal) .footer__column {
		flex: 1 1 24rem;
	}
	:where(.footer--layout-minimal) .footer__list {
		flex-flow: row wrap;
		column-gap: var(--so-space-lg);
	}
	@media (min-width: 1024px) {
		:where(.footer--layout-minimal) .footer__list {
			justify-content: flex-end;
		}
	}

	@media (hover: hover) {
		:where(.footer__column, .footer__legal) :global(a.footer__link:where(:hover)) {
			color: var(--so-color-accent);
		}
		:where(.footer--tone-light .footer__column, .footer--tone-light .footer__legal) :global(a.footer__link:where(:hover)) {
			color: var(--so-color-brand);
		}
		:where(.footer--tone-brand .footer__column, .footer--tone-brand .footer__legal) :global(a.footer__link:where(:hover)) {
			color: inherit;
			text-decoration: underline;
			text-underline-offset: 0.22em;
		}
		:where(.footer__social) :global(.footer__social-link:where(:hover)) {
			border-color: currentColor;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.footer__column, .footer__legal) :global(.footer__link),
		:where(.footer__social) :global(.footer__social-link) {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	/* Tablet: the about block across the top, then one track per column (three at most), so none stands empty. */
	@media (min-width: 768px) {
		.footer__columns {
			grid-template-columns: repeat(var(--footer-tablet-count, 3), minmax(0, 1fr));
		}
		.footer__column--contact {
			grid-column: auto;
		}
	}
	@media (min-width: 1024px) {
		.footer__columns {
			--footer-brand: calc((100% - var(--footer-count) * var(--so-grid-gutter)) * var(--footer-brand-weight) / (var(--footer-brand-weight) + 10 * var(--footer-count) + 5));
			grid-template-columns: var(--footer-brand) repeat(calc(var(--footer-count) - 1), minmax(0, 1fr)) minmax(0, 1.5fr);
			gap: var(--so-space-xl);
			column-gap: var(--so-grid-gutter);
		}
		/* CSS clamps repeat(0, …) to a single track. A lone column gets all the space beside the name. */
		:where(.footer--layout-default) .footer__columns:where(:has(> .footer__about + :last-child)) {
			grid-template-columns: var(--footer-brand) minmax(0, 1fr);
		}
		:where(.footer--layout-default) .footer__columns:where(:not(:has(> .footer__about))) {
			grid-template-columns: repeat(var(--footer-count), minmax(0, 1fr));
		}
		:where(.footer--layout-default) .footer__columns:where(:has(> .footer__about:only-child)) {
			grid-template-columns: minmax(0, 1fr);
		}
		.footer__about {
			grid-column: auto;
		}
		:where(.footer--layout-minimal) .footer__columns {
			display: flex;
		}
	}

	/* Centered: the sign over the door. The name, then where and when as one line of type, then the links in a line. */
	:where(.footer--layout-centered) .footer__columns {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-lg);
		text-align: center;
	}
	:where(.footer--layout-centered) .footer__about {
		align-self: stretch;
		align-items: center;
	}
	:where(.footer--layout-centered) .footer__tagline {
		text-wrap: balance;
	}
	:where(.footer--layout-centered) .footer__column--contact {
		order: 1;
	}
	:where(.footer--layout-centered) nav.footer__column {
		order: 2;
	}
	:where(.footer--layout-centered) .footer__heading {
		border-block-end: 0;
		margin-block-end: 0;
	}
	:where(.footer--layout-centered) :is(.footer__list, .footer__contact) {
		display: flex;
		flex-flow: row wrap;
		justify-content: center;
		gap: 0 var(--so-space-xl);
	}
	:where(.footer--layout-centered) .footer__contact > :where(li) {
		display: flex;
		align-items: center;
	}
	:where(.footer--layout-centered) .footer__print {
		justify-content: center;
		text-align: center;
	}

	/* Letterhead: who we are at the start and how to reach us beside it at a heading's size, as on headed paper; the links
	   run in a line under both. */
	:where(.footer--layout-letter) .footer__inner::before {
		content: none;
	}
	:where(.footer--layout-letter) .footer__columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-2xl);
	}
	:where(.footer--layout-letter) .footer__name {
		font-size: min(var(--so-text-h1-size), max(var(--so-text-h3-size), 100cqi / (var(--footer-word) * 0.62)));
		line-height: var(--so-text-h1-line-height);
	}
	:where(.footer--layout-letter) :is(.footer__column, .footer__about) {
		grid-column: 1 / -1;
	}
	:where(.footer--layout-letter) .footer__column--contact {
		order: 1;
	}
	:where(.footer--layout-letter) nav.footer__column {
		order: 2;
	}
	:where(.footer--layout-letter .footer__contact) :global(.footer__link) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
	}
	:where(.footer--layout-letter .footer__contact) > li {
		border-block-end: 1px solid var(--footer-edge);
		padding-block: var(--so-space-2xs);
	}
	.footer__heading:where(.footer--layout-letter .footer__column--contact *) {
		border-block-end: 1px solid var(--footer-edge);
		margin-block-end: 0;
	}
	:where(.footer--layout-letter nav.footer__column) .footer__list {
		display: flex;
		flex-flow: row wrap;
		gap: 0 var(--so-space-xl);
	}
	:where(.footer--layout-letter nav.footer__column) .footer__heading {
		border-block-end: 0;
		margin-block-end: 0;
		padding-block-end: 0;
	}
	@media (min-width: 1024px) {
		:where(.footer--layout-letter) .footer__columns:where(:has(> .footer__about):has(> .footer__column--contact)) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--footer-letter-split) / 11) minmax(0, 1fr);
		}
		:where(.footer--layout-letter) :is(.footer__about, .footer__column--contact) {
			grid-column: auto;
		}
	}

	/* Poster: the name as wide as the page lets it be, and everything else in a line under a heavy rule. */
	.footer:where(.footer--layout-poster) {
		padding-block: var(--so-space-xl) var(--so-space-lg);
		/* Its own edge: in some looks the band above it is the same colour. */
		border-block-start: 4px solid currentColor;
	}
	:where(.footer--layout-poster) .footer__inner::before {
		content: none;
	}
	:where(.footer--layout-poster) .footer__columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg) var(--so-space-2xl);
	}
	:where(.footer--layout-poster) :is(.footer__about, .footer__column) {
		grid-column: 1 / -1;
	}
	:where(.footer--layout-poster) .footer__about {
		padding-block-end: var(--so-space-lg);
		border-block-end: 4px solid currentColor;
	}
	:where(.footer--layout-poster) .footer__name {
		font-size: min(calc(var(--so-text-display-size) * 2.75), max(var(--so-text-h3-size), 100cqi / (var(--footer-word) * 0.62)), max(var(--so-text-display-size), 100cqi / (var(--footer-letters) * 0.53)));
		line-height: var(--so-text-display-line-height);
	}
	:where(.footer--layout-poster) .footer__tagline {
		max-width: 100%;
		font-size: var(--so-text-lead-size);
	}
	:where(.footer--layout-poster) .footer__heading {
		border-block-end: 0;
		margin-block-end: 0;
	}
	@media (min-width: 768px) {
		:where(.footer--layout-poster) .footer__columns {
			grid-template-columns: repeat(var(--footer-tablet-count), minmax(0, 1fr));
		}
		:where(.footer--layout-poster) .footer__column {
			grid-column: auto;
		}
		:where(.footer--layout-poster nav.footer__column:only-of-type) .footer__list {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}
	:where(.footer--layout-poster) .footer__print:where(:not(:first-child)) {
		margin-block-start: var(--so-space-lg);
	}
</style>
