<script>
	/**
	 * Vantage's header: an identity row (the name, flush with the first menu link under it, a practical line saying
	 * what the business does, where and when, and one action at the far edge) over a charcoal band of the site's links,
	 * where the current page is a white tab joined to the page. Only the band stays at the top as the page scrolls. On
	 * a phone and a tablet the header is one charcoal bar with the name, search and Menu, and the links fold into a
	 * charcoal panel under it.
	 *
	 * It keeps the behaviour Studio and the theme rely on. The phone menu is a native disclosure (.so-header__menu)
	 * whose open attribute is its only state, and choosing a link, Escape, or a press or focus outside the header closes
	 * it. With no styles of its own the header shows its navigation at every width, so the disclosure is hidden: a theme
	 * that folds the navigation into it on a narrow screen shows it there and hides the navigation while it is closed.
	 * Each submenu opens from the button beside its link, as the disclosure navigation pattern does, and lies open (its
	 * button hidden) until the script starts. The current page's link is marked, Cmd+K or Ctrl+K follows the search
	 * link, and a header that stays at the top publishes how far down it reaches (--so-header-offset), so links to a
	 * section land below it; Stick to top is the so-header--sticky class, which the theme positions. The so-header
	 * classes are hooks: Studio's header script, the Light/Dark switch and Cart button it puts before the menu
	 * button in .so-header__inner, and the theme's print and scroll rules read them.
	 */
	import { onMount, tick } from 'svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { fillParts, visitorHome, visitorSearch, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		siteName = 'Site name',
		logo = { src: null, alt: '' },
		showSiteName = true,
		logoSize = 'medium',
		links = [],
		ctaLabel = '',
		ctaLink = null,
		ctaStyle = 'primary',
		showSearch = false,
		notice = '',
		noticeLabel = '',
		noticeLink = null,
		// A reminder for the author (Project health reads it); the header shows the notice until it is cleared.
		noticeEndDate: _noticeEndDate = '',
		surface = 'background',
		sticky = true,
		strapline = '',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	// The header's own words, in the language of the page, and the pieces of them in English on a page in another.
	const text = visitorText();
	const textLang = visitorTextLang();
	// Home and the search page in the language of the page, while they have a version in it.
	const home = visitorHome();
	const searchPage = visitorSearch();
	// The navigation's name, by an ID of its own that no author's anchor can take.
	const uid = $props.id();
	const navNameId = `so-nav-name:${uid}`;

	let header = $state();
	let menu = $state();
	let toggle = $state();
	let nav = $state();
	let searchLink = $state();
	// The item ID of the link whose submenu is open; one at a time.
	let openSub = $state(null);
	// Until the script starts (or where it never runs) no submenu is hidden.
	let live = $state(false);

	// A link marked to show under the link above joins the submenu of the nearest top-level link before it; one with
	// none before it stays at the top level.
	const groups = $derived.by(() => {
		const out = [];
		for (const item of Array.isArray(links) ? links : []) {
			if (item?.sub === true && out.length) out[out.length - 1].children.push(item);
			else out.push({ item, children: [] });
		}
		return out;
	});

	// Route IDs ("/about") do not depend on the base path the site is published under.
	const current = $derived(page.route.id);
	const route = (href) => (href.length > 1 && href.endsWith('/') ? href.slice(0, -1) : href);
	const isParent = (link) => link?.href?.startsWith('/') && link.href !== '/' && current?.startsWith(route(link.href) + '/');
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && route(link.href) === current;

	// The visible name, when there is one to show. Beside it the logo is decorative, so the brand is announced once; a
	// logo shown alone names the link by its own alternative text.
	const name = $derived(typeof siteName === 'string' ? siteName.trim() : '');
	const nameShown = $derived(!!name && (showSiteName || !logo?.src));
	const logoAlt = $derived(logo?.src && !logo.decorative && typeof logo.alt === 'string' ? logo.alt.trim() : '');

	// The notice's words show it, so clearing them removes it; its link follows once it has a label and somewhere to go.
	const noticeText = $derived(typeof notice === 'string' ? notice.trim() : '');
	const noticeLinked = $derived(!!noticeText && has(noticeLabel) && !!noticeLink?.href);
	// Keep a suggested subject on a jump within the form page. Other pages start a fresh enquiry.
	const destination = $derived.by(() => {
		const [path, hash] = ctaLink?.href?.split('#') ?? [];
		if (!live || !hash || route(path) !== current) return ctaLink;
		const subject = page.url.searchParams.get('enquiry')?.slice(0, 180);
		return subject ? { ...ctaLink, href: path + '?enquiry=' + encodeURIComponent(subject) + '#' + hash } : ctaLink;
	});
	const ctaShown = $derived(has(ctaLabel) && !!ctaLink?.href);
	const straplineText = $derived(typeof strapline === 'string' ? strapline.trim() : '');
	// Only a header with links or an action has a menu: a button that opens nothing is left out.
	const hasMenu = $derived(groups.length > 0 || ctaShown);

	// The search link shows only while the site has a search page to lead to, and is marked as the current page there.
	const searchRoute = $derived(showSearch === true ? searchPage() : null);
	const onSearchPage = $derived(!!searchRoute && route(searchRoute) === current);

	function closeMenu() {
		if (menu?.open) menu.open = false;
	}

	/** Choosing a link closes the menus, including a link to the current page or an anchor on it. */
	function chose() {
		closeMenu();
		openSub = null;
	}

	// Opening or closing the phone menu folds any open submenu away, unless focus is already inside the navigation.
	function onMenuToggle() {
		if (!menu?.open || !nav?.contains(nav.ownerDocument.activeElement)) openSub = null;
	}

	// Arriving on another page closes any open submenu.
	$effect(() => {
		void current;
		openSub = null;
	});

	/** The element ID of the submenu under the link with this item ID: by its place in the menu, unique and safe. */
	const subId = (id) => `so-sub:${groups.findIndex((g) => g.item.id === id)}`;
	const subToggle = (id) => header?.querySelector(`[aria-controls="${subId(id)}"]`);
	/** The links in a submenu that go somewhere, in their order. */
	const subLinks = (id) => [...(header?.querySelectorAll(`[id="${subId(id)}"] a[href]`) ?? [])];

	/** Down Arrow on a submenu's button opens it and moves to its first link. */
	async function onSubToggleKeydown(event, id) {
		if (event.key !== 'ArrowDown') return;
		event.preventDefault();
		openSub = id;
		await tick();
		subLinks(id)[0]?.focus();
	}

	// Focus moving outside a submenu's link and list closes it. Focus going nowhere is left to the press.
	function onGroupFocusout(event, id) {
		if (openSub === id && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) openSub = null;
	}

	// Up and Down Arrow, Home and End move through an open submenu's links. Escape closes an open submenu first, back to
	// its button, and then the phone menu, back to its button. Focus goes back only from inside the header (or from
	// nowhere), never from the page. A key something else has used (a submenu's button opening it, a search box clearing)
	// is left alone.
	function onKeydown(event) {
		if (event.defaultPrevented || searchKey(event)) return;
		const active = header?.ownerDocument.activeElement;
		if (openSub !== null && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
			const items = subLinks(openSub);
			const at = items.indexOf(active);
			if (at === -1) return;
			event.preventDefault();
			const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : Math.min(Math.max(at + (event.key === 'ArrowDown' ? 1 : -1), 0), items.length - 1);
			items[next]?.focus();
			return;
		}
		if (event.key !== 'Escape') return;
		const inside = !active || active === header?.ownerDocument.body || !!header?.contains(active);
		if (openSub !== null) {
			const id = openSub;
			openSub = null;
			if (inside) subToggle(id)?.focus();
		} else if (menu?.open) {
			closeMenu();
			if (inside) toggle?.focus();
		}
	}

	/** Whether an element is shown: laid out and not hidden by its styles. */
	const shown = (el) => (typeof el.checkVisibility === 'function' ? el.checkVisibility({ visibilityProperty: true }) : el.getClientRects().length > 0);

	/**
	 * Cmd+K or Ctrl+K takes the visitor to search from anywhere on the page but a field or an open dialog: to the search
	 * page, or on that page to its search box. A key the page has already used, or one held down, is left alone. Says
	 * whether it took the key.
	 */
	function searchKey(event) {
		const link = searchLink;
		if (!link?.isConnected || event.defaultPrevented || event.repeat || event.isComposing || event.altKey || event.shiftKey) return false;
		if (!(event.key === 'k' || event.key === 'K') || event.ctrlKey === event.metaKey) return false;
		const typing = event.composedPath().some((el) => el instanceof Element && el.matches('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="combobox"], [role="searchbox"]'));
		const doc = link.ownerDocument;
		if (typing || !shown(link) || [...doc.querySelectorAll('dialog[open], [aria-modal="true"]')].some(shown)) return false;
		const box = onSearchPage ? [...doc.querySelectorAll('input[type="search"]')].find((el) => !el.matches(':disabled') && !el.closest('[inert]') && shown(el)) : null;
		event.preventDefault();
		if (box) box.focus();
		else link.click();
		return true;
	}

	// A press outside the open submenu's link and list closes it; one outside the header closes the phone menu.
	function onPointerdown(event) {
		if (openSub !== null && !subToggle(openSub)?.closest('li')?.contains(event.target)) openSub = null;
		if (menu?.open && header && !header.contains(event.target)) closeMenu();
	}

	// Focus that leaves the header closes the phone menu; moving between its button and its links keeps it open.
	function onFocusin(event) {
		if (menu?.open && header && !header.contains(event.target)) closeMenu();
	}

	/**
	 * Publishes how far down the window the header reaches while it stays at the top (0 when it scrolls away, is
	 * hidden or stays at the bottom) as --so-header-offset on the page root, which the theme's scroll margins add to.
	 * It reads the position the theme's styles (or a placement's own) give the header: a sticky header stays in view
	 * at its top inset, a fixed one where it is. First it measures what scrolls away above the part that stays (the
	 * notice, and on a wide screen the identity row above the band) as --so-header-notice on the header, so a sticky
	 * header can be pinned that far above the window's top edge.
	 */
	function publishOffset(el) {
		const notice = el.querySelector('.so-header__notice');
		const band = el.querySelector('.so-header__list');
		const folded = !!menu && shown(menu);
		const edge = band && !folded && shown(band) ? band.getBoundingClientRect().top : notice ? notice.getBoundingClientRect().bottom : NaN;
		const noticeHeight = Number.isFinite(edge) && edge > el.getBoundingClientRect().top ? edge - el.getBoundingClientRect().top + 'px' : '';
		if (el.style.getPropertyValue('--so-header-notice') !== noticeHeight) {
			if (noticeHeight) el.style.setProperty('--so-header-notice', noticeHeight);
			else el.style.removeProperty('--so-header-notice');
		}
		const win = el.ownerDocument.defaultView;
		const style = getComputedStyle(el);
		const box = el.getBoundingClientRect();
		const top = parseFloat(style.top);
		const pinned = style.position === 'sticky' && Number.isFinite(top) ? top : style.position === 'fixed' ? box.top : NaN;
		const bottom = pinned + box.height;
		const reach = box.height > 0 && pinned < win.innerHeight - bottom ? Math.max(bottom, 0) : 0;
		const value = Math.ceil(reach) + 'px';
		const root = el.ownerDocument.documentElement;
		if (root.style.getPropertyValue('--so-header-offset') !== value) root.style.setProperty('--so-header-offset', value);
	}

	// Measured again whenever the header changes size (the links wrap, the fonts load) or the window does, and when the
	// sticky setting changes its position without its size.
	$effect(() => {
		const el = header;
		if (!el) return;
		void sticky;
		const win = el.ownerDocument.defaultView;
		const update = () => publishOffset(el);
		// Chromium can resolve window units against the old size for a frame after the resize event.
		let frame = 0;
		const resized = () => {
			win.cancelAnimationFrame(frame);
			frame = win.requestAnimationFrame(() => {
				update();
				frame = win.requestAnimationFrame(update);
			});
		};
		update();
		const observer = new ResizeObserver(update);
		observer.observe(el, { box: 'border-box' });
		win.addEventListener('resize', resized);
		return () => {
			observer.disconnect();
			win.removeEventListener('resize', resized);
			win.cancelAnimationFrame(frame);
			el.ownerDocument.documentElement.style.removeProperty('--so-header-offset');
			el.style.removeProperty('--so-header-notice');
		};
	});

	/**
	 * A visitor who opens a link to a section is scrolled there by the browser before the offset is published, so the
	 * header can cover it. Once that scroll has come to rest, and again once the fonts have loaded, this reveals the
	 * section if the header covers it, until the visitor moves on. Returns a function that stops it.
	 */
	function revealBookmark(el) {
		const doc = el.ownerDocument;
		const win = doc.defaultView;
		const hash = win.location.hash;
		let done = false;
		let frame = 0;
		const moves = ['pointerdown', 'wheel', 'touchstart', 'keydown'];
		const stop = () => {
			done = true;
			win.cancelAnimationFrame(frame);
			for (const type of moves) win.removeEventListener(type, stop, { capture: true });
		};
		for (const type of moves) win.addEventListener(type, stop, { capture: true, passive: true });
		const reveal = () => {
			if (done || win.location.hash !== hash) return;
			let target;
			try {
				target = doc.getElementById(decodeURIComponent(hash.slice(1)));
			} catch {
				return;
			}
			if (!target || el.contains(target)) return;
			publishOffset(el);
			const box = target.getBoundingClientRect();
			const cover = el.getBoundingClientRect();
			if (box.top < cover.bottom - 0.5 && box.bottom > Math.max(cover.top, 0)) target.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
		};
		// At rest once the page has not moved for three frames, or after two seconds of movement.
		const settle = () => {
			let last = NaN;
			let still = 0;
			let frames = 0;
			const step = () => {
				if (done) return;
				still = win.scrollY === last ? still + 1 : 0;
				last = win.scrollY;
				if (still >= 3 || ++frames >= 120) reveal();
				else frame = win.requestAnimationFrame(step);
			};
			win.cancelAnimationFrame(frame);
			frame = win.requestAnimationFrame(step);
		};
		settle();
		doc.fonts?.ready.then(() => {
			if (!done) settle();
		});
		return stop;
	}

	// Arriving on another page closes the phone menu; the page the visit starts on keeps it as the visitor left it. Only
	// a fresh visit to a link with an anchor is revealed: a reload or a history visit keeps the position it restores.
	let stopReveal;
	afterNavigate(({ type }) => {
		if (type !== 'enter') closeMenu();
		stopReveal?.();
		stopReveal = undefined;
		const win = header?.ownerDocument.defaultView;
		if (type !== 'enter' || !win || win.location.hash.length < 2) return;
		if (win.performance.getEntriesByType?.('navigation')[0]?.type !== 'navigate' || win.history.scrollRestoration === 'manual') return;
		stopReveal = revealBookmark(header);
	});
	beforeNavigate(() => {
		stopReveal?.();
		stopReveal = undefined;
	});

	onMount(() => {
		const doc = header?.ownerDocument;
		const active = doc?.activeElement;
		// A phone menu opened before the script started, which focus has since left for the page, closes.
		if (active && active !== doc.body && !header.contains(active)) closeMenu();
		// A submenu that focus or the pointer is in stays open as the script starts hiding the others.
		const held = active?.closest('.so-header__sub') ?? header?.querySelector('.so-header__sub:hover');
		if (held) openSub = groups[+held.id.slice(7)]?.item.id ?? null;
		live = true;
		return () => stopReveal?.();
	});
