<script>
	/**
	 * Footer. The strong move: what a visitor came to a footer for comes first. The identity and its tagline, then
	 * the contact details as ruled facts under their heading, each row labelled (Where, When, Phone, Email) as the
	 * theme's key facts are elsewhere, as a description list (a row left without a label stays a plain row of its own, in
	 * its place, never filed under the label above it); then up to four columns of page links,
	 * each under its heading (a link shows in the column its Column names), then the copyright, the policy links and
	 * the social links on one hairline. With One row, every page link is in one list, in list order, with no column
	 * headings or contact details. A Signup form in the Newsletter sign-up slot comes before the small print. A link
	 * to the page being shown is marked as the current page.
	 *
	 * With Show logo, the logo (the footer's own, or else the shared header's, which the editor hands it) stands before
	 * the name, decorative beside it; with Show site name off the name is still there for screen readers.
	 *
	 * Its Drawing is the place after everyone has gone home (boots under the bench, chairs stacked by the piano, passes
	 * handed back), standing on the line over the small print; the contact facts are then open on the ground, in larger
	 * words, with no panel round them.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
	 *
	 * Its Dark tone (the default) is the inverse ground: the base stylesheet gives the default tone the light ground's
	 * link and button colours, so the footer sets the dark ground's (the --so-surface-ink properties) itself.
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Open Hands Initiative',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'A volunteer-run charity offering practical help to neighbours.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Find us',
		contact,
		copyright = `© ${new Date().getFullYear()} Open Hands Initiative.`,
		legal = [],
		social = [],
		slot_newsletter = undefined,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_drawing = 'none',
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
		const items = (Array.isArray(links) ? links : []).filter((item) => has(item?.label));
		if (oneRow) return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
	const logoShown = $derived(!!showLogo && !!logo?.src);
	// The contact rows in runs, in their order: labelled rows are a description list (each label, then what it labels),
	// and rows with no label a plain list, so a detail is never read as belonging to the label above it.
	const runs = $derived.by(() => {
		const out = [];
		for (const item of Array.isArray(contact) ? contact : []) {
			if (!has(item?.label)) continue;
			const labelled = has(item.term);
			const last = out.at(-1);
			if (last?.labelled === labelled) last.items.push(item);
			else out.push({ id: item.id, labelled, items: [item] });
		}
		return out;
	});
	const named = $derived(has(siteName));
	const hasIdentity = $derived(named || logoShown || has(tagline));
	const hasLead = $derived(hasIdentity || (!oneRow && runs.length > 0));
	// A single row has no contact panel, so both split controls belong to the columns layout.
	const besideContact = $derived(hasIdentity && !oneRow && runs.length > 0 && columns.length > 1);
	// Keep only a named destination for each social icon.
	const policies = $derived((Array.isArray(legal) ? legal : []).filter((item) => has(item?.label)));
	const socialLinks = $derived((Array.isArray(social) ? social : []).filter((item) => has(item?.label) && has(item.link) && has(item.icon)));
	const hasBase = $derived(has(copyright) || policies.length > 0 || socialLinks.length > 0);
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, `footer--drawing-${variant_drawing}`, variant_drawing !== 'none' && 'footer--drawn', so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		{#if hasLead || columns.length}
			<div class={['footer__columns', columns.length < 2 && 'footer__columns--few', so_o?.columns]}>
				{#if hasLead}
					<div class={['footer__lead', besideContact && so_o?.contactLead]}>
						{#if hasIdentity}
							<div class={['footer__who', so_o?.identity]}>
								{#if logoShown || named}
									<div class="footer__identity">
										{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
										{#if named}
											<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
										{/if}
									</div>
								{/if}
								{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
							</div>
						{/if}
						{#if runs.length && !oneRow}
							<div class={['footer__contact-panel', so_o?.contactPanel]}>
								{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
								{#each runs as run (run.id)}
									{#if run.labelled}
										<dl class="footer__contact footer__contact--facts">
											{#each run.items as item (item.id)}
												<div class={['footer__contact-row', so_o?.contactRow]}>
													<dt data-so-text={so_text?.('contact.term', item.id)} class="footer__term">{item.term}</dt>
													<dd class="footer__detail">{@render contactLink(item)}</dd>
												</div>
											{/each}
										</dl>
									{:else}
										<ul class="footer__contact">
											{#each run.items as item (item.id)}
												<li class={['footer__contact-row', so_o?.contactRow]}>{@render contactLink(item)}</li>
											{/each}
										</ul>
									{/if}
								{/each}
							</div>
						{/if}
					</div>
				{/if}
				{#if columns.length}
					<div class={['footer__nav', `footer__nav--${columns.length}`, columns.length > 1 && so_o?.nav]}>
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
		{/if}
		{@render slot_newsletter?.()}
		{#if variant_drawing !== 'none'}
			<div class="footer__end">
				<div class="footer__scene">{@render scene()}</div>
				{@render small()}
			</div>
		{:else}{@render small()}{/if}
	</div>
</footer>

<!-- A detail that leads somewhere (a phone number, an email address) is a text link, underlined at rest, so it reads as
     one beside a detail that is only words (an address, the hours). -->
{#snippet contactLink(item)}
	<SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance={item.link?.href ? 'link' : 'plain'} aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink>
{/snippet}

<!-- The small print: the copyright, the policy links and the social links. -->
{#snippet small()}
	{#if hasBase}
		<div class="footer__base">
			{#if has(copyright)}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
			{#if policies.length}
				<ul class="footer__legal">
					{#each policies as item (item.id)}
						<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
					{/each}
				</ul>
			{/if}
			{#if socialLinks.length}
				<ul class="footer__social">
					{#each socialLinks as item (item.id)}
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
{/snippet}

<!-- The drawings, each standing on the foot of a 600 by 120 frame. -->
{#snippet scene()}
	<svg class={['footer__drawing', so_o?.drawing]} viewBox="0 0 600 120" fill="none" aria-hidden="true">
		{#if variant_drawing === 'boots'}
			<path class="footer__tint" d="M20 26h560v14H20z" />
			<path class="footer__pen" d="M46 40v80M554 40v80" />
			<g transform="translate(100 60)"><path class="footer__flat" d="M0 0h24v36h14q16 0 16 14v10H0z" />
			<path class="footer__pen" d="M0 10h24M0 52h54" /></g>
			<g transform="translate(74 60)"><path class="footer__flat" d="M0 0h24v36h14q16 0 16 14v10H0z" />
			<path class="footer__pen" d="M0 10h24M0 52h54" /></g>
			<g transform="translate(212 60)"><path class="footer__card" d="M0 0h24v36h14q16 0 16 14v10H0z" />
			<path class="footer__pen" d="M0 10h24M0 52h54" /></g>
			<g transform="translate(186 60)"><path class="footer__card" d="M0 0h24v36h14q16 0 16 14v10H0z" />
			<path class="footer__pen" d="M0 10h24M0 52h54" /></g>
			<g transform="translate(324 60)"><path class="footer__tint" d="M0 0h24v36h14q16 0 16 14v10H0z" />
			<path class="footer__pen" d="M0 10h24M0 52h54" /></g>
			<g transform="translate(298 60)"><path class="footer__tint" d="M0 0h24v36h14q16 0 16 14v10H0z" />
			<path class="footer__pen" d="M0 10h24M0 52h54" /></g>
			<g transform="translate(408 120) rotate(-90)"><path class="footer__flat" d="M0 0h24v36h14q16 0 16 14v10H0z" />
			<path class="footer__pen" d="M0 10h24M0 52h54" /></g>
			<g transform="translate(486 60)"><path class="footer__flat" d="M0 0h24v36h14q16 0 16 14v10H0z" />
			<path class="footer__pen" d="M0 10h24M0 52h54" /></g><path class="footer__flat" d="M96 26q0-24 34-24t34 24z" />
			<path class="footer__pen" d="M84 26h92" />
		{:else if variant_drawing === 'chairs'}
			<path class="footer__pen" d="M46 18V120M102 18V120" />
			<path class="footer__flat" d="M40 4h68v28H40z" />
			<path class="footer__flat" d="M37 56h74v10H37z" />
			<path class="footer__card" d="M37 68h74v10H37z" />
			<path class="footer__tint" d="M37 80h74v10H37z" />
			<path class="footer__flat" d="M37 92h74v10H37z" />
			<path class="footer__pen" d="M158 42V120M214 42V120" />
			<path class="footer__card" d="M152 28h68v28H152z" />
			<path class="footer__card" d="M149 80h74v10H149z" />
			<path class="footer__tint" d="M149 92h74v10H149z" />
			<path class="footer__tint" d="M282 10h168v110H282z" />
			<path class="footer__card" d="M272 10h188v12H272z" />
			<path class="footer__flat" d="M270 60h192v18H270z" />
			<path class="footer__pen" d="M286 78v42M446 78v42M312 34h108" />
			<path class="footer__pen footer__pen--print" d="M286 60v9M293 60v9M307 60v9M314 60v9M321 60v9M335 60v9M342 60v9M356 60v9M363 60v9M370 60v9M384 60v9M391 60v9M405 60v9M412 60v9M419 60v9M433 60v9M440 60v9" />
			<path class="footer__pen" d="M354 120v-8h-8M378 120v-8h8" />
			<path class="footer__card" d="M492 92h70v10h-70z" />
			<path class="footer__pen" d="M500 102v18M554 102v18" />
		{:else if variant_drawing === 'passes'}
			<path class="footer__strap" d="M54 14L70 44L86 14" />
			<path class="footer__flat" d="M45 44h50v54h-50z" />
			<path class="footer__pen footer__pen--print" d="M63 54h14M56 70h28M56 83h18" />
			<path class="footer__strap" d="M118 14L134 38L150 14" />
			<path class="footer__card" d="M109 38h50v54h-50z" />
			<path class="footer__pen" d="M127 48h14M120 64h28M120 77h18" />
			<path class="footer__strap" d="M182 14L198 46L214 14" />
			<path class="footer__tint" d="M173 46h50v54h-50z" />
			<path class="footer__pen" d="M191 56h14M184 72h28M184 85h18" />
			<path class="footer__strap" d="M246 14L262 40L278 14" />
			<path class="footer__flat" d="M237 40h50v54h-50z" />
			<path class="footer__pen footer__pen--print" d="M255 50h14M248 66h28M248 79h18" />
			<path class="footer__strap" d="M374 14L390 44L406 14" />
			<path class="footer__card" d="M365 44h50v54h-50z" />
			<path class="footer__pen" d="M383 54h14M376 70h28M376 83h18" />
			<path class="footer__strap" d="M438 14L454 38L470 14" />
			<path class="footer__flat" d="M429 38h50v54h-50z" />
			<path class="footer__pen footer__pen--print" d="M447 48h14M440 64h28M440 77h18" />
			<path class="footer__strap" d="M502 14L518 46L534 14" />
			<path class="footer__card" d="M493 46h50v54h-50z" />
			<path class="footer__pen" d="M511 56h14M504 72h28M504 85h18" />
			<path class="footer__pen footer__pen--thick" d="M26 12h548M34 12v108M566 12v108" />
		{:else if variant_drawing === 'tools'}
			<path class="footer__flat" d="M30 62h150v58H30z" />
			<path class="footer__pen" d="M30 81h150M30 100h150M48 62v58M162 62v58" />
			<path class="footer__tint" d="M232 0h34v10h-34z" />
			<path class="footer__pen footer__pen--thick" d="M249 10v64" />
			<path class="footer__card" d="M228 70h42v26q0 14-21 24-21-10-21-24z" />
			<path class="footer__pen footer__pen--thick" d="M352 52q28-44 52 0" />
			<path class="footer__tint" d="M344 50h68l6 70h-80z" />
			<path class="footer__tint" d="M340 92l-34-42 8-7 28 26z" />
			<path class="footer__pen" d="M296 52l24-18" />
			<path class="footer__pen footer__pen--thick" d="M486 62V44h52v18" />
			<path class="footer__flat" d="M452 62h120v58H452z" />
			<path class="footer__pen" d="M452 84h120" />
			<path class="footer__card" d="M500 76h24v18h-24z" />
		{:else if variant_drawing === 'books'}
			<path class="footer__tint" d="M30 96h170v24H30z" />
			<path class="footer__flat" d="M44 72h150v24H44z" />
			<path class="footer__card" d="M36 52h140v20H36z" />
			<path class="footer__pen" d="M52 96v24M66 72v24M58 52v20" />
			<path class="footer__flat" d="M66 38h92v14H66z" />
			<path class="footer__card" d="M158 38l20 7-20 7z" />
			<path class="footer__flat" d="M270 14h26v106h-26z" />
			<path class="footer__card" d="M296 28h20v92h-20z" />
			<path class="footer__tint" d="M316 8h30v112h-30z" />
			<path class="footer__card" d="M346 22h22v98h-22z" />
			<path class="footer__flat" d="M384 24l26-7 26 96-26 7z" />
			<path class="footer__pen" d="M270 32h26M316 28h30M316 100h30M346 40h22" />
			<path class="footer__flat" d="M506 18h12v46h-12z" />
			<path class="footer__card" d="M524 6h12v58h-12z" />
			<path class="footer__tint" d="M494 58h54l-5 62h-44z" />
		{/if}
	</svg>
{/snippet}

<style>
	/* The Dark tone (the default) is the inverse ground, with the dark ground's colours for what is drawn on it; Light is
	   the alternate ground over a hairline. */
	.footer {
		--so-footer-line: color-mix(in srgb, currentColor 20%, transparent);
		--so-footer-muted: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.footer:where(.footer--tone-light) {
		--so-footer-line: var(--so-color-border);
		--so-footer-muted: var(--so-color-muted);
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		border-block-start: 1px solid var(--so-color-border);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}

	/* The Container part: the page's content width, its rows (the columns, a newsletter, the small print) a step apart. */
	.footer__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Columns part: the lead (identity and contact) first, then the navigation. A column on a phone. */
	.footer__columns {
		--footer-brand-split: 9;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	.footer__lead {
		--footer-identity-split: 4;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	/* The name and the line under it. */
	.footer__who {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: 100%;
	}
	.footer__identity {
		display: flex;
		max-width: 100%;
		align-items: center;
		gap: var(--so-space-sm);
	}
	:where(.footer__identity) :global(.footer__logo) {
		width: auto;
		min-width: 0;
		max-width: min(160px, 100%);
		height: 36px;
		object-fit: contain;
	}
	:where(.footer__identity:has(> .footer__name:not(.so-visually-hidden))) :global(.footer__logo) {
		max-width: min(35%, 160px);
	}
	.footer__name {
		min-width: 0;
		overflow-wrap: anywhere;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.footer__tagline {
		max-width: 26em;
		color: var(--so-footer-muted);
	}
	.footer__tagline,
	.footer__copyright {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}

	/* The contact details: first in the footer after the identity, ruled facts as the theme's key facts are, open on the
	   ground (no box): a heading, then each row between hairlines, its label in a column of its own and the detail
	   beside it, the label over the detail on the narrowest phones. */
	.footer__contact-panel {
		align-self: stretch;
		margin-block-start: var(--so-space-md);
	}
	:where(.footer__contact-panel) > .footer__heading {
		margin-block-end: var(--so-space-xs);
	}
	.footer__contact {
		border-block-start: 1px solid var(--so-footer-line);
	}
	.footer__contact-row {
		border-block-end: 1px solid var(--so-footer-line);
	}
	:where(.footer__contact--facts) > .footer__contact-row {
		display: grid;
		grid-template-columns: 5.5rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: baseline;
	}
	/* Runs of labelled and unlabelled rows follow on as one ruled list. */
	:where(.footer__contact) + .footer__contact {
		border-block-start: 0;
	}
	.footer__term {
		padding-block: var(--so-space-xs);
		color: var(--so-footer-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	@media (min-width: 600px) {
		:where(.footer__contact--facts) > .footer__contact-row {
			grid-template-columns: 6.5rem minmax(0, 1fr);
		}
	}
	/* On a phone an email address takes the whole width under its label, so a long one is never split mid-word; below
	   360 px every row does. */
	@media (max-width: 479.98px) {
		:where(.footer__contact--facts) > .footer__contact-row:where(:has(:global(a[href^='mailto:']))) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.footer__contact-row:has(:global(a[href^='mailto:']))) > .footer__term {
			padding-block-end: 0;
		}
	}
	@media (max-width: 359.98px) {
		:where(.footer__contact--facts) > .footer__contact-row {
			grid-template-columns: minmax(0, 1fr);
		}
		.footer__term {
			padding-block-end: 0;
		}
	}

	/* A column's heading: the sentence-case label of the theme, in the ground's own ink. */
	.footer__heading {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	:where(.footer__column) > .footer__heading {
		margin-block-end: var(--so-space-xs);
	}

	.footer__nav {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	/* On a phone the page lists stand two side by side. */
	@media (min-width: 360px) and (max-width: 767.98px) {
		.footer__nav {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-lg) var(--so-space-md);
		}
	}
	.footer__list {
		display: flex;
		flex-direction: column;
	}

	/* Links: the ink, no resting underline, a whole 44 px row on a phone. Under the pointer an underline arrives. */
	:where(.footer__list, .footer__contact-row, .footer__legal) :global(.footer__link) {
		display: flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		padding-block: var(--so-space-xs);
		color: inherit;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: 1.35;
		text-underline-offset: 0.2em;
	}
	/* Page and policy links have no resting underline; a contact detail that leads somewhere keeps the text link's. */
	:where(.footer__list, .footer__legal) :global(.footer__link) {
		text-decoration: none;
	}
	:where(.footer__contact-row) :global(.footer__link) {
		font-size: var(--so-text-body-size);
		font-family: var(--so-text-body-family);
		line-height: 1.4;
	}
	/* The link to the page shown: the shell's "you are here" tab, a 3 px bar at its start (the highlight on the dark
	   ground, the brand on the light), and the button weight. Only in the page and policy links: a contact fact that
	   happens to lead to the page shown (the hours to the programmes, the address to the venue) stays a fact. */
	:where(.footer__list, .footer__legal) :global(.footer__link:where([aria-current='page'])) {
		padding-inline-start: var(--so-space-xs);
		border-inline-start: 3px solid var(--so-color-accent);
		font-weight: var(--so-text-button-weight);
	}
	:where(.footer--tone-light) :where(.footer__list, .footer__legal) :global(.footer__link:where([aria-current='page'])) {
		border-color: var(--so-color-brand);
	}
	@media (hover: hover) {
		:where(.footer__list, .footer__contact-row, .footer__legal) :global(.footer__link:where([href]:hover)) {
			text-decoration-line: underline;
		}
	}
	:where(.footer__legal) :global(.footer__link) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
	}
	/* A contact row that is only words (an address, the hours) reads as text, not as a link. */
	:where(.footer__contact-row) :global(.footer__link:where(:not([href]))) {
		color: inherit;
	}

	/* The base row: the copyright, the policy links and the social links on one hairline. */
	.footer__base {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm) var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--so-footer-line);
	}
	.footer__copyright {
		color: var(--so-footer-muted);
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border: 1px solid var(--so-footer-line);
		border-radius: var(--so-radius-sm);
		color: inherit;
		font-size: var(--so-text-body-size);
	}
	@media (hover: hover) {
		:where(.footer__social) :global(.footer__social-link:where(:hover)) {
			border-color: currentColor;
		}
	}

	/* One row: the identity, one list of links across, and the small print under; no contact panel. */
	:where(.footer--layout-minimal) .footer__list {
		flex-direction: row;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
	}

	@media (min-width: 600px) {
		.footer__base {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
		}
		.footer__social {
			margin-inline-start: auto;
		}
		.footer__nav {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-xl) var(--so-space-lg);
			align-content: start;
		}
	}

	/* From desktop: the lead takes five of twelve columns and the navigation the rest, up to four columns of links across
	   it, so the contact panel is the first thing on the footer's start edge. */
	@media (min-width: 1024px) {
		.footer__columns {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.footer__lead {
			grid-column: 1 / span 5;
		}
		.footer__nav {
			grid-column: 7 / -1;
			grid-template-columns: repeat(auto-fit, minmax(min(7.5rem, 100%), 1fr));
		}
		/* One column of links or none: the identity and contact take the room the other columns would, so an address or an
		   email keeps to a line or two, and the one list keeps a column's width at the end. */
		:where(.footer__columns--few) .footer__lead {
			grid-column: 1 / span 7;
		}
		:where(.footer__columns--few) .footer__nav {
			grid-column: 9 / -1;
		}
		:where(.footer--layout-minimal) .footer__columns {
			display: flex;
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			justify-content: space-between;
		}
		:where(.footer--layout-minimal) .footer__lead,
		:where(.footer--layout-minimal) .footer__nav {
			grid-column: auto;
		}
	}

	/*
	 * The footer leads with who and where: the name set large at the start and the contact facts joined beside it in one
	 * panel, a cell each; the page links follow in their own row.
	 */
	.footer:where(.footer--layout-default) {
		padding-block-end: var(--so-space-xl);
	}
	:where(.footer--layout-default) .footer__name {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.footer--layout-default) .footer__tagline {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	@media (min-width: 768px) {
		:where(.footer--layout-default) .footer__contact--facts {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 1px;
			overflow: hidden;
			border: 0;
			border-radius: var(--so-radius-board, var(--so-radius-lg));
		}
		.footer__contact--facts:where(.footer--layout-default *):where(:has(> :nth-child(3):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.footer--layout-default .footer__contact--facts) > .footer__contact-row {
			display: block;
			padding: var(--so-space-lg);
			border: 0;
			background: color-mix(in srgb, currentColor 11%, transparent);
		}
		:where(.footer--layout-default .footer__contact--facts:not(:has(> :nth-child(3):last-child))) > .footer__contact-row:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		:where(.footer--layout-default .footer__contact--facts) .footer__term {
			padding: 0;
		}
		:where(.footer--layout-default .footer__contact--facts) :global(.footer__link) {
			font-size: var(--so-text-lead-size);
			overflow-wrap: anywhere;
		}
	}
	@media (min-width: 1024px) {
		.footer:where(.footer--layout-default) {
			padding-block: var(--so-space-section) var(--so-space-lg);
		}
		:where(.footer--layout-default .footer__columns:not(.footer__columns--few)) .footer__lead:where(:has(> .footer__contact-panel)) {
			flex-direction: row;
			column-gap: var(--so-grid-gutter);
			grid-column: 1 / span var(--footer-brand-split);
		}
		:where(.footer--layout-default .footer__columns:not(.footer__columns--few) .footer__lead:has(> .footer__contact-panel)) > .footer__who {
			/* The hair keeps a share that is whole pixels from rounding down to just under them. */
			flex: 0 0 calc((100% - var(--so-grid-gutter)) * var(--footer-identity-split) / 12 + 0.005px);
		}
		:where(.footer--layout-default .footer__columns:not(.footer__columns--few) .footer__lead) > .footer__contact-panel {
			flex: 1 1 0;
			min-width: 0;
			margin-block-start: 0;
		}
		:where(.footer--layout-default .footer__columns:not(.footer__columns--few) .footer__contact--facts) > .footer__contact-row {
			padding: var(--so-space-md);
		}
		:where(.footer--layout-default .footer__columns:not(.footer__columns--few) .footer__contact--facts) :global(.footer__link) {
			font-size: var(--so-text-body-size);
		}
		:where(.footer--layout-default .footer__columns:not(.footer__columns--few) .footer__lead:has(> .footer__contact-panel)) + .footer__nav {
			grid-column: calc(var(--footer-brand-split) + 1) / -1;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-md);
		}
	}
	/* A small desktop: the name and the contact panel take the whole row and the page links the next one, so the cells stay
	   wide enough for an email address and a list for its longest page name. */
	@media (min-width: 1024px) and (max-width: 1279.98px) {
		:where(.footer--layout-default .footer__columns:not(.footer__columns--few)) .footer__lead:where(:has(> .footer__contact-panel)) {
			grid-column: 1 / -1;
		}
		:where(.footer--layout-default .footer__columns:not(.footer__columns--few) .footer__lead:has(> .footer__contact-panel)) + .footer__nav {
			grid-column: 1 / -1;
			grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
		}
	}

	.footer__nav--1 {
		grid-template-columns: minmax(0, 1fr);
	}
	/* With the identity and contact cleared, let navigation start at the page edge. */
	.footer__nav:where(:only-child) {
		grid-column: 1 / -1;
	}

	/* Drawn: the place after everyone has gone home, on one line of ground that runs to both edges of the page. */
	.footer:where(.footer--drawn) {
		--footer-flat: color-mix(in srgb, var(--so-color-accent) 82%, var(--so-color-inverse));
		--footer-paper: var(--so-color-inverse);
		--footer-tint: color-mix(in srgb, currentColor 32%, var(--so-color-inverse));
		overflow: clip;
	}
	.footer:where(.footer--drawn.footer--tone-light) {
		--footer-flat: var(--so-color-accent);
		--footer-paper: var(--so-color-surface);
		--footer-tint: color-mix(in srgb, var(--so-color-brand) 42%, var(--so-color-surface));
	}
	.footer__scene {
		position: relative;
		border-block-end: 4px solid currentColor;
	}
	.footer__scene::after {
		content: '';
		position: absolute;
		inset-block-start: 100%;
		inset-inline: -100vw;
		border-block-start: 4px solid currentColor;
	}
	.footer__drawing {
		display: block;
		width: 100%;
		max-width: 44rem;
		height: auto;
		margin-inline-start: auto;
		overflow: visible;
		stroke: currentColor;
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.footer__flat {
		fill: var(--footer-flat);
	}
	.footer__card {
		fill: var(--footer-paper);
	}
	.footer__tint {
		fill: var(--footer-tint);
	}
	/* What is printed on a lit pass is in dark ink. */
	.footer__pen--print {
		stroke: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}
	.footer__pen--thick {
		stroke-width: 8;
	}
	.footer__strap {
		stroke: color-mix(in srgb, currentColor 52%, var(--footer-paper));
		stroke-width: 6;
	}
	.footer__end {
		display: grid;
		gap: var(--so-space-sm);
	}
	.footer__base:where(.footer--drawn *) {
		padding-block-start: 0;
		border-block-start: 0;
	}
	@media (min-width: 768px) {
		.footer__heading:where(.footer--drawn.footer--layout-default .footer__contact-panel > *) {
			margin-block-end: var(--so-space-sm);
		}
		.footer__contact--facts:where(.footer--drawn.footer--layout-default *) {
			gap: var(--so-space-md) var(--so-grid-gutter);
			overflow: visible;
			border-radius: 0;
		}
		.footer__contact-row:where(.footer--drawn.footer--layout-default .footer__contact--facts > *) {
			padding: 0;
			background: none;
		}
	}
	@media (forced-colors: active) {
		.footer__flat,
		.footer__card,
		.footer__tint {
			fill: Canvas;
		}
		.footer__drawing,
		.footer__strap,
		.footer__pen--print {
			stroke: CanvasText;
		}
	}
</style>
