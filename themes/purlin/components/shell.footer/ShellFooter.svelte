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
	 * Its Dark tone (the default) sits on the page's ground until the theme paints it: the base stylesheet gives the
	 * default tone the light ground's link and button colours, so a footer that paints it dark also sets the dark
	 * ground's (the --so-surface-ink properties), as Foundation's does.
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Site name',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'A line about what this site is for.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact,
		copyright = `© ${new Date().getFullYear()} Site name. All rights reserved.`,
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
			{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
			<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && named && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
			{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class="footer__tagline">{tagline}</p>{/if}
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
			{#if has(contact) && !oneRow}
				<div class="footer__contact-col">
				{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
				<ul class="footer__contact">
					{#each contact as item (item.id)}
						<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
					{/each}
				</ul>
				</div>
			{/if}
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
		</div>
		{@render slot_newsletter?.()}
		<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>
		{#if has(legal)}
			<ul class={['footer__legal', so_o?.legal]}>
				{#each legal as item (item.id)}
					<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
				{/each}
			</ul>
		{/if}
	</div>
</footer>

<style>
	/*
	 * Purlin's footer: practical information first. The business's name as large as a section heading and what it
	 * does at the start, then how to reach it, the phone number as loud as it is in the header, then the links in
	 * columns, a hairline, and the small print. The default tone is the dark ground; the light tone is the soft chalk ground.
	 */
	.footer {
		align-content: center;
		padding-block: var(--so-space-section) var(--so-space-lg);
	}
	:where(.footer--tone-default) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.footer--tone-light) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.footer__inner {
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.footer__columns {
		--footer-brand-share: 12;
		display: grid;
		gap: var(--so-space-xl) var(--so-space-lg);
		grid-template-columns: 1fr;
		align-items: start;
	}
	:global(.footer__logo) { width: auto; max-width: 11rem; height: 2.5rem; object-fit: contain; object-position: start; }
	.footer__name {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-display-weight);
		line-height: 1;
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.footer__tagline { max-width: 26em; color: color-mix(in srgb, currentColor 78%, transparent); text-wrap: pretty; }
	:where(.footer--tone-light) .footer__tagline { color: var(--so-color-muted); }
	.footer__social { display: flex; flex-wrap: wrap; gap: var(--so-space-xs); }
	:global(.footer__social-link) { display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: var(--so-radius-md); color: inherit; }
	.footer__heading {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-accent);
	}
	:where(.footer--tone-light) .footer__heading { color: var(--so-color-brand); }
	.footer__list, .footer__contact { display: grid; gap: 0; }
	:global(.footer__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	/* The phone number is the footer's loudest line, as it is the header's. */
	:where(.footer__contact) :global(.footer__link:where([href^='tel:'])) {
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h3-size) * 1.3);
		font-weight: var(--so-text-display-weight);
		font-stretch: var(--so-container-label-lettering, normal);
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
		color: var(--so-color-accent);
	}
	:where(.footer--tone-light .footer__contact) :global(.footer__link:where([href^='tel:'])) { color: var(--so-color-brand); }
	/* A contact row holds its own 44px whether it is a link or plain text (an address, the hours), so the rows keep
	   one rhythm; a short link (a two-letter state, a short email) is never a target narrower than 44px. */
	:where(.footer__contact) > li { display: flex; align-items: center; min-height: 44px; }
	/* A link that wraps to two lines keeps air above and below it, so it never runs into the next row. */
	:where(.footer__contact, .footer__list, .footer__legal) :global(.footer__link) { min-height: 44px; min-width: 44px; padding-block: var(--so-space-2xs); }
	@media (hover: hover) { :global(.footer__link):where(:hover) { text-decoration: underline; text-underline-offset: 3px; } }
	.footer__copyright { font-size: var(--so-text-small-size); color: color-mix(in srgb, currentColor 72%, transparent); padding-block-start: var(--so-space-lg); border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent); }
	:where(.footer--tone-light) .footer__copyright { color: var(--so-color-muted); }
	.footer__legal { display: flex; flex-wrap: wrap; gap: 0 var(--so-space-lg); font-size: var(--so-text-small-size); }

	.footer__brand { display: grid; gap: var(--so-space-md); align-content: start; max-width: 26em; }
	.footer__brand > * { margin-block: 0; }
	/* On a phone the link groups pair up two to a row (their labels are short); the brand and the contact rows, whose
	   lines are long, keep the full width. */
	@media (min-width: 360px) and (max-width: 639.98px) {
		.footer__columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.footer__brand, .footer__contact-col { grid-column: 1 / -1; }
		/* A single group of links has no partner: it takes the row. */
		.footer__column:where(:only-of-type) { grid-column: 1 / -1; }
		/* Its links run two to a row across it, so the footer stays short. */
		.footer__list:where(.footer__column:only-of-type > *) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-lg); }
	}
	@media (min-width: 640px) {
		.footer__columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.footer__brand { grid-column: 1 / -1; }
	}
	@media (min-width: 1024px) {
		/* The brand's track is a multiple of each of the others: 12 is 1.2 of one. */
		.footer__columns {
			--footer-others: 1;
			grid-template-columns: calc((100% - var(--footer-others) * var(--so-space-lg)) * var(--footer-brand-share) / (var(--footer-brand-share) + 10 * var(--footer-others))) repeat(var(--footer-others), minmax(0, 1fr));
		}
		.footer__columns:where(:has(> :nth-child(3))) { --footer-others: 2; }
		.footer__columns:where(:has(> :nth-child(4))) { --footer-others: 3; }
		.footer__brand { grid-column: auto; }
		/* Five columns or more: the brand takes its own row above them, so it is never squeezed and the groups and the
		   contact column share the next row at widths that keep an address or an email on one line. */
		.footer__columns:where(:has(> :nth-child(5))) { grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr)); }
		:where(.footer__columns:has(> :nth-child(5))) > .footer__brand { grid-column: 1 / -1; }
	}
	:where(.footer--layout-minimal) .footer__columns { grid-template-columns: 1fr; }
	:where(.footer--layout-minimal) .footer__list { display: flex; flex-wrap: wrap; gap: 0 var(--so-space-lg); }
</style>
