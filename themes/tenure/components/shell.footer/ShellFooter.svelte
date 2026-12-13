<script>
	/**
	 * Tenure's footer: the deep ground the page ends on. Its first line carries the firm's regulatory disclosure, set as a
	 * standfirst beside the wordmark and its tagline (under them on narrow screens) rather than hidden in small
	 * print; then up to four columns of page links,
	 * each under its heading (a link shows in the column its Column names), and the contact details under theirs; then
	 * a bottom row with the copyright, the registration line and the policy links. With One row, every page link is in
	 * one list, in list order, with no column headings or contact details. A Signup form in the Newsletter sign-up slot
	 * comes before the small print. A link to the page being shown is marked as the current page.
	 *
	 * Four more layouts, each the same words told another way. Front door: the name and the address in a round-headed
	 * opening, the pages beside it, the notice on the floor the door stands on. Letterhead: everything centred, as a
	 * firm's engraved paper is. Open book: two pages of links lying open on the deep ground, the first link of each the
	 * one a visitor most likely needs. Blocks: every page a block to press, one in each group wider than the rest.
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
		const items = (links ?? []).filter((item) => has(item?.label));
		if (oneRow) return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	const hasContact = $derived((contact ?? []).some((item) => has(item?.label)));
	const hasProfiles = $derived((social ?? []).some((item) => has(item?.link) && has(item?.label)));
	const hasLegal = $derived((legal ?? []).some((item) => has(item?.label)));
</script>

{#snippet name()}
	{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="160px" />{/if}
	{#if named}<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>{/if}
{/snippet}

{#snippet words()}
	{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
{/snippet}

{#snippet statement()}
	{#if has(disclosure)}<div class="footer__statement"><p data-so-text={so_text?.('disclosure')} class="footer__disclosure">{disclosure}</p></div>{/if}
{/snippet}

{#snippet pages()}
	{#each columns as column (column.key)}
		<nav class="footer__column" aria-label={has(column.heading) ? column.heading : column.name}>
			{#if has(column.heading) && !oneRow}
				{#if column.key === '1'}<h2 data-so-text={so_text?.('linksHeading')} class="footer__heading">{linksHeading}</h2>
				{:else if column.key === '2'}<h2 data-so-text={so_text?.('links2Heading')} class="footer__heading">{links2Heading}</h2>
				{:else if column.key === '3'}<h2 data-so-text={so_text?.('links3Heading')} class="footer__heading">{links3Heading}</h2>
				{:else}<h2 data-so-text={so_text?.('links4Heading')} class="footer__heading">{links4Heading}</h2>{/if}
			{/if}
			<ul class={['footer__list', oneRow && so_o?.linkRow, variant_layout === 'blocks' && so_o?.blockLinks]}>
				{#each column.items as item (item.id)}
					<li class={['footer__page', variant_layout === 'blocks' && so_o?.blockTile]}><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
				{/each}
			</ul>
		</nav>
	{/each}
{/snippet}

{#snippet reach()}
	<ul class="footer__list footer__contact">
		{#each contact as item (item.id)}
			{#if has(item.label)}<li class={[!item.link?.href && 'footer__place']}><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>{/if}
		{/each}
	</ul>
{/snippet}

{#snippet profiles()}
	{#if hasProfiles}
		<ul class="footer__social">
			{#each social as item (item.id)}
				{#if has(item.link) && has(item.label)}
					<li>
						<SoLink link={item.link} card="span" class="footer__social-link" aria-label={item.label}>
							<SoIcon name={item.icon} />
						</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
{/snippet}

{#snippet base()}
	{#if has(copyright) || has(registration) || hasLegal}
		<div class="footer__base">
			{#if has(copyright) || has(registration)}
				<div class={['footer__small', so_o?.smallPrint]}>
					{#if has(copyright)}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
					{#if has(registration)}<p data-so-text={so_text?.('registration')} class="footer__registration">{registration}</p>{/if}
				</div>
			{/if}
			{#if hasLegal}
				<ul class={['footer__legal', so_o?.legal]}>
					{#each legal as item (item.id)}
						{#if has(item.label)}<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>{/if}
					{/each}
				</ul>
			{/if}
		</div>
	{/if}
{/snippet}

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		{#if variant_layout === 'door'}
			<div class="footer__front">
				<div class={['footer__door', so_o?.doorPanel]}>
					{@render name()}
					{#if hasContact}{@render reach()}{/if}
					{@render profiles()}
				</div>
				<div class="footer__beside">
					{@render words()}
					{@render pages()}
				</div>
			</div>
			<div class="footer__floor">
				{@render slot_newsletter?.()}
				{@render statement()}
				{@render base()}
			</div>
		{:else if variant_layout === 'letterhead'}
			<div class="footer__head">
				{@render name()}
				{@render words()}
				{#if hasContact}{@render reach()}{/if}
				{@render profiles()}
			</div>
			{#if columns.length}<div class="footer__runs">{@render pages()}</div>{/if}
			{@render slot_newsletter?.()}
			{@render statement()}
			{@render base()}
		{:else if variant_layout === 'spread' || variant_layout === 'blocks'}
			{#if columns.length}<div class={variant_layout === 'spread' ? 'footer__spread' : 'footer__blocks'}>{@render pages()}</div>{/if}
			<div class="footer__close">
				<div class="footer__brand">
					{@render name()}
					{@render words()}
				</div>
				{#if hasContact || hasProfiles}<div class="footer__reach">
					{#if hasContact}{@render reach()}{/if}
					{@render profiles()}
				</div>{/if}
			</div>
			{@render slot_newsletter?.()}
			{@render statement()}
			{@render base()}
		{:else}
			{#if named || logoShown || has(tagline) || has(disclosure)}
				<div class={['footer__lead', so_o?.lead]}>
					{#if named || logoShown || has(tagline)}
						<div class={['footer__brand', so_o?.brandColumn]}>
							{@render name()}
							{@render words()}
						</div>
					{/if}
					{#if has(disclosure)}<div class={['footer__statement', so_o?.disclosure]}><p data-so-text={so_text?.('disclosure')} class="footer__disclosure">{disclosure}</p></div>{/if}
				</div>
			{/if}
			{#if columns.length || (hasContact && !oneRow) || hasProfiles}
				<div class={['footer__columns', so_o?.columns]}>
					{@render pages()}
					{#if (hasContact && !oneRow) || hasProfiles}
						<div class="footer__column footer__column--contact">
							{#if hasContact && !oneRow}
								{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
								{@render reach()}
							{/if}
							{@render profiles()}
						</div>
					{/if}
				</div>
			{/if}
			{@render slot_newsletter?.()}
			{@render base()}
		{/if}
	</div>
</footer>

<style>
	/* Dark is the theme's deep ground; Light is linen. Each sets the colours its links and rules take. */
	.footer {
		align-content: center;
		overflow-wrap: anywhere;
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
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 58%, transparent);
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
	.footer__brand {
		display: grid;
		align-content: start;
		gap: var(--so-space-sm);
	}
	:where(.footer__brand) :global(.footer__logo) {
		width: auto;
		max-width: min(10rem, 100%);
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
		min-width: max(44px, 2.75rem);
		max-width: 100%;
		min-height: max(44px, 2.75rem);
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
		width: max(44px, 2.75rem);
		height: max(44px, 2.75rem);
		border: 1px solid color-mix(in srgb, currentColor 58%, transparent);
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
	.footer__base:where(:first-child) {
		padding-block-start: 0;
		border-block-start: 0;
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
		margin-block-start: calc(-1 * var(--so-space-sm));
	}
	:where(.footer__legal) :global(.footer__link) {
		display: inline-flex;
		align-items: center;
		min-height: max(44px, 2.75rem);
		min-width: 44px;
		max-width: 100%;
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

	/* The door, the pages of a book and some blocks reverse the ground. Follow each link's actual ink. */
	:where(.footer) :global(.footer__link:where(:focus-visible)),
	:where(.footer) :global(.footer__social-link:where(:focus-visible)) {
		outline-color: currentColor;
	}
	:where(.footer__blocks) :global(.footer__link:where(:focus-visible)) {
		outline-offset: -5px;
	}
	:where(.footer__contact) :global(.footer__link:where([href^='tel:'], [href^='mailto:'])) {
		direction: ltr;
		unicode-bidi: isolate;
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
	/* The layouts below share their own colours for what stands on the ground: the opposite of it. */
	.footer {
		--footer-paper: var(--so-color-on-inverse);
		--footer-print: var(--so-color-inverse);
	}
	.footer:where(.footer--tone-light) {
		--footer-paper: var(--so-color-inverse);
		--footer-print: var(--so-color-on-inverse);
	}
	.footer__name:where(:not(.footer--layout-default *, .footer--layout-minimal *)) {
		line-height: 1.1;
	}
	.footer__statement:where(:not(.footer--layout-default *, .footer--layout-minimal *)) {
		padding-block-end: var(--so-space-lg);
	}
	.footer__heading:where(:not(.footer--layout-default *, .footer--layout-minimal *)) {
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: none;
	}
	.footer__list:where(.footer--layout-door .footer__column .footer__list, .footer--layout-letterhead .footer__list) {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-lg);
	}

	/* Front door: a round-headed opening in the ground, and the floor it opens on runs the width of the page. */
	.footer:where(.footer--layout-door) {
		padding-block: var(--so-space-2xl) 0;
		overflow-x: clip;
	}
	.footer__door {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: end;
		justify-items: center;
		gap: var(--so-space-sm);
		width: 100%;
		max-width: 28rem;
		min-height: 20rem;
		margin-inline: auto;
		padding: 7rem var(--so-space-lg) var(--so-space-xl);
		/* design-lint-allow literal-radius: the round head of the front door is half its 28rem span */
		border-radius: 14rem 14rem 0 0;
		background-color: var(--footer-paper);
		color: var(--footer-print);
		text-align: center;
	}
	.footer__contact:where(.footer__door .footer__contact) {
		display: grid;
		justify-items: center;
	}
	/* The address is what a door says, so it is the larger. */
	.footer__place:where(.footer__door .footer__place) {
		font-family: var(--so-text-h3-family);
	}
	:where(.footer__door .footer__place) :global(.footer__link) {
		font-size: var(--so-text-h3-size);
	}
	.footer__beside {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: end;
		gap: var(--so-space-xl);
		padding-block: var(--so-space-md) var(--so-space-2xl);
	}
	.footer__tagline:where(.footer__beside .footer__tagline, .footer__head .footer__tagline) {
		max-width: 24em;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.35;
		text-wrap: balance;
	}
	.footer__heading:where(.footer__beside .footer__heading) {
		margin-block-end: 0;
	}
	.footer__beside:where(:not(:has(*))) {
		display: none;
	}
	.footer__floor {
		padding-block: var(--so-space-xl) var(--so-space-lg);
	}
	.footer__floor,
	.footer__beside {
		--footer-quiet: color-mix(in srgb, currentColor 76%, transparent);
		--footer-rule: color-mix(in srgb, currentColor 20%, transparent);
		background-color: var(--footer-paper);
		box-shadow: 0 0 0 100vmax var(--footer-paper);
		/* A pixel over the top edge, so no seam of the ground shows where two papers meet. */
		clip-path: inset(-1px -100vmax 0);
		color: var(--footer-print);
	}
	@media (min-width: 900px) {
		.footer__front {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			column-gap: var(--so-space-3xl);
		}
		.footer__door {
			margin-inline: 0;
		}
		.footer__beside {
			padding-block: 0 var(--so-space-2xl);
			background-color: transparent;
			box-shadow: none;
			color: inherit;
		}
	}

	/* Letterhead: centred, the name as large as the line allows, how to reach the firm on one line under it. */
	.footer__inner:where(.footer--layout-letterhead .footer__inner) {
		text-align: center;
	}
	.footer__head {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		gap: var(--so-space-md);
		padding-block-end: var(--so-space-xl);
	}
	.footer__name:where(.footer__head .footer__name) {
		font-size: calc(var(--so-text-display-size) * 1.1);
		letter-spacing: var(--so-text-display-tracking);
	}
	.footer__list:where(.footer--layout-letterhead .footer__list) {
		justify-content: center;
	}
	:where(.footer__head .footer__contact) :global(.footer__link) {
		color: var(--footer-mark, inherit);
	}
	.footer--tone-default:where(.footer--layout-letterhead) {
		--footer-mark: var(--so-color-accent);
	}
	.footer__runs {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		padding-block: var(--so-space-xl);
		border-block: 1px solid var(--footer-rule);
	}
	.footer__heading:where(.footer__runs .footer__heading) {
		margin-block-end: 0;
	}
	.footer__statement:where(.footer--layout-letterhead .footer__statement) {
		display: grid;
		justify-items: center;
		padding-block: var(--so-space-xl);
		text-wrap: pretty;
	}
	.footer__base:where(.footer--layout-letterhead .footer__base) {
		justify-content: center;
		border-block-start: 0;
		padding-block-start: 0;
	}

	/* What follows the pages in the last two: the name at the start, how to reach the firm at the end. */
	.footer__close {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		padding-block: var(--so-space-2xl) var(--so-space-xl);
	}
	.footer__place:where(.footer__reach .footer__place) {
		color: var(--footer-quiet);
	}
	@media (min-width: 900px) {
		.footer__close {
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: var(--so-space-3xl);
		}
	}

	/* Open book: the pages of links on paper, parted by the fold. */
	.footer__spread {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		border-radius: var(--so-radius-sm);
		background-color: var(--footer-paper);
		color: var(--footer-print);
	}
	.footer__column:where(.footer__spread .footer__column) {
		padding: var(--so-space-lg) var(--so-space-md);
	}
	.footer__heading:where(.footer__spread .footer__heading) {
		margin-block-end: var(--so-space-md);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
	}
	:where(.footer__spread .footer__page:first-child) :global(.footer__link) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	/* The fold follows the reading direction, with a soft shade on each side of one line. */
	.footer__spread {
		--fold-end: to left;
		--fold-start: to right;
	}
	.footer__spread:where(:dir(rtl)) {
		--fold-end: to right;
		--fold-start: to left;
	}
	:where(.footer__spread .footer__column:nth-child(odd):not(:last-child)) {
		border-inline-end: 1px solid color-mix(in srgb, currentColor 26%, transparent);
		background-image: linear-gradient(var(--fold-end), color-mix(in srgb, currentColor 12%, transparent), transparent 3rem);
	}
	:where(.footer__spread .footer__column:nth-child(even)) {
		background-image: linear-gradient(var(--fold-start), color-mix(in srgb, currentColor 9%, transparent), transparent 3rem);
	}
	.footer__column:where(.footer__spread .footer__column:last-child:nth-child(odd)) {
		grid-column: 1 / -1;
	}
	@media (max-width: 767.98px) {
		:where(.footer__spread .footer__page:first-child) :global(.footer__link) {
			font-size: var(--so-text-lead-size);
			line-height: 1.2;
		}
	}
	@media (min-width: 768px) {
		.footer__column:where(.footer__spread .footer__column) {
			padding: var(--so-space-2xl);
		}
		.footer__heading:where(.footer__spread .footer__heading) {
			font-size: var(--so-text-h2-size);
		}
	}

	/* Blocks: a page to a block, each a shade of the ground, and in each group one wider than the rest. */
	.footer__blocks {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.footer__list:where(.footer__blocks .footer__list) {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	.footer__page:where(.footer__blocks .footer__page) {
		display: grid;
		flex: 2 1 8.5rem;
		min-height: 6rem;
		background-color: color-mix(in srgb, currentColor 10%, transparent);
	}
	.footer__page:where(.footer__blocks .footer__column:nth-child(odd) .footer__page:last-child, .footer__blocks .footer__column:nth-child(even) .footer__page:first-child) {
		flex-grow: 5;
		background-color: var(--footer-paper);
		color: var(--footer-print);
	}
	:where(.footer__blocks) :global(.footer__link) {
		align-items: flex-end;
		padding: var(--so-space-md);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: 1.15;
	}
	@media (min-width: 900px) {
		.footer__column:where(.footer__blocks .footer__column) {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 10fr);
			column-gap: var(--so-grid-gutter);
		}
		.footer__list:where(.footer__blocks .footer__list:only-child) {
			grid-column: 1 / -1;
		}
		.footer__page:where(.footer__blocks .footer__page) {
			min-height: 8.5rem;
		}
	}
	@media (hover: hover) {
		:where(.footer__blocks) :global(.footer__link:where(:hover)) {
			background-color: color-mix(in srgb, currentColor 8%, transparent);
		}
	}
</style>
