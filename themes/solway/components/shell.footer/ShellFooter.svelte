<script>
	/**
	 * Footer, Solway's practice details: who the practice is (name, tagline, social marks), up to four columns of page
	 * links, the contact details (address as text, telephone and email as links) and the opening hours, then a small-print
	 * row with the copyright and the policy links the owner has finished (a policy with no page yet is not shown). It
	 * works with whatever is filled in: a footer with only a name and a copyright is a calm line, and a column that has
	 * nothing in it is not drawn. With One row, every page link is in one list with the small print beneath. A Signup form
	 * in the Newsletter sign-up slot comes before the small print. A link to the page being shown is marked as the
	 * current page.
	 *
	 * With Show logo, the logo (the footer's own, or else the shared header's, which the editor hands it) stands before
	 * the name, decorative beside it; with Show site name off the name is still there for screen readers.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
	 *
	 * Its tones: Soft (a tinted ground), Light (the page's own ground, with a hairline above) and Dark (the default, the
	 * site's dark ground, whose link and button colours come from the base stylesheet's tone classes).
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Willow Counselling',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'Counselling for adults in Redland, Bristol, in person and online.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact,
		hoursHeading = 'Opening hours',
		hours,
		copyright = `© ${new Date().getFullYear()} Willow Counselling.`,
		legal = [],
		social = [],
		slot_newsletter = undefined,
		variant_tone = 'inverse',
		variant_layout = 'default',
		so_text,
		so_editing,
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
	// A policy shows once it has somewhere to go, so a label the owner has yet to link to a page is not a dead end.
	const policies = $derived((Array.isArray(legal) ? legal : []).filter((item) => has(item?.link) && has(item?.label)));
	const hoursShown = $derived((Array.isArray(hours) ? hours : []).filter((row) => has(row?.days) || has(row?.times)));
	const contactShown = $derived((Array.isArray(contact) ? contact : []).filter((item) => has(item?.label)));
	// How many groups sit beside the identity, so the grid gives each its share of the row.
	const groupCount = $derived(columns.length + (contactShown.length && !oneRow ? 1 : 0) + (hoursShown.length && !oneRow ? 1 : 0));
	const socialShown = $derived((Array.isArray(social) ? social : []).filter((item) => has(item?.link) && has(item?.label) && has(item?.icon)));
	const hasIdentity = $derived(has(siteName) || logoShown || has(tagline) || socialShown.length > 0);
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	// A name with a word too long for its column at full size is set smaller.
	const nameLong = $derived(named && siteName.split(/[\s-]+/).some((word) => word.length > 12));
	/** An email address: a mailto: link, or one word with an @ in it. */
	const emailish = (value, link) => String(link?.href ?? '').startsWith('mailto:') || /^[^\s@]+@[^\s@]+$/.test(String(value ?? '').trim());
</script>

