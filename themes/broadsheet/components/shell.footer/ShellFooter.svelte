<script>
	/**
	 * Footer, Broadsheet's colophon: the publication's name over its tagline and the social links in the start column;
	 * beside them up to four columns of page links, each under its heading (a link shows in the column its Column names),
	 * and the contact details under theirs, set apart by space alone; then the copyright and the policy links, the last
	 * row of small print under the footer's one hairline (REVIEW.md D3). With One row, the name, every page link in one
	 * line, the social links and the small print. A link to the page being shown is marked as the current page.
	 *
	 * The footer is on every page, so search services that index the site leave it out (data-search-ignore).
	 *
	 * Its Dark tone (the default) is the page's one ink band: the base stylesheet gives the default tone the light
	 * ground's link and button colours, so the footer sets the dark ground's itself (the --so-surface-ink properties, and
	 * --so-surface-link-hover, the accent red its links turn under the pointer, as on a dark section).
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'The Lantern Review',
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

	const oneRow = $derived(variant_layout === 'minimal');
	// A link has to have words to be named, so one whose label is blank is left out, and a group left empty goes too.
	const contactShown = $derived((Array.isArray(contact) ? contact : []).filter((item) => has(item?.label)));
	const legalShown = $derived((Array.isArray(legal) ? legal : []).filter((item) => has(item?.label)));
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
		// A link has to have words to be named, so one whose label is blank is left out.
		const items = (Array.isArray(links) ? links : []).filter((item) => has(item?.label));
		if (oneRow) return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class="footer__inner">
		{#if oneRow}
			{@render name()}
		{:else}
			<div class="footer__lead">
				{@render name()}
				{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class="footer__tagline">{tagline}</p>{/if}
				{@render socialLinks()}
			</div>
		{/if}
		{#if columns.length || (contactShown.length && !oneRow)}
			<div class="footer__columns">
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
				{#if contactShown.length && !oneRow}
					<div class="footer__column footer__column--contact">
						{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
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
		<div class="footer__imprint">
			<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>
			{#if legalShown.length}
				<ul class="footer__legal">
					{#each legalShown as item (item.id)}
						<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
					{/each}
				</ul>
			{/if}
		</div>
	</div>
</footer>

{#snippet name()}
	<p data-so-text={so_text?.('siteName')} class={['footer__name', so_o?.brand]}>{siteName}</p>
{/snippet}

{#snippet socialLinks()}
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

<style>
	/*
	 * Each tone paints its ground. Dark (the default) is ink, with the dark ground's link and button colours, which the
	 * base stylesheet gives only to section tones; Light is the alternate paper. --footer-ground is the ground the
	 * quieter text is mixed towards.
	 */
	.footer {
		--footer-ground: var(--so-color-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		/* Its links answer the pointer in the accent red, never an underline, as on a dark section (REVIEW.md D9). */
		--so-surface-link-hover: var(--so-color-accent);
		/* A section's room above the footer's lead; space.2xl under the small print's words, so the page ends on air
		 * (REVIEW.md D3). */
		padding-block: var(--so-space-section) var(--so-space-2xl);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.footer:where(.footer--tone-light) {
		--footer-ground: var(--so-color-surface-alt);
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-link-hover: initial;
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}

	/* The colophon: the name and tagline, the link columns, then the small print. */
	.footer__inner {
		--footer-rule: 1px solid color-mix(in srgb, currentColor 24%, transparent);
		container-type: inline-size;
		display: grid;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The nameplate again, as the masthead sets it, over the tagline in the italic of the standfirsts and the social
	 * marks. */
	.footer__lead {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-sm);
		padding-block-end: var(--so-space-2xl);
	}
	/* With no columns under it the imprint's own margin is the one gap before the hairline. */
	.footer__lead:where(:not(:has(+ .footer__columns))) {
		padding-block-end: 0;
	}
	.footer__tagline {
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-style: italic;
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-h3-line-height);
		text-wrap: pretty;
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
		width: 44px;
		height: 44px;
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

	/* The columns, each under its heading in tracked capitals, set apart by space alone: two to a row on a phone, a
	 * column alone in its row (and the contact details, whose addresses need the room) taking the whole row. On a desktop
	 * they sit together at the start of their column, each as wide as its links. */
	.footer__columns {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-lg);
		/* Set in the links' face, so its cap unit is theirs (below). */
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
	}
	/* The hairline stands space.2xl below the columns' last words (REVIEW.md D3): the last link's target reaches half
	 * of what its capitals leave of 44 px below its baseline, so the columns give that back. */
	.footer__columns:where(:not(.footer--layout-minimal *)) {
		margin-block-end: calc((1cap - 44px) / 2);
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
	.footer__heading {
		margin: 0 0 var(--so-space-xs);
		color: color-mix(in srgb, currentColor 76%, var(--footer-ground));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.footer__list {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* Each link is trimmed to its capitals and baseline (text-box), and keeps a 44 px target by padding half of what its
	 * capitals leave above and below, so its glyphs sit at a known depth in its box. A link that runs to two lines
	 * keeps its line height between them. Without text-box the box opens by the line's leading. */
	:where(.footer__list) :global(.footer__link) {
		display: block;
		width: fit-content;
		max-width: 100%;
		min-width: 44px;
		padding-block: calc((44px - 1cap) / 2);
		text-box: trim-both cap alphabetic;
		color: inherit;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	/* The current page's link is underlined, at this weight and depth; under the pointer and pressed a link turns red
	 * alone (the base stylesheet's plain-link rules, with --so-surface-link-hover above). */
	.footer__inner {
		--so-plain-link-rule: 1px;
		--so-plain-link-offset: 0.3em;
	}
	:where(.footer__inner) :global(.footer__link:where([aria-current='page'])) {
		text-decoration: underline;
		text-decoration-thickness: var(--so-plain-link-rule);
		text-underline-offset: var(--so-plain-link-offset);
	}

	/* The name in the headline face at the masthead's size. */
	.footer__name {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}

	/* The small print, the footer's last row, under its one hairline: the copyright, then the policies, quieter than
	 * the columns. From the glyphs (REVIEW.md D3): space.2xl from the columns to the hairline, space.lg from the
	 * hairline to the copyright, space.2xl from the copyright to the page's end. The copyright and each policy link
	 * keep a 44 px row with their trimmed words centred in it, so the imprint gives back half of what the capitals
	 * leave of it above and below. */
	.footer__imprint {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-2xs) var(--so-space-lg);
		margin-block: var(--so-space-2xl) calc((1cap - 44px) / 2);
		padding-block-start: calc(var(--so-space-lg) + (1cap - 44px) / 2);
		border-block-start: var(--footer-rule);
		color: color-mix(in srgb, currentColor 76%, var(--footer-ground));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.footer__copyright {
		margin: 0;
		padding-block: calc((44px - 1cap) / 2);
		text-box: trim-both cap alphabetic;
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
		min-width: 44px;
		padding-block: calc((44px - 1cap) / 2);
		text-box: trim-both cap alphabetic;
		color: inherit;
	}

	/* Tablet: three columns to a row. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.footer__columns {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.footer__columns:where(:not(:has(> :nth-child(3)))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.footer__column:where(:nth-child(n)) {
			grid-column: auto;
		}
	}

	/* Desktop: the tagline in the start column and the link columns beside it in one row, each as wide as its links,
	 * then the small print across the whole measure. */
	@media (min-width: 1024px) {
		.footer__inner:where(:not(.footer--layout-minimal *)) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-space-2xl);
		}
		/* Four groups or more take a wider share of the row from the lead. */
		.footer__inner:where(:not(.footer--layout-minimal *)):where(:has(> .footer__columns > :nth-child(4))) {
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
		}

		.footer__inner:where(:not(.footer--layout-minimal *)) > :global(*) {
			grid-column: 1 / -1;
		}
		.footer__lead:where(:not(.footer--layout-minimal *)) {
			grid-column: 1;
			padding-block-end: 0;
		}
		.footer__columns:where(.footer__lead + *) {
			grid-column: 2;
		}
		.footer__columns {
			grid-template-columns: none;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, max-content);
			justify-content: start;
			column-gap: var(--so-space-2xl);
		}
		/* Four groups or more close up to the item gap so they still sit in one row. */
		.footer__columns:where(:has(> :nth-child(4))) {
			column-gap: var(--so-space-lg);
		}
		.footer__column:where(:nth-child(n)) {
			grid-column: auto;
		}
		:where(.footer__list) :global(.footer__link) {
			overflow-wrap: break-word;
		}
	}
	/* On a wide screen the name gets back a little of that share, so a two-word name stays on one line. */
	@media (min-width: 1280px) {
		.footer__inner:where(:not(.footer--layout-minimal *)):where(:has(> .footer__columns > :nth-child(4))) {
			grid-template-columns: minmax(0, 9fr) minmax(0, 15fr);
		}
	}

	/* One row: the name at its heading size in the display face, every link on one line, the social marks, then the
	 * small print. */
	.footer__name:where(.footer--layout-minimal *) {
		margin: 0 0 var(--so-space-sm);
		font-family: var(--so-font-display);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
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
	.footer__imprint:where(.footer--layout-minimal *) {
		margin-block-start: var(--so-space-md);
	}
</style>
