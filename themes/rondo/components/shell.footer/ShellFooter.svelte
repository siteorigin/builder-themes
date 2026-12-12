<script>
	/**
	 * Footer: the tagline and social links, then up to four titled columns of page links (each link in the column its
	 * `column` names) and one of contact details, every group hung from a heavy 2px rule, then the site's name set huge
	 * across the foot (fitted to the footer's width from the name's own width: one line for a short name, two at most for
	 * a long one) over a small row for the copyright and legal links. "One row" sets the tagline beside a single row
	 * of every link instead. Dark by default.
	 * With "Show logo" the site's logo stands in the first column, with the name still set across the foot (hidden, but
	 * read by screen readers, with "Show site name" off). A Signup form in the Newsletter sign-up slot stands across the
	 * footer above the name, on every page that shows the footer.
	 */
	import { page } from '$app/state';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Studio',
		showLogo = false,
		logo = null,
		showSiteName = true,
		tagline = 'Brands and websites for small organisations, made plainly.',
		linksHeading = 'Explore',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact = [],
		copyright = `© ${new Date().getFullYear()} Studio. All rights reserved.`,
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
	/** Whether a link goes to the page being shown, as the header marks its own. */
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && (link.href.length > 1 && link.href.endsWith('/') ? link.href.slice(0, -1) : link.href) === current;

	/**
	 * The columns of page links the footer shows: each column that has links, in order, under its heading and named by
	 * it for screen readers (by its number while it has none). A link without a column of its own is in the first.
	 * "One row" shows every link in one row, in list order, named by the first column's heading.
	 */
	const columns = $derived.by(() => {
		const all = [
			{ key: '1', heading: linksHeading, name: 'Explore' },
			{ key: '2', heading: links2Heading, name: 'Links, column 2' },
			{ key: '3', heading: links3Heading, name: 'Links, column 3' },
			{ key: '4', heading: links4Heading, name: 'Links, column 4' }
		];
		const items = Array.isArray(links) ? links : [];
		if (variant_layout === 'minimal') return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});
	// The logo, when it is shown and has a picture. Beside a name it is decorative: the name stays in the footer, visible
	// or else read by screen readers alone, so the brand is announced once. With no name it says what its own text says.
	const logoShown = $derived(!!showLogo && !!logo?.src);
	const named = $derived(has(siteName));
	const nameHidden = $derived(logoShown && named && !showSiteName);
	/** How many groups of links stand beside the brand: the columns, and the contact details. */
	const groups = $derived(columns.length + (has(contact) ? 1 : 0));
	/** Whether the first column has anything to hold: a logo, a tagline or social links. */
	const hasBrand = $derived(logoShown || has(tagline) || has(social));
	/**
	 * How the name across the foot is fitted. Its width is estimated in ems from its characters (narrow, wide, capitals,
	 * CJK at a full em each, less a little for the display face's tight tracking), so CSS can size it to the footer's
	 * width with no script. A short name is the poster sign-off across the foot on one line; a long one (over 18
	 * characters, or 10 CJK) is set at about the display size on at most two balanced lines.
	 */
	const CJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303f\uff00-\uffef]/u;
	const HANGUL = /\p{Script=Hangul}/u;
	/** Rough advances of a sans display face, in ems, by character class; anything else is 0.6. */
	const WIDTHS = [
		[/\s/, 0.26],
		[/[ijlI!.,:;'|]/, 0.28],
		[/[()[\]\/\-]/, 0.4],
		[/[frt1]/, 0.44],
		[/[acekszvxEFJL]/, 0.56],
		[/[bdghnopquy0-9]/, 0.63],
		[/[mwMW]/, 0.86],
		[/[A-Z]/, 0.66]
	];
	const charEm = (ch) => (CJK.test(ch) ? 1 : (WIDTHS.find(([re]) => re.test(ch))?.[1] ?? 0.6) - 0.035);
	const nameFit = $derived.by(() => {
		const chars = [...String(siteName ?? '').trim()];
		const cjk = chars.filter((ch) => CJK.test(ch)).length;
		const em = Math.max(chars.reduce((sum, ch) => sum + charEm(ch), 0), 2);
		const long = cjk > 0 ? chars.length > 10 : chars.length > 18;
		return { em: Math.round(em * 100) / 100, long, cjk: cjk > 0, hangul: chars.some((ch) => HANGUL.test(ch)) };
	});
</script>

<footer class={['footer', `footer--tone-${variant_tone}`, `footer--layout-${variant_layout}`, `footer--groups-${groups}`, columns.length > 1 && 'footer--columns', !hasBrand && 'footer--brandless', so_o?.root, className]} id={so_id} data-search-ignore>
	<div class={['footer__inner', so_o?.container]}>
		<div class={['footer__top', so_o?.columns]}>
			{#if hasBrand}
				<div class={['footer__brand', so_o?.brandColumn]}>
					{#if logoShown}
						<div class="footer__lockup">
							<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="220px" />
						</div>
					{/if}
					{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
					{#if has(social)}
						<ul class="footer__social">
							{#each social as item (item.id)}
								{#if has(item.link)}
									<li class="footer__social-item">
										<SoLink link={item.link} card="span" class="footer__social-link" aria-label={has(item.label) ? item.label : undefined}>
											<SoIcon name={item.icon} class="footer__social-icon" />
										</SoLink>
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
				</div>
			{/if}
			{#each columns as column (column.key)}
				<nav class="footer__group footer__explore" aria-label={has(column.heading) ? column.heading : column.name}>
					{#if has(column.heading)}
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
			{#if has(contact)}
				<div class="footer__group footer__contact">
					{#if has(contactHeading)}<h2 data-so-text={so_text?.('contactHeading')} class="footer__heading">{contactHeading}</h2>{/if}
					<ul class="footer__list">
						{#each contact as item (item.id)}
							<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain" aria-current={isCurrent(item.link) ? 'page' : undefined} class={['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink></li>
						{/each}
					</ul>
				</div>
			{/if}
		</div>
		{@render slot_newsletter?.()}
		{#if named}
			<p data-so-text={so_text?.('siteName')} class={['footer__name', nameFit.long && 'footer__name--long', nameFit.cjk && 'footer__name--cjk', nameFit.hangul && 'footer__name--hangul', nameHidden && 'so-visually-hidden', so_o?.brand]} style:--footer-name-em={nameFit.em}>{siteName}</p>
		{/if}
		<div class="footer__bottom">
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

<style>
	/* Dark by default: what is drawn straight on it (focus rings, links) takes its light ink. */
	.footer {
		/* A minimum height taller than the footer centres it in its ground; with none set, this does nothing. */
		align-content: center;
		--so-surface-ink: var(--so-color-on-footer, var(--so-color-on-inverse));
		--so-surface-ink-text: var(--so-color-footer, var(--so-color-inverse));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-footer, var(--so-color-on-inverse)) 88%, var(--so-color-footer, var(--so-color-inverse)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		padding-block: var(--so-space-section) var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-footer, var(--so-color-inverse));
		color: var(--so-color-on-footer, var(--so-color-on-inverse));
	}
	.footer:where(.footer--tone-light) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.footer:where(.footer--layout-minimal) {
		padding-block-start: var(--so-space-3xl);
	}

	/* The Container part. It is a size container, so the name across the foot can be fitted to its width. */
	.footer__inner {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* Every group hangs from a heavy 2px rule in the text's colour; the brand takes the first row on a phone and a tablet. */
	.footer__top {
		--footer-brand-split: 16;
		--footer-groups: 2;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: start;
		gap: var(--so-space-xl);
	}
	:where(.footer--groups-1) .footer__top {
		--footer-groups: 1;
	}
	:where(.footer--groups-3) .footer__top {
		--footer-groups: 3;
	}
	:where(.footer--groups-4) .footer__top {
		--footer-groups: 4;
	}
	:where(.footer--groups-5) .footer__top {
		--footer-groups: 5;
	}
	:where(.footer--layout-minimal) .footer__top {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xl) var(--so-space-2xl);
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}

	.footer__brand {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		grid-column: 1 / -1;
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	:where(.footer--layout-minimal) .footer__brand {
		max-width: 28em;
		padding-block-start: 0;
		border-block-start: none;
	}

	/* The logo, in the first column at about the height of a line of the tagline; shown alone it is a little taller. */
	.footer__lockup {
		display: flex;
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

	.footer__tagline {
		max-width: 20em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
	}

	/* Icon buttons a full touch target wide, pulled out so their icons line up with the text. */
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		margin-inline: -12px;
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
		border-radius: 0;
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	:where(.footer__social-item) :global(.footer__social-link:where(:active)) {
		background: color-mix(in srgb, currentColor 14%, transparent);
		color: inherit;
	}
	:where(.footer__social-item) :global(.footer__social-icon) {
		width: 20px;
		height: 20px;
	}

	.footer__group {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	:where(.footer--layout-minimal) .footer__group {
		padding-block-start: 0;
		border-block-start: none;
	}
	/* A group's title is a small label. */
	.footer__heading {
		display: flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	/* One row has no room for the contact column or the links' heading (the links keep it as their name). */
	:where(.footer--layout-minimal) .footer__contact,
	:where(.footer--layout-minimal) .footer__heading {
		display: none;
	}
	.footer__list {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		overflow-wrap: anywhere;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
	}
	:where(.footer--layout-minimal) .footer__list {
		flex-direction: row;
		flex-wrap: wrap;
		justify-content: end;
		gap: var(--so-space-xs) var(--so-space-xl);
	}
	:where(.footer__top, .footer__bottom) :global(.footer__link) {
		--so-btn-fg: color-mix(in srgb, currentColor 72%, transparent);
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	:where(.footer__top, .footer__bottom) :global(.footer__link:where([aria-current='page'])) {
		--so-btn-fg: currentColor;
		color: inherit;
	}

	/* The sign-up, the Signup form in the Newsletter sign-up slot: a card of its own across the footer, between the links
	   and the name, spaced by itself so the footer is as it was without one. A light card on the dark footer
	   draws its focus rings and links in its own ink, not the footer's light ink, which would vanish on it. */
	:where(.footer__inner) :global(.so-form) {
		margin-block-start: var(--so-space-2xl);
	}
	:where(.footer--layout-minimal .footer__inner) :global(.so-form) {
		margin-block-start: var(--so-space-xl);
	}
	:where(.footer__inner) :global(.so-form:where(:not(.so-form--tone-inverse))) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
	}

	/*
	 * The name across the foot, in display type fitted to the footer's width from the name's estimated width in ems
	 * (--footer-name-em, worked out above). A short name is the poster sign-off: one line spanning the foot, never
	 * smaller than a row title (so a name of fifteen or more characters still fits one line of a narrow phone) nor
	 * more than about three and a half times the display size, so a six-letter name runs the whole foot and a shorter one stops short of it. A long name is set at about the display size, small enough to take two balanced lines
	 * at most. Names break only between words: a single word wider than the footer is the one thing broken inside, as a
	 * last resort. CJK names break by phrase (Japanese and Chinese) or keep their words whole (Korean).
	 */
	.footer__name {
		--footer-name-em: 4;
		margin-block-start: var(--so-space-2xl);
		font-family: var(--so-text-display-family);
		font-size: clamp(var(--so-text-h3-size), calc(96cqi / var(--footer-name-em)), calc(var(--so-text-display-size) * 3.6));
		line-height: 0.86;
		padding-block-end: 0.06em;
		/* The letters' side bearing, large at this size, is taken back so the name starts on the page's edge line. */
		margin-inline-start: -0.05em;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.footer__name:where(.footer__name--long) {
		font-size: clamp(var(--so-text-h3-size), calc(170cqi / var(--footer-name-em)), var(--so-text-display-size));
		line-height: var(--so-text-display-line-height);
	}
	.footer__name:where(.footer__name--cjk) {
		line-break: strict;
		word-break: auto-phrase;
	}
	.footer__name:where(.footer__name--hangul) {
		word-break: keep-all;
	}
	:where(.footer--layout-minimal) .footer__name {
		margin-block-start: var(--so-space-xl);
	}

	/* The small print: a small row under a hairline. */
	.footer__bottom {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-xl);
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 25%, transparent);
	}
	.footer__copyright {
		flex-shrink: 0;
		max-width: 40em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		justify-content: end;
		gap: var(--so-space-xs) var(--so-space-xl);
		min-width: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}

	/* Below desktop, and on a touch screen of any width, each link is a full touch target. */
	@media (max-width: 1023.98px), (any-pointer: coarse) {
		:where(.footer__top, .footer__bottom) :global(.footer__link) {
			display: flex;
			align-items: center;
			min-width: 44px;
			min-height: 44px;
		}
	}
	/* Below desktop the rows of links start at the left. */
	@media (max-width: 1023.98px) {
		:where(.footer__legal, .footer--layout-minimal .footer__list) :global(.footer__link) {
			justify-content: center;
		}
		.footer__legal,
		:where(.footer--layout-minimal) .footer__list {
			justify-content: start;
			row-gap: 0;
		}
		/* Only the rows close up: one-row links keep the space between them. */
		.footer__list {
			row-gap: 0;
		}
		:where(.footer__inner) :global(.so-form) {
			margin-block-start: var(--so-space-xl);
		}
	}

	@media (max-width: 767.98px) {
		.footer:where(.footer--layout-minimal) {
			padding-block-start: var(--so-space-2xl);
		}
		/* Two to a row, so no link is left on a line by itself. */
		:where(.footer--layout-minimal) .footer__list {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.footer--layout-minimal .footer__list) :global(.footer__link) {
			justify-content: start;
		}
		.footer {
			padding-block-start: var(--so-space-2xl);
		}
		/* The groups stand two to a row, the contact details beside the links, so the foot is a glance long. */
		.footer__top {
			grid-template-columns: minmax(0, 3fr) minmax(0, 4fr);
			gap: var(--so-space-md);
		}
		:where(.footer--groups-1, .footer--groups-0) .footer__top {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.footer--columns) .footer__top {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.footer__group {
			gap: var(--so-space-2xs);
		}
		.footer__name {
			margin-block-start: var(--so-space-xl);
		}
		:where(.footer--layout-minimal) .footer__top {
			flex-direction: column;
			align-items: start;
			gap: var(--so-space-xl);
		}
		:where(.footer--layout-minimal) .footer__brand {
			max-width: none;
		}
		.footer__bottom {
			flex-direction: column;
		}
		.footer__copyright {
			flex-shrink: 1;
			order: 1;
		}
	}
	/* On the narrowest screens half the row is too short for an email address, so the groups stack. */
	@media (max-width: 359.98px) {
		.footer__top {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (min-width: 768px) and (max-width: 1023.98px) {
		/* Several columns of links take three to a row under the brand: two or four when there are that many groups. */
		:where(.footer--columns) .footer__top {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.footer--groups-2) .footer__top {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.footer--groups-4) .footer__top {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.footer__bottom {
			flex-wrap: wrap;
		}
	}

	/* From desktop the brand is a wider first column and every group a column of its own, all on one row of rules. */
	@media (min-width: 1024px) {
		.footer__top {
			grid-template-columns: calc((100% - var(--footer-groups) * var(--so-grid-gutter)) * var(--footer-brand-split) / (var(--footer-brand-split) + 10 * var(--footer-groups))) repeat(var(--footer-groups), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.footer--brandless) .footer__top {
			grid-template-columns: repeat(var(--footer-groups), minmax(0, 1fr));
		}
		:where(.footer--groups-0) .footer__top {
			grid-template-columns: minmax(0, 1fr);
		}
		.footer__brand {
			grid-column: auto;
		}
		:where(.footer--layout-minimal) .footer__explore {
			flex: 1 1 0;
			min-width: 16rem;
		}
	}

	@media (hover: hover) {
		:where(.footer__social-item) :global(.footer__social-link:where(:hover)) {
			background: color-mix(in srgb, currentColor 8%, transparent);
			color: inherit;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.footer__social-item) :global(.footer__social-link) {
			transition-property: color, background-color;
			transition-duration: 150ms;
			transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
		}
	}
	/* Printed, the footer keeps who the publisher is, how to reach them and the copyright. Its page, social and legal
	   links only lead around the site, which a sheet of paper cannot, and its sign-up can't be sent from one. */
	@media print {
		:where(.footer__inner) :global(.so-form),
		.footer__social,
		.footer__explore,
		.footer__legal {
			display: none;
		}
	}
</style>
