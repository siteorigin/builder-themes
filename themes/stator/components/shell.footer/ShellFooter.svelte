<script>
	/**
	 * The footer is a technical directory. Columns share a top rule, the directory puts each group on a ruled
	 * row, and the short version keeps a single list. A sign-up slot and the small print close all three.
	 */
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorHome, visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		siteName = 'Taskline',
		showLogo = false,
		logo = null,
		showSiteName = true,
		showInitial = true,
		tagline = 'Plan, assign and review work in one place.',
		linksHeading = 'Product',
		links2Heading = '',
		links3Heading = '',
		links4Heading = '',
		links = [],
		contactHeading = 'Contact',
		contact,
		copyright = '© ' + new Date().getFullYear() + ' Taskline. All rights reserved.',
		legal = [],
		social = [],
		foldOnPhones = false,
		slot_newsletter = undefined,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const home = visitorHome();
	const text = visitorText();
	const textLang = visitorTextLang();
	const current = $derived(page.route.id);
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && (link.href.length > 1 && link.href.endsWith('/') ? link.href.slice(0, -1) : link.href) === current;
	const oneRow = $derived(variant_layout === 'minimal');
	const usable = (item) => has(item?.label) && (so_editing || has(item.link));
	const profiles = $derived((social ?? []).filter((item) => has(item.icon) && has(item.label) && has(item.link)));
	const policies = $derived((legal ?? []).filter(usable));

	// A street address can stand on its own. An unfinished page or policy link stays in the editor.
	const contacts = $derived(oneRow ? [] : (contact ?? []).filter((item) => has(item.label)));
	const columns = $derived.by(() => {
		const all = [
			{ key: '1', heading: linksHeading },
			{ key: '2', heading: links2Heading },
			{ key: '3', heading: links3Heading },
			{ key: '4', heading: links4Heading }
		];
		const items = (links ?? []).filter(usable);
		if (oneRow) return items.length ? [{ ...all[0], items }] : [];
		const columnOf = (item) => (all.some((c) => c.key === item.column) ? item.column : '1');
		return all.map((c) => ({ ...c, items: items.filter((item) => columnOf(item) === c.key) })).filter((c) => c.items.length);
	});

	const logoShown = $derived(showLogo && has(logo));
	const named = $derived(has(siteName));
	const brand = $derived(logoShown || named || has(tagline) || profiles.length > 0);
	const groups = $derived(columns.length > 0 || contacts.length > 0);
	const smallPrint = $derived(has(copyright) || policies.length > 0);
	const folding = $derived(foldOnPhones && !oneRow && !so_editing);
	let expanded = $state([]);
	const toggle = (key) => {
		expanded = expanded.includes(key) ? expanded.filter((k) => k !== key) : [...expanded, key];
	};
	const labelId = (key) => 'so-footer-title:' + uid + ':' + key;
	const listId = (key) => 'so-footer-list:' + uid + ':' + key;
	const linkClass = (item) => ['footer__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent];
</script>

<!-- Keep each editable heading bound to its own field. The disclosure is a sibling so it can disappear on a
     wide screen, in print and without scripts, leaving a heading and the full list in reading order. -->
{#snippet title(key)}
	<div class="footer__title">
		<h2 id={labelId(key)} class={['footer__heading', so_o?.heading]}>
			{#if key === '1'}<span data-so-text={so_text?.('linksHeading')}>{linksHeading}</span>
			{:else if key === '2'}<span data-so-text={so_text?.('links2Heading')}>{links2Heading}</span>
			{:else if key === '3'}<span data-so-text={so_text?.('links3Heading')}>{links3Heading}</span>
			{:else if key === '4'}<span data-so-text={so_text?.('links4Heading')}>{links4Heading}</span>
			{:else}<span data-so-text={so_text?.('contactHeading')}>{contactHeading}</span>{/if}
		</h2>
		{#if folding}
			<button type="button" class="footer__toggle" aria-labelledby={labelId(key)} aria-controls={listId(key)}
				aria-expanded={expanded.includes(key)} onclick={() => toggle(key)}></button>
		{/if}
	</div>
{/snippet}

<footer
	class={['footer', 'footer--tone-' + variant_tone, 'footer--layout-' + variant_layout, folding && 'footer--fold', so_o?.root, className]}
	id={so_id} data-search-ignore hidden={!so_editing && !brand && !groups && !slot_newsletter && !smallPrint}
>
	<div class={['footer__inner', so_o?.container]}>
		{#if brand || groups}
			<div class={['footer__columns', so_o?.columns]}>
				{#if brand}
					<div class={['footer__brand', so_o?.brandGroup]}>
						{#if logoShown || named}
							<a class="footer__home" href={resolve(home())}
								aria-label={!named && (logo?.decorative || !has(logo?.alt)) ? text().home : undefined}
								lang={!named && (logo?.decorative || !has(logo?.alt)) ? textLang('home') : undefined}>
								{#if logoShown}
									<SoImage image={named ? { ...logo, decorative: true } : logo} class={['footer__logo', so_o?.logo]} sizes="192px" />
								{:else if showInitial}
									<span class="footer__mark" aria-hidden="true">{Array.from(String(siteName).trim())[0]}</span>
								{/if}
								{#if named}
									<span data-so-text={so_text?.('siteName')} class={['footer__name', logoShown && !showSiteName && 'so-visually-hidden', so_o?.brand]}>{siteName}</span>
								{/if}
							</a>
						{/if}
						{#if has(tagline)}<p data-so-text={so_text?.('tagline')} class={['footer__tagline', so_o?.tagline]}>{tagline}</p>{/if}
						{#if profiles.length}
							<ul class={['footer__social', so_o?.social]}>
								{#each profiles as item (item.id)}
									<li>
										<SoLink link={item.link} card="span" class="footer__social-link" aria-label={item.label} title={item.label}>
											<SoIcon name={item.icon} />
										</SoLink>
									</li>
								{/each}
							</ul>
						{/if}
					</div>
				{/if}
				{#if groups}
					<div class={['footer__groups', contacts.length > 0 && columns.length > 0 && 'footer__groups--contact', so_o?.groups]}
						style:--footer-count={Math.max(columns.length, 1)}>
						{#each columns as column (column.key)}
							<nav class="footer__column" aria-labelledby={!oneRow && has(column.heading) ? labelId(column.key) : undefined}
								aria-label={oneRow || !has(column.heading) ? text().mainNav + ' ' + column.key : undefined}>
								{#if has(column.heading) && !oneRow}{@render title(column.key)}{/if}
								<ul id={listId(column.key)} class={['footer__list', so_o?.linkList]}>
									{#each column.items as item (item.id)}
										<li><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="plain"
											aria-current={isCurrent(item.link) ? 'page' : undefined} class={linkClass(item)}>{item.label}</SoLink></li>
									{/each}
								</ul>
							</nav>
						{/each}
						{#if contacts.length}
							<div class="footer__column footer__column--contact">
								{#if has(contactHeading)}{@render title('contact')}{/if}
								<ul id={listId('contact')} class={['footer__list', so_o?.linkList]}>
									{#each contacts as item (item.id)}
										<li><SoLink data-so-text={so_text?.('contact.label', item.id)} link={item.link} appearance="plain"
											aria-current={isCurrent(item.link) ? 'page' : undefined} class={linkClass(item)}>{item.label}</SoLink></li>
									{/each}
								</ul>
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if slot_newsletter}<div class={['footer__newsletter', so_o?.newsletter]}>{@render slot_newsletter()}</div>{/if}
		{#if smallPrint}
			<div class="footer__base">
				{#if has(copyright)}<p data-so-text={so_text?.('copyright')} class={['footer__copyright', so_o?.copyright]}>{copyright}</p>{/if}
				{#if policies.length}
					<ul class={['footer__legal', so_o?.legal]}>
						{#each policies as item (item.id)}
							<li><SoLink data-so-text={so_text?.('legal.label', item.id)} link={item.link} appearance="plain"
								aria-current={isCurrent(item.link) ? 'page' : undefined} class={linkClass(item)}>{item.label}</SoLink></li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</div>
</footer>

<style>
	:where(.footer) {
		--footer-ground: var(--so-color-background);
		--footer-ink: var(--so-color-text);
		--footer-line: var(--so-color-border);
		--footer-quiet: var(--so-color-muted);
	}
	:where(.footer--tone-muted) {
		--footer-ground: var(--so-color-surface-alt);
	}
	:where(.footer--tone-inverse) {
		--footer-ground: var(--so-color-inverse);
		--footer-ink: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}
	:where(.footer--tone-stage) {
		--footer-ground: var(--so-color-stage, var(--so-color-brand));
		--footer-ink: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--footer-ground));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.footer--tone-inverse, .footer--tone-stage) {
		--footer-line: color-mix(in srgb, var(--footer-ink) 20%, transparent);
		--footer-quiet: color-mix(in srgb, var(--footer-ink) 84%, var(--footer-ground));
	}
	.footer {
		background: var(--footer-ground);
		color: var(--footer-ink);
		border-block-start: 1px solid var(--footer-ink);
		padding-block: var(--so-space-2xl) var(--so-space-xl);
	}
	.footer__inner {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.footer__columns {
		--footer-brand-width: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.footer__brand {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
	}
	.footer__home {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-sm);
		min-width: 2.75rem;
		min-height: 2.75rem;
		max-width: 100%;
		color: inherit;
		text-decoration: none;
	}
	.footer__mark {
		flex: none;
		display: grid;
		place-items: center;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: var(--so-radius-sm);
		background: var(--so-surface-ink, var(--so-color-brand));
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		font-size: var(--so-text-small-size);
		line-height: 1;
		font-weight: var(--so-text-h3-weight);
		text-transform: uppercase;
	}
	:where(.footer__home) :global(.footer__logo) {
		width: auto;
		height: 2rem;
		max-height: 2rem;
		max-width: min(100%, 12rem);
		object-fit: contain;
	}
	:where(.footer__home:has(.footer__name:not(.so-visually-hidden))) :global(.footer__logo) {
		max-width: 42%;
	}
	.footer__name {
		min-width: 0;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.footer__tagline {
		max-width: 30ch;
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.footer__social {
		display: flex;
		flex-wrap: wrap;
		max-width: 100%;
		gap: var(--so-space-xs);
		margin-block-start: var(--so-space-xs);
	}
	:where(.footer__social) :global(.footer__social-link) {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 1px solid var(--footer-line);
		border-radius: var(--so-radius-sm);
		color: color-mix(in srgb, currentColor 84%, transparent);
		text-decoration: none;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		:where(.footer__social) :global(.footer__social-link:where(:hover)) {
			border-color: currentColor;
			color: var(--footer-ink);
		}
	}

	/* Count only populated groups. The contact list gets a wider measure for mail and street addresses. */
	.footer__groups {
		display: grid;
		grid-template-columns: repeat(min(2, var(--footer-count)), minmax(0, 1fr));
		gap: var(--so-space-xl) var(--so-space-md);
	}
	.footer__column--contact {
		grid-column: 1 / -1;
	}
	.footer__title {
		position: relative;
		margin-block-end: var(--so-space-sm);
	}
	.footer__heading {
		color: var(--footer-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.footer__toggle {
		display: none;
	}
	.footer__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.footer__column, .footer__base) :global(.footer__link) {
		display: flex;
		align-items: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		padding-block: var(--so-space-xs);
		color: color-mix(in srgb, currentColor 84%, transparent);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		text-decoration: none;
		text-underline-offset: 0.24em;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		:where(.footer__column, .footer__base) :global(.footer__link:where(a:hover)) {
			color: var(--footer-ink);
			text-decoration: underline;
		}
	}
	:where(.footer__column, .footer__base) :global(.footer__link:where([aria-current='page'])) {
		color: var(--footer-ink);
		font-weight: var(--so-text-button-weight);
		text-decoration: underline;
	}

	/* When only a form or small print remains, there is no second leading rule. */
	.footer__newsletter:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-xl);
		border-block-start: 1px solid var(--footer-line);
	}
	.footer__base {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
		color: var(--footer-quiet);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.footer__base:where(:not(:first-child)) {
		margin-block-start: var(--so-space-2xl);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--footer-line);
	}
	.footer__legal {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-md);
	}
	:where(.footer__legal) :global(.footer__link) {
		font-family: inherit;
		color: inherit;
	}

	/* The short footer gathers all the links into one list. The directory puts a rule between groups. */
	:where(.footer--layout-minimal, .footer--layout-directory) .footer__groups {
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
	}
	:where(.footer--layout-minimal, .footer--layout-directory) .footer__list {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-md);
	}
	:where(.footer--layout-directory) .footer__column {
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--footer-line);
	}

	@media (min-width: 768px) {
		:where(.footer--layout-default) .footer__groups {
			grid-template-columns: repeat(var(--footer-count), minmax(0, 1fr));
		}
		:where(.footer--layout-default) .footer__groups--contact {
			grid-template-columns: repeat(var(--footer-count), minmax(0, 1fr)) minmax(0, 1.65fr);
		}
		/* A long heading can wrap without pushing the links out of line across the row. */
		:where(.footer--layout-default) .footer__column {
			display: grid;
			grid-row: span 2;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		:where(.footer--layout-default) .footer__groups {
			row-gap: 0;
		}
		:where(.footer--layout-default) .footer__list {
			grid-row: 2;
			align-content: start;
		}
		.footer__column--contact {
			grid-column: auto;
		}
		:where(.footer--layout-directory) .footer__column:where(:has(.footer__title)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
			gap: var(--so-space-md);
		}
		:where(.footer--layout-directory) .footer__title {
			display: flex;
			align-items: center;
			align-self: start;
			min-height: 2.75rem;
			margin: 0;
		}
	}
	@media (min-width: 1024px) {
		.footer__columns:where(:has(.footer__brand + .footer__groups)) {
			grid-template-columns: minmax(0, clamp(12rem, calc(27% * var(--footer-brand-width) / 100), 26rem)) minmax(0, 1fr);
			gap: var(--so-grid-gutter);
		}
		:where(.footer--layout-minimal) .footer__list {
			justify-content: flex-end;
		}
	}
	/* Five lists still get the page width on a small laptop. Let the brand use the row above them. */
	@media (min-width: 768px) and (max-width: 1199.98px) {
		:where(.footer--layout-default) .footer__columns:where(:has(.footer__column:nth-child(5))) {
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.footer--layout-default .footer__columns:has(.footer__column:nth-child(5))) .footer__brand {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			column-gap: var(--so-space-xl);
		}
		:where(.footer--layout-default .footer__columns:has(.footer__column:nth-child(5))) .footer__social {
			margin-block-start: 0;
			margin-inline-start: auto;
		}
	}

	/* Only named groups can fold. The entire heading is a target. A focused link survives a window resize. */
	@media screen and (max-width: 767.98px) {
		:where(:global(:root.so-js) .footer--fold) .footer__groups {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
		}
		:where(:global(:root.so-js) .footer--fold) .footer__column {
			border-block-start: 1px solid var(--footer-line);
			padding-block: var(--so-space-xs);
		}
		:where(:global(:root.so-js) .footer--fold) .footer__title {
			display: flex;
			align-items: center;
			min-height: 2.75rem;
			margin: 0;
			padding-inline-end: var(--so-space-xl);
		}
		:where(:global(:root.so-js)) .footer__toggle {
			position: absolute;
			inset: 0;
			display: flex;
			align-items: center;
			justify-content: flex-end;
			padding: 0 var(--so-space-xs);
			border: 0;
			color: var(--footer-ink);
			background: none;
			cursor: pointer;
		}
		.footer__toggle::before,
		.footer__toggle::after {
			content: '';
			position: absolute;
			width: 0.875rem;
			border-block-start: 2px solid;
		}
		.footer__toggle:where([aria-expanded='false'])::after {
			transform: rotate(90deg);
		}
		:where(:global(:root.so-js) .footer__title:has(.footer__toggle[aria-expanded='false'])) + .footer__list:where(:not(:focus-within)) {
			display: none;
		}
	}
</style>
