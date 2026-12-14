<script>
	/**
	 * Vantage's footer: the company's directory on charcoal. The name in light display type with its tagline turned
	 * bold under it (a sign-off, the way the page's headings turn), then up to four columns of page links and one of
	 * contact details, each under a small heading, then the copyright and the policy links in a strip under one
	 * hairline. One row puts every link on a single line beside the name. A link to the page being shown is marked.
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
		tagline = 'Short runs of books, printed, sewn and bound.',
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
	/*
	 * The sign-off's full stop is the footer's, not the name's: the name stays exactly the site's name, so a rename
	 * reaches it. A name that ends in its own stop ("Crumb & Co.") gets no second one.
	 */
	const stopped = $derived(named && has(tagline) && !/[.!?…]$/.test(String(siteName).trim()));
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		<div class={['footer__columns', so_o?.columns]}>
			<div class={['footer__brand', so_o?.brandStack]}>
				{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
				<p class={['footer__name', logoShown && named && !showSiteName && 'so-visually-hidden', so_o?.brand]}><span data-so-text={so_text?.('siteName')}>{siteName}</span>{#if stopped}<span aria-hidden="true">.</span>{/if}</p>
				{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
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
				<nav class={['footer__column', so_o?.linkGroup]} aria-label={has(column.heading) ? column.heading : column.name}>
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
			{#if has(contact) && !oneRow}
				<div class={['footer__column', so_o?.linkGroup]}>
					{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
					<ul class="footer__contact">
						{#each contact as item (item.id)}
							<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				</div>
			{/if}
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
	/* Dark (the default) is charcoal with the dark ground's link and button colours; Light is mist. */
	.footer {
		--so-surface-ink: var(--so-color-accent);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-accent) 84%, var(--so-color-on-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--footer-quiet: color-mix(in srgb, currentColor 78%, transparent);
		--footer-rule: color-mix(in srgb, currentColor 18%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		font-size: var(--so-text-small-size);
		line-height: 1.5;
	}
	.footer:where(.footer--tone-light) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		--footer-quiet: var(--so-color-muted);
		--footer-rule: var(--so-color-border);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.footer__inner {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding: clamp(3.5rem, 2.8rem + 3vw, 5rem) var(--so-container-gutter) var(--so-space-lg);
	}
	/* The name takes twice a link group's share, so a group is wide enough for an ordinary email address on one line. */
	.footer__columns {
		display: grid;
		grid-template-columns: minmax(0, 2fr) repeat(auto-fit, minmax(11rem, 1fr));
		gap: var(--so-space-xl) var(--so-grid-gutter);
	}
	.footer__brand { display: flex; flex-direction: column; align-items: flex-start; gap: var(--so-space-sm); padding-inline-end: var(--so-space-lg); }
	/* On a tablet the name takes its own row and the link groups share the whole width under it, each at least wide
	   enough for an ordinary email address, so an address stays whole. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.footer__columns { display: flex; flex-wrap: wrap; }
		.footer__brand { flex: 1 1 100%; }
		:where(.footer__columns) > :not(.footer__brand) { flex: 1 1 14rem; min-width: 0; }
	}
	:global(.footer__logo) { display: block; width: auto; max-width: 160px; height: 44px; object-fit: contain; }
	.footer__name {
		margin: 0;
		font-family: var(--so-font-display);
		font-size: calc(var(--so-text-h3-size) * 1.3);
		font-weight: var(--so-text-h2-weight);
		line-height: 1.1;
		letter-spacing: var(--so-text-h2-tracking);
	}
	/* The tagline is the sign-off's turn: the same size, bold, straight under the name. */
	.footer__tagline {
		margin: calc(-1 * var(--so-space-sm)) 0 0;
		max-width: 16em;
		font-family: var(--so-font-display);
		font-size: calc(var(--so-text-h3-size) * 1.3);
		font-weight: var(--so-text-turn-weight, 750);
		line-height: 1.1;
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.footer__social { display: flex; flex-wrap: wrap; gap: var(--so-space-2xs); margin: var(--so-space-xs) 0 0; margin-inline-start: -10px; padding: 0; list-style: none; }
	:global(.footer__social-link) { display: grid; place-items: center; width: 44px; height: 44px; border-radius: var(--so-radius-button); color: inherit; }
	@media (hover: hover) { :global(.footer__social-link):where(:hover) { background: color-mix(in srgb, currentColor 12%, transparent); } }
	.footer__heading { margin: 0 0 var(--so-space-2xs); font-family: var(--so-font-body); font-size: var(--so-text-small-size); font-weight: 650; line-height: 1.35; }
	.footer__list, .footer__contact, .footer__legal { margin: 0; padding: 0; list-style: none; }
	:global(.footer__link) { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; color: var(--footer-quiet); text-decoration: none; overflow-wrap: anywhere; }
	:where(.footer__contact) :global(.footer__link) { color: var(--so-surface-ink, var(--so-color-brand)); }
	:global(.footer__link):where([aria-current='page']) { color: inherit; text-decoration: underline; text-underline-offset: 0.25em; }
	@media (hover: hover) { :global(.footer__link):where(:hover) { color: inherit; text-decoration: underline; text-underline-offset: 0.25em; } }
	/* The small print: one strip under one hairline, the copyright at the start and the policies at the end. */
	.footer__copyright { display: flex; align-items: center; min-height: 44px; margin: var(--so-space-2xl) 0 0; padding-block-start: var(--so-space-sm); border-block-start: 1px solid var(--footer-rule); color: var(--footer-quiet); }
	.footer__legal { display: flex; flex-wrap: wrap; column-gap: var(--so-space-lg); }
	@media (min-width: 768px) {
		.footer__inner { display: grid; grid-template-columns: minmax(0, 1fr) auto; }
		:where(.footer__inner) > :not(.footer__copyright, .footer__legal) { grid-column: 1 / -1; }
		.footer__legal { margin-block-start: var(--so-space-2xl); padding-block-start: var(--so-space-sm); border-block-start: 1px solid var(--footer-rule); justify-content: flex-end; }
	}
	/* One row: the name and every link on a single line, the small print under them. */
	:where(.footer--layout-minimal) .footer__columns { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--so-space-md) var(--so-space-xl); }
	:where(.footer--layout-minimal) .footer__list { display: flex; flex-wrap: wrap; column-gap: var(--so-space-lg); }
	:where(.footer--layout-minimal) .footer__tagline { display: none; }
	:where(.footer--layout-minimal) .footer__name { font-size: var(--so-text-h3-size); }
	:where(.footer--layout-minimal) .footer__inner { padding-block-start: var(--so-space-2xl); }
	@media (max-width: 767.98px) {
		.footer__columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.footer__brand { grid-column: 1 / -1; padding: 0; }
		.footer__column:where(:has(.footer__contact)) { grid-column: 1 / -1; }
		.footer__legal { margin-block-start: var(--so-space-xs); }
	}
</style>
