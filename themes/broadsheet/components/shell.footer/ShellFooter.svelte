<script>
	/**
	 * Footer, Broadsheet's colophon: reference matter under the page, not another section (REVIEW.md D3). The
	 * publication's name, a small sign-off, over its tagline and the social links in the first of four equal spans of the
	 * site grid; an index group in each of the others: up to four columns of page links, each under its heading (a link
	 * shows in the column its Column names), and the contact details under theirs, set apart by space alone; then the
	 * copyright and the policy links, the last row of small print under the footer's one hairline. With One row, the
	 * name, every page link in one line, the social links and the small print. Closing line and Sign-off end the page on
	 * a sentence instead: the tagline, large, with the name under it, then every page link in one line and the contact
	 * details; the Closing line from the start edge, across the page, and the Sign-off as a letter is signed, in the
	 * middle and in italics. A link to the page being shown is marked as the current page.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
	 *
	 * Its Dark tone (the default) is the page's one ink band: the base stylesheet gives the default tone the light
	 * ground's link and button colours, so the footer sets the dark ground's itself (the --so-surface-ink properties, and
	 * --so-surface-link-hover, the accent red its links turn under the pointer, as on a dark section).
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'The Lantern Review',
		showLogo = false,
		logo = { src: null, alt: '' },
		showSiteName = true,
		tagline = 'A quarterly of essays on work, place and public life.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact,
		copyright = `© ${new Date().getFullYear()} The Lantern Review. All rights reserved.`,
		legal = [],
		social = [],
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

	// The Builder supplies the header's mark when the footer has none of its own. Without either, keep the name.
	const logoShown = $derived(showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	const oneRow = $derived(variant_layout === 'minimal');
	const closing = $derived(variant_layout === 'statement' || variant_layout === 'signoff');
	// A link has to have words to be named, so one whose label is blank is left out, and a group left empty goes too.
	const contactShown = $derived((Array.isArray(contact) ? contact : []).filter((item) => has(item?.label)));
	const socialShown = $derived((Array.isArray(social) ? social : []).filter((item) => has(item?.link) && has(item.icon) && has(item.label)));
	const legalShown = $derived((Array.isArray(legal) ? legal : []).filter((item) => has(item?.label)));
	/**
	 * The columns of page links: each one that has links, in order, under its heading and named by it for screen
	 * readers (by its number while it has none). A link with no column of its own is in the first. One row, Closing line and Sign-off have a single
	 * list of every link, named by the first column's heading.
	 */
	const columns = $derived.by(() => {
		const all = [
			{ key: '1', heading: linksHeading, name: 'Links' },
			{ key: '2', heading: links2Heading, name: 'Links, column 2' },
			{ key: '3', heading: links3Heading, name: 'Links, column 3' },
			{ key: '4', heading: links4Heading, name: 'Links, column 4' }
		];
		// A link has to have words to be named, so one whose label is blank is left out.
		const items = (Array.isArray(links) ? links : []).filter((item) => has(item?.label));
		if (oneRow || closing) return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		{#if oneRow}
			{@render name()}
		{:else if named || logoShown || has(tagline) || socialShown.length}
			<div class={['footer__lead', so_o?.lead]}>
				{#if !closing}{@render name()}{/if}
				{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
				{#if closing}{@render name()}{/if}
				{@render socialLinks()}
			</div>
		{/if}
		{#if columns.length || (contactShown.length && !oneRow)}
			<div class={['footer__columns', !oneRow && so_o?.columns]}>
				{#each columns as column (column.key)}
					<nav class="footer__column" aria-label={has(column.heading) ? column.heading : column.name}>
						{#if has(column.heading) && !oneRow && !closing}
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
					<div class="footer__column footer__column--contact">
						{#if has(contactHeading) && !closing}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
						<ul class="footer__list">
							{#each contactShown as item (item.id)}
								<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		{/if}
		{#if oneRow}{@render socialLinks()}{/if}
		{#if has(copyright) || legalShown.length}
			<div class="footer__imprint">
				{#if has(copyright)}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
				{#if legalShown.length}
					<ul class="footer__legal">
						{#each legalShown as item (item.id)}
							<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</div>
</footer>

{#snippet name()}
	{#if logoShown}
		<div class="footer__mark">
			<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="220px" />
			{#if named}{@render siteTitle(!showSiteName)}{/if}
		</div>
	{:else if named}
		{@render siteTitle(false)}
	{/if}
{/snippet}

{#snippet siteTitle(hidden)}
	<p data-so-text={so_text?.('siteName')} class={['footer__name', hidden && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
{/snippet}

{#snippet socialLinks()}
	{#if socialShown.length}
		<ul class="footer__social">
			{#each socialShown as item (item.id)}
				<li>
					<SoLink link={item.link} card="span" class="footer__social-link" aria-label={item.label}>
						<SoIcon name={item.icon} />
					</SoLink>
				</li>
			{/each}
		</ul>
	{/if}
{/snippet}

<style>
	/*
	 * Each tone paints its ground. Dark (the default) is ink, with the dark ground's link and button colours, which the
	 * base stylesheet gives only to section tones; Light is the alternate paper. The site layout keeps
	 * this band at the foot of short pages. A border image filling the band would cover the author's own background.
	 */
	.footer {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		/* Its links answer the pointer in the accent red, never an underline, as on a dark section (REVIEW.md D9). */
		--so-surface-link-hover: var(--so-color-accent);
		/* The footer opens as every section does, `space.section` inside its top edge, larger than any gap inside it. It
		 * ends on the small print's own strip under the hairline, with `space.xl` above and below its words, so the
		 * copyright sits in the middle of its strip rather than floating over a second section edge (REVIEW.md D3). */
		padding-block: var(--so-space-section) var(--so-space-xl);
		/* Made taller, it keeps the colophon on its middle. */
		align-content: center;
		/* One row for the index, the social marks and the small print, at every width: 44 px from one link to the next,
		 * which is also its touch target (REVIEW.md D3). */
		--footer-row: 44px;
		/* The ink of everything under the name and the headings: the tagline, the links and the small print. */
		--footer-quiet: color-mix(in srgb, currentColor 76%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.footer:where(.footer--tone-light) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-link-hover: initial;
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}

	/* On a custom ground the chosen ink is the reliable one. Leave the fine print at its full strength. */
	.footer:where([class*='so-o-']) {
		--footer-quiet: currentColor;
	}

	/* The colophon: the name and tagline, the index, then the small print. */
	.footer__inner {
		--footer-brand-split: 1; /* How many of desktop's four tracks the name and tagline take beside the index. */
		--footer-rule: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		container-type: inline-size;
		display: grid;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The sign-off: the name over the tagline and the social marks. The name is trimmed to its capitals, so its top
	 * lines up with the index headings' capitals beside it, and the tagline to its baseline, so the gap to the hairline
	 * is measured from its words. */
	.footer__lead {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		padding-block-end: var(--so-space-2xl);
	}
	/* With no index under it the imprint's own margin is the one gap before the hairline. */
	.footer__lead:where(:not(:has(+ .footer__columns))) {
		padding-block-end: 0;
	}
	/* The tagline is the sign-off's line, not running text: the reading face in italic at `text.label`'s 16 px and line
	 * height, about the links' x-height, so it sits with the index beside it (REVIEW.md D3). */
	.footer__tagline {
		margin: 0;
		color: var(--footer-quiet);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		font-style: italic;
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-label-line-height, var(--so-text-small-line-height));
		text-wrap: pretty;
		text-box: trim-both cap alphabetic;
	}
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-2xs);
		margin: 0;
		margin-inline-start: calc(-1 * var(--so-space-sm));
		padding: 0;
		list-style: none;
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: grid;
		place-items: center;
		width: var(--footer-row);
		height: var(--footer-row);
		color: inherit;
	}
	@media (hover: hover) {
		:where(.footer__social) :global(.footer__social-link:where(:hover)) {
			color: var(--so-surface-ink-hover, var(--so-color-brand-strong));
		}
	}
	:where(.footer__social) :global(.footer__social-link:where(:active)) {
		color: var(--so-surface-ink-hover, var(--so-color-brand-strong));
	}

	/* The index: each group under its heading, set apart by space alone, in one size a step below body in the label face
	 * (REVIEW.md D3), so the footer reads as the page's reference matter. Two to a row on a phone, a group alone in its
	 * row (and the contact details, whose addresses need the room) taking the whole row. */
	.footer__columns {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-2xl) var(--so-space-lg);
		/* Set in the links' face and size, so its cap unit is theirs (below). */
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
	}
	/* The hairline stands three quarters of space.section below the index's last words (REVIEW.md D3): the last link's target reaches half of
	 * what its capitals leave of its row below its baseline, so the index gives that back. */
	.footer__columns:where(.footer--layout-default *) {
		margin-block-end: calc((1cap - var(--footer-row)) / 2);
	}
	.footer__column {
		min-width: 0;
	}
	.footer__column:where(:nth-child(odd):last-child, .footer__column--contact) {
		grid-column: 1 / -1;
	}
	.footer__column:where(:nth-child(odd):has(+ .footer__column--contact)) {
		grid-column: 1 / -1;
	}
	/* A group's heading: the links' own face in sentence case at `text.label`, a step over their size, in the footer's
	 * full ink and the heavier weight, trimmed to its capitals and baseline. Its first link's capitals stand space.xl
	 * below it (the link's padding given back), a little more than the links keep between them (REVIEW.md D3). */
	.footer__heading {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		font-weight: var(--so-text-label-weight, var(--so-text-eyebrow-weight));
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-box: trim-both cap alphabetic;
	}
	.footer__list {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.footer__list:where(.footer__heading + *) {
		margin-block-start: calc(var(--so-space-xl) + (1cap - var(--footer-row)) / 2);
	}
	/* Each link at text.small in the label face at its regular weight. It is trimmed to its capitals and baseline
	 * (text-box), and keeps its row (`--footer-row`) by padding half
	 * of what its capitals leave above and below, so its glyphs sit at a known depth in its box. A link that runs to two
	 * lines keeps its line height between them. Without text-box the box opens by the line's leading. */
	:where(.footer__list) :global(.footer__link) {
		display: block;
		width: fit-content;
		max-width: 100%;
		box-sizing: border-box;
		min-width: var(--footer-row);
		min-height: var(--footer-row);
		padding-block: calc((var(--footer-row) - 1cap) / 2);
		text-box: trim-both cap alphabetic;
		color: var(--footer-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		overflow-wrap: anywhere;
	}
	/* The current page's link is set in the footer's full ink and the label face's heavier weight, not underlined:
	 * the section row's underline is the only one outside prose (REVIEW.md D9). Under the pointer and pressed a link
	 * turns red alone (the base stylesheet's plain-link rules, with --so-surface-link-hover above). */
	:where(.footer__inner) :global(.footer__link:where([aria-current='page'])) {
		color: inherit;
		font-weight: var(--so-text-eyebrow-weight);
	}

	/* Keep a wide wordmark whole. A long title can start a fresh line below the mark. */
	.footer__mark {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--so-space-md);
		max-width: 100%;
	}
	:where(.footer__mark) :global(.footer__logo) {
		width: auto;
		max-width: min(100%, 14rem);
		height: 2.75rem;
		object-fit: contain;
		object-position: left center;
	}
	:where(.footer__mark:dir(rtl)) :global(.footer__logo) {
		object-position: right center;
	}
	.footer__mark:where(.footer--layout-signoff *) {
		justify-content: center;
	}
	:where(.footer--layout-signoff) :global(.footer__logo) {
		object-position: center;
	}

	/* The name as a sign-off, smaller than the masthead's nameplate: the display face at text.lead's size (REVIEW.md
	 * D3), so the footer closes the page rather than opening a second masthead. */
	.footer__name {
		margin: 0;
		font-family: var(--so-font-display);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
		text-box: trim-both cap alphabetic;
	}

	/* The small print, the footer's last row, under its one hairline: the copyright, then the policies, quieter than
	 * the index. From the glyphs (REVIEW.md D3): three quarters of the footer's top padding from the index to the hairline,
	 * then space.xl, about half of that, from the hairline to the copyright and from the copyright to the page's end. The copyright and each policy link keep a 44 px row
	 * with their trimmed words centred in it, so the imprint gives back half of what the capitals leave of it above and
	 * below. */
	.footer__imprint {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-2xs) var(--so-space-lg);
		margin-block: calc(var(--so-space-section) * 0.75) calc((1cap - var(--footer-row)) / 2);
		padding-block-start: calc(var(--so-space-xl) + (1cap - var(--footer-row)) / 2);
		border-block-start: var(--footer-rule);
		color: var(--footer-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.footer__copyright {
		margin: 0;
		padding-block: calc((var(--footer-row) - 1cap) / 2);
		text-box: trim-both cap alphabetic;
		text-wrap: balance;
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.footer__legal) :global(.footer__link) {
		display: block;
		box-sizing: border-box;
		min-width: var(--footer-row);
		min-height: var(--footer-row);
		padding-block: calc((var(--footer-row) - 1cap) / 2);
		text-box: trim-both cap alphabetic;
		color: inherit;
	}

	/* From tablet the index groups take three equal tracks the site grid's gutter apart (REVIEW.md D18) under the
	 * sign-off, the tracks desktop gives them; fewer groups leave the last empty, so the columns keep their edges. */
	@media (min-width: 768px) {
		.footer__columns:where(.footer--layout-default *) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		/* The tagline over the index keeps to two of its three tracks (and never past the reading measure), so it reads
		 * as the sign-off's line, not a banner across the colophon; from desktop it takes the first span (below). */
		.footer__tagline:where(.footer--layout-default *) {
			max-width: min(var(--so-container-reading), calc((100cqi - 2 * var(--so-grid-gutter)) * 2 / 3 + var(--so-grid-gutter)));
		}
		.footer__column:where(:nth-child(n)) {
			grid-column: auto;
		}
	}

	/* Desktop: the colophon on the site grid across the whole container (REVIEW.md D3, D18): four equal tracks the
	 * grid's gutter apart, which on its twelve columns are four spans of three. The name and tagline take the first and
	 * the index groups one each of the others, wrapping under them past three; the small print runs across all four. */
	@media (min-width: 1024px) {
		.footer__inner:where(.footer--layout-default *) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.footer__inner:where(.footer--layout-default *) > :global(*) {
			grid-column: 1 / -1;
		}
		.footer__lead:where(.footer--layout-default *) {
			grid-column: 1 / span var(--footer-brand-split);
			padding-block-end: 0;
		}
		.footer__columns:where(.footer__lead + *) {
			grid-column: calc(var(--footer-brand-split) + 1) / -1;
			grid-template-columns: subgrid;
		}
		/* A last policy shorter than its 44 px target still ends on the page's edge. */
		:where(.footer__legal > li:last-child) :global(.footer__link) {
			text-align: end;
		}
	}

	/* One row: the name, every link on one line, the social marks, then the small print. */
	.footer__mark:where(.footer--layout-minimal *),
	.footer__name:where(.footer--layout-minimal .footer__inner > *) {
		margin-block-end: var(--so-space-md);
	}
	.footer__columns:where(.footer--layout-minimal *) {
		display: block;
	}
	.footer__list:where(.footer--layout-minimal *) {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
	}
	.footer__social:where(.footer--layout-minimal *) {
		margin-inline: calc(-1 * var(--so-space-sm)) 0;
	}
	/* Its one line of links is no closer to the hairline than the copyright is (REVIEW.md D3). */
	.footer__imprint:where(.footer--layout-minimal *) {
		margin-block-start: var(--so-space-xl);
	}

	/* Closing line and Sign-off: the page ends on a sentence, the tagline at the size of a headline, then the name, then
	 * the links in one line with the contact details. */
	.footer__lead:where(.footer--layout-statement *, .footer--layout-signoff *) {
		gap: var(--so-space-xl);
		padding-block-end: var(--so-space-xl);
	}
	.footer__tagline:where(.footer--layout-statement *, .footer--layout-signoff *) {
		color: inherit;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-style: normal;
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.footer__columns:where(.footer--layout-statement *, .footer--layout-signoff *) {
		display: flex;
		flex-direction: column;
		gap: 0;
	}
	.footer__list:where(.footer--layout-statement *, .footer--layout-signoff *) {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
	}
	.footer__imprint:where(.footer--layout-statement *, .footer--layout-signoff *) {
		margin-block-start: var(--so-space-2xl);
	}
	.footer__lead:where(.footer--layout-signoff *) {
		align-items: center;
		text-align: center;
	}
	.footer__tagline:where(.footer--layout-signoff *) {
		font-style: italic;
		font-weight: var(--so-text-body-weight);
	}
	.footer__name:where(.footer--layout-signoff *) {
		font-size: var(--so-text-h3-size);
	}
	.footer__list:where(.footer--layout-signoff *),
	.footer__imprint:where(.footer--layout-signoff *) {
		justify-content: center;
		text-align: center;
	}
	.footer__imprint:where(.footer--layout-signoff *) {
		border-block-start: 0;
		margin-block-start: var(--so-space-lg);
	}
	@media (min-width: 1024px) {
		/* The closing line runs the width of the page, a step over its headlines. */
		.footer__tagline:where(.footer--layout-statement *) {
			font-size: calc(var(--so-text-h1-size) * 1.15);
		}
		.footer__columns:where(.footer--layout-statement *) {
			flex-flow: row wrap;
			justify-content: space-between;
			column-gap: var(--so-space-2xl);
		}
	}
	/* With only the small print, a dividing rule would have nothing to divide. */
	.footer__imprint:where(:only-child) {
		margin-block-start: 0;
		padding-block-start: 0;
		border-block-start: 0;
	}
</style>
