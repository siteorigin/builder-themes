<script>
	/**
	 * Footer: the site's name and tagline with its social links, then up to four titled columns of page links (each link
	 * in the column its `column` names) and one of contact details. A hairline separates the columns from the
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
		tagline = 'We plan how a room will be lit, furnished and used.',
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
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	// Route IDs ("/about") do not depend on the base path the site is published under.
	const current = $derived(page.route.id);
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
		const entries = Array.isArray(links) ? links : [];
		const items = entries.filter((item) => has(item?.label) && (has(item.link) || so_editing));
		if (variant_layout === 'minimal') return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
	// The logo, when it is shown and has a picture. Beside a name it is decorative: the name stays in the footer, visible
	// or else read by screen readers alone, so the brand is announced once. With no name it says what its own text says.
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	const nameHidden = $derived(logoShown && named && !showSiteName);
	const profiles = $derived((Array.isArray(social) ? social : []).filter((item) => has(item?.label) && has(item.link) && has(item.icon)));
	const brand = $derived(named || logoShown || has(tagline) || profiles.length > 0);
	const details = $derived(variant_layout !== 'minimal' && has(contact));
	const top = $derived(brand || columns.length > 0 || details);
	const bottom = $derived(has(copyright) || has(legal));
	/** How many groups of links stand beside the brand: the columns, and the contact details. */
	const groups = $derived(columns.length + (details ? 1 : 0));
</script>

