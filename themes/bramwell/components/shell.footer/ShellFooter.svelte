<script>
	/**
	 * Footer. The strong move: the navy band hangs its whole content from one firm rule with a short gold mark at its
	 * start, so the firm's identity, its link columns and its contact details all begin on one line, as a letterhead
	 * does; the small print sits under its own hairline. The site's name and tagline with its social links, up to four
	 * columns of page links, each under its heading (a link shows in the column its Column names), and the contact
	 * details under theirs, then the copyright and the policy links. With One row, every page link is in one list, in
	 * list order, with no column headings or contact details. A Signup form in the Newsletter sign-up slot comes
	 * before the small print. A link to the page being shown is marked as the current page.
	 *
	 * With Show logo, the logo (the footer's own, or else the shared header's, which the editor hands it) stands before
	 * the name, decorative beside it; with Show site name off the name is still there for screen readers.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
	 *
	 * Its Dark tone (the default) is the navy band, with the dark ground's own link and button colours (the
	 * --so-surface-ink properties set in the styles below); Light takes the soft alternate ground.
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Northline Advisory',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'Advice on money, tax and growth for independent businesses.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact = [],
		copyright = `© ${new Date().getFullYear()} Northline Advisory.`,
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
	const nameHidden = $derived(logoShown && named && !showSiteName);
	/** How many groups of links stand beside the identity: the columns, and the contact details. */
	const groups = $derived(columns.length + (has(contact) && !oneRow ? 1 : 0));
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, `footer--groups-${groups}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		<div class={['footer__top', so_o?.columns]}>
			<div class="footer__brand">
				{#if logoShown}
					<div class={['footer__lockup', nameHidden && 'footer__lockup--alone']}>
						<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="220px" />
						<p data-so-text={so_text?.('siteName')} class={['footer__name', nameHidden && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
					</div>
				{:else}
					<p data-so-text={so_text?.('siteName')} class={['footer__name', so_o?.brand]}>{siteName}</p>
				{/if}
				{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class="footer__tagline">{tagline}</p>{/if}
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
				<nav class="footer__group footer__explore" aria-label={has(column.heading) ? column.heading : column.name}>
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
				<div class="footer__group footer__contact">
					{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
					<ul class="footer__list footer__list--ruled">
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
	/* The navy band. What is drawn straight on it (focus rings, links, the sign-up's buttons) takes the dark ground's
	   own ink. The column labels name where their links go, so they are set in that ink too; gold stays a mark (the
	   short rule where the top rule starts), never words. */
	.footer {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--footer-label: var(--so-color-on-inverse);
		--footer-quiet: color-mix(in srgb, currentColor 78%, transparent);
		--footer-hair: color-mix(in srgb, currentColor 18%, transparent);
		padding-block: var(--so-space-2xl) var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.footer:where(.footer--tone-light) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		--footer-label: var(--so-color-muted);
		--footer-quiet: var(--so-color-muted);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}

	.footer__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The one firm rule everything hangs from, with a short gold mark where it starts. */
	.footer__top {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.footer__top::before {
		content: '';
		position: absolute;
		inset-block-start: -2px;
		inset-inline-start: 0;
		width: 3.5rem;
		height: 3px;
		background: var(--so-color-accent);
	}

	.footer__brand {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.footer__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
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
		flex: 1 1 8rem;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.footer__tagline {
		max-width: 22em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--footer-quiet);
	}

	/* Square icon buttons a full touch target wide, pulled out so their marks line up with the text. */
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
		color: var(--footer-quiet);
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
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.footer__heading {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--footer-label);
	}
	.footer__list {
		display: flex;
		flex-direction: column;
		overflow-wrap: anywhere;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
	}
	/* The contact details are a ruled list: a hairline between rows, as a compact panel's rows are. */
	.footer__list:where(.footer__list--ruled) > :where(li + li) {
		border-block-start: 1px solid var(--footer-hair);
	}
	:where(.footer__top, .footer__bottom) :global(.footer__link) {
		--so-btn-fg: var(--footer-quiet);
		display: flex;
		align-items: center;
		min-height: 44px;
		padding-block: var(--so-space-xs);
		color: var(--footer-quiet);
	}
	:global(.footer__link:where([aria-current='page'])) {
		color: inherit;
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-underline-offset: 0.28em;
	}

	/* One row: the firm on the start side, every link in one wrapping row beside it; no headings or contact details. */
	:where(.footer--layout-minimal) .footer__top {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-lg) var(--so-space-2xl);
	}
	:where(.footer--layout-minimal) .footer__brand {
		max-width: 28em;
	}
	:where(.footer--layout-minimal) .footer__list {
		flex-direction: row;
		flex-wrap: wrap;
		gap: 0 var(--so-space-xl);
	}

	/* The sign-up: the Signup form in the Newsletter sign-up slot is a panel of its own across the footer, between the
	   links and the small print. A light panel on the navy band draws its focus rings and links in its own ink. */
	:where(.footer__inner) :global(.so-form) {
		margin-block-start: var(--so-space-2xl);
	}
	:where(.footer__inner) :global(.so-form:where(:not(.so-form--tone-inverse))) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
	}

	/* The small print under its own hairline: the copyright, then the policy links. */
	.footer__bottom {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: 0 var(--so-space-xl);
		margin-block-start: var(--so-space-2xl);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--footer-hair);
	}
	.footer__copyright {
		max-width: 30em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--footer-quiet);
		padding-block: var(--so-space-xs);
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-xl);
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}

	@media (min-width: 640px) {
		.footer__top {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.footer__brand {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 768px) {
		.footer__top {
			column-gap: var(--so-grid-gutter);
		}
		.footer__bottom {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
		}
		.footer__legal {
			justify-content: end;
		}
	}
	/* Desktop: the identity takes a wider first track, and each group a track of its own on the same line. */
	@media (min-width: 1024px) {
		.footer__top {
			--footer-n: 1;
			grid-template-columns: minmax(0, 1.5fr) repeat(var(--footer-n), minmax(0, 1fr));
		}
		.footer__brand {
			grid-column: auto;
		}
		:where(.footer--groups-0) .footer__top {
			--footer-n: 1;
		}
		:where(.footer--groups-2) .footer__top {
			--footer-n: 2;
		}
		:where(.footer--groups-3) .footer__top {
			--footer-n: 3;
		}
		:where(.footer--groups-4) .footer__top {
			--footer-n: 4;
		}
		:where(.footer--groups-5) .footer__top {
			--footer-n: 5;
		}
		:where(.footer--layout-minimal) .footer__top {
			display: flex;
		}
		:where(.footer--layout-minimal) .footer__explore {
			flex: 1 1 0;
			min-width: 16rem;
		}
		:where(.footer--layout-minimal) .footer__list {
			justify-content: end;
		}
	}
	@media (max-width: 767.98px) {
		:where(.footer--layout-minimal) .footer__top {
			flex-direction: column;
			align-items: stretch;
		}
		:where(.footer--layout-minimal) .footer__brand {
			max-width: none;
		}
		.footer__contact {
			grid-column: 1 / -1;
		}
	}

	@media (hover: hover) {
		:where(.footer__top, .footer__bottom) :global(.footer__link:where(:hover)) {
			color: inherit;
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.28em;
		}
		:where(.footer__social-item) :global(.footer__social-link:where(:hover)) {
			background: color-mix(in srgb, currentColor 8%, transparent);
			color: inherit;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.footer__top, .footer__bottom) :global(.footer__link),
		:where(.footer__social-item) :global(.footer__social-link) {
			transition-property: color, background-color, text-decoration-color;
			transition-duration: 150ms;
			transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* Printed, the footer keeps who the publisher is, how to reach them and the copyright. Its page, social and policy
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
