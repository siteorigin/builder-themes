<script>
	/**
	 * Footer, set as the firm's letterhead. The dark band hangs its whole content from one firm rule with a short gold
	 * mark at its start. The start rail (a third of the width from tablet up) holds who the firm is and how to reach it:
	 * the name, tagline and social links, then the contact details as a compact ruled panel, each row's label (Email,
	 * Phone, Office) beside its value. The wide column beside it holds up to four titled groups of page links (a link
	 * shows in the group its Column names), two across on a phone so the footer stays short. An optional notice (the
	 * firm's regulatory or "not advice" statements, with one link to the full text) follows under a hairline, its heading
	 * in the rail and its text at reading size in the wide column, on every page. The small print (copyright and policy
	 * links) closes it under its own hairline. With One row, the firm and every page link share one line, the contact
	 * details sit inline under the name, and nothing is grouped. A Signup form in the Newsletter sign-up slot comes before
	 * the small print. A link to the page being shown is marked as the current page.
	 *
	 * With Show logo, the logo (the footer's own, or else the shared header's, which the editor hands it) stands before
	 * the name, decorative beside it; with Show site name off the name is still there for screen readers.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
	 *
	 * Its Dark tone (the default) is the dark band, every word in the dark ground's own ink (the pair the theme checks),
	 * with hierarchy from size, weight and labels rather than a dimmer grey; Light takes the soft alternate ground.
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		siteName = 'Northline Advisory',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'Operations and growth planning for independent firms.',
		markColor = 'var(--so-color-accent)',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact = [],
		noticeHeading = '',
		notice = [],
		noticeLinkLabel = '',
		noticeLink = null,
		copyright = `© ${new Date().getFullYear()} Northline Advisory.`,
		legalLabel = 'Policies',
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

	const uid = $props.id();

	// Route IDs ("/about") do not depend on the base path the site is published under.
	const current = $derived(page.route.id);
	/** Whether a link goes to the page being shown. */
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && (link.href.length > 1 && link.href.endsWith('/') ? link.href.slice(0, -1) : link.href) === current;

	const oneRow = $derived(variant_layout === 'minimal');
	const labelled = (items) => (Array.isArray(items) ? items.filter((item) => has(item?.label)) : []);
	const policyName = $derived(has(legalLabel) ? String(legalLabel).trim().replace(/\s+/g, ' ') : 'Policies');
	/**
	 * The groups of page links: each one that has links, in order, under its heading and named by it for screen
	 * readers (by its number while it has none). A link with no column of its own is in the first. One row is a single
	 * list of every link, under no heading, named "Links".
	 */
	const columns = $derived.by(() => {
		const all = [
			{ key: '1', heading: linksHeading, name: 'Links' },
			{ key: '2', heading: links2Heading, name: 'Links, column 2' },
			{ key: '3', heading: links3Heading, name: 'Links, column 3' },
			{ key: '4', heading: links4Heading, name: 'Links, column 4' }
		];
		const items = labelled(links);
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		const shown = oneRow
			? items.length ? [{ ...all[0], heading: '', items }] : []
			: all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
		// Each group's landmark is named by its heading. A name another landmark here already has (a repeated heading, or
		// the policy links' name) gets the group's number added, and a count after that while it still collides, so
		// screen readers can tell every landmark apart.
		const base = (c) => (has(c.heading) ? String(c.heading).trim().replace(/\s+/g, ' ') : c.name);
		const taken = new Set([policyName.toLowerCase()]);
		return shown.map((c) => {
			const repeated = shown.some((o) => o !== c && base(o).toLowerCase() === base(c).toLowerCase());
			let label = repeated || taken.has(base(c).toLowerCase()) ? `${base(c)}, ${c.key}` : base(c);
			for (let n = 2; taken.has(label.toLowerCase()); n++) label = `${base(c)}, ${c.key} (${n})`;
			taken.add(label.toLowerCase());
			return { ...c, label };
		});
	});
	const contactRows = $derived(labelled(contact));
	const longTerms = $derived(contactRows.some((item) => item.term?.trim().length > 9));
	const policies = $derived(labelled(legal));
	const profiles = $derived(labelled(social).filter((item) => has(item.link) && has(item.icon)));
	/** Labelled details are a definition list; when any row has no label they are a plain list instead. */
	const termed = $derived(contactRows.every((item) => has(item.term)));
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	const hasBrand = $derived(named || logoShown || has(tagline) || profiles.length > 0);
	const nameHidden = $derived(logoShown && named && !showSiteName);
	// The notice's link to its full text is left out on that page itself, where the current-page policy link marks it.
	const noticeMore = $derived(has(noticeLinkLabel) && has(noticeLink) && !isCurrent(noticeLink));
	const noticeShown = $derived(has(notice) || noticeMore);
	/** Details and one or two groups of links stand beside the name as two columns, rather than one over the other. */
	const strip = $derived(!oneRow && contactRows.length > 0 && columns.length >= 1 && columns.length <= 2);
	const bottomShown = $derived(has(copyright) || policies.length > 0);
