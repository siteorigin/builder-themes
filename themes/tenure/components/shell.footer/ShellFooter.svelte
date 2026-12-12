<script>
	/**
	 * Tenure's footer: the deep ground the page ends on. Its first line is the firm's regulatory disclosure, set as a
	 * serif standfirst beside the wordmark and its tagline (under them on narrow screens) rather than hidden in small
	 * print; then up to four columns of page links,
	 * each under its heading (a link shows in the column its Column names), and the contact details under theirs; then
	 * a bottom row with the copyright, the registration line and the policy links. With One row, every page link is in
	 * one list, in list order, with no column headings or contact details. A Signup form in the Newsletter sign-up slot
	 * comes before the small print. A link to the page being shown is marked as the current page.
	 *
	 * With Show logo, the logo (the footer's own, or else the shared header's, which the editor hands it) stands before
	 * the name, decorative beside it; with Show site name off the name is still there for screen readers.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore). Its Dark
	 * tone (the default) is the theme's deep ground and sets the colours links and buttons take on it; Light is linen.
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Harrow & Lane',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'Independent financial planning for families and business owners.',
		disclosure = 'Example notice. Your firm’s legal name, its regulator and its registration number go here, in the wording the regulator asks for. The value of investments can fall as well as rise, and you may get back less than you invest.',
		registration = 'Example: where the company is registered, its number and its registered office.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact,
		copyright = `© ${new Date().getFullYear()} Harrow & Lane Planning. All rights reserved.`,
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
		<div class={['footer__lead', so_o?.lead]}>
			<div class={['footer__brand', so_o?.brandColumn]}>
				{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
				<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && named && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
				{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
			</div>
			{#if has(disclosure)}<div class={['footer__statement', so_o?.disclosure]}><p data-so-text={so_text?.('disclosure')} class="footer__disclosure">{disclosure}</p></div>{/if}
		</div>
		{#if columns.length || (has(contact) && !oneRow) || has(social)}
			<div class={['footer__columns', so_o?.columns]}>
				{#each columns as column (column.key)}
					<nav class="footer__column" aria-label={has(column.heading) ? column.heading : column.name}>
						{#if has(column.heading) && !oneRow}
							{#if column.key === '1'}<h2 data-so-text={so_text?.('linksHeading')} class="footer__heading">{linksHeading}</h2>
							{:else if column.key === '2'}<h2 data-so-text={so_text?.('links2Heading')} class="footer__heading">{links2Heading}</h2>
							{:else if column.key === '3'}<h2 data-so-text={so_text?.('links3Heading')} class="footer__heading">{links3Heading}</h2>
							{:else}<h2 data-so-text={so_text?.('links4Heading')} class="footer__heading">{links4Heading}</h2>{/if}
						{/if}
						<ul class={['footer__list', oneRow && so_o?.linkRow]}>
							{#each column.items as item (item.id)}
								<li><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
							{/each}
						</ul>
					</nav>
				{/each}
				{#if (has(contact) && !oneRow) || has(social)}
					<div class="footer__column footer__column--contact">
						{#if has(contact) && !oneRow}
							{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
							<ul class="footer__list footer__contact">
								{#each contact as item (item.id)}
									<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
								{/each}
							</ul>
						{/if}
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
				{/if}
			</div>
		{/if}
		{@render slot_newsletter?.()}
		<div class="footer__base">
			<div class={['footer__small', so_o?.smallPrint]}>
				<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>
				{#if has(registration)}<p data-so-text={so_text?.('registration')} class="footer__registration">{registration}</p>{/if}
			</div>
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
	/* Dark is the theme's deep ground; Light is linen. Each sets the colours its links and rules take. */
	.footer {
		align-content: center;
		--footer-quiet: color-mix(in srgb, currentColor 76%, transparent);
		--footer-rule: color-mix(in srgb, currentColor 20%, transparent);
		padding-block: var(--so-space-2xl) var(--so-space-xl);
		font-family: var(--so-font-body);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.footer--tone-default {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.footer--tone-light {
		--footer-rule: var(--so-color-border);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.footer__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The wordmark and, beside it, the disclosure as a standfirst. */
	.footer__lead {
		--footer-brand-share: 5;
		display: grid;
		gap: var(--so-space-lg);
		padding-block-end: var(--so-space-xl);
	}
	/* Stacked, the disclosure still opens the footer, as it does beside the wordmark on a wide screen. */
	@media (max-width: 899.98px) {
		.footer__statement {
			order: -1;
		}
	}
	.footer__brand {
		display: grid;
		align-content: start;
		gap: var(--so-space-sm);
	}
	:where(.footer__brand) :global(.footer__logo) {
		width: auto;
		max-width: 10rem;
		height: 2.5rem;
		object-fit: contain;
		object-position: left;
	}
	.footer__name {
		font-family: var(--so-font-display);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: 1;
		letter-spacing: var(--so-text-h2-tracking);
	}
	.footer__tagline {
		max-width: 22em;
		color: var(--footer-quiet);
	}
	.footer__disclosure {
		/* A reading measure, however long the regulator's wording: plain text, so the practice's name leads. */
		max-width: 65ch;
		font-family: var(--so-font-body);
		font-size: var(--so-text-body-size);
		line-height: 1.55;
	}

	/* The columns share each line, wrapping when they no longer fit. The contact column starts as wide as its longest
	   line, so an email address stays whole: it shares a line with the link columns only where it fits there whole,
	   and otherwise takes a line of its own. */
	.footer__columns {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xl) var(--so-space-lg);
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		border-block-start: 1px solid var(--footer-rule);
	}
	.footer__column {
		flex: 1 1 10rem;
		min-width: 0;
	}
	.footer__column:where(.footer__column--contact) {
		flex-basis: auto;
	}
	/* Phones: two groups of links side by side, and the contact details across both. */
	@media (max-width: 599.98px) {
		.footer {
			padding-block: var(--so-space-xl) var(--so-space-lg);
		}
		.footer__lead {
			gap: var(--so-space-md);
			padding-block-end: var(--so-space-lg);
		}
		.footer__columns {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-lg) var(--so-space-md);
			padding-block: var(--so-space-md);
		}
		.footer__column:where(.footer__column--contact) {
			grid-column: 1 / -1;
		}
	}
	.footer__heading {
		margin-block-end: var(--so-space-sm);
		color: var(--footer-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.footer__list,
	.footer__legal,
	.footer__social {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* A link that wraps keeps the same air above and below it as one that fits, so the columns keep their rhythm. */
	:where(.footer__list) :global(.footer__link) {
		display: inline-flex;
		align-items: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		padding-block: 0.6875rem;
		color: inherit;
		font-size: var(--so-text-body-size);
		line-height: 1.3;
	}
	:where(.footer__contact) :global(.footer__link) {
		font-variant-numeric: tabular-nums;
	}
	:where(.footer) :global(.footer__link:where([aria-current='page'])) {
		text-decoration: underline;
		text-underline-offset: 5px;
		text-decoration-thickness: 1px;
	}
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-sm);
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: inline-grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 1px solid var(--footer-rule);
		border-radius: var(--so-radius-sm);
		color: inherit;
	}

	/* The small print: copyright and registration at the start, the policy links at the end. */
	.footer__base {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--so-space-md) var(--so-space-xl);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--footer-rule);
		color: var(--footer-quiet);
	}
	.footer__small {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 46em;
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
	}
	:where(.footer__legal) :global(.footer__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-block-start: calc(-1 * var(--so-space-sm));
		color: inherit;
	}
	@media (hover: hover) {
		:where(.footer) :global(.footer__link:where(:hover)) {
			text-decoration: underline;
			text-underline-offset: 5px;
			text-decoration-thickness: 1px;
		}
		:where(.footer__social) :global(.footer__social-link:where(:hover)) {
			border-color: currentColor;
		}
	}

	/* One row: the brand and links share a line above the small print. */
	:where(.footer--layout-minimal) .footer__columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
	}
	:where(.footer--layout-minimal) .footer__list {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
	}

	@media (min-width: 900px) {
		.footer__lead {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--footer-brand-share) / 12) minmax(0, 1fr);
			gap: var(--so-grid-gutter);
		}
		.footer__column {
			flex-basis: 10rem;
		}
		.footer__column:where(.footer__column--contact) {
			flex-basis: auto;
		}
	}
</style>
