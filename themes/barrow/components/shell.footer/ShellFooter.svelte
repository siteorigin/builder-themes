<script>
	/**
	 * The name, page links, contact details and small print, with an optional picture and sign-up form.
	 * A long menu can fold into a directory. One row keeps just the page links beside the name.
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
		tagline = 'Clothes and accessories in natural fibres.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact = [],
		copyright = `© ${new Date().getFullYear()} Site name.`,
		legal = [],
		social = [],
		topPicture = { assetId: null, alt: '' },
		slot_newsletter = undefined,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	// Route IDs ("/about") do not depend on the base path the site is published under.
	const current = $derived(page.route.id);
	/** Whether a link goes to the page being shown, as the header marks its own. */
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && (link.href.length > 1 && link.href.endsWith('/') ? link.href.slice(0, -1) : link.href) === current;

	// A contact line can be an address or opening time. Only the navigation, policies and icons need destinations.
	const labelled = (rows) => (Array.isArray(rows) ? rows.filter((item) => has(item?.label)) : []);
	const linked = (rows) => labelled(rows).filter((item) => has(item.link));
	const contacts = $derived(variant_layout === 'minimal' ? [] : labelled(contact));
	const policies = $derived(linked(legal));
	const profiles = $derived(linked(social).filter((item) => has(item.icon)));
	const directory = $derived(variant_layout === 'directory');

	// An unspecified column means the first one. One row keeps every link in list order.
	const columns = $derived.by(() => {
		const all = [
			{ key: '1', heading: linksHeading },
			{ key: '2', heading: links2Heading },
			{ key: '3', heading: links3Heading },
			{ key: '4', heading: links4Heading }
		];
		const items = linked(links);
		if (variant_layout === 'minimal') return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
	// The logo, when it is shown and has a picture. Beside a name it is decorative: the name stays in the footer, visible
	// or else read by screen readers alone, so the brand is announced once. With no name it says what its own text says.
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	const nameHidden = $derived(logoShown && named && !showSiteName);
	const identity = $derived(logoShown || named || has(tagline) || profiles.length > 0);
	/** How many groups of links stand beside the brand: the columns, and the contact details. */
	const groups = $derived(columns.length + (contacts.length ? 1 : 0));
	const smallPrint = $derived(has(copyright) || policies.length > 0);
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, columns.length > 1 && 'footer--columns', groups > 1 && `footer--groups-${groups}`, so_o?.root, className]} id={so_id} data-search-ignore>
	{#if topPicture?.src}
		<div class={['footer__strip', so_o?.strip]}>
			<SoImage image={topPicture} sizes="100vw" frame={so_px?.topPicture} class={['footer__strip-picture', so_o?.topPicture]} />
		</div>
	{/if}
	<div class={['footer__inner', so_o?.container]}>
		{#if identity || groups}
			<div class={['footer__top', so_o?.columns]}>
				{#if identity}
					<div class={['footer__brand', so_o?.identity]}>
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
				{#if directory && columns.length}
					<div class="footer__directory">
						{#each columns as column (column.key)}
							{#if has(column.heading)}
								<details class="footer__fold">
									<summary class="footer__toggle">{@render heading(column)}</summary>
									{@render pageLinks(column)}
								</details>
							{:else}
								{@render pageLinks(column)}
							{/if}
						{/each}
					</div>
				{:else}
					{#each columns as column (column.key)}
						<nav class="footer__group footer__explore" aria-label={has(column.heading) ? column.heading : undefined}>
							{#if variant_layout !== 'minimal' && has(column.heading)}{@render heading(column)}{/if}
							{@render pageLinks(column)}
						</nav>
					{/each}
				{/if}
				{#if contacts.length}
					<div class="footer__group footer__contact">
						{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class={['footer__heading', so_o?.heading]}>{contactHeading}</h2>{/if}
						<ul class={['footer__list', so_o?.linkList]}>
							{#each contacts as item (item.id)}
								<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		{/if}
		{@render slot_newsletter?.()}
		{#if smallPrint}
			<div class="footer__bottom">
				{#if has(copyright)}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
				{#if policies.length}
					<ul class={['footer__legal', so_o?.legal]}>
						{#each policies as item (item.id)}
							<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</div>
</footer>

{#snippet heading(column)}
	{#if column.key === '1'}<h2 data-so-text={so_text?.('linksHeading')} class={['footer__heading', so_o?.heading]}>{linksHeading}</h2>
	{:else if column.key === '2'}<h2 data-so-text={so_text?.('links2Heading')} class={['footer__heading', so_o?.heading]}>{links2Heading}</h2>
	{:else if column.key === '3'}<h2 data-so-text={so_text?.('links3Heading')} class={['footer__heading', so_o?.heading]}>{links3Heading}</h2>
	{:else}<h2 data-so-text={so_text?.('links4Heading')} class={['footer__heading', so_o?.heading]}>{links4Heading}</h2>{/if}
{/snippet}

{#snippet pageLinks(column)}
	<ul class={['footer__list', so_o?.linkList]}>
		{#each column.items as item (item.id)}
			<li><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
		{/each}
	</ul>
{/snippet}

<style>
	/* Dark by default: what is drawn straight on it (focus rings, links) takes its light ink. */
	.footer {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		padding-block: var(--so-space-section) var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.footer:where(.footer--tone-light, .footer--tone-campaign) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--footer-quiet: 86%;
	}
	.footer:where(.footer--tone-campaign) {
		background: var(--so-color-campaign, var(--so-color-surface-alt));
	}
	.footer:where(.footer--layout-minimal) {
		padding-block-start: var(--so-space-2xl);
	}

	/* The picture along the top: the footer starts with it, edge to edge, whole at every width, with a little of the
	   campaign ground above and below it. A cut-out stands straight on that ground. */
	.footer__strip {
		--footer-picture-height: 22;
		overflow: hidden;
		margin-block-end: var(--so-space-section);
		margin-inline: calc(-1 * var(--so-container-gutter));
		padding-block: clamp(var(--so-space-xs), 1.4vw, var(--so-space-lg));
		background: var(--so-color-campaign, var(--so-color-surface-alt));
	}
	:where(.footer__strip) :global(.footer__strip-picture) {
		display: block;
		width: 100%;
		height: auto;
		max-height: clamp(8rem, calc(var(--footer-picture-height) * 1vw), 24rem);
		object-fit: contain;
	}

	.footer__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The shop name spans the columns. A single hairline separates the small print. */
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
		gap: var(--so-space-sm);
		grid-column: 1 / -1;
		min-width: 0;
	}
	:where(.footer--layout-minimal) .footer__brand {
		max-width: min(100%, 28em);
	}
	.footer__name {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	:where(.footer--layout-minimal) .footer__name {
		font-size: var(--so-text-h2-size);
	}
	/* The logo stands level with the name, at about the height of its first line; shown alone it is a little taller.
	   In a brand column too narrow for both, the name moves under the logo rather than squeezing beside it. */
	.footer__lockup {
		max-width: 100%;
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
		max-width: min(100%, 22em);
		overflow-wrap: anywhere;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: color-mix(in srgb, currentColor var(--footer-quiet, 72%), transparent);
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
		color: color-mix(in srgb, currentColor var(--footer-quiet, 72%), transparent);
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
		max-width: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.footer__heading {
		min-width: 0;
		overflow-wrap: anywhere;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.footer__list {
		max-width: 100%;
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
	:where(.footer--layout-minimal) .footer__list {
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: end;
		gap: var(--so-space-xs) var(--so-space-xl);
	}
	:where(.footer__top, .footer__bottom) :global(.footer__link) {
		--so-btn-fg: color-mix(in srgb, currentColor var(--footer-quiet, 72%), transparent);
		color: color-mix(in srgb, currentColor var(--footer-quiet, 72%), transparent);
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
		flex-wrap: wrap;
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.footer--layout-minimal) .footer__bottom {
		margin-block-start: var(--so-space-xl);
	}
	.footer__copyright {
		min-width: 0;
		max-width: min(100%, 30em);
		overflow-wrap: anywhere;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
		color: color-mix(in srgb, currentColor var(--footer-quiet, 72%), transparent);
	}
	.footer__legal {
		max-width: 100%;
		overflow-wrap: anywhere;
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

	/* Below desktop each link is a full touch target, and the rows of links start at the left. */
	@media (max-width: 1023.98px) {
		:where(.footer__top, .footer__bottom) :global(.footer__link) {
			display: flex;
			align-items: center;
			min-width: 44px;
			min-height: 44px;
			padding-block: var(--so-space-xs);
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
		.footer__top {
			grid-template-columns: minmax(0, 1fr);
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
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.footer--groups-2) .footer__top {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.footer--groups-4) .footer__top {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.footer__bottom {
			flex-wrap: wrap;
		}
		.footer__copyright {
			padding-block-start: var(--so-space-sm);
		}
	}

	@media (min-width: 1024px) {
		.footer__top {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr));
		}
		/* The brand, four columns of links and the contact details fit one row from the narrowest desktop up. */
		:where(.footer--columns) .footer__top {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		:where(.footer--groups-2) .footer__top {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.footer--groups-3) .footer__top {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.footer--groups-5) .footer__top {
			grid-template-columns: repeat(5, minmax(0, 1fr));
		}
		/* The shop's name is the footer's sign, across its width, with what the shop is at the far end of its line. */
		.footer__brand:where(.footer--layout-default *) {
			flex-flow: row wrap;
			align-items: end;
			justify-content: space-between;
			column-gap: var(--so-space-2xl);
			padding-block-end: var(--so-space-sm);
		}
		.footer__group {
			gap: var(--so-space-sm);
		}
		:where(.footer--layout-default) .footer__list {
			gap: var(--so-space-sm);
		}
		:where(.footer--layout-minimal) .footer__explore {
			flex: 1 1 0;
			min-width: min(100%, 16rem);
		}
	}
	/* Under a finger on a desktop-wide screen (a tablet held across) each link is a full touch target too, the targets
	   touching as they do below desktop; under a mouse the desktop rows stay as they are. */
	@media (min-width: 1024px) and (pointer: coarse) {
		:where(.footer__top, .footer__bottom) :global(.footer__link) {
			display: flex;
			align-items: center;
			min-width: 44px;
			min-height: 44px;
		}
		:where(.footer__legal, .footer--layout-minimal .footer__list) :global(.footer__link) {
			justify-content: center;
		}
		:where(.footer--layout-default) .footer__list,
		.footer__legal,
		:where(.footer--layout-minimal) .footer__list {
			row-gap: 0;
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
		.footer__directory,
		.footer__explore,
		.footer__legal {
			display: none;
		}
	}

	/* A link is a name or an address, never hyphenated: an email split as "ex-ample" reads as a different address. */
	:where(.footer__list) :global(.footer__link) {
		hyphens: manual;
	}
	:where(.footer__top, .footer__bottom) :global(.footer__link:where([aria-current="page"])) {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.22em;
	}
	:where(.footer__list, .footer__legal) > li {
		min-width: 0;
		max-width: 100%;
	}

	@media (max-width: 767.98px) {
		.footer {
			padding-block: var(--so-space-xl) var(--so-space-lg);
		}
		.footer__top:where(:not(.footer--layout-minimal *)) {
			row-gap: var(--so-space-lg);
		}
		/* An unpaired group spans the row. The shop email then has room beside its page links. */
		:where(.footer--columns .footer__top) > .footer__group:where(:last-child:nth-child(odd of .footer__group)) {
			grid-column: 1 / -1;
		}
		.footer__list:where(.footer--layout-default .footer__group:nth-child(3 of .footer__group):last-child *) {
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: var(--so-space-lg);
		}
	}

	/* In a long directory only the named groups fold. A page link under a cleared heading stays in reach. */
	:where(.footer--layout-directory) .footer__top {
		grid-template-columns: minmax(0, 1fr);
	}
	.footer__directory {
		min-width: 0;
	}
	.footer__fold {
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	:where(.footer__directory) > .footer__list:where(:not(:first-child)) {
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.footer__toggle {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		min-height: 48px;
		padding-block: var(--so-space-sm);
		list-style: none;
		cursor: pointer;
	}
	.footer__toggle:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
	.footer__toggle::-webkit-details-marker {
		display: none;
	}
	.footer__toggle::after {
		content: '';
		flex: none;
		width: 0.5em;
		height: 0.5em;
		margin-inline-end: var(--so-space-xs);
		border-inline-end: 2px solid;
		border-block-end: 2px solid;
		transform: translateY(-0.125em) rotate(45deg);
	}
	.footer__toggle:where(:dir(rtl))::after {
		transform: translateY(-0.125em) rotate(-45deg);
	}
	:where(.footer__fold[open]) > .footer__toggle::after {
		scale: -1;
	}
	:where(.footer--layout-directory) .footer__list {
		padding-block-end: var(--so-space-sm);
	}
	@media (min-width: 768px) {
		:where(.footer--layout-directory) .footer__top:where(:has(.footer__directory):has(.footer__brand, .footer__contact)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
		:where(.footer--layout-directory) .footer__brand,
		:where(.footer--layout-directory) .footer__contact {
			grid-column: 1;
		}
		:where(.footer--layout-directory .footer__top:has(.footer__brand, .footer__contact)) .footer__directory {
			grid-column: 2;
			grid-row: 1;
		}
		/* Opening a long directory must leave the contact details under the shop name. */
		:where(.footer--layout-directory) .footer__top:where(:has(.footer__directory):has(.footer__brand):has(.footer__contact)) {
			grid-template-rows: min-content 1fr;
		}
		:where(.footer--layout-directory .footer__top:has(.footer__brand):has(.footer__contact)) .footer__directory {
			grid-row: 1 / span 2;
		}
	}
	@media (min-width: 1024px) and (pointer: fine) {
		:where(.footer--layout-directory) .footer__list {
			gap: var(--so-space-sm);
		}
	}
	.footer__bottom:where(:first-child) {
		margin-block-start: 0;
		padding-block-start: 0;
		border-block-start: 0;
	}
	:where(.footer__inner) :global(.so-form:where(:first-child)) {
		margin-block-start: 0;
	}
	.footer:where(:not(:has(.footer__strip, .footer__inner > *))) {
		padding-block: 0;
	}

	/* With a picture along its top the footer starts at the picture, and its words keep their distance from that. */
	.footer:where(:has(> .footer__strip)) {
		padding-block-start: 0;
	}
	.footer__strip:where(.footer--layout-minimal > *) {
		margin-block-end: var(--so-space-2xl);
	}
	@media (max-width: 767.98px) {
		.footer__strip {
			margin-block-end: var(--so-space-xl);
		}
	}
</style>