</script>

{#snippet detail(item)}
	{#if has(item.link)}
		<SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="link" class={['footer__direct', so_o?.link]}>{item.label}</SoLink>
	{:else}
		<span data-so-text={so_text?.('contact.label', item.id)} class="footer__static">{item.label}</span>
	{/if}
{/snippet}

{#snippet firm()}
	<div class={['footer__brand', so_o?.brandColumn]}>
		{#if logoShown}
			<div class={['footer__lockup', nameHidden && 'footer__lockup--alone']}>
				<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="220px" />
				{#if named}<p data-so-text={so_text?.('siteName')} class={['footer__name', nameHidden && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>{/if}
			</div>
		{:else if named}
			<p data-so-text={so_text?.('siteName')} class={['footer__name', so_o?.brand]}>{siteName}</p>
		{/if}
		{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class="footer__tagline">{tagline}</p>{/if}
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
{/snippet}

{#snippet reach()}
	{#if contactRows.length}
		<div class={['footer__contact', longTerms && 'footer__contact--wide']}>
			{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class={['footer__heading', oneRow && 'so-visually-hidden']} id={uid + '-contact'}>{contactHeading}</h2>{/if}
			{#if termed}
				<dl class="footer__panel" aria-labelledby={has(contactHeading) ? uid + '-contact' : undefined}>
					{#each contactRows as item (item.id)}
						<div class="footer__row">
							<dt data-so-text={so_text?.('contact.term', item.id)} class="footer__term">{item.term}</dt>
							<dd class="footer__value">{@render detail(item)}</dd>
						</div>
					{/each}
				</dl>
			{:else}
				<ul class="footer__panel" aria-labelledby={has(contactHeading) ? uid + '-contact' : undefined}>
					{#each contactRows as item (item.id)}
						<li class={['footer__row', !has(item.term) && 'footer__row--bare']}>
							{#if has(item.term)}<span data-so-text={so_text?.('contact.term', item.id)} class="footer__term">{item.term}</span>{/if}
							<span class="footer__value">{@render detail(item)}</span>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{/if}
{/snippet}

{#snippet pages()}
	{#if columns.length}
		<div class={['footer__groups', so_o?.linkGroups]}>
			{#each columns as column (column.key)}
				<nav class="footer__group" aria-label={column.label}>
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
{/snippet}

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, !columns.length && 'footer--no-links', !contactRows.length && 'footer--no-contact', !oneRow && columns.length >= 1 && columns.length <= 3 && `footer--groups-${columns.length}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		<div class={['footer__top', so_o?.columns]} style:--footer-mark={markColor}>
			{#if oneRow}
				{#if hasBrand || contactRows.length}
					<div class="footer__lead">
						{#if hasBrand}{@render firm()}{/if}
						{@render reach()}
					</div>
				{/if}
				{@render pages()}
			{:else}
				{#if hasBrand}{@render firm()}{/if}
				{#if contactRows.length || columns.length}
					<div class={['footer__information', !strip && so_o?.informationColumn]}>
						{@render reach()}
						{@render pages()}
					</div>
				{/if}
			{/if}
		</div>
		{#if noticeShown}
			<div class="footer__notice">
				{#if has(noticeHeading)}<h2 data-so-text={so_text?.('noticeHeading')} class="footer__heading footer__notice-heading">{noticeHeading}</h2>{/if}
				<div class="footer__notice-body">
					{#if has(notice)}<SoRichText data-so-text={so_text?.('notice')} value={notice} class={['footer__notice-text', so_o?.notice]} />{/if}
					{#if noticeMore}
						<p class="footer__notice-more"><SoLink data-so-text={so_text?.('noticeLinkLabel')} link={noticeLink} appearance="text" class="footer__notice-link">{noticeLinkLabel}</SoLink></p>
					{/if}
				</div>
			</div>
		{/if}
		{@render slot_newsletter?.()}
		{#if bottomShown}
			<div class="footer__bottom">
				{#if has(copyright)}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
				{#if policies.length}
					<nav class="footer__legal-nav" aria-label={policyName}>
						<ul class="footer__legal">
							{#each policies as item (item.id)}
								<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
							{/each}
						</ul>
					</nav>
				{/if}
			</div>
		{/if}
	</div>
</footer>

<style>
	/* The dark band. Every word on it is in the dark ground's own ink, the pair the theme checks (Text in dark
	   sections), so an owner's colours that pass there pass here; what is drawn straight on it (focus rings, links,
	   the sign-up's buttons) takes that ink too. Labels and headings are told apart by size and weight, not by a dimmer
	   grey. Gold stays a mark (the short rule where the top rule starts), never words. */
	.footer {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		--footer-label: var(--so-color-on-inverse);
		--footer-quiet: var(--so-color-on-inverse);
		--footer-hair: color-mix(in srgb, currentColor 22%, transparent);
		padding-block: var(--so-space-section) var(--so-space-lg);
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
		--footer-label: var(--so-color-text);
		--footer-quiet: var(--so-color-muted);
		--footer-hair: var(--so-color-border);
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

	/* The one firm rule everything hangs from, with a short gold mark where it starts. A phone stacks the rail over the
	   groups; from tablet up the rail takes a third of the width (four of the site's twelve columns) and the groups the
	   rest, as a section's heading rail and its content do. */
	.footer__top {
		--footer-brand-share: 4;
		--footer-strip-brand-share: 3.5;
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl) var(--so-grid-gutter);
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
		background: var(--footer-mark);
	}

	/* How to reach the firm, then its pages. On a phone the details stand closer to the name than the pages do. */
	.footer__information {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: inherit;
		min-width: 0;
	}
	@media (max-width: 767.98px) {
		.footer__information:where(:has(> .footer__contact)) {
			margin-block-start: calc(var(--so-space-lg) - var(--so-space-xl));
		}
	}
	.footer__lead {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.footer__brand {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.footer__name {
		overflow-wrap: anywhere;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: 1;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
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
	}
	.footer__tagline {
		max-width: 30em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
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
		color: inherit;
	}
	:where(.footer__social-item) :global(.footer__social-link:where(:active)) {
		background: color-mix(in srgb, currentColor 14%, transparent);
	}
	:where(.footer__social-item) :global(.footer__social-icon) {
		width: 20px;
		height: 20px;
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

	/* How to reach the firm: a compact ruled panel, the theme's definition list. Each row's label sits in a narrow
	   track beside its value, a hairline between rows; a value that is a link (email, phone) is underlined as a link,
	   one that is not (an address, hours) is plain text. A row without a label gives its value the whole width. */
	.footer__contact {
		--footer-term: 4.5rem;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.footer__contact:where(.footer__contact--wide) {
		--footer-term: min(32%, 5.5rem);
	}
	.footer__panel {
		display: flex;
		flex-direction: column;
		border-block: 1px solid var(--footer-hair);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
	}
	/* Each row is a full touch target tall. Its label and a plain value carry the row's padding; a link value carries
	   it inside the link, so the link itself is the whole row's height. */
	.footer__row {
		display: grid;
		grid-template-columns: var(--footer-term) minmax(0, 1fr);
		align-items: baseline;
		gap: 0 var(--so-space-sm);
		min-height: 44px;
	}
	:where(.footer__row) + .footer__row {
		border-block-start: 1px solid var(--footer-hair);
	}
	.footer__row:where(.footer__row--bare) {
		grid-template-columns: minmax(0, 1fr);
	}
	/* Give addresses the full measure on small phones, keeping even the longest value at reading size. */
	@media (max-width: 359.98px) {
		.footer__row {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.footer__term,
	.footer__static {
		display: block;
		padding-block: var(--so-space-sm);
	}
	.footer__term {
		color: var(--footer-quiet);
		overflow-wrap: anywhere;
	}
	@media (max-width: 359.98px) {
		.footer__term {
			padding-block-end: 0;
			font-weight: var(--so-text-button-weight);
		}
	}
	.footer__value {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	/* A block, so a value that wraps lines up its first line with its label. */
	:where(.footer__value) :global(.footer__direct) {
		display: block;
		width: fit-content;
		max-width: 100%;
		padding-block: var(--so-space-sm);
		min-height: 44px;
	}

	/* The groups of page links: as many across as fit at about nine characters' worth of label each, two on a phone,
	   up to four beside the rail on a desktop. */
	.footer__groups {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 7.5rem), 1fr));
		gap: var(--so-space-lg) var(--so-grid-gutter);
		min-width: 0;
	}
	.footer__group {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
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
	}
	:where(.footer__inner) :global(.footer__link) {
		--so-btn-fg: var(--footer-quiet);
		display: flex;
		align-items: center;
		min-height: 44px;
		padding-block: var(--so-space-xs);
		color: var(--footer-quiet);
	}
	:where(.footer__inner) :global(.footer__link:where([aria-current='page'])) {
		color: inherit;
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-underline-offset: 0.28em;
	}

	/* The firm's notice (regulatory status, "not advice"): under a hairline, its heading where the section headings
	   sit and its text at reading size in the wide column, in full ink. It is part of the firm's standing, so it is
	   never small print. */
	.footer__notice {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm) var(--so-grid-gutter);
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--footer-hair);
	}
	.footer__notice-body {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: 32em;
	}
	:where(.footer__notice-body) :global(.footer__notice-text) {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	:where(.footer__notice-body) :global(.footer__notice-text > *) {
		margin: 0;
	}
	:where(.footer__notice-more) :global(.footer__notice-link) {
		min-height: 44px;
	}

	/* One row: the firm on the start side, every link in one wrapping row beside it, the contact details inline under
	   the name; no group headings. */
	:where(.footer--layout-minimal) .footer__top {
		display: flex;
		flex-wrap: wrap;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-lg) var(--so-grid-gutter);
	}
	:where(.footer--layout-minimal) .footer__lead {
		flex: 1 1 18rem;
		max-width: 34rem;
		gap: var(--so-space-sm);
	}
	/* From tablet the contact details run inline under the name; on a phone they keep the ruled panel. */
	@media (min-width: 768px) {
		:where(.footer--layout-minimal) .footer__panel {
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: var(--so-space-lg);
			border-block: 0;
		}
		:where(.footer--layout-minimal) .footer__row {
			display: flex;
			align-items: baseline;
			gap: var(--so-space-xs);
			border: 0;
		}
	}
	:where(.footer--layout-minimal) .footer__groups {
		display: flex;
		flex: 1 1 18rem;
	}
	:where(.footer--layout-minimal) .footer__group {
		flex: 1 1 auto;
	}
	:where(.footer--layout-minimal) .footer__list {
		flex-direction: row;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
	}

	/* The sign-up: the Signup form in the Newsletter sign-up slot is a panel of its own across the footer, between the
	   notice and the small print. A light panel on the dark band draws its focus rings and links in its own ink. */
	:where(.footer__inner) :global(.so-form) {
		margin-block-start: var(--so-space-xl);
	}
	:where(.footer__inner) :global(.so-form:where(:not(.so-form--tone-inverse))) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
	}

	/* The small print under its own hairline: the copyright, then the policy links. */
	/* One wrapping row: the copyright at the start and the policy links at the end while they fit, each on its own line
	   when they don't. */
	.footer__bottom {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 var(--so-space-xl);
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid var(--footer-hair);
	}
	.footer__copyright {
		max-width: 40em;
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--footer-quiet);
	}
	.footer__legal-nav {
		min-width: 0;
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	/* Links that sit side by side in a row are a full touch target wide as well as tall on a touch screen. */
	@media (any-pointer: coarse) {
		:where(.footer__legal, .footer--layout-minimal .footer__list) :global(.footer__link) {
			min-width: 44px;
			justify-content: center;
		}
		:where(.footer__value) :global(.footer__direct),
		:where(.footer__notice-more) :global(.footer__notice-link) {
			min-width: 44px;
		}
	}

	/* Tablet: the firm's name across the top, then how to reach it and the page links side by side, a half each. The
	   notice keeps its heading over its text, at its reading measure. */
	@media (min-width: 768px) {
		.footer__information {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.footer--no-contact) .footer__groups,
		:where(.footer--no-links) .footer__contact {
			grid-column: 1 / -1;
		}
		.footer__legal {
			justify-content: end;
		}
	}
	/* Desktop: the page's own 4/8 rail. The firm stands in the rail; beside it how to reach it is set like the address
	   page of a prospectus, each value as large as a service's title. One or two groups of page links stand beside
	   that, so the footer is three columns and no taller than its contact details; three or four run under it. */
	@media (min-width: 1024px) {
		.footer__notice {
			grid-template-columns: minmax(0, calc((100% + var(--so-grid-gutter)) * 4 / 12 - var(--so-grid-gutter))) minmax(0, 1fr);
		}
		:where(.footer--layout-default) .footer__top {
			--footer-columns: max(2, var(--so-grid-columns));
			--footer-span: round(max(1, min(var(--footer-columns) - 1, var(--footer-columns) * var(--footer-brand-share) / 12)), 1);
			grid-template-columns: repeat(var(--footer-columns), minmax(0, 1fr));
		}
		:where(.footer--layout-default) .footer__brand {
			grid-column: 1 / span var(--footer-span);
		}
		/* Links or details alone keep a step of air under them, before the small print. */
		:where(.footer--layout-default:is(.footer--no-contact, .footer--no-links)) .footer__brand {
			grid-row: 1 / span 2;
		}
		.footer__information {
			grid-template-columns: minmax(0, 1fr);
			grid-column: calc(var(--footer-span) + 1) / -1;
		}
		.footer__notice-body {
			grid-column: 2;
		}
		.footer__groups {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			row-gap: var(--so-space-xl);
		}
		:where(.footer--groups-3) .footer__groups {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.footer--groups-2) .footer__groups {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.footer--layout-default:is(.footer--groups-1, .footer--groups-2):not(.footer--no-contact, .footer--no-links)) .footer__top {
			grid-template-columns: minmax(0, calc((100% - 2 * var(--so-grid-gutter)) * var(--footer-strip-brand-share) / 12)) minmax(0, 1fr);
		}
		:where(.footer--layout-default:is(.footer--groups-1, .footer--groups-2):not(.footer--no-contact, .footer--no-links)) .footer__brand,
		:where(.footer--layout-default:is(.footer--groups-1, .footer--groups-2):not(.footer--no-contact, .footer--no-links)) .footer__information {
			grid-column: auto;
		}
		:where(.footer--layout-default:is(.footer--groups-1, .footer--groups-2):not(.footer--no-contact, .footer--no-links)) .footer__information {
			grid-template-columns: minmax(0, 5.5fr) minmax(0, 3fr);
		}
		/* One group alone runs its links in columns, rather than down one side of an empty band. */
		:where(.footer--groups-1) .footer__groups {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.footer--groups-1:is(.footer--no-contact, .footer--layout-minimal) .footer__groups) ul {
			columns: 3;
			column-gap: var(--so-grid-gutter);
		}
		:where(.footer--groups-1 .footer__groups) li {
			break-inside: avoid;
		}
		:where(.footer--layout-default .footer__contact) .footer__heading {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip: rect(0, 0, 0, 0);
		}
		:where(.footer--layout-default) .footer__panel {
			border-block-start: 0;
		}
		:where(.footer--layout-default) .footer__row {
			grid-template-columns: 7.5rem minmax(0, 1fr);
		}
		:where(.footer--layout-default:is(.footer--groups-1, .footer--groups-2):not(.footer--no-contact, .footer--no-links)) .footer__row:where(:not(.footer__row--bare)) {
			grid-template-columns: var(--footer-term) minmax(0, 1fr);
		}
		:where(.footer--layout-default) .footer__row:where(.footer__row--bare) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.footer--layout-default) .footer__value {
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			font-weight: var(--so-text-h3-weight);
			letter-spacing: var(--so-text-h3-tracking);
		}
	}
	/* On a small laptop the three-part footer leaves the contact column too narrow for the large type: an email address
	   stays whole at the size of the links. */
	@media (min-width: 1024px) and (max-width: 1279.98px) {
		:where(.footer--layout-default:is(.footer--groups-1, .footer--groups-2):not(.footer--no-contact, .footer--no-links)) .footer__value {
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
	}
	@media (max-width: 767.98px) {
		.footer__notice {
			margin-block-start: var(--so-space-lg);
		}
		:where(.footer--layout-minimal) .footer__top {
			flex-direction: column;
			align-items: stretch;
		}
		:where(.footer--layout-minimal) :is(.footer__lead, .footer__groups) {
			flex-basis: auto;
			max-width: none;
		}
	}

	.footer__information:where(:only-child),
	.footer__brand:where(:only-child) {
		grid-column: 1 / -1;
		grid-row: auto;
	}

	@media (hover: hover) {
		:where(.footer__inner) :global(.footer__link:where([href]:hover)) {
			color: inherit;
			text-decoration: underline;
			text-decoration-thickness: 2px;
			text-underline-offset: 0.28em;
		}
		:where(.footer__social-item) :global(.footer__social-link:where(:hover)) {
			background: color-mix(in srgb, currentColor 8%, transparent);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.footer__inner) :global(.footer__link),
		:where(.footer__social-item) :global(.footer__social-link) {
			transition-property: color, background-color, text-decoration-color;
			transition-duration: 150ms;
			transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* Printed, the footer keeps who the publisher is, how to reach them, the notice and the copyright. Its page, social
	   and policy links only lead around the site, which a sheet of paper cannot, and its sign-up can't be sent from one. */
	@media print {
		:where(.footer__inner) :global(.so-form),
		.footer__social,
		.footer__groups,
		.footer__legal-nav,
		.footer__notice-more {
			display: none;
		}
	}
</style>
