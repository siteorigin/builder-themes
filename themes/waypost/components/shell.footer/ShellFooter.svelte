<script>
	/**
	 * Waypost's footer, on a dark teal ground: the site's name in the display face with its tagline at the start and the
	 * social links at the end, then one hairline rule from which the columns hang (up to four columns of page links, each
	 * under its heading, with the contact details, address text included, first: the way to reach a person comes before
	 * the site's own pages), then the copyright and the policy links in a row of their own. With One row, every page link
	 * is in one list, in list order, with no column headings or contact details. A Signup form in the Newsletter sign-up
	 * slot comes before the small print. A link to the page being shown is marked as the current page.
	 *
	 * With Show logo, the logo (the footer's own, or else the shared header's, which the editor hands it) stands before
	 * the name, decorative beside it; with Show site name off the name is still there for screen readers.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
	 *
	 * Its Dark tone (the default) is painted here, and sets the dark ground's link and button colours (the
	 * --so-surface-ink properties) the base stylesheet leaves to the footer.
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
		tagline = 'A quiet place to stay, beside the river.',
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
	const hasLinks = $derived(columns.length > 0 || (has(contact) && !oneRow));
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		<div class={['footer__columns', so_o?.columns]}>
			<div class={['footer__brand-layout', so_o?.brandLayout]}>
				<div class={['footer__brand-column', hasLinks && so_o?.brandColumn]}>
					<div class="footer__brand">
						{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
						<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && named && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
						{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
					</div>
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
				{#if hasLinks}
					<div class={['footer__links', so_o?.links]}>
						{#if has(contact) && !oneRow}
							<div class="footer__column">
								{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
								<ul class="footer__list footer__contact">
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
				{/if}
			</div>
		</div>
		{@render slot_newsletter?.()}
		<div class="footer__small">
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
	/* The ground is dark teal. What is drawn straight on it (links, focus, buttons in the sign-up form) takes the dark
	   ground's ink, and the hairlines are the text colour at a low strength. */
	.footer {
		align-content: center;
		--footer-line: color-mix(in srgb, currentColor 22%, transparent);
		padding-block: var(--so-space-2xl) var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}
	.footer:where(.footer--tone-default) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		/* A page often closes on a dark band of its own (the booking panel): one hairline across the window keeps that
		   close and the footer two things. */
		border-block-start: 1px solid var(--footer-line);
	}
	.footer:where(.footer--tone-light) {
		--footer-line: var(--so-color-border);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}

	.footer__inner {
		display: grid;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The head of the footer: the name and tagline at the start, the social marks at the end; the columns hang from a rule under it. */
	.footer__columns {
		--footer-brand-width: 40;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.footer__brand-layout {
		--footer-split: 6;
		display: contents;
	}
	.footer__brand-column {
		display: contents;
	}
	.footer__brand {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
	}
	:where(.footer__brand) :global(.footer__logo) {
		width: auto;
		max-width: 12rem;
		height: 3rem;
		object-fit: contain;
	}
	.footer__name {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.footer__tagline {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--so-space-xs);
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		color: inherit;
		text-decoration: none;
	}
	:where(.footer__social-link) :global(.so-icon) {
		width: 1.5rem;
		height: 1.5rem;
	}

	/* One rule runs across the footer, and every column hangs from it. */
	.footer__links {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid var(--footer-line);
	}
	.footer__column {
		min-width: 0;
	}
	.footer__heading {
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-accent);
	}
	:where(.footer--tone-light) .footer__heading {
		color: var(--so-color-brand);
	}
	.footer__list {
		display: grid;
		gap: var(--so-space-xs);
	}
	:where(.footer__list, .footer__legal) :global(.footer__link) {
		display: inline-block;
		min-height: 24px;
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	:where(.footer__list, .footer__legal) :global(.footer__link:where([aria-current='page'])) {
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.footer__list, .footer__legal) :global(.footer__link:where([href]:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	/* The small print: the copyright at the start and the policy links at the end, under a rule of their own. */
	.footer__small {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--footer-line);
	}
	.footer__copyright {
		font-size: var(--so-text-small-size);
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs) var(--so-space-lg);
	}

	/* On a touch screen, and on any phone-width window, each link is a full 44px row: the padding of the target, not
	   bigger type. */
	@media (pointer: coarse), (max-width: 599.98px) {
		:where(.footer__list, .footer__legal) :global(.footer__link) {
			display: flex;
			align-items: center;
			min-height: 44px;
		}
		.footer__list {
			gap: 0;
		}
	}
	/* On a phone the page links run in two columns, so a long list stays short; the contact details keep one. */
	@media (max-width: 599.98px) {
		.footer__list:where(:not(.footer__contact)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}

	@media (min-width: 768px) {
		.footer__columns {
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: end;
		}
		.footer__links {
			grid-column: 1 / -1;
		}
	}
	/* From a desktop up the destination's name stands large at the start, the social marks under it, and the columns
	   hang beside it from one line, so the whole foot is one block. */
	@media (min-width: 1024px) {
		.footer {
			padding-block: max(var(--so-space-section) * 0.9, 4.5rem) var(--so-space-xl);
		}
		.footer__columns:where(:has(.footer__links)) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--footer-brand-width) / 100)) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		.footer__links {
			grid-column: 2;
			grid-row: 1 / span 2;
			column-gap: var(--so-space-lg);
			padding-block-start: var(--so-space-sm);
			border-block-start: 0;
		}
		.footer__name {
			font-family: var(--so-text-display-family);
			font-size: calc(var(--so-text-display-size) * 0.8);
			line-height: var(--so-text-display-line-height);
			letter-spacing: var(--so-text-display-tracking);
		}
		.footer__tagline {
			max-width: 24em;
		}
	}
	@media (min-width: 1280px) {
		.footer__columns:where(:has(.footer__links)) {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto;
		}
		.footer__brand-layout:where(:has(.footer__links)) {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-2xl)) * var(--footer-split) / 12)) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			gap: inherit;
			align-items: start;
		}
		.footer__brand-column:where(.footer__brand-layout:has(.footer__links) > *) {
			display: grid;
			grid-row: 1 / span 2;
			grid-template-rows: subgrid;
			align-self: stretch;
			align-items: start;
		}
		.footer__links {
			column-gap: var(--so-space-2xl);
		}
	}
</style>