</script>

<svelte:window onkeydown={onKeydown} onpointerdown={onPointerdown} onfocusin={onFocusin} />

<header class={['so-header', `so-header--surface-${surface}`, sticky && 'so-header--sticky', so_o?.root, className]} id={so_id} data-search-ignore bind:this={header}>
	{#if noticeText}
		<p class={['so-header__notice', so_o?.noticeInner]}>
			<span data-so-text={so_text?.('notice')}>{noticeText}</span>
			{#if noticeLinked}
				<SoLink data-so-text={so_text?.('noticeLabel')} link={noticeLink} data-siteorigin-event={noticeLink.event} onclick={chose} class="so-header__notice-link">{noticeLabel}</SoLink>
			{/if}
		</p>
	{/if}
	<div class={['so-header__inner', so_o?.container]}>
		<!-- Without a visible name or a logo's own words, the link is still named for screen readers. -->
		<a
			class={['so-header__brand', `so-header__brand--${logoSize}`]}
			href={resolve(home())}
			aria-label={nameShown || logoAlt ? undefined : name || text().home}
			lang={nameShown || logoAlt || name ? undefined : textLang('home')}
		>
			{#if logo?.src}<SoImage image={nameShown ? { ...logo, decorative: true } : logo} eager class={['so-header__logo', so_o?.logo]} />{/if}
			{#if nameShown}<span data-so-text={so_text?.('siteName')} class={['so-header__name', so_o?.brand]}>{name}</span>{/if}
		</a>
		{#if straplineText}<p data-so-text={so_text?.('strapline')} class={['so-header__strapline', so_o?.strapline]}>{straplineText}</p>{/if}
		{#if searchRoute}
			<a class="so-header__search" href={resolve(searchRoute)} aria-current={onSearchPage ? 'page' : undefined} bind:this={searchLink}>
				<svg class="so-header__search-icon" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.75" /><path d="m13 13 4.5 4.5" /></svg>
				<span class="so-header__search-label" lang={textLang('searchLink')}>{text().searchLink}</span>
			</a>
		{/if}
		{#if hasMenu}
			<!-- The browser says whether the menu is expanded, so the button's name stays the same either way. -->
			<details class="so-header__menu" hidden bind:this={menu} ontoggle={onMenuToggle}>
				<summary class="so-header__toggle" aria-controls="so-site-nav" bind:this={toggle}><span lang={textLang('menu')}>{text().menu}</span></summary>
			</details>
			<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
			<nav id="so-site-nav" class="so-header__nav" aria-labelledby={navNameId} bind:this={nav}>
				<span id={navNameId} hidden lang={textLang('mainNav')}>{text().mainNav}</span>
				{#if groups.length}
					<ul class={['so-header__list', so_o?.navList]}>
						{#each groups as { item, children } (item.id)}
							{#if children.length}
								<!-- A link with others under it keeps going to its own page; the button beside it shows and hides them. -->
								<li
									class={['so-header__item', 'so-header__group', (isCurrent(item.link) || children.some((c) => isCurrent(c.link))) && 'so-header__item--current']}
									onfocusout={(e) => onGroupFocusout(e, item.id)}
								>
									{@render menuLink(item)}
									<button
										type="button"
										class="so-header__sub-toggle"
										hidden={!live}
										aria-expanded={live ? openSub === item.id : undefined}
										aria-controls={subId(item.id)}
										onclick={() => (openSub = openSub === item.id ? null : item.id)}
										onkeydown={(e) => onSubToggleKeydown(e, item.id)}
									>
										<!-- The link's own name keeps the page's language; the words around it may be English. -->
										{#each fillParts(text().submenu, { link: item.label }) as part}{#if part.name || !textLang('submenu')}{part.text}{:else}<span lang={textLang('submenu')}>{part.text}</span>{/if}{/each}
									</button>
									<ul id={subId(item.id)} class="so-header__sub" hidden={live ? openSub !== item.id : undefined} inert={live ? openSub !== item.id : undefined}>
										{#each children as child (child.id)}
											<li class={['so-header__item', isCurrent(child.link) && 'so-header__item--current']}>{@render menuLink(child)}</li>
										{/each}
									</ul>
								</li>
							{:else}
								<li class={['so-header__item', isCurrent(item.link) && 'so-header__item--current']}>{@render menuLink(item)}</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if ctaShown}
					<SoLink
						data-so-text={so_text?.('ctaLabel')}
						link={destination}
						appearance={ctaStyle === 'secondary' ? 'secondary' : 'primary'}
						data-siteorigin-event={ctaLink.event}
						onclick={chose}
						class={['so-header__cta', so_o?.action]}>{ctaLabel}</SoLink
					>
				{/if}
			</nav>
		{/if}
	</div>
</header>

<!-- A link with nowhere to go yet shows its words alone, and a submenu under it still opens from its button. -->
{#snippet menuLink(item)}
	<SoLink
		data-so-text={so_text?.('links.label', item.id)}
		link={item.link}
		appearance="plain"
		aria-current={isCurrent(item.link) ? 'page' : undefined}
		lang={item.lang}
		hreflang={item.lang}
		dir={item.dir}
		data-siteorigin-event={item.link?.event}
		onclick={item.link?.href ? chose : undefined}
		class={['so-header__link', so_o?.link, isParent(item.link) && 'so-header__link--parent', isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink
	>
{/snippet}

<style>
	/*
	 * Two rows on a wide screen: the identity row on the header's ground and the charcoal band of links, which alone
	 * stays pinned. The band is the list itself, painted out to both edges of the window, so it grows if the links
	 * wrap. Below 1024 px the header is one charcoal bar and the links fold into a panel under it.
	 */
	.so-header {
		--so-header-band: var(--so-color-menubar, var(--so-color-inverse));
		--so-header-on-band: var(--so-color-on-menubar, var(--so-color-on-inverse));
		--so-header-gap: 18px;
		position: relative;
		z-index: 50;
		overflow-x: clip;
		background: var(--so-color-background);
		color: var(--so-color-text);
		font-family: var(--so-font-body);
	}
	.so-header:where(.so-header--surface-subtle) { background: var(--so-color-surface-alt); }
	.so-header:where(.so-header--surface-inverse) {
		--so-surface-ink: var(--so-color-accent);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-accent) 84%, var(--so-color-on-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-header:where(.so-header--sticky) { position: sticky; inset-block-start: calc(-1 * var(--so-header-notice, 0px)); }
	@media (max-height: 24rem) { .so-header:where(.so-header--sticky) { position: relative; inset-block-start: 0; } }

	/* A notice: one quiet line of mist above everything, its link underlined. */
	.so-header__notice {
		margin: 0;
		padding-block: var(--so-space-xs);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
		font-size: var(--so-text-small-size);
		line-height: 1.4;
		text-align: center;
		text-wrap: balance;
	}
	:global(.so-header__notice-link) { margin-inline-start: 0.6em; color: var(--so-color-brand); font-weight: 600; text-decoration: underline; text-underline-offset: 0.2em; }

	.so-header__inner {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr) auto;
		grid-template-rows: auto auto;
		column-gap: var(--so-space-lg);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The name, and beside it a logo: the name's face, set firm, as a company's name is. */
	.so-header__brand {
		grid-area: 1 / 1;
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		min-height: 76px;
		min-width: 0;
		color: inherit;
		text-decoration: none;
	}
	.so-header__name {
		font-family: var(--so-font-display);
		font-size: var(--so-text-h3-size);
		font-weight: 680;
		line-height: 1.1;
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
	}
	:global(.so-header__logo) { display: block; width: auto; height: 40px; max-width: 12rem; object-fit: contain; }
	:where(.so-header__brand--small) :global(.so-header__logo) { height: 28px; }
	:where(.so-header__brand--large) :global(.so-header__logo) { height: 56px; }
	/* The practical line: what, where and when, in the quieter ink at the end of the row, before the action. */
	.so-header__strapline {
		grid-area: 1 / 2;
		align-self: center;
		justify-self: end;
		max-width: 38rem;
		margin: 0;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: 1.4;
		text-align: end;
		text-wrap: balance;
	}
	:where(.so-header--surface-inverse) .so-header__strapline { color: color-mix(in srgb, currentColor 78%, transparent); }

	/* The navigation shares the header's grid: its links fill the band's row and its action the identity row's end. */
	.so-header__nav {
		grid-area: 1 / 1 / 3 / 4;
		display: grid;
		grid-template-columns: subgrid;
		grid-template-rows: subgrid;
		pointer-events: none;
	}
	.so-header__nav > :global(*) { pointer-events: auto; }
	:global(.so-header__cta) { grid-area: 1 / 3; align-self: center; min-height: 44px; padding-block: 0.55em; }

	/* The band: the list painted out to both edges of the window. */
	.so-header__list {
		grid-area: 2 / 1 / 3 / 3;
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		min-height: 52px;
		margin: 0;
		margin-inline-start: calc(-1 * var(--so-header-gap));
		padding: 0;
		list-style: none;
		color: var(--so-header-on-band);
	}
	/*
	 * From 1024 px the band reaches both edges of the window, painted by the list's border image; below that the list
	 * lives in the drawer and is never painted, so nothing has to reset it (a reset to "none" is minified to an empty
	 * declaration that a generated site refuses to build).
	 */
	@media (min-width: 1024px) {
		.so-header__list { border-image: conic-gradient(var(--so-header-band) 0 0) fill 0 // 0 100vmax; }
		/*
		 * The focus ring is the base stylesheet's, in the ground's ink: the light accent on the charcoal band, as below
		 * 1024 px, and the focus colour again on the white tab and in the white submenus. (The rules further down that
		 * set the ring's colour and offset directly tie with the base rule, which comes later, so these do the work.)
		 */
		/* Only the band's own parts: the action sits in the same navigation but stands on the identity row. */
		.so-header__list, .so-header__search {
			--so-surface-ink: var(--so-color-accent);
			--so-surface-ink-text: var(--so-color-inverse);
			--so-surface-ink-hover: color-mix(in srgb, var(--so-color-accent) 84%, var(--so-color-on-inverse));
			--so-surface-ink-secondary: currentColor;
			--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		}
		/* Inside the tab, so the ring always meets the tab's own ground and never the band beside it. */
		:where(.so-header__list > .so-header__item) > :global(.so-header__link) { --so-focus-offset: -4px; }
		:where(.so-header__list > .so-header__item--current) > :global(.so-header__link),
		.so-header__sub {
			--so-surface-ink: initial;
			--so-surface-ink-text: initial;
			--so-surface-ink-hover: initial;
			--so-surface-ink-secondary: initial;
			--so-surface-ink-secondary-edge: initial;
		}
	}
	.so-header__item { position: relative; display: flex; align-items: stretch; }
	:global(.so-header__link) {
		display: flex;
		align-items: center;
		min-height: 44px;
		padding-inline: var(--so-header-gap);
		color: inherit;
		font-size: var(--so-text-small-size);
		font-weight: 600;
		line-height: 1.2;
		text-decoration: none;
		white-space: nowrap;
	}
	:where(.so-header__list > .so-header__item) > :global(.so-header__link) { margin-block-start: 8px; border-radius: var(--so-radius-sm) var(--so-radius-sm) 0 0; }
	/*
	 * The current page: a tab of the page's own ground, joined to the page under it, edged on three sides in the band's
	 * own ink. In a dark look the page's ground sits close to the band, so the edge, not the ground, marks the tab.
	 */
	:where(.so-header__list > .so-header__item--current) > :global(.so-header__link) {
		background: var(--so-color-background);
		color: var(--so-color-text);
		box-shadow: inset 0 2px 0 var(--so-header-on-band), inset 2px 0 0 var(--so-header-on-band), inset -2px 0 0 var(--so-header-on-band);
	}
	:where(.so-header__list) :global(.so-header__link):where(:focus-visible) { outline-color: var(--so-color-accent); outline-offset: -4px; }
	/* On the white tab and in the white submenus the accent is too light to see: there the ring is the focus colour. */
	@media (min-width: 1024px) {
		:where(.so-header__list > .so-header__item--current) > :global(.so-header__link):where(:focus-visible),
		:where(.so-header__sub) :global(.so-header__link):where(:focus-visible) { outline-color: var(--so-color-focus); }
	}
	@media (hover: hover) {
		:where(.so-header__list > .so-header__item:not(.so-header__item--current)) > :global(.so-header__link):where(:hover) { background: color-mix(in srgb, var(--so-header-on-band) 12%, transparent); }
	}

	/* A submenu: a white panel hanging from the band, opened by the small button beside its link. */
	.so-header__sub-toggle {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		margin: 8px 0 0;
		margin-inline-start: calc(-1 * var(--so-header-gap) + 2px);
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font-size: 0;
		cursor: pointer;
	}
	.so-header__sub-toggle::before { content: ''; width: 7px; height: 7px; margin-block-start: -4px; border: solid currentColor; border-width: 0; border-block-end-width: 2px; border-inline-end-width: 2px; rotate: 45deg; }
	.so-header__sub-toggle:where([aria-expanded='true'])::before { margin-block-start: 4px; rotate: 225deg; }
	.so-header__sub-toggle:where(:focus-visible) { outline-color: var(--so-color-accent); outline-offset: -4px; }
	:where(.so-header__item--current) > .so-header__sub-toggle { color: var(--so-header-on-band); }
	.so-header__sub {
		position: absolute;
		inset-block-start: 100%;
		inset-inline-start: 0;
		z-index: 3;
		display: flex;
		flex-direction: column;
		min-width: 15rem;
		margin: 0;
		padding: var(--so-space-xs) 0;
		list-style: none;
		border-radius: 0 0 var(--so-radius-md) var(--so-radius-md);
		background: var(--so-color-background);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
	}
	.so-header__sub:where([hidden]) { display: none; }
	:where(.so-header__sub) :global(.so-header__link) { padding-block: var(--so-space-2xs); white-space: normal; }
	:where(.so-header__sub .so-header__item--current) > :global(.so-header__link) { color: var(--so-color-brand); box-shadow: inset 3px 0 0 var(--so-color-brand); }
	@media (hover: hover) {
		:where(.so-header__sub) :global(.so-header__link):where(:hover) { background: var(--so-color-surface-alt); }
	}

	/* Search: at the band's far end, in the band's light blue. */
	.so-header__search {
		position: relative;
		z-index: 1;
		grid-area: 2 / 3;
		justify-self: end;
		display: inline-flex;
		align-items: center;
		gap: 0.45em;
		min-height: 44px;
		align-self: center;
		padding-inline: var(--so-space-xs);
		margin-inline-end: calc(-1 * var(--so-space-xs));
		color: var(--so-color-accent);
		font-size: var(--so-text-small-size);
		font-weight: 600;
		text-decoration: none;
	}
	.so-header__search-icon { width: 1.15em; height: 1.15em; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
	.so-header__search:where([aria-current='page']) { text-decoration: underline; text-underline-offset: 0.25em; }
	.so-header__search:where(:focus-visible) { outline-color: var(--so-color-accent); }
	/* Controls Studio adds (a Light/Dark switch, a Cart button) stand at the identity row's end. */
	:where(.so-header__inner) > :global(:not(.so-header__brand, .so-header__strapline, .so-header__search, .so-header__menu, .so-header__nav)) { grid-row: 1; align-self: center; }

	.so-header__menu { display: none; }
	.so-header__toggle {
		display: inline-flex;
		align-items: center;
		gap: 0.6em;
		min-height: 44px;
		padding-inline: var(--so-space-sm);
		border: 1px solid color-mix(in srgb, currentColor 56%, transparent);
		border-radius: var(--so-radius-button);
		font-size: var(--so-text-small-size);
		font-weight: 600;
		white-space: nowrap;
		list-style: none;
		cursor: pointer;
	}
	.so-header__toggle::-webkit-details-marker { display: none; }
	/* Three lines that turn into a cross. */
	.so-header__toggle::after { content: ''; width: 16px; height: 2px; background: currentColor; box-shadow: 0 -5px 0 currentColor, 0 5px 0 currentColor; }
	:where(.so-header__menu[open]) .so-header__toggle { background: var(--so-header-on-band); color: var(--so-header-band); }
	:where(.so-header__menu[open]) .so-header__toggle::after { height: 16px; box-shadow: none; rotate: 45deg; background: linear-gradient(currentColor 0 0) center / 2px 100% no-repeat, linear-gradient(currentColor 0 0) center / 100% 2px no-repeat; }
	.so-header__toggle:where(:focus-visible) { outline-color: var(--so-color-accent); }

	/* Below 1024 px: one charcoal bar, 64 px tall, and a panel of links under it. */
	@media (max-width: 1023.98px) {
		.so-header {
			--so-surface-ink: var(--so-color-accent);
			--so-surface-ink-text: var(--so-color-inverse);
			--so-surface-ink-hover: color-mix(in srgb, var(--so-color-accent) 84%, var(--so-color-on-inverse));
			--so-surface-ink-secondary: currentColor;
			--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
			background: var(--so-header-band);
			color: var(--so-header-on-band);
		}
		.so-header__inner { display: flex; align-items: center; gap: var(--so-space-sm); min-height: 64px; }
		.so-header__brand { min-width: 0; min-height: 64px; margin-inline-end: auto; }
		/* The controls keep their size; a long name wraps beside them instead. */
		.so-header__menu, .so-header__search { flex-shrink: 0; }
		.so-header__name { font-size: calc(var(--so-text-h3-size) * 0.9); }
		.so-header__strapline { display: none; }
		.so-header__menu { display: block; }
		.so-header__search { margin: 0; padding-inline: var(--so-space-xs); }
		.so-header__nav {
			position: absolute;
			inset-block-start: 100%;
			inset-inline: 0;
			z-index: 2;
			display: none;
			flex-direction: column;
			gap: var(--so-space-lg);
			height: max(14rem, calc(100dvh - 100%));
			overflow-y: auto;
			padding: var(--so-space-xs) var(--so-container-gutter) calc(var(--so-space-xl) + var(--so-header-notice, 0px));
			border-block-start: 1px solid color-mix(in srgb, var(--so-header-on-band) 18%, transparent);
			background: var(--so-header-band);
			color: var(--so-header-on-band);
			pointer-events: auto;
		}
		:where(.so-header__menu[open]) ~ .so-header__nav { display: flex; }
		.so-header__list { flex-direction: column; flex-wrap: nowrap; margin: 0; }
		.so-header__item { flex-wrap: wrap; border-block-end: 1px solid color-mix(in srgb, var(--so-header-on-band) 14%, transparent); }
		:global(.so-header__link) { flex: 1; min-height: 52px; padding-inline: 0; font-size: var(--so-text-body-size); white-space: normal; }
		:where(.so-header__list > .so-header__item) > :global(.so-header__link) { margin: 0; border-radius: 0; }
		:where(.so-header__list > .so-header__item--current) > :global(.so-header__link) { background: none; color: inherit; box-shadow: inset 3px 0 0 var(--so-color-accent); padding-inline-start: var(--so-space-sm); }
		.so-header__sub-toggle { width: 44px; margin: 4px 0 0; }
		.so-header__sub { position: static; flex-basis: 100%; min-width: 0; padding: 0 0 var(--so-space-xs); padding-inline-start: var(--so-space-md); border-radius: 0; background: none; color: inherit; box-shadow: none; }
		:where(.so-header__sub) :global(.so-header__link) { min-height: 44px; }
		:where(.so-header__sub .so-header__item--current) > :global(.so-header__link) { color: var(--so-color-accent); box-shadow: none; }
		:global(.so-header__cta) { align-self: stretch; min-height: 52px; }
	}
	@media (max-width: 599.98px) {
		.so-header__search-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
		.so-header__search { min-width: 44px; justify-content: center; }
		:global(.so-header__logo) { height: 32px; }
	}
	@media (prefers-reduced-motion: no-preference) {
		:global(.so-header__link), .so-header__search { transition: background-color 140ms cubic-bezier(0.2, 0, 0, 1); }
	}
	@media (forced-colors: active) {
		:where(.so-header__list > .so-header__item--current) > :global(.so-header__link) { outline: 2px solid CanvasText; outline-offset: -2px; }
	}
	/* The visitor is in this section, but the link itself leads elsewhere. */
	:global(.so-header__link--parent) {
		text-decoration: underline;
		text-underline-offset: 0.35em;
		text-decoration-thickness: 0.1em;
	}
</style>
