<script>
	/**
	 * Footer, Mullion's ruled footer: three rows hung from hairlines on the page's ground. First the one conversion
	 * prompt (a line and its action, which shows once it has a label and somewhere to go), then a single row holding
	 * the studio (name, tagline, social links), up to four columns of page links, each under its heading (a link shows
	 * in the column its Column names) and the contact details; then the small print. With One row, the studio, every
	 * page link in list order and then the contact details sit in one ruled row, with no headings: the colophon of a
	 * printed catalogue. A Signup form in the Newsletter sign-up slot comes before the small print. A link to the page
	 * being shown is marked as the current page, and the prompt is left out on the page its action leads to: a visitor
	 * already there is not asked to go there.
	 *
	 * With Show logo, the logo (the footer's own, or else the shared header's, which the editor hands it) stands before
	 * the name, decorative beside it; with Show site name off the name is still there for screen readers.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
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
		tagline = 'Houses, rooms and the pictures that describe them.',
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
		prompt = 'Planning a project? We would like to hear about it.',
		promptLabel = '',
		promptLink = null,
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
	const route = (href) => (href.length > 1 && href.endsWith('/') ? href.slice(0, -1) : href);
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && route(link.href) === current;
	/**
	 * Whether a page link goes to the section the page is in (an index such as /journal/, on an essay under it): only
	 * while no page link goes to the page itself, and only the deepest such section, so one link is marked at a time.
	 */
	const isWithin = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && route(link.href) !== '/' && !!current?.startsWith(`${route(link.href)}/`);
	const section = $derived.by(() => {
		const all = (Array.isArray(links) ? links : []).map((item) => item?.link);
		if (all.some(isCurrent)) return undefined;
		return all.filter(isWithin).map((link) => route(link.href)).sort((a, b) => b.length - a.length)[0];
	});
	const marked = (link) => (isCurrent(link) ? 'page' : section && isWithin(link) && route(link.href) === section ? 'true' : undefined);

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
	/** Whether there is anything beside the studio: page links or contact details. */
	const grouped = $derived(columns.length > 0 || has(contact));
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	// The prompt's words show while there are any; its action follows once it has a label and somewhere to go. On the
	// page the action leads to, the whole row is left out.
	const promptHere = $derived(has(promptLabel) && isCurrent(promptLink));
	const promptShown = $derived(!promptHere && (has(prompt) || (has(promptLabel) && has(promptLink))));
	const actionShown = $derived(has(promptLabel) && has(promptLink));
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		{#if oneRow}
			<!-- The footer's split runs between the studio and the first row beside it: the prompt, or with none the links. -->
			{#if promptShown}<div class={['footer__opening', so_o?.minimalLinksRail]}>{@render promptRow()}</div>{/if}
			<div class="footer__pair">
				<div class={['footer__studio', so_o?.minimalStudioRail]}>{@render studio()}</div>
				<div class={['footer__rail', !promptShown && so_o?.minimalLinksRail]}>
					{#if grouped}<div class={['footer__columns', so_o?.columns]}>{@render groups()}</div>{/if}
				</div>
			</div>
		{:else}
			{#if promptShown}{@render promptRow()}{/if}
			<div class={['footer__columns', so_o?.columns]}>
				<div class={['footer__studio', so_o?.studioRail]}>{@render studio()}</div>
				{#if grouped}<div class={['footer__end', so_o?.linksRail]}>{@render groups()}</div>{/if}
			</div>
		{/if}
		{#if slot_newsletter}<div class="footer__newsletter">{@render slot_newsletter()}</div>{/if}
		<div class={['footer__small', so_o?.smallPrint]}>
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

{#snippet promptRow()}
	<div class={['footer__prompt', so_o?.prompt]}>
		{#if has(prompt)}<p data-so-text={so_text?.('prompt')} class={['footer__prompt-text', so_o?.promptText]}>{prompt}</p>{/if}
		{#if actionShown}
			<SoLink data-so-text={so_text?.('promptLabel')} link={promptLink} appearance={oneRow ? 'text' : 'primary'} class={['footer__action', so_o?.action]}>{promptLabel}</SoLink>
		{/if}
	</div>
{/snippet}

{#snippet studio()}
	{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
	<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && named && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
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
{/snippet}

<!-- The links and the contact details. -->
{#snippet groups()}
	{#if columns.length}
		<div class={['footer__links', so_o?.linkGroups]}>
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
							<li><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="plain" aria-current={marked(item.link)} class={['footer__link', so_o?.link, marked(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				</nav>
			{/each}
		</div>
	{/if}
	{#if has(contact)}
		<div class="footer__contact">
			{#if has(contactHeading) && !oneRow}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
			<ul class="footer__list">
				{#each contact as item (item.id)}
					<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
				{/each}
			</ul>
		</div>
	{/if}
{/snippet}

<style>
	.footer {
		/* Its small pictures are never mounted, whatever the look does with photographs. */
		--so-space-mount: 0px;
		--so-color-mount: transparent;
		--footer-rule: color-mix(in srgb, currentColor 20%, transparent);
		--footer-muted: var(--so-color-muted);
		padding-block: var(--so-space-3xl);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* On the page's own ground the section above already ends in its own space: the footer adds none above its first
	   rule, so the closing prompt is not stranded after a double gap. A footer on a ground of its own keeps it. */
	.footer:where(:not(.footer--tone-light, .footer--tone-inverse)) {
		padding-block-start: 0;
	}
	.footer:where(.footer--tone-light) {
		background: var(--so-color-surface-alt);
	}
	/* Dark: what is drawn straight on it (the action) takes its light ink from the base stylesheet's tone hooks. */
	.footer:where(.footer--tone-inverse) {
		--footer-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the rows, each hung from its own hairline. Its split is how many of twelve columns the studio
	   takes in One row, from desktop up. */
	.footer__inner {
		--footer-minimal-split: 3;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.footer__prompt,
	.footer__columns,
	.footer__newsletter,
	.footer__small {
		border-block-start: 1px solid var(--footer-rule);
	}

	/* The prompt: a line at the start and its one action at the end of the same row. */
	.footer__prompt {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-lg) var(--so-space-xl);
		padding-block: var(--so-space-xl);
	}
	@media (min-width: 768px) {
		.footer__prompt {
			padding-block: var(--so-space-2xl);
		}
	}
	/* Wide enough to keep a one-sentence prompt on one line beside its action. */
	.footer__prompt-text {
		max-width: 36em;
		text-wrap: balance;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}

	/* The Columns part: one row, stacked on a phone. Its split is how many of twelve columns the studio takes beside the
	   links, from desktop up. In One row it holds the links and the contact details alone. */
	.footer__columns {
		--footer-brand-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		padding-block: var(--so-space-xl);
	}
	.footer__studio {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
		/* A long name breaks inside a narrow share rather than running into the links. */
		overflow-wrap: anywhere;
	}
	.footer__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.footer__tagline {
		max-width: 24em;
		color: var(--footer-muted);
	}
	:where(.footer__studio) :global(.footer__logo) {
		width: auto;
		max-width: 10rem;
		height: var(--so-space-xl);
		object-fit: contain;
	}
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		margin-block-start: var(--so-space-xs);
		margin-inline-start: calc(-1 * var(--so-space-xs));
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		color: var(--footer-muted);
		text-decoration: none;
	}
	@media (hover: hover) {
		:where(.footer__social) :global(.footer__social-link:where(:hover)) {
			color: currentColor;
		}
	}

	/* The links and the contact details, stacked as far apart as the row stacks the studio and them. */
	.footer__end {
		display: flex;
		flex-direction: column;
		row-gap: inherit;
		min-width: 0;
	}
	.footer__links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-lg) var(--so-space-2xl);
		min-width: 0;
	}
	.footer__column,
	.footer__contact {
		min-width: 0;
	}
	.footer__heading {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--footer-muted);
	}
	/* Links are a whole 44px target; the row of them takes no more room than their text. Hover is an underline, where
	   the click lands. */
	:where(.footer__list, .footer__legal) :global(.footer__link) {
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	:where(.footer__list, .footer__legal) :global(.footer__link:where([aria-current='page'], [aria-current='true'])) {
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.footer__list, .footer__legal) :global(.footer__link:where(:hover)) {
			text-decoration: underline;
			text-decoration-thickness: max(1px, 0.0625em);
			text-underline-offset: 0.2em;
		}
	}

	.footer__newsletter {
		padding-block: var(--so-space-xl);
	}

	/* The small print: the copyright and the policy links on one rule. */
	.footer__small {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 var(--so-space-xl);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--footer-muted);
	}
	.footer__copyright {
		padding-block: var(--so-space-xs);
		overflow-wrap: anywhere;
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
	}

	/* From desktop up the row sits on the site grid: the studio takes its share, and the contact details keep three
	   columns at the end, so the links give or take what the studio does. */
	@media (min-width: 1024px) {
		.footer__columns {
			--footer-grid: max(3, var(--so-grid-columns));
			--footer-studio: round(max(1, min(var(--footer-grid) - 2, var(--footer-grid) * var(--footer-brand-split) / 12)), 1);
			--footer-nav: round(max(1, min(var(--footer-grid) - var(--footer-studio) - 1, var(--footer-grid) * (9 - var(--footer-brand-split)) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--footer-grid), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.footer__studio {
			grid-column: 1 / span var(--footer-studio);
		}
		.footer__end {
			display: grid;
			grid-column: calc(var(--footer-studio) + 1) / -1;
			grid-template-columns: subgrid;
			align-items: start;
		}
		.footer__links {
			grid-column: 1 / span var(--footer-nav);
		}
		.footer__contact {
			grid-column: calc(var(--footer-nav) + 1) / -1;
		}
	}
	/* One row, signed like a print: the name and what the studio does in the first columns, level with the prompt; the
	   links, the email and the small print on the line under them. One rule above it all, none inside. */
	:where(.footer--layout-minimal) :is(.footer__prompt, .footer__columns, .footer__small) {
		border-block-start: 0;
	}
	:where(.footer--layout-minimal) .footer__inner {
		gap: var(--so-space-xl);
		border-block-start: 1px solid var(--footer-rule);
		padding-block-start: var(--so-space-xl);
	}
	:where(.footer--layout-minimal) .footer__prompt {
		flex-direction: column;
		align-items: start;
		gap: 0;
		padding-block: 0 var(--so-space-md);
	}
	:where(.footer--layout-minimal) .footer__prompt-text {
		max-width: 26em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.footer--layout-minimal .footer__prompt) :global(.footer__action) {
		padding-block: calc((44px - 1em * var(--so-text-button-line-height)) / 2);
	}
	.footer__pair {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.footer__rail {
		min-width: 0;
	}
	@media (max-width: 767.98px) {
		.footer__rail:where(:empty) {
			display: none;
		}
	}
	:where(.footer--layout-minimal) .footer__columns {
		display: flex;
		gap: var(--so-space-md);
		padding-block: 0;
	}
	:where(.footer--layout-minimal) .footer__studio {
		gap: var(--so-space-2xs);
	}
	:where(.footer--layout-minimal) .footer__links {
		gap: 0 var(--so-space-lg);
	}
	:where(.footer--layout-minimal) .footer__list {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
	}
	/* Here the page links are one list, so the gap set on Link columns is the one between its links. */
	:where(.footer--layout-minimal .footer__links) :is(.footer__column, .footer__list) {
		column-gap: inherit;
	}
	:where(.footer--layout-minimal) .footer__small {
		padding-block-end: var(--so-space-lg);
	}
	.footer:where(.footer--layout-minimal) {
		padding-block-end: 0;
	}
	@media (min-width: 768px) {
		:where(.footer--layout-minimal) .footer__columns {
			flex-flow: row wrap;
			align-items: baseline;
			justify-content: space-between;
			gap: 0 var(--so-space-xl);
			min-width: 0;
		}
	}
	@media (min-width: 1024px) {
		:where(.footer--layout-minimal) .footer__inner {
			--footer-grid: max(4, var(--so-grid-columns));
			--footer-rail: round(max(1, min(var(--footer-grid) - 1, var(--footer-grid) * var(--footer-minimal-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--footer-grid), minmax(0, 1fr));
			gap: var(--so-space-2xl) var(--so-grid-gutter);
			align-items: start;
		}
		.footer__pair {
			display: contents;
		}
		:where(.footer--layout-minimal) .footer__studio {
			grid-column: 1 / span var(--footer-rail);
			grid-row: 1;
		}
		.footer__opening {
			grid-column: calc(var(--footer-rail) + 1) / -1;
			grid-row: 1;
		}
		:where(.footer--layout-minimal) .footer__prompt {
			padding-block-end: var(--so-space-lg);
		}
		/* With no prompt (the page its action leads to) the links take its place beside the name. */
		.footer__rail {
			grid-column: calc(var(--footer-rail) + 1) / -1;
			grid-row: 2;
		}
		:where(.footer__inner:not(:has(.footer__prompt))) .footer__rail {
			grid-row: 1;
		}
		:where(.footer--layout-minimal) .footer__small {
			grid-column: 1 / span var(--footer-rail);
			grid-row: 2;
		}
		:where(.footer--layout-minimal) .footer__small:where(:has(.footer__legal)) {
			grid-column: 1 / -1;
			grid-row: 3;
		}
		:where(.footer--layout-minimal) .footer__newsletter {
			grid-column: calc(var(--footer-rail) + 1) / -1;
			grid-row: 4;
		}
		:where(.footer--layout-minimal) .footer__copyright {
			padding-block: calc((44px - 1em * var(--so-text-small-line-height)) / 2);
		}
	}
</style>