<!-- Prefer a break after @, keeping the address in reading order on a right-to-left page. -->
{#snippet address(value, link)}
	{#if emailish(value, link)}
		<bdi dir="ltr">{#each String(value).split(/(?<=@)/) as part, i (i)}{#if i}<wbr />{/if}<span class="footer__whole">{part}</span>{/each}</bdi>
	{:else}{value}{/if}
{/snippet}

{#if hasIdentity || groupCount || slot_newsletter || has(copyright) || policies.length || so_editing}
<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, !groupCount && 'footer--plain', so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		{#if hasIdentity || groupCount}
			<div class={['footer__columns', groupCount > 4 && 'footer__columns--many', so_o?.columns]} style:--footer-groups={groupCount || 1}>
				{#if hasIdentity}
					<div class="footer__identity">
						{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
						{#if named}<p data-so-text={so_text?.('siteName')} class={['footer__name', nameLong && 'footer__name--long', logoShown && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>{/if}
						{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
						{#if socialShown.length}
							<ul class={['footer__social', so_o?.social]}>
								{#each socialShown as item (item.id)}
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
				{#each columns as column (column.key)}
					<nav class="footer__group footer__column" aria-label={has(column.heading) ? column.heading : column.name}>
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
				{#if contactShown.length && !oneRow}
					<div class="footer__group footer__contact-group">
						{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
						<ul class="footer__contact">
							{#each contactShown as item (item.id)}
								<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', 'footer__detail', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}><bdi>{@render address(item.label, item.link)}</bdi></SoLink></li>
							{/each}
						</ul>
					</div>
				{/if}
				{#if hoursShown.length && !oneRow}
					<div class="footer__group footer__hours-group">
						{#if has(hoursHeading)}<h2 data-so-text={so_text?.('hoursHeading')} class="footer__heading">{hoursHeading}</h2>{/if}
						<dl class="footer__hours">
							{#each hoursShown as row (row.id)}
								<div class="footer__hours-row">
									{#if has(row.days)}<dt data-so-text={so_text?.('hours.days', row.id)}>{row.days}</dt>{/if}
									{#if has(row.times)}<dd data-so-text={so_text?.('hours.times', row.id)}><bdi>{row.times}</bdi></dd>{/if}
								</div>
							{/each}
						</dl>
					</div>
				{/if}
			</div>
		{/if}
		{@render slot_newsletter?.()}
		{#if has(copyright) || policies.length}
			<div class={['footer__base', so_o?.base]}>
				{#if has(copyright)}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
				{#if policies.length}
					<ul class="footer__legal">
						{#each policies as item (item.id)}
							<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', 'footer__policy', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</div>
</footer>
{/if}

<style>
	/* The tones. Soft is a tinted ground, Light the page's own with a hairline over it, Dark the site's dark ground. */
	.footer {
		padding-block: var(--so-space-section) var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.footer:where(.footer--tone-light) {
		background: var(--so-color-background);
		border-block-start: 1px solid color-mix(in srgb, var(--so-color-border) 85%, transparent);
	}
	.footer:where(.footer--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.footer:where(.footer--plain) {
		padding-block-start: var(--so-space-xl);
	}
	.footer__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The columns. A phone is one column; a tablet puts the identity across the top and the groups in two columns
	   beneath it; a desktop sets the identity beside every group, each group an equal share. */
	.footer__columns {
		--footer-brand-share: 1.3;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
	}
	.footer__identity {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.footer__name {
		font-family: var(--so-font-display);
		font-size: var(--so-text-h2-size);
		line-height: 1.15;
		font-weight: var(--so-text-button-weight);
	}
	.footer__name:where(.footer__name--long) {
		font-size: var(--so-text-h3-size);
	}
	.footer__tagline {
		max-width: 22em;
		margin-block-start: var(--so-space-xs);
		color: color-mix(in srgb, currentColor 78%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.footer__identity) :global(.footer__logo) {
		display: block;
		inline-size: auto;
		max-inline-size: min(10rem, 100%);
		block-size: 2.5rem;
		margin-block-end: var(--so-space-sm);
		object-fit: contain;
		object-position: start;
	}

	.footer__social {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-sm);
		margin-inline-start: calc(-1 * var(--so-space-sm));
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: inline-grid;
		place-items: center;
		inline-size: 44px;
		block-size: 44px;
		color: color-mix(in srgb, currentColor 80%, transparent);
		border-radius: var(--so-radius-sm);
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		:where(.footer__social) :global(.footer__social-link):where(:hover) {
			color: inherit;
		}
	}

	.footer__group {
		min-width: 0;
	}
	.footer__heading {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: 0;
		text-transform: none;
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	.footer__list,
	.footer__contact {
		display: flex;
		flex-direction: column;
	}
	/* Every link is a fingertip tall, but only the label is drawn: the row's spacing is the target's own height. */
	:where(.footer__group) :global(.footer__link) {
		display: flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		font-size: var(--so-text-small-size);
		text-decoration: none;
	}
	:where(.footer__contact) :global(.footer__detail) {
		min-height: 0;
		padding-block: var(--so-space-xs);
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	/* A long domain can still wrap in a narrow column, including when a visitor enlarges the text. */
	.footer__whole {
		display: inline-block;
		max-inline-size: 100%;
		vertical-align: top;
		overflow-wrap: anywhere;
	}
	:where(.footer__contact) :global(a.footer__detail) {
		min-height: 44px;
		padding-block: 0;
		font-weight: var(--so-text-h3-weight);
	}
	:where(.footer) :global(.footer__link:where([aria-current='page'])) {
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
		text-underline-offset: 0.3em;
	}
	@media (hover: hover) {
		:where(.footer__group, .footer__legal) :global(a.footer__link):where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.3em;
		}
	}

	/* The opening hours: days on the left, times on the right, figures aligned; in a desktop's narrow column, each day
	   above its times. */
	.footer__hours {
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
	}
	/* Every row the same way: the day on the left, the times against the right edge on its first line. A long day wraps
	   on its own side, so its times never drop under it to the left while the rows around keep theirs on the right. */
	.footer__hours-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(60%);
		align-items: baseline;
		column-gap: var(--so-space-md);
		padding-block: var(--so-space-xs);
	}
	.footer__hours-row dt {
		overflow-wrap: anywhere;
	}
	.footer__hours-row dd {
		grid-column: 2;
		margin: 0;
		color: color-mix(in srgb, currentColor 82%, transparent);
		text-align: end;
	}

	/* The small print: one row under a hairline. */
	.footer__base {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		column-gap: var(--so-space-lg);
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.footer__base:where(.footer--plain .footer__base) {
		margin-block-start: 0;
		padding-block-start: 0;
		border-block-start: 0;
	}
	.footer__copyright {
		max-width: 29em;
		padding-block: var(--so-space-xs);
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
	}
	:where(.footer__legal) :global(.footer__policy) {
		display: flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	:where(.footer__inner) > :global(*:not(.footer__columns, .footer__base)) {
		margin-block-start: var(--so-space-xl);
	}

	@media (min-width: 640px) {
		.footer__columns {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.footer__identity {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		/* Narrow columns: each day above its times, so a long day or time never squeezes the other. */
		.footer__hours-row {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
		}
		.footer__hours-row dd {
			grid-column: 1;
			text-align: start;
		}
		/* The lists side by side under the identity: five columns would be too narrow for an email address. */
		.footer__columns {
			grid-template-columns: repeat(var(--footer-groups, 1), minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		/* One row: the identity and the one list of links, side by side. */
		:where(.footer--layout-minimal) .footer__columns:where(:has(.footer__identity + .footer__group)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, auto);
			align-items: center;
		}
		:where(.footer--layout-minimal) .footer__list {
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: var(--so-space-md);
		}
	}
	@media (min-width: 1280px) {
		:where(.footer:not(.footer--layout-minimal, .footer--plain)) .footer__columns:where(:has(.footer__identity):not(.footer__columns--many)) {
			grid-template-columns: calc((100% - var(--footer-groups, 1) * var(--so-space-xl)) * var(--footer-brand-share) / (var(--footer-brand-share) + var(--footer-groups, 1))) repeat(var(--footer-groups, 1), minmax(0, 1fr));
		}
	}
	/* Beside the lists, or in a one-row footer beside its links, the identity takes one column. */
	@media (min-width: 1024px) {
		.footer__identity:where(.footer--layout-minimal .footer__identity) {
			grid-column: auto;
		}
	}
	@media (min-width: 1280px) {
		.footer__identity:where(:not(.footer__columns--many > *)) {
			grid-column: auto;
		}
	}
	/* A one-row footer on a tablet: the links wrap in a row, too. */
	@media (min-width: 640px) {
		:where(.footer--layout-minimal) .footer__list {
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: var(--so-space-md);
		}
		:where(.footer--layout-minimal .footer__list) :global(.footer__link) {
			min-width: 44px;
			justify-content: center;
		}
	}
</style>