<footer class={['footer', so_editing && 'footer--editing', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, columns.length > 1 && ['footer--columns', `footer--groups-${groups}`], so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		{#if top}
			<div class={['footer__top', so_o?.columns]}>
				{#if brand}
					<div class={['footer__brand', so_o?.brandStack]}>
						{#if logoShown}
							<div class={['footer__lockup', (!named || nameHidden) && 'footer__lockup--alone']}>
								<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="220px" />
								{#if named}<p data-so-text={so_text?.('siteName')} class={['footer__name', nameHidden && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>{/if}
							</div>
						{:else if named}
							<p data-so-text={so_text?.('siteName')} class={['footer__name', so_o?.brand]}>{siteName}</p>
						{/if}
						{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
						{#if profiles.length}
							<ul class="footer__social">
								{#each profiles as item (item.id)}
									<li class="footer__social-item">
										<SoLink link={item.link} card="span" class="footer__social-link" aria-label={item.label}>
											<SoIcon name={item.icon} class="footer__social-icon" />
										</SoLink>
									</li>
								{/each}
							</ul>
						{/if}
					</div>
				{/if}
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
				{#if details}
					<div class={['footer__group', 'footer__contact', so_o?.linkGroup]}>
						{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
						<ul class="footer__list">
							{#each contact as item (item.id)}
								{#if has(item.label)}
									<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
								{/if}
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		{/if}
		{@render slot_newsletter?.()}
		{#if bottom}
			<div class="footer__bottom">
				{#if has(copyright)}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
				{#if has(legal)}
					<ul class={['footer__legal', so_o?.legal]}>
						{#each legal as item (item.id)}
							{#if has(item.label) && (has(item.link) || so_editing)}
								<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
							{/if}
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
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
		/* REVIEW.md D9: the footer steps down from the page's rhythm by one factor, two thirds. A section's room, then the
		   footer's own over its first line, then the links to the hairline, then one link to the next; the small print's
		   strip takes the step after, above and below its line. */
		--footer-room: var(--so-space-3xl);
		--footer-close: var(--so-space-2xl);
		--footer-row: var(--so-space-xl);
		padding-block: var(--footer-room) var(--so-space-lg);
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
		padding-block-start: var(--so-space-2xl);
	}

	.footer__inner {
		container: footer / inline-size;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The brand and its line at the start, then quiet columns of links with no rules over them; the brand takes the first
	   row on a tablet. */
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
	/* The name signs off at the size the header sets it (REVIEW.md D9). */
	.footer__name {
		font-family: var(--so-font-display);
		/* design-lint-allow literal-font-size: the header's own scale for the name, which no text style carries yet */
		font-size: clamp(1.625rem, 1.5rem + 0.5vw, 1.875rem);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* Beside a logo, or in one row with the links, the name is a label. */
	:where(.footer__lockup, .footer--layout-minimal) .footer__name {
		font-size: var(--so-text-h3-size);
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
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: color-mix(in srgb, currentColor 80%, transparent);
	}

	/* Icon buttons a full touch target wide, pulled out so their icons line up with the text. */
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		margin-inline: calc(-1 * var(--so-space-sm));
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
		/* By the letters, the heading stands as far over its first link as one link over the next. */
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* One row has no room for the contact column or the links' heading (the links keep it as their name). */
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
		/* A centered group no longer stretches its list. Keep even one long address inside the column. */
		max-width: 100%;
		overflow-wrap: anywhere;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	/* The contact column is as wide as its longest word, up to a limit from tablet up, so an ordinary email address is
	   never cut in two; only one longer than the limit, or than a phone, breaks. */
	@container footer (width >= 42rem) {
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
	/* Each link in a column keeps its row by padding what its line leaves of it, so a long address still wraps; inline,
	   so a centered footer centers it. */
	:where(.footer--layout-default .footer__list) :global(.footer__link) {
		display: inline-block;
		vertical-align: top;
		max-width: 100%;
		min-width: var(--footer-row);
		padding-block: calc((var(--footer-row) - 1lh) / 2);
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
		flex-wrap: wrap;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-xl);
		margin-block-start: var(--footer-close);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.footer--layout-minimal) .footer__bottom {
		margin-block-start: var(--so-space-xl);
	}
	.footer__copyright {
		min-width: 0;
		max-width: min(100%, 44em);
		overflow-wrap: anywhere;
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
		max-width: 100%;
		overflow-wrap: anywhere;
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

	/* An unfinished list, even one of several blank rows, leaves no heading or rule behind. */
	.footer:where(:not(.footer--editing):not(:has(.footer__brand, li, .footer__copyright, :global(.so-form)))),
	.footer__contact:where(:not(:has(li))),
	.footer__legal:where(:not(:has(li))),
	.footer__top:where(:not(:has(.footer__brand, li))),
	.footer__bottom:where(:not(:has(.footer__copyright, li))) {
		display: none;
	}
	.footer__legal:where(:only-child) {
		justify-content: start;
	}

	/* Where fingers use it a link's row is a full touch target instead. */
	@media (max-width: 1023.98px), (pointer: coarse) {
		.footer {
			--footer-row: 44px;
		}
	}
	/* A section's room is smaller here, so the footer's steps start one lower. */
	@media (max-width: 1023.98px) {
		.footer {
			--footer-room: var(--so-space-2xl);
			--footer-close: var(--so-space-xl);
		}
	}

	/* At desktop width on a touch screen, each link keeps a full touch target, in the desktop layout. */
	@media (min-width: 1024px) and (pointer: coarse) {
		:where(.footer--layout-minimal .footer__top, .footer__bottom) :global(.footer__link) {
			display: inline-flex;
			align-items: center;
			min-width: 44px;
			min-height: 44px;
		}
	}

	/* Below desktop each link is a full touch target, and the rows of links start at the left. */
	@media (max-width: 1023.98px) {
		:where(.footer--layout-minimal .footer__top, .footer__bottom) :global(.footer__link) {
			display: flex;
			align-items: center;
			min-width: 44px;
			min-height: 44px;
			padding-block: var(--so-space-sm);
		}
		:where(.footer__legal, .footer--layout-minimal .footer__list) :global(.footer__link) {
			justify-content: center;
		}
		.footer__legal,
		:where(.footer--layout-minimal) .footer__list {
			justify-content: start;
			row-gap: 0;
		}
		:where(.footer__inner) :global(.so-form) {
			margin-block-start: var(--so-space-xl);
		}
	}

	@container footer (width < 42rem) {
		.footer__top {
			grid-template-columns: minmax(0, 1fr);
		}
		/* One short menu runs along the line rather than down the screen. */
		:where(.footer--layout-default:not(.footer--columns) .footer__explore) .footer__list {
			flex-flow: row wrap;
			column-gap: var(--so-space-md);
		}
		/* Five or more line up in columns that pair up on a phone and stack at high zoom. */
		:where(.footer--layout-default:not(.footer--columns) .footer__explore) .footer__list:where(:has(> :nth-child(5))) {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.5rem), 1fr));
		}
		/* Several columns of links pair up on a phone; the contact details keep a row of their own. */
		:where(.footer--columns) .footer__top {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 7.5rem), 1fr));
			column-gap: var(--so-space-md);
		}
		:where(.footer--columns) .footer__contact {
			grid-column: 1 / -1;
		}
		:where(.footer--layout-minimal) .footer__top {
			flex-direction: column;
			align-items: start;
			gap: var(--so-space-xl);
		}
		:where(.footer--layout-minimal) .footer__brand {
			max-width: none;
		}
		.footer__bottom {
			flex-direction: column;
		}
		.footer__copyright {
			order: 1;
		}
	}

	@container footer (42rem <= width < 56rem) {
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
		/* Level with the policy links' words, which sit in the middle of their touch rows. */
		.footer__copyright:where(:has(+ .footer__legal)) {
			padding-block-start: var(--so-space-sm);
		}
	}

	@container footer (width >= 56rem) {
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
		/* The columns' headings stand level with the name's first line. */
		:where(.footer--layout-default) .footer__group {
			padding-block-start: var(--so-space-2xs);
		}
		/* A long menu runs in two columns, so it does not set the footer's height alone. */
		:where(.footer--layout-default:not(.footer--columns) .footer__explore) .footer__list:where(:has(> :nth-child(7))) {
			display: block;
			column-count: 2;
			column-gap: var(--so-space-md);
		}
		:where(.footer--layout-default:not(.footer--columns) .footer__explore .footer__list:has(> :nth-child(7))) > li {
			break-inside: avoid;
		}
		:where(.footer--layout-minimal) .footer__explore {
			flex: 1 1 0;
			min-width: min(16rem, 100%);
		}
	}

	/* Four columns of links and the contact details leave the brand no room on a small laptop: it keeps the first row. */
	@container footer (56rem <= width < 72rem) {
		:where(.footer--groups-5) .footer__top {
			grid-template-columns: repeat(4, minmax(0, 1fr)) minmax(min-content, 1fr);
			grid-auto-flow: row;
		}
		:where(.footer--groups-5) .footer__brand {
			grid-column: 1 / -1;
		}
	}

	/* With no brand the first link group starts at the margin. A lone sign-up or legal
	   row needs no rule or space above it, including when the list above has only blank rows. */
	.footer__top:where(:not(:has(.footer__brand))) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
		grid-auto-flow: row;
	}
	:where(.footer__inner) :global(.so-form:where(:first-child)),
	:where(.footer__top:not(:has(.footer__brand, li))) + :global(.so-form) {
		margin-block-start: 0;
	}
	.footer__bottom:where(:first-child),
	:where(.footer__top:not(:has(.footer__brand, li))) + .footer__bottom {
		margin-block-start: 0;
		padding-block-start: 0;
		border-block-start: none;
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
