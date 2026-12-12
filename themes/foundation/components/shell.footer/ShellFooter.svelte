<script>
	/**
	 * Footer: the site's name and tagline with its social links, then up to four titled columns of page links (each link
	 * in the column its `column` names) and one of contact details, each under a hairline, and a bottom row for the
	 * copyright and legal links. "One row" sets the name beside a single row of every link instead. Dark by default.
	 * With "Show logo" the site's logo stands beside the name, or in its place with "Show site name" off. A Signup form in
	 * the Newsletter sign-up slot stands across the footer above the small print, on every page that shows the footer.
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Studio',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'Thoughtful design for homes and small workplaces.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact = [],
		copyright = `© ${new Date().getFullYear()} Studio. All rights reserved.`,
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
	/** Whether a link goes to the page being shown, as the header marks its own. */
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && (link.href.length > 1 && link.href.endsWith('/') ? link.href.slice(0, -1) : link.href) === current;

	/**
	 * The columns of page links the footer shows: each column that has links, in order, under its heading and named by
	 * it for screen readers (by its number while it has none). A link without a column of its own is in the first.
	 * "One row" shows every link in one row, in list order, named by the first column's heading.
	 */
	const columns = $derived.by(() => {
		const all = [
			{ key: '1', heading: linksHeading, name: 'Explore' },
			{ key: '2', heading: links2Heading, name: 'Links, column 2' },
			{ key: '3', heading: links3Heading, name: 'Links, column 3' },
			{ key: '4', heading: links4Heading, name: 'Links, column 4' }
		];
		const items = Array.isArray(links) ? links : [];
		if (variant_layout === 'minimal') return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
	// The logo, when it is shown and has a picture. Beside a name it is decorative: the name stays in the footer, visible
	// or else read by screen readers alone, so the brand is announced once. With no name it says what its own text says.
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	const nameHidden = $derived(logoShown && named && !showSiteName);
	/** How many groups of links stand beside the brand: the columns, and the contact details. */
	const groups = $derived(columns.length + (has(contact) ? 1 : 0));
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, columns.length > 1 && ['footer--columns', `footer--groups-${groups}`], so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		<div class={['footer__top', so_o?.columns]}>
			<div class={['footer__brand', so_o?.brandStack]}>
				{#if logoShown}
					<div class={['footer__lockup', nameHidden && 'footer__lockup--alone']}>
						<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="220px" />
						<p data-so-text={so_text?.('siteName')} class={['footer__name', nameHidden && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
					</div>
				{:else}
					<p data-so-text={so_text?.('siteName')} class={['footer__name', so_o?.brand]}>{siteName}</p>
				{/if}
				{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
				{#if has(social)}
					<ul class="footer__social">
						{#each social as item (item.id)}
							{#if has(item.link)}
								<li class="footer__social-item">
									<SoLink link={item.link} card="span" class="footer__social-link" aria-label={has(item.label) ? item.label : undefined}>
										<SoIcon name={item.icon} class="footer__social-icon" />
									</SoLink>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
			</div>
			{#each columns as column (column.key)}
				<nav class={['footer__group', 'footer__explore', variant_layout !== 'minimal' && so_o?.linkGroup]} aria-label={has(column.heading) ? column.heading : column.name}>
					{#if has(column.heading)}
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
			{#if has(contact)}
				<div class={['footer__group', 'footer__contact', variant_layout !== 'minimal' && so_o?.linkGroup]}>
					{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
					<ul class="footer__list">
						{#each contact as item (item.id)}
							<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>
		{@render slot_newsletter?.()}
		<div class="footer__bottom">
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
	/* Dark by default: what is drawn straight on it (focus rings, links) takes its light ink. */
	.footer {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		padding-block: clamp(3rem, 2.2rem + 3.4vw, 5rem) var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.footer:where(.footer--tone-light) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.footer:where(.footer--layout-minimal) {
		padding-block-start: var(--so-space-3xl);
	}

	.footer__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The brand and its line set large at the start, as a colophon, then quiet columns of links with no rules over them;
	   the brand takes the first row on a tablet. */
	.footer__top {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: start;
		gap: var(--so-space-xl);
	}
	:where(.footer--layout-minimal) .footer__top {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xl) var(--so-space-2xl);
	}

	.footer__brand {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		grid-column: 1 / -1;
		min-width: 0;
	}
	:where(.footer--layout-minimal) .footer__brand {
		gap: var(--so-space-xs);
		max-width: 28em;
	}
	.footer__name {
		font-family: var(--so-font-display);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	/* Beside a logo, or in one row with the links, the name is a label rather than the colophon's title. */
	:where(.footer__lockup, .footer--layout-minimal) .footer__name {
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* The logo stands level with the name, at about the height of its first line; shown alone it is a little taller.
	   In a brand column too narrow for both, the name moves under the logo rather than squeezing beside it. */
	.footer__lockup {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-sm);
		min-width: 0;
	}
	:where(.footer__lockup) :global(.footer__logo) {
		flex-shrink: 0;
		width: auto;
		min-width: 0;
		max-width: min(100%, 160px);
		height: 36px;
		object-fit: contain;
	}
	:where(.footer__lockup--alone) :global(.footer__logo) {
		max-width: min(100%, 220px);
		height: 44px;
	}
	:where(.footer__lockup) .footer__name {
		/* Beside the logo while it has 8rem to wrap in, so only a narrow column moves it under. */
		flex: 1 1 8rem;
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.footer__tagline {
		max-width: 24em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: color-mix(in srgb, currentColor 80%, transparent);
	}

	/* Icon buttons a full touch target wide, pulled out so their icons line up with the text. */
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		margin-inline: -12px;
	}
	.footer__social-item {
		display: flex;
	}
	:where(.footer__social-item) :global(.footer__social-link) {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: var(--so-radius-sm);
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	:where(.footer__social-item) :global(.footer__social-link:where(:active)) {
		background: color-mix(in srgb, currentColor 14%, transparent);
		color: inherit;
	}
	:where(.footer__social-item) :global(.footer__social-icon) {
		width: 20px;
		height: 20px;
	}

	.footer__group {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	/* One row has no room for the contact column or the links' heading (the links keep it as their name). */
	:where(.footer--layout-minimal) .footer__contact,
	:where(.footer--layout-minimal) .footer__heading {
		display: none;
	}
	.footer__heading {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	.footer__list {
		display: flex;
		flex-direction: column;
		overflow-wrap: anywhere;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	/* The contact column is as wide as its longest word, up to a limit from tablet up, so an ordinary email address is
	   never cut in two; only one longer than the limit, or than a phone, breaks. */
	@media (min-width: 768px) {
		.footer__contact {
			max-width: 18rem;
		}
	}
	:where(.footer__contact) .footer__list {
		overflow-wrap: break-word;
	}
	:where(.footer--layout-minimal) .footer__list {
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: end;
		gap: var(--so-space-xs) var(--so-space-xl);
	}
	:where(.footer__top, .footer__bottom) :global(.footer__link) {
		--so-btn-fg: color-mix(in srgb, currentColor 84%, transparent);
		color: color-mix(in srgb, currentColor 84%, transparent);
	}

	/* The sign-up, the Signup form in the Newsletter sign-up slot: a card of its own across the footer, between the links
	   and the small print, spaced by itself so the footer is as it was without one. A light card on the dark footer
	   draws its focus rings and links in its own ink, not the footer's light ink, which would vanish on it. */
	:where(.footer__inner) :global(.so-form) {
		margin-block-start: var(--so-space-2xl);
	}
	:where(.footer--layout-minimal .footer__inner) :global(.so-form) {
		margin-block-start: var(--so-space-xl);
	}
	:where(.footer__inner) :global(.so-form:where(:not(.so-form--tone-inverse))) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
	}

	.footer__bottom {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-xl);
		margin-block-start: var(--so-space-2xl);
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.footer--layout-minimal) .footer__bottom {
		margin-block-start: var(--so-space-xl);
	}
	.footer__copyright {
		flex-shrink: 0;
		max-width: 30em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		gap: var(--so-space-sm) var(--so-space-xl);
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	/* At desktop width on a touch screen, each link keeps a full touch target, in the desktop layout. */
	@media (min-width: 1024px) and (pointer: coarse) {
		:where(.footer__top, .footer__bottom) :global(.footer__link) {
			display: inline-flex;
			align-items: center;
			min-width: 44px;
			min-height: 44px;
		}
		/* A block rather than a flex box, in which a long address could not break. */
		:where(.footer__contact) :global(.footer__link) {
			display: block;
			padding-block: calc((44px - 1lh) / 2);
		}
	}

	/* Below desktop each link is a full touch target, and the rows of links start at the left. */
	@media (max-width: 1023.98px) {
		:where(.footer__top, .footer__bottom) :global(.footer__link) {
			display: flex;
			align-items: center;
			min-width: 44px;
			padding-block: var(--so-space-sm);
		}
		:where(.footer__contact) :global(.footer__link) {
			display: block;
		}
		:where(.footer__legal, .footer--layout-minimal .footer__list) :global(.footer__link) {
			justify-content: center;
		}
		.footer__legal,
		:where(.footer--layout-minimal) .footer__list {
			justify-content: start;
			row-gap: 0;
		}
		:where(.footer__inner) :global(.so-form),
		.footer__bottom {
			margin-block-start: var(--so-space-xl);
		}
	}

	@media (max-width: 767.98px) {
		.footer:where(.footer--layout-minimal) {
			padding-block-start: var(--so-space-2xl);
		}
		.footer__top {
			grid-template-columns: minmax(0, 1fr);
		}
		/* One short menu runs along the line rather than down the screen. */
		:where(.footer--layout-default:not(.footer--columns) .footer__explore) .footer__list {
			flex-flow: row wrap;
			column-gap: var(--so-space-lg);
		}
		/* Five or more would leave one alone on a second line, so they pair up. */
		:where(.footer--layout-default:not(.footer--columns) .footer__explore) .footer__list:where(:has(> :nth-child(5))) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* Several columns of links pair up on a phone; the contact details keep a row of their own. */
		:where(.footer--columns) .footer__top {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		:where(.footer--columns) .footer__contact {
			grid-column: 1 / -1;
		}
		:where(.footer--layout-minimal) .footer__top {
			flex-direction: column;
			align-items: start;
			gap: var(--so-space-xl);
		}
		.footer__brand {
			grid-column: 1 / -1;
		}
		:where(.footer--layout-minimal) .footer__brand {
			max-width: none;
		}
		.footer__bottom {
			flex-direction: column;
		}
		.footer__copyright {
			flex-shrink: 1;
			order: 1;
		}
	}

	@media (min-width: 768px) and (max-width: 1023.98px) {
		/* Several columns of links take three to a row under the brand: two or four when there are that many groups. */
		:where(.footer--columns) .footer__top {
			grid-template-columns: repeat(2, minmax(0, 1fr)) minmax(min-content, 1fr);
		}
		:where(.footer--groups-2) .footer__top {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.footer--groups-4) .footer__top {
			grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(min-content, 1fr);
		}
		.footer__bottom {
			flex-wrap: wrap;
		}
		.footer__copyright {
			padding-block-start: var(--so-space-sm);
		}
	}

	@media (min-width: 1024px) {
		/* One row: the brand, then each group in a column of its own, at least as wide as its longest word. */
		.footer__top {
			grid-template-columns: minmax(0, 2.2fr);
			grid-auto-flow: column;
			grid-auto-columns: minmax(min-content, 1fr);
			column-gap: var(--so-space-2xl);
		}
		:where(.footer--columns) .footer__top {
			grid-template-columns: minmax(0, 1.8fr);
			column-gap: var(--so-space-xl);
		}
		.footer__brand {
			grid-column: auto;
		}
		.footer__group {
			min-width: 8rem;
		}
		/* The columns' headings stand level with the name's first line. */
		.footer__group {
			gap: var(--so-space-md);
		}
		:where(.footer--layout-default) .footer__group {
			padding-block-start: var(--so-space-md);
		}
		:where(.footer--layout-default) .footer__list {
			gap: var(--so-space-sm);
		}
		/* A long menu runs in two columns, so it does not set the footer's height alone. */
		:where(.footer--layout-default:not(.footer--columns) .footer__explore) .footer__list:where(:has(> :nth-child(7))) {
			display: block;
			column-count: 2;
			column-gap: var(--so-space-lg);
		}
		:where(.footer--layout-default:not(.footer--columns) .footer__explore .footer__list:has(> :nth-child(7))) > li {
			break-inside: avoid;
			padding-block-end: var(--so-space-sm);
		}
		:where(.footer--layout-minimal) .footer__explore {
			flex: 1 1 0;
			min-width: 16rem;
		}
	}

	/* Four columns of links and the contact details leave the brand no room on a small laptop: it keeps the first row. */
	@media (min-width: 1024px) and (max-width: 1279.98px) {
		:where(.footer--groups-5) .footer__top {
			grid-template-columns: repeat(4, minmax(0, 1fr)) minmax(min-content, 1fr);
			grid-auto-flow: row;
		}
		:where(.footer--groups-5) .footer__brand {
			grid-column: 1 / -1;
		}
	}

	@media (hover: hover) {
		:where(.footer__social-item) :global(.footer__social-link:where(:hover)) {
			background: color-mix(in srgb, currentColor 8%, transparent);
			color: inherit;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.footer__social-item) :global(.footer__social-link) {
			transition-property: color, background-color;
			transition-duration: 150ms;
			transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* Printed, the footer keeps who the publisher is, how to reach them and the copyright. Its page, social and legal
	   links only lead around the site, which a sheet of paper cannot, and its sign-up can't be sent from one. */
	@media print {
		:where(.footer__inner) :global(.so-form),
		.footer__social,
		.footer__explore,
		.footer__legal {
			display: none;
		}
	}
</style>
