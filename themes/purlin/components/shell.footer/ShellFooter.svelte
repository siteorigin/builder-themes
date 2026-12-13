<script>
	/** The name, contact details and page directory close every page. The one-row layout keeps just the links. */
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
		tagline = 'Plumbing repairs and new fittings in Harbour Bay.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact = [],
		copyright = `© ${new Date().getFullYear()} Site name. All rights reserved.`,
		legal = [],
		social = [],
		slot_newsletter = undefined,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_drawing = 'none',
		drawingAccent = 'var(--so-color-accent)',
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
	const labelled = (rows) => (rows ?? []).filter((item) => has(item.label) || so_editing);
	const contactLines = $derived(oneRow ? [] : labelled(contact));
	const policies = $derived(labelled(legal));
	const profiles = $derived((social ?? []).filter((item) => has(item.icon) && has(item.link?.href)));
	const drawing = $derived(variant_drawing !== 'none');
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
		const items = labelled(links);
		if (oneRow) return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	const hasBrand = $derived(named || logoShown || has(tagline) || has(profiles) || so_editing);
</script>

<!-- Let a long address break at the domain. Copying it still gives the exact address. -->
{#snippet address(copy)}
	{#if /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(copy)}
		<bdi dir="ltr">{#each String(copy).split(/(?<=@)/u) as part, i (i)}{#if i}<wbr />{/if}{part}{/each}</bdi>
	{:else}
		{copy}
	{/if}
{/snippet}

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		{#if hasBrand || has(contactLines) || has(columns)}
			<div class={['footer__columns', so_o?.columns]}>
				{#if hasBrand}
					<div class={['footer__brand', so_o?.brandGroup]}>
						{#if logoShown}<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="176px" />{/if}
						{#if named || so_editing}
							<p data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && named && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</p>
						{/if}
						{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
						{#if has(profiles)}
							<ul class={['footer__social', so_o?.social]} role="list">
								{#each profiles as item (item.id)}
									<li>
										<SoLink link={item.link} card="span" class="footer__social-link" aria-label={has(item.label) ? item.label : item.icon}>
											<SoIcon name={item.icon} />
										</SoLink>
									</li>
								{/each}
							</ul>
						{/if}
					</div>
				{/if}
				{#if has(contactLines)}
					<div class="footer__contact-col">
						{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class={['footer__heading', so_o?.heading]}>{contactHeading}</h2>{/if}
						<ul class={['footer__contact', so_o?.contact]} role="list">
							{#each contactLines as item (item.id)}
								<li>
									<SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain"
										aria-current={isCurrent(item.link) ? 'page' : undefined}
										class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent, item.link?.href?.startsWith('tel:') && so_o?.phone]}
									>{@render address(item.label)}</SoLink>
								</li>
							{/each}
						</ul>
					</div>
				{/if}
				{#each columns as column (column.key)}
					<nav class="footer__column" aria-label={has(column.heading) ? column.heading : column.name}>
						{#if has(column.heading) && !oneRow}
							{#if column.key === '1'}<h2 data-so-text={so_text?.('linksHeading')} class={['footer__heading', so_o?.heading]}>{linksHeading}</h2>
							{:else if column.key === '2'}<h2 data-so-text={so_text?.('links2Heading')} class={['footer__heading', so_o?.heading]}>{links2Heading}</h2>
							{:else if column.key === '3'}<h2 data-so-text={so_text?.('links3Heading')} class={['footer__heading', so_o?.heading]}>{links3Heading}</h2>
							{:else}<h2 data-so-text={so_text?.('links4Heading')} class={['footer__heading', so_o?.heading]}>{links4Heading}</h2>{/if}
						{/if}
						<ul class="footer__list" role="list">
							{#each column.items as item (item.id)}
								<li><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
							{/each}
						</ul>
					</nav>
				{/each}
			</div>
		{/if}
		{@render slot_newsletter?.()}
		{#if has(copyright) || has(policies) || drawing || so_editing}
			<div class="footer__base">
				{#if has(copyright) || has(policies) || so_editing}
					<div class="footer__print">
						{#if has(copyright) || so_editing}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
						{#if has(policies)}
							<ul class={['footer__legal', so_o?.legal]} role="list">
								{#each policies as item (item.id)}
									<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
								{/each}
							</ul>
						{/if}
					</div>
				{/if}
				{#if drawing}
					<svg class={['footer__drawing', so_o?.drawing]} viewBox="0 0 360 76" fill="none" stroke="currentColor" stroke-width="1.6"
						style:--footer-window={drawingAccent} aria-hidden="true" focusable="false">
						{#if variant_drawing === 'street'}
							<!-- The end terrace, a shop with a striped awning, a tree and the row of bays next door. -->
							<path d="M1 73H359M17 73V35L45 12 73 35V73M11 39 45 10 78 38M24 28V13H32V21M27 73V50H41V73M28 44H40V33H28ZM50 44H62V33H50ZM49 52H63V66H49Z" />
							<path d="M73 73V23H127V73M70 23V18H130V23ZM83 30H95V41H83ZM105 30H117V41H105ZM82 73V54H94V73M100 55H119V66H100ZM70 51 74 46H126L130 51Z" />
							<path d="M137 73V36H185V73M133 36 161 12 189 36ZM148 73V48H158V73M165 48H176V61H165ZM156 29H166M161 24V34" />
							<path d="M210 73V38M210 55 199 44M210 49 221 38M206 58C188 59 187 43 194 37 190 28 198 20 205 22 210 10 228 18 225 30 238 36 237 54 216 58M195 73V64H204M216 64H231V73"/>
							<path d="M241 73V25H334V73M237 25V20H338V25ZM251 20V9H262V20M312 20V9H323V20M241 45H334M272 25V73M303 25V73M248 32H257V39H248ZM279 32H288V39H279ZM310 32H319V39H310ZM247 73V53H257V73M278 73V53H288V73M309 73V53H319V73M263 53H268V62H263ZM294 53H299V62H294ZM325 53H330V62H325ZM342 73V51H354V73M340 51H356"/>
							<path class="footer__light" d="M50 53H62V65H50ZM84 31H94V40H84ZM101 56H118V65H101ZM166 49H175V60H166ZM280 33H287V38H280ZM326 54H329V61H326Z" />
						{:else}
							<!-- Sawtooth roof lights, two roller doors and a short-wheelbase work van. -->
							<path d="M1 73H64M78 73H127M141 73H359M151 73V29L203 7V29L255 7V29L307 7V29H337V73M151 29H337M185 15V29M237 15V29M289 15V29M316 29V16H326V29"/>
							<path d="M161 73V37H219V73M161 43H219M161 49H219M161 55H219M161 61H219M161 67H219M230 73V37H288V73M230 43H288M230 49H288M231 69H287M300 73V40H326V73M306 46H320V57H306ZM305 64H310"/>
							<path d="M12 73V29H36V73M9 29H39M16 22H32V29M18 37H30V51H18ZM15 58H33M15 64H33"/>
							<path d="M64 68H48V34H113L129 51 144 55V68H141M78 68H127M103 35V68M111 41H115L124 51H111ZM109 57H115M55 33V27H119M62 27V34M97 27V34M55 41H95V59H55ZM142 59H136V63H142"/>
							<circle cx="71" cy="66" r="7"/><circle cx="134" cy="66" r="7"/><circle cx="71" cy="66" r="2"/><circle cx="134" cy="66" r="2"/>
							<path class="footer__light" d="M19 38H29V50H19ZM187 15 202 9V28H187ZM239 15 254 9V28H239ZM291 15 306 9V28H291ZM307 47H319V56H307ZM56 50H94V58H56Z"/>
						{/if}
					</svg>
				{/if}
			</div>
		{/if}
	</div>
</footer>

<style>
	/*
	 * Purlin's footer: practical information first. The business's name as large as a section heading and what it
	 * does at the start, then how to reach it, the phone number as loud as it is in the header, then the links in
	 * columns, a hairline, and the small print. The default tone is the dark ground; the light tone is the soft chalk ground.
	 */
	.footer {
		container: footer / inline-size;
		align-content: center;
		padding-block: var(--so-space-section) var(--so-space-lg);
	}
	:where(.footer--tone-default) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.footer--tone-light) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.footer__inner {
		display: grid;
		gap: var(--so-space-xl);
		grid-template-columns: minmax(0, 1fr);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.footer__columns {
		--footer-brand-share: 12;
		min-width: 0;
		display: grid;
		gap: var(--so-space-xl) var(--so-space-lg);
		grid-template-columns: 1fr;
		align-items: start;
	}
	:global(.footer__logo) { width: auto; max-width: min(11rem, 100%); height: 2.5rem; object-fit: contain; justify-self: start; }
	.footer__name {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-display-weight);
		line-height: 1;
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.footer__tagline { max-width: 26em; color: color-mix(in srgb, currentColor 78%, transparent); text-wrap: pretty; }
	:where(.footer--tone-light) .footer__tagline { color: var(--so-color-muted); }
	.footer__social { display: flex; flex-wrap: wrap; gap: var(--so-space-xs); }
	:global(.footer__social-link) { display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid color-mix(in srgb, currentColor 30%, transparent); border-radius: var(--so-radius-md); color: inherit; }
	.footer__heading {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-accent);
	}
	:where(.footer--tone-light) .footer__heading { color: var(--so-color-brand); }
	.footer__list, .footer__contact { display: grid; gap: 0; }
	:global(.footer__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		max-width: 100%;
		color: inherit;
		text-decoration: none;
	}
	/* The phone number is the footer's loudest line, as it is the header's. */
	:where(.footer__contact) :global(.footer__link:where([href^='tel:'])) {
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h3-size) * 1.3);
		font-weight: var(--so-text-display-weight);
		font-stretch: var(--so-container-label-lettering, normal);
		font-variant-numeric: tabular-nums;
		line-height: 1.1;
		color: var(--so-color-accent);
	}
	:where(.footer--tone-light .footer__contact) :global(.footer__link:where([href^='tel:'])) { color: var(--so-color-brand); }
	/* A contact row holds its own 44px whether it is a link or plain text (an address, the hours), so the rows keep
	   one rhythm; a short link (a two-letter state, a short email) is never a target narrower than 44px. */
	:where(.footer__contact) > li { display: flex; align-items: center; min-height: 44px; }
	/* A link that wraps to two lines keeps air above and below it, so it never runs into the next row. */
	:where(.footer__contact, .footer__list, .footer__legal) :global(.footer__link) { min-height: 44px; min-width: 44px; padding-block: var(--so-space-2xs); }
	:global(.footer__link:where([aria-current='page'])) { text-decoration: underline; text-underline-offset: 0.23em; }
	@media (hover: hover) {
		:global(.footer__link):where([href]:hover) { text-decoration: underline; text-underline-offset: 0.23em; }
		:global(.footer__social-link):where(:hover) { border-color: currentColor; background-color: color-mix(in srgb, currentColor 10%, transparent); }
	}
	.footer__base {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.footer__print { flex: 1 1 18rem; min-width: 0; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; column-gap: var(--so-space-lg); }
	.footer__drawing { display: block; flex: 0 1 auto; margin-inline-start: auto; width: 23rem; max-width: 100%; height: auto; }
	.footer__drawing:where(:dir(rtl)) { transform: scaleX(-1); }
	.footer__light { stroke: none; fill: var(--footer-window, var(--so-color-accent)); }
	.footer__copyright { font-size: var(--so-text-small-size); color: color-mix(in srgb, currentColor 80%, transparent); }
	:where(.footer--tone-light) .footer__copyright { color: var(--so-color-muted); }
	.footer__legal { display: flex; flex-wrap: wrap; gap: 0 var(--so-space-lg); font-size: var(--so-text-small-size); }

	.footer__brand { display: grid; min-width: 0; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-sm); align-content: start; max-width: 26em; }
	.footer__contact-col, .footer__column { min-width: 0; }
	/* On a phone the link groups pair up two to a row (their labels are short); the brand and the contact rows, whose
	   lines are long, keep the full width. */
	@container footer (min-width: 360px) and (max-width: 639.98px) {
		.footer__columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.footer__brand, .footer__contact-col { grid-column: 1 / -1; }
		/* A single group of links has no partner: it takes the row. */
		.footer__column:where(:only-of-type) { grid-column: 1 / -1; }
		/* Its links run two to a row across it, so the footer stays short. */
		.footer__list:where(.footer__column:only-of-type > *) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-lg); }
	}
	@container footer (min-width: 640px) {
		.footer__columns { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.footer__brand { grid-column: 1 / -1; }
	}
	@container footer (min-width: 1024px) {
		/* The brand's track is a multiple of each of the others: 12 is 1.2 of one. */
		.footer__columns {
			--footer-others: 1;
			grid-template-columns: calc((100% - var(--footer-others) * var(--so-space-lg)) * var(--footer-brand-share) / (var(--footer-brand-share) + 10 * var(--footer-others))) repeat(var(--footer-others), minmax(0, 1fr));
		}
		.footer__columns:where(:has(> :nth-child(3))) { --footer-others: 2; }
		.footer__columns:where(:has(> :nth-child(4))) { --footer-others: 3; }
		.footer__brand { grid-column: auto; }
		.footer__columns:where(:not(:has(> .footer__brand)), :has(> :only-child)) { grid-template-columns: repeat(auto-fit, minmax(min(14rem, 100%), 1fr)); }
		/* With four directories, let the name and the phone share a row above them. */
		.footer__columns:where(:has(> :nth-child(5))) { grid-template-columns: repeat(4, minmax(0, 1fr)); }
		:where(.footer__columns:has(> :nth-child(5))) > .footer__brand { grid-column: 1 / -1; }
		:where(.footer__columns:has(> :nth-child(6))) > .footer__brand,
		:where(.footer__columns:has(> :nth-child(6))) > .footer__contact-col { grid-column: span 2; }
	}
	:where(.footer--layout-minimal) .footer__columns { grid-template-columns: minmax(0, 1fr); }
	:where(.footer--layout-minimal) .footer__list { display: flex; flex-wrap: wrap; gap: 0 var(--so-space-lg); }
	@media (forced-colors: active) {
		.footer__light { fill: Highlight; }
		:global(.footer__social-link) { border-color: LinkText; }
	}
</style>
