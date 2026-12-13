<script>
	/**
	 * Header, a publication masthead: an optional notice with its link, then the brand (the logo, the site name or
	 * both) leading home, an optional link to the site's search page, the one action, the button that opens the phone
	 * menu, an optional strapline, and the navigation: the site's links, each link marked to show under the one above in
	 * the submenu of the nearest top-level link.
	 *
	 * The strong move: a nameplate. The publication's name is set at cover size (about 52px at desktop), its strapline runs
	 * beside it in two short lines of the reading face, the routes and the one action (Subscribe, Listen) stand at the far
	 * end of the same line, and the heaviest rule on the page closes it, so the topics and the cover under it start at once.
	 * A name too long to share its line keeps the line and the strapline moves under it. It does not stick by default, so
	 * reading text never slides under it. On a phone the name shares its line with a labelled Menu button, and the
	 * strapline its line with the action, so the action is never folded away; the routes open in an opaque, ruled panel
	 * (the native disclosure, so keys and focus work without script). There is no swipe rail at any width. A route is marked
	 * when it is the page being read or the section the page sits in (an article under Articles); only the page itself is
	 * aria-current. On a cover ink the masthead is printed on the same field as the opening under it.
	 *
	 * It keeps the behaviour the Builder and the theme rely on. The phone menu is a native disclosure (.so-header__menu)
	 * whose open attribute is its only state, and choosing a link, Escape, or a press or focus outside the header closes
	 * it. With no styles of its own the header shows its navigation at every width, so the disclosure is hidden: a theme
	 * that folds the navigation into it on a narrow screen shows it there and hides the navigation while it is closed.
	 * Each submenu opens from the button beside its link, as the disclosure navigation pattern does, and lies open (its
	 * button hidden) until the script starts. The current page's link is marked, Cmd+K or Ctrl+K follows the search
	 * link, and a header that stays at the top publishes how far down it reaches (--so-header-offset), so links to a
	 * section land below it; Stick to top is the so-header--sticky class, which the theme positions. The so-header
	 * classes are hooks: the Builder's header script, the Light/Dark switch and Cart button it puts before the menu
	 * button in .so-header__inner, and the theme's print and scroll rules read them.
	 */
	import { onMount, tick } from 'svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { fillParts, visitorHome, visitorSearch, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		siteName = 'Field Notes Quarterly',
		tagline = '',
		logo = { src: null, alt: '' },
		showSiteName = true,
		logoSize = 'medium',
		links = [],
		ctaLabel = '',
		ctaLink = null,
		ctaStyle = 'primary',
		showSearch = false,
		searchStyle = 'auto',
		notice = '',
		noticeLabel = '',
		noticeLink = null,
		// A reminder for the author (Project health reads it); the header shows the notice until it is cleared.
		noticeEndDate: _noticeEndDate = '',
		surface = 'background',
		sticky = false,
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
	const searchNameId = `so-search-name:${uid}`;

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
		let parent;
		for (const item of Array.isArray(links) ? links : []) {
			// Clearing a heading leaves its children at the top, never under the preceding section.
			if (!item?.sub) parent = undefined;
			if (!has(item?.label)) continue;
			if (parent) parent.children.push(item);
			else {
				const group = { item, children: [] };
				if (!item.sub) parent = group;
				out.push(group);
			}
		}
		return out;
	});

	// Where the visitor is, as the address bar spells it without a trailing slash (the root keeps its own). A link is
	// resolved and then read against the page's own address, since resolve() gives a relative path while a page is
	// prerendered, so both sides are absolute wherever the site is published.
	const trim = (path) => (path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path);
	const here = $derived(trim(page.url.pathname));
	/** A site path as the address bar spells it: resolved, then read against the page's own address. */
	const absolute = (path) => trim(new URL(resolve(path), page.url).pathname);
	const homePath = $derived(absolute('/'));
	/*
	 * The page's query, read in the browser only: a prerendered page has none, and reading it while prerendering throws,
	 * so a link that names a query (an entry link with ?mode=...) would stop the export.
	 */
	let search = $state('');
	$effect(() => {
		search = page.url.search;
	});
	/** Where a link to a page of this site leads, in the same spelling; null for anchors, other sites and nowhere. */
	const target = (link) => {
		const href = link?.href;
		if (typeof href !== 'string' || !href.startsWith('/') || href.startsWith('//') || href.includes('#')) return null;
		return absolute(href.split('?')[0]);
	};
	/** The query a link names, or '' for none. */
	const query = (link) => (link.href.includes('?') ? link.href.slice(link.href.indexOf('?')) : '');
	/** Whether a link leads to the page being shown: the same path, and the same query where it names one. */
	const leadsHere = (link) => target(link) === here && (!query(link) || query(link) === search);
	/**
	 * The one link in the routes that carries aria-current: the first that leads here, and of those the first that
	 * names the page's query, so two links to the same path never both say they are the current page.
	 */
	const currentId = $derived.by(() => {
		const rows = groups.flatMap((g) => [g.item, ...g.children]).filter((item) => item?.link && leadsHere(item.link));
		return (rows.find((item) => query(item.link)) ?? rows[0])?.id ?? null;
	});
	const isCurrent = (item) => currentId !== null && item?.id === currentId;
	/** A link whose section the page sits in (an article under Articles, a topic's archive under it): marked, not current. */
	const inSection = (link) => {
		const at = target(link);
		return !!at && at !== homePath && here.startsWith(at + '/');
	};
	const marked = (item) => isCurrent(item) || inSection(item?.link);
	// The action is current on its own page too (a Subscribe page, a books archive); a jump to a section never is.

	// The visible name, when there is one to show. Beside it the logo is decorative, so the brand is announced once; a
	// logo shown alone names the link by its own alternative text.
	const name = $derived(typeof siteName === 'string' ? siteName.trim() : '');
	const nameShown = $derived(!!name && (showSiteName || !logo?.src));
	const logoAlt = $derived(logo?.src && !logo.decorative && typeof logo.alt === 'string' ? logo.alt.trim() : '');

	// The notice's words show it, so clearing them removes it; its link follows once it has a label and somewhere to go.
	const noticeText = $derived(typeof notice === 'string' ? notice.trim() : '');
	const noticeLinked = $derived(!!noticeText && has(noticeLabel) && !!noticeLink?.href);
	const ctaShown = $derived(has(ctaLabel) && !!ctaLink?.href);
	// The strapline: what the publication is, in a line, beside the routes.
	const strap = $derived(typeof tagline === 'string' ? tagline.trim() : '');
	// Only a header with links has a menu: a button that opens nothing is left out. The action is never in it.
	const hasMenu = $derived(groups.length > 0);
	// On a phone a name of three words or so is set a step smaller, and a long one two steps, so the name keeps to a
	// line or two beside the Menu button and the strapline starts within the first screen's top band.
	const longName = $derived(name.length > 22);
	const midName = $derived(!longName && name.length > 14);

	// The search link shows only while the site has a search page to lead to, and is marked as the current page there.
	const searchRoute = $derived(showSearch === true ? searchPage() : null);
	const onSearchPage = $derived(!!searchRoute && absolute(searchRoute.split('?')[0]) === here);
	// Search or a logo needs the space a short action would take beside the name on a phone.
	const actionLength = $derived(ctaLabel?.length ?? 0);
	const longAction = $derived(!!searchRoute || !!logo?.src || actionLength > 12 || name.length + actionLength > 18);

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

	// An open submenu panel is kept inside the gutters: measured where it opens and moved along the line as far as it
	// overflows either edge, whichever route it hangs from and however the routes have wrapped.
	$effect(() => {
		const id = openSub;
		if (id === null || !header) return;
		const panel = header.querySelector(`[id="${subId(id)}"]`);
		if (!panel) return;
		const place = () => {
			panel.style.removeProperty('translate');
			if (getComputedStyle(panel).position !== 'absolute') return;
			const gutter = parseFloat(getComputedStyle(header).paddingInlineStart) || 0;
			const box = panel.getBoundingClientRect();
			const width = header.ownerDocument.documentElement.clientWidth;
			const over = box.right - (width - gutter);
			const under = gutter - box.left;
			const shift = under > 0 ? under : over > 0 ? -Math.min(over, box.left - gutter) : 0;
			if (shift) panel.style.translate = `${Math.round(shift)}px 0`;
		};
		place();
		// Placed again whenever the routes reflow or the window changes size while it stays open.
		const observer = new ResizeObserver(place);
		observer.observe(header);
		const win = header.ownerDocument.defaultView;
		win.addEventListener('resize', place);
		return () => {
			observer.disconnect();
			win.removeEventListener('resize', place);
			panel.style.removeProperty('translate');
		};
	});

	// Arriving on another page closes any open submenu.
	$effect(() => {
		void here;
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
	 * at its top inset, a fixed one where it is. First it measures the notice as --so-header-notice on the header, so
	 * a sticky header can be pinned that far above the window's top edge and let the notice scroll away.
	 */
	function publishOffset(el) {
		const notice = el.querySelector('.so-header__notice');
		const noticeHeight = notice ? notice.getBoundingClientRect().bottom - el.getBoundingClientRect().top + 'px' : '';
		if (el.style.getPropertyValue('--so-header-notice') !== noticeHeight) {
			if (noticeHeight) el.style.setProperty('--so-header-notice', noticeHeight);
			else el.style.removeProperty('--so-header-notice');
		}
		// Where the open phone panel starts below the header's top, less the notice that scrolls away, so a sticky
		// panel can be no taller than the window below the masthead.
		const panel = el.querySelector('.so-header__nav');
		const panelTop = panel?.getClientRects().length ? Math.ceil(panel.getBoundingClientRect().top - el.getBoundingClientRect().top - (noticeHeight ? parseFloat(noticeHeight) : 0)) + 'px' : '';
		if (el.style.getPropertyValue('--header-panel-top') !== panelTop) {
			if (panelTop) el.style.setProperty('--header-panel-top', panelTop);
			else el.style.removeProperty('--header-panel-top');
		}
		// A tall name or enlarged text can leave no reading space in a short window. Measure the closed
		// masthead so opening the phone menu never unpins a header that was already in view.
		const win = el.ownerDocument.defaultView;
		const menuHeight = menu?.open && menu.getClientRects().length ? panel?.offsetHeight ?? 0 : 0;
		const fixedHeight = el.offsetHeight - (notice?.offsetHeight ?? 0) - menuHeight;
		el.toggleAttribute('data-tall', fixedHeight > win.innerHeight / 2);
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
		// Publishing the available space can resize the open menu. Write outside the observer callback.
		const observer = new ResizeObserver(resized);
		observer.observe(el, { box: 'border-box' });
		win.addEventListener('resize', resized);
		return () => {
			observer.disconnect();
			win.removeEventListener('resize', resized);
			win.cancelAnimationFrame(frame);
			el.ownerDocument.documentElement.style.removeProperty('--so-header-offset');
			el.style.removeProperty('--so-header-notice');
			el.style.removeProperty('--header-panel-top');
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

<header class={['so-header', `so-header--surface-${surface}`, sticky && 'so-header--sticky', live && 'so-header--live', so_o?.root, className]} id={so_id} data-search-ignore bind:this={header}>
	{#if noticeText}
		<p class={['so-header__notice', so_o?.notice]}>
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
			{#if nameShown}
				<span data-so-text={so_text?.('siteName')} class={['so-header__name', longName && 'so-header__name--long', midName && 'so-header__name--mid', so_o?.brand]}>{name}</span>
			{:else if !logo?.src}
				<span class={['so-header__name', so_o?.brand]}>{text().home}</span>
			{/if}
		</a>
		{#if searchRoute}
			<a
				class={['so-header__search', searchStyle === 'icon' && 'so-header__search--icon']}
				href={resolve(searchRoute)}
				aria-labelledby={searchNameId}
				aria-current={onSearchPage ? 'page' : undefined}
				bind:this={searchLink}
			>
				<span class="so-header__search-icon"><SoIcon name="search" /></span>
				<span id={searchNameId} class="so-header__search-label" lang={textLang('searchLink')}>{text().searchLink}</span>
			</a>
		{/if}
		{#if hasMenu}
			<!-- The browser says whether the menu is expanded, so the button's name stays the same either way. -->
			<details class="so-header__menu" hidden bind:this={menu} ontoggle={onMenuToggle}>
				<summary class="so-header__toggle" aria-controls="so-site-nav" bind:this={toggle}><span lang={textLang('menu')}>{text().menu}</span><span class="so-header__bars" aria-hidden="true"></span></summary>
			</details>
		{/if}
		{#if strap}<p data-so-text={so_text?.('tagline')} class={['so-header__strap', so_o?.strap]}>{strap}</p>{/if}
		{#if hasMenu}
			<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
			<nav id="so-site-nav" class="so-header__nav" aria-labelledby={navNameId} bind:this={nav}>
				<span id={navNameId} hidden lang={textLang('mainNav')}>{text().mainNav}</span>
				<ul class={['so-header__list', so_o?.navigationList]}>
					{#each groups as { item, children } (item.id)}
						{#if children.length}
							<!-- A link with others under it keeps going to its own page; the button beside it shows and hides them. -->
							<li
								class={['so-header__item', 'so-header__group', (marked(item) || children.some((c) => marked(c))) && 'so-header__item--current']}
								onfocusout={(e) => onGroupFocusout(e, item.id)}
							>
								<!-- A parent with nowhere to go is named by its button once the script runs, so its whole label opens it. -->
								{#if !live || item.link?.href}{@render menuLink(item)}{/if}
								<button
									type="button"
									class={['so-header__sub-toggle', !item.link?.href && 'so-header__sub-toggle--label']}
									hidden={!live}
									aria-expanded={live ? openSub === item.id : undefined}
									aria-controls={subId(item.id)}
									onclick={() => (openSub = openSub === item.id ? null : item.id)}
									onkeydown={(e) => onSubToggleKeydown(e, item.id)}
								>
									<!-- The link's own name keeps the page's language; the words around it may be English. -->
									{#if item.link?.href}
										<span class="so-visually-hidden">{#each fillParts(text().submenu, { link: item.label }) as part}{#if part.name || !textLang('submenu')}{part.text}{:else}<span lang={textLang('submenu')}>{part.text}</span>{/if}{/each}</span>
									{:else}
										<span data-so-text={so_text?.('links.label', item.id)} class={['so-header__sub-label', so_o?.link]} lang={item.lang} dir={item.dir}>{item.label}</span>
									{/if}
									<span class="so-header__caret" aria-hidden="true"></span>
								</button>
								<ul id={subId(item.id)} class="so-header__sub" hidden={live ? openSub !== item.id : undefined} inert={live ? openSub !== item.id : undefined}>
									{#each children as child (child.id)}
										<li class={['so-header__item', marked(child) && 'so-header__item--current']}>{@render menuLink(child)}</li>
									{/each}
								</ul>
							</li>
						{:else}
							<li class={['so-header__item', marked(item) && 'so-header__item--current']}>{@render menuLink(item)}</li>
						{/if}
					{/each}
				</ul>
			</nav>
		{/if}
		{#if ctaShown}
			<!-- The one action stays in view at every width, never folded into the phone menu. It closes the line, after the routes. -->
			<SoLink
				data-so-text={so_text?.('ctaLabel')}
				link={ctaLink}
				appearance={ctaStyle === 'secondary' ? 'secondary' : 'primary'}
				aria-current={ctaLink && leadsHere(ctaLink) ? 'page' : undefined}
				data-siteorigin-event={ctaLink.event}
				onclick={chose}
				class={['so-header__cta', longAction && 'so-header__cta--long', (leadsHere(ctaLink) || inSection(ctaLink)) && 'so-header__cta--current', so_o?.action]}>{ctaLabel}</SoLink
			>
		{/if}
	</div>
</header>

<!-- A link with nowhere to go yet shows its words alone, and a submenu under it still opens from its button. -->
{#snippet menuLink(item)}
	<SoLink
		data-so-text={so_text?.('links.label', item.id)}
		link={item.link}
		appearance="plain"
		aria-current={isCurrent(item) ? 'page' : undefined}
		lang={item.lang}
		hreflang={item.lang}
		dir={item.dir}
		data-siteorigin-event={item.link?.event}
		onclick={item.link?.href ? chose : undefined}
		class={['so-header__link', so_o?.link, isCurrent(item) && so_o?.linkCurrent]}>{item.label}</SoLink
	>
{/snippet}

<style>
	/* The masthead's ground and ink. Each surface sets them once; every rule below reads them. */
	.so-header {
		position: relative;
		z-index: 20;
		padding-inline: var(--so-container-gutter);
		background-color: var(--header-ground);
		color: var(--header-ink);
		border-block-end: var(--so-border-masthead, var(--so-border-strong));
		--header-ground: var(--so-color-background);
		--header-ink: var(--so-color-text);
		--header-edge: var(--so-color-text);
		--header-rule: var(--so-color-border);
		--header-quiet: var(--so-color-muted);
		--header-panel-width: 15rem;
		--header-caret: 0.4375rem;
		--header-chevron: calc(var(--so-space-xs) + var(--header-caret));
	}
	.so-header:where(.so-header--surface-surface) {
		--header-ground: var(--so-color-surface);
	}
	.so-header:where(.so-header--surface-subtle) {
		--header-ground: var(--so-color-surface-alt);
	}
	/* Keep the rule chosen in Site styles. Only reverse it on a different pair of inks. */
	.so-header:where(.so-header--surface-inverse, .so-header--surface-cover) {
		border-block-end-color: var(--header-edge);
	}
	/* Dark: the colours drawn on it (focus ring, filled button) are the dark ground's, as a dark section's are. */
	.so-header:where(.so-header--surface-inverse) {
		--header-ground: var(--so-color-inverse);
		--header-ink: var(--so-color-on-inverse);
		--header-edge: var(--so-color-on-inverse);
		--header-rule: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
		--header-quiet: color-mix(in srgb, var(--so-color-on-inverse) 74%, transparent);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}
	/* A cover ink: the masthead printed on the same field as the opening below it. */
	.so-header:where(.so-header--surface-cover) {
		--header-ground: var(--so-color-cover, var(--so-color-brand));
		--header-ink: var(--so-color-on-cover, var(--so-color-on-brand));
		--header-edge: var(--header-ink);
		--header-rule: color-mix(in srgb, var(--header-ink) 34%, transparent);
		--header-quiet: var(--header-ink);
		--so-surface-ink: var(--header-ink);
		--so-surface-ink-text: var(--header-ground);
		--so-surface-ink-hover: color-mix(in srgb, var(--header-ink) 86%, var(--header-ground));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
	}
	/* Stays at the top only when asked. The notice scrolls away first: the header is pinned that far above the window. */
	.so-header:where(.so-header--sticky:not([data-tall])) {
		position: sticky;
		inset-block-start: calc(-1 * var(--so-header-notice, 0px));
	}

	/* The notice: a quiet bar of ink above the masthead, its words and one link. */
	/* Its words start on the masthead's own edge at every width: the gutter, or the container's margin when wider. */
	.so-header__notice {
		margin-inline: calc(-1 * var(--so-container-gutter));
		/* A percentage here is of the masthead's box inside its gutters, which the bar reaches past by a gutter each side. */
		padding: var(--so-space-xs) max(var(--so-container-gutter), calc((100% + 2 * var(--so-container-gutter) - var(--so-container-content)) / 2));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		overflow-wrap: anywhere;
	}
	:where(.so-header--surface-inverse) .so-header__notice {
		background-color: var(--so-color-brand-strong);
		color: var(--so-color-on-brand);
	}
	/* The notice's link is a fingertip-sized box in the line, kept whole: when the line runs out it moves down entire. */
	:where(.so-header__notice) :global(.so-header__notice-link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		margin-inline-start: var(--so-space-xs);
		max-inline-size: calc(100% - var(--so-space-xs));
		/* The box reaches into the bar's padding, so a one-line notice is no taller than the link, and a wrapped one keeps its padding. */
		margin-block: calc(-1 * var(--so-space-xs));
		vertical-align: middle;
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	/* Focus is drawn in the notice's own ink, which keeps its contrast on the bar whatever the masthead's ground. */
	:where(.so-header__notice) :global(.so-header__notice-link:where(:focus-visible)) {
		outline-color: currentColor;
	}


	/*
	 * One line on a wide page: the name, the strapline beside it, then the routes, search and the action at the far end.
	 * Narrower, a zero-height item (::after) ends the first line after the name and the action, and the strapline and the
	 * routes fall under it.
	 */
	.so-header {
		container-type: inline-size;
	}
	.so-header__inner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--so-space-md);
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block: var(--so-space-sm);
	}
	.so-header__inner::after {
		content: '';
		order: 1;
		flex-basis: 100%;
		height: 0;
	}
	.so-header__strap {
		order: 2;
	}
	.so-header__nav {
		order: 4;
	}

	.so-header__brand {
		display: flex;
		flex: 1 1 0;
		align-items: center;
		gap: var(--so-space-sm);
		min-inline-size: 44px;
		min-block-size: 44px;
		color: inherit;
		text-decoration: none;
	}
	/* The nameplate: the lead headline's own cut, a step under its size, about 31px on a phone to 54px. */
	.so-header__name {
		min-inline-size: 0;
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 0.82);
		line-height: 1.04;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
		text-wrap: balance;
		/* Only a word wider than the line itself may break: `anywhere` would let the line squeeze the name mid-word. */
		overflow-wrap: break-word;
	}
	:where(.so-header__brand) :global(.so-header__logo) {
		width: auto;
		max-width: 100%;
		height: 2.25rem;
		object-fit: contain;
	}
	:where(.so-header__brand:has(.so-header__name)) :global(.so-header__logo) {
		max-inline-size: 35%;
	}
	:where(.so-header__brand--small) :global(.so-header__logo) {
		height: 1.75rem;
	}
	:where(.so-header__brand--large) :global(.so-header__logo) {
		height: 3rem;
	}

	/* The strapline: what the publication is, in the reading face, small and quiet, under the name. */
	.so-header__strap {
		flex: 1 1 14rem;
		align-self: baseline;
		max-inline-size: 46ch;
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--header-quiet);
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}

	/* The localised link text names the icon too, including when the label gives way to the nameplate on phones. */
	.so-header__search {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		padding-inline: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: inherit;
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
	}
	.so-header__search-icon {
		display: var(--header-search-icon, none);
		align-items: center;
		padding-block-start: 2px;
		border-block-end: 2px solid transparent;
		font-size: var(--so-text-body-size);
	}
	.so-header__search-label {
		display: var(--header-search-label, inline);
	}
	.so-header__search:where(.so-header__search--icon) {
		--header-search-icon: inline-flex;
		--header-search-label: none;
	}
	:where(.so-header__search[aria-current='page']) .so-header__search-icon {
		border-color: currentColor;
	}
	.so-header__search:where([aria-current='page']) {
		font-weight: var(--so-text-eyebrow-weight);
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-decoration-color: var(--so-color-brand);
	}
	:where(:is(.so-header--surface-inverse, .so-header--surface-cover)) .so-header__search:where([aria-current='page']) {
		text-decoration-color: currentColor;
	}
	@media (hover: hover) {
		.so-header__search:where(:hover) {
			text-decoration: underline;
		}
		:where(.so-header__search:hover) .so-header__search-icon {
			border-color: currentColor;
		}
	}

	/* The one action: at the end of the name's line, a fingertip tall, its label wrapping rather than overflowing a narrow
	   line. On its own page, or a page in its section (a book under The books), its label is underlined with a hairline,
	   as the routes' current link is: a flat cue the base button leaves alone, so the mark holds at one class of weight
	   and survives forced colours. */
	:where(.so-header__inner) :global(.so-header__cta) {
		flex: 0 1 auto;
		max-inline-size: 100%;
		min-height: 44px;
		white-space: normal;
		text-wrap: balance;
	}
	:where(.so-header__inner) :global(.so-header__cta--current) {
		text-decoration-line: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.25em;
	}

	/*
	 * The phone menu button is hidden above phone width; the native disclosure is its whole mechanism. It is a word and
	 * its bars, unframed and flush with the end edge, so the kit's one action under it is the only framed button on the
	 * phone masthead.
	 */
	.so-header__toggle {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		padding-inline: var(--so-space-sm) 0;
		border-radius: var(--so-radius-sm);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-button-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		list-style: none;
		cursor: pointer;
		user-select: none;
	}
	.so-header__toggle::-webkit-details-marker {
		display: none;
	}
	/* Two bars that cross into an X while the menu is open: the state is drawn, not only coloured. */
	.so-header__bars {
		position: relative;
		width: 1rem;
		height: 0.75rem;
	}
	/* Bars drawn as borders, which forced colours keep, rather than as backgrounds, which they remove. */
	.so-header__bars::before,
	.so-header__bars::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		height: 0;
		border-block-start: 2px solid currentColor;
	}
	.so-header__bars::before {
		inset-block-start: 0.125rem;
	}
	.so-header__bars::after {
		inset-block-end: 0.125rem;
	}
	:where(.so-header__menu[open]) .so-header__bars::before {
		inset-block-start: calc(50% - 1px);
		transform: rotate(45deg);
	}
	:where(.so-header__menu[open]) .so-header__bars::after {
		inset-block-end: calc(50% - 1px);
		transform: rotate(-45deg);
	}

	/* The routes: plain sans links on the second line, with no rule above them. */
	/* Between a phone and the grid the routes take a line of their own under the strapline, so neither crowds the other. */
	.so-header__nav {
		display: flex;
		flex: 1 0 100%;
		align-items: center;
		align-self: baseline;
		min-width: 0;
	}
	.so-header__list {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-lg);
		min-width: 0;
	}
	.so-header__item {
		display: flex;
		align-items: center;
		min-width: 0;
	}
	:where(.so-header__item) :global(.so-header__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		/* A short route ("About") keeps its words on the seam; the target still reaches 44px past them. */
		justify-content: flex-start;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: inherit;
		text-decoration: none;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.4em;
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		:where(.so-header__item) :global(.so-header__link:where(:hover)) {
			text-decoration: underline;
		}
	}
	/* The page being read, or the section it sits in: heavier and underlined in the brand colour. */
	:where(.so-header__item--current) > :global(.so-header__link) {
		font-weight: var(--so-text-eyebrow-weight);
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-decoration-color: var(--so-color-brand);
	}
	:where(:is(.so-header--surface-inverse, .so-header--surface-cover) .so-header__item--current) > :global(.so-header__link) {
		text-decoration-color: currentColor;
	}

	/*
	 * A submenu's button: a drawn chevron at the start of a fingertip-sized square of its own beside its link, shown
	 * once the script runs. The square starts where the link ends, so the two never share a pixel, and reaches into
	 * the space before the next route rather than over it.
	 */
	.so-header__sub-toggle:where(:not([hidden])) {
		display: inline-flex;
		align-items: center;
		justify-content: flex-start;
		flex: none;
		min-width: 44px;
		min-height: 44px;
		padding: 0;
		padding-inline-start: var(--so-space-xs);
		/* Pulls the next route back over the square's empty end, but never past the gap between them. */
		margin-inline-end: calc(-1 * min(var(--so-space-lg), 44px - var(--header-chevron)));
		border: 0;
		background: none;
		color: inherit;
		cursor: pointer;
	}
	/* A parent with nowhere to go: its label and chevron are one button, set as a route. */
	.so-header__sub-toggle:where(.so-header__sub-toggle--label:not([hidden])) {
		flex: 0 1 auto;
		gap: var(--so-space-xs);
		padding-inline: 0 var(--so-space-2xs);
		overflow-wrap: anywhere;
		margin-inline-end: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-align: start;
	}
	:where(.so-header__item--current > .so-header__sub-toggle--label) .so-header__sub-label {
		font-weight: var(--so-text-eyebrow-weight);
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.4em;
		text-decoration-color: var(--so-color-brand);
	}
	:where(:is(.so-header--surface-inverse, .so-header--surface-cover) .so-header__item--current > .so-header__sub-toggle--label) .so-header__sub-label {
		text-decoration-color: currentColor;
	}
	@media (hover: hover) {
		:where(.so-header__sub-toggle--label:hover) .so-header__sub-label {
			text-decoration: underline;
			text-underline-offset: 0.4em;
		}
	}
	/* Two edges of a square turned to point down (up when open); on a right-to-left page the edges mirror, so the turn does too. */
	.so-header__caret {
		flex: none;
		width: var(--header-caret);
		height: var(--header-caret);
		border-inline-end: 1.5px solid currentColor;
		border-block-end: 1.5px solid currentColor;
		transform: translateY(-2px) rotate(45deg);
	}
	:where(.so-header__sub-toggle[aria-expanded='true']) .so-header__caret {
		transform: translateY(2px) rotate(225deg);
	}
	.so-header__caret:where(:dir(rtl)) {
		transform: translateY(-2px) rotate(-45deg);
	}
	:where(.so-header__sub-toggle[aria-expanded='true']) .so-header__caret:where(:dir(rtl)) {
		transform: translateY(2px) rotate(135deg);
	}

	/* A submenu is a ruled panel under its link. Without script it opens on hover or on focus; with it, by its button. */
	.so-header__sub {
		position: absolute;
		inset-block-start: 100%;
		inset-inline-start: 0;
		z-index: 30;
		min-width: var(--header-panel-width);
		padding-block: var(--so-space-xs);
		border: 1px solid var(--header-edge);
		background-color: var(--header-ground);
		box-shadow: var(--so-shadow-lg);
		max-inline-size: calc(100vw - 2 * var(--so-container-gutter));
		/* Until the header is live the panel is see-through rather than hidden, so Tab still reaches its links (under a
		   parent with nowhere to go they are the only way in), and focus inside it, or a pointer over it, shows it. A
		   long panel scrolls inside the window rather than running below it. */
		max-block-size: 70dvh;
		overflow-y: auto;
		opacity: 0;
		pointer-events: none;
	}
	:where(.so-header--live) .so-header__sub,
	:where(.so-header__group:focus-within) > .so-header__sub {
		opacity: 1;
		pointer-events: auto;
	}
	@media (hover: hover) {
		:where(.so-header__group:hover) > .so-header__sub {
			opacity: 1;
			pointer-events: auto;
		}
	}
	.so-header__group {
		position: relative;
	}
	/* Until the script starts the button is not there, so its chevron is drawn in its place, taking the same room: the
	   route does not step aside when the button arrives. The submenu opens on hover meanwhile. */
	@media (hover: hover) and (min-width: 768px) {
		/* Without script the panel follows the bottom of its route within the edges of the masthead.
		   Even the last route can open it without sending the page sideways. */
		:where(.so-header:not(.so-header--live)) .so-header__inner {
			position: relative;
		}
		:where(.so-header:not(.so-header--live)) .so-header__group {
			position: static;
		}
		:where(.so-header:not(.so-header--live)) .so-header__sub {
			display: flex;
			flex-wrap: wrap;
			align-self: flex-end;
			inset-block-start: auto;
			inset-inline: 0;
			transform: translateY(100%);
			min-inline-size: 0;
		}
		@container (min-width: 56rem) {
			:where(.so-header:not(.so-header--live)) .so-header__sub {
				justify-content: flex-end;
			}
		}
		/* Where anchor positioning is available, centre the list on its own route within those bounds. */
		@supports (anchor-scope: --route) and (inset-inline-start: anchor(center)) {
			:where(.so-header:not(.so-header--live)) .so-header__group {
				anchor-scope: --route;
				anchor-name: --route;
			}
			:where(.so-header:not(.so-header--live)) .so-header__sub {
				position-anchor: --route;
				inset-inline: clamp(0px, anchor(center) - var(--header-panel-width) / 2, 100% - var(--header-panel-width)) auto;
				inline-size: min(var(--header-panel-width), 100%);
				display: block;
			}
		}
		.so-header__group:where(.so-header:not(.so-header--live) .so-header__group)::after {
			content: '';
			flex: none;
			align-self: center;
			box-sizing: border-box;
			width: var(--header-caret);
			height: var(--header-caret);
			margin-inline: var(--so-space-xs) calc(44px - min(var(--so-space-lg), 44px - var(--header-chevron)) - var(--header-chevron));
			border-inline-end: 1.5px solid currentColor;
			border-block-end: 1.5px solid currentColor;
			transform: translateY(-2px) rotate(45deg);
		}
		.so-header__group:where(.so-header:not(.so-header--live) .so-header__group:has(> .so-header__sub-toggle--label))::after {
			margin-inline-end: var(--so-space-2xs);
		}
		.so-header__group:where(.so-header:not(.so-header--live) .so-header__group:dir(rtl))::after {
			transform: translateY(-2px) rotate(-45deg);
		}
	}
	/* Until the header's script is running, on a screen that cannot hover a submenu has no way to open, so its links
	   stay in the line; the header's own live state (not the page's script marker) switches them to their buttons. */
	@media (hover: none) and (min-width: 768px) {
		:where(.so-header:not(.so-header--live)) .so-header__sub {
			position: static;
			display: flex;
			flex-wrap: wrap;
			column-gap: var(--so-space-lg);
			min-width: 0;
			margin-inline-start: var(--so-space-lg);
			padding-block: 0;
			border: 0;
			background: none;
			box-shadow: none;
			opacity: 1;
			pointer-events: auto;
		}
	}
	.so-header__sub :where(li) {
		display: block;
	}
	:where(.so-header__sub) :global(.so-header__link) {
		justify-content: flex-start;
		inline-size: 100%;
		padding-inline: var(--so-space-md);
	}

	/*
	 * With a short name one line is enough on a tablet and a phone too, so the page under it starts at once: the
	 * strapline, which the page's own opening repeats, waits for a wide page. (On a phone the line is the name, the
	 * action and Menu.) A longer name keeps the line to itself and the strapline shares the next one with the action.
	 */
	@container (max-width: 55.99rem) {
		:where(.so-header__inner:not(:has(.so-header__name--mid, .so-header__name--long))) .so-header__strap,
		.so-header__inner:where(:not(:has(.so-header__name--mid, .so-header__name--long)))::after {
			display: none;
		}
		:where(.so-header__inner:not(:has(.so-header__name--mid, .so-header__name--long))) .so-header__brand {
			flex: 0 1 auto;
			margin-inline-end: auto;
		}
	}
	@container (min-width: 40rem) and (max-width: 55.99rem) {
		:where(.so-header__inner:not(:has(.so-header__name--mid, .so-header__name--long))) .so-header__nav {
			order: 0;
			flex: 0 1 auto;
			align-self: center;
		}
	}

	/* A wide page: everything on the name's line. A name of three words or more keeps the line, and the strapline goes under it. */
	@container (min-width: 56rem) {
		.so-header__inner {
			column-gap: var(--so-space-lg);
		}
		.so-header__inner::after {
			display: none;
		}
		.so-header__brand {
			flex: 0 1 auto;
		}
		.so-header__strap {
			order: 1;
			/* It narrows before the action would leave the line. */
			flex: 1 1 9rem;
			max-inline-size: 16.5rem;
			align-self: center;
			margin-block-start: 0;
			line-height: 1.3;
		}
		.so-header__nav {
			order: 2;
			flex: 0 1 auto;
			align-self: center;
			margin-inline-start: auto;
		}
		.so-header__search {
			order: 3;
		}
		:where(.so-header__inner) :global(.so-header__cta) {
			order: 4;
		}
		.so-header__strap:where(.so-header__inner:has(.so-header__name--mid, .so-header__name--long) > *) {
			order: 5;
			flex: 1 0 100%;
			max-inline-size: none;
		}
	}

	/* Phone: the name and the Menu button share the first line; the strapline and the action share the second; the
	   routes fold into an opaque, ruled panel under them, opened by the Menu button. */
	@media (min-width: 768px) {
		.so-header__menu {
			display: none;
		}
	}
	@media (max-width: 767.98px) {
		.so-header__search {
			--header-search-icon: inline-flex;
			--header-search-label: none;
		}
		.so-header__inner:where(:has(.so-header__search)) {
			column-gap: var(--so-space-xs);
		}
		:where(.so-header__inner:has(.so-header__search, :global(.so-header__cta--long))) .so-header__brand {
			flex: 1 1 0;
			min-inline-size: min(7rem, 100%);
		}
		:where(.so-header__inner:has(.so-header__search)) .so-header__toggle {
			padding-inline-start: 0;
		}
		.so-header__name:where(.so-header__name--mid) {
			font-size: var(--so-text-h2-size);
		}
		.so-header__name:where(.so-header__name--long) {
			font-size: var(--so-text-h3-size);
		}
		.so-header__menu {
			display: block;
			margin-inline-start: auto;
			white-space: nowrap;
		}
		:where(.so-header__inner) :global(.so-header__cta) {
			order: 3;
			margin-block-start: var(--so-space-xs);
			padding-inline: var(--so-space-md);
		}
		.so-header__inner:where(:not(:has(.so-header__name--mid, .so-header__name--long, .so-header__search))) {
			column-gap: var(--so-space-sm);
		}
		:where(.so-header__inner:not(:has(.so-header__name--mid, .so-header__name--long))) :global(.so-header__cta) {
			order: 0;
			margin-block-start: 0;
			padding-inline: var(--so-space-sm);
		}
		:where(.so-header__inner:not(:has(.so-header__name--mid, .so-header__name--long))) .so-header__menu {
			order: 1;
		}
		/* With a short action between them, the two controls sit together at the line's end. */
		.so-header__menu:where(.so-header__inner:has(> :global(.so-header__cta:not(.so-header__cta--long))):not(:has(.so-header__name--mid, .so-header__name--long)) > *) {
			margin-inline-start: 0;
		}
		/* The narrowest phones: the three stay on one line in the widest of the faces too. */
		@media (max-width: 389.98px) {
			:where(.so-header__inner:not(:has(.so-header__name--mid, .so-header__name--long))) :global(.so-header__cta:where(:not(.so-header__cta--long))) {
				padding-inline: var(--so-space-xs);
			}
			.so-header__toggle:where(.so-header__inner:has(> :global(.so-header__cta:not(.so-header__cta--long))) .so-header__toggle) {
				padding-inline-start: 0;
			}
		}
		/* A long action leaves the name and Menu their line and takes the next. */
		.so-header__inner:where(:has(> :global(.so-header__cta--long)))::after {
			display: block;
		}
		:where(.so-header__inner:not(:has(.so-header__name--mid, .so-header__name--long))) :global(.so-header__cta--long) {
			order: 2;
			margin-block-start: var(--so-space-xs);
		}
		.so-header__strap {
			flex: 1 1 8rem;
			align-self: center;
			margin-block-start: var(--so-space-xs);
		}
		/* A long action under a short name has the strapline beside it, never a line to itself. */
		.so-header__strap:where(.so-header__inner:has(> :global(.so-header__cta--long)):not(:has(.so-header__name--mid, .so-header__name--long)) > *) {
			display: block;
			order: 2;
		}
		.so-header__nav {
			display: none;
			flex-basis: 100%;
			flex-direction: column;
			align-items: stretch;
			justify-content: flex-start;
			max-height: max(6rem, calc(100dvh - var(--header-panel-top, 5rem) - var(--so-space-sm)));
			overflow-y: auto;
			margin-block-start: var(--so-space-sm);
			border-block-start: 1px solid var(--header-rule);
			background-color: var(--header-ground);
		}
		/* Before the first measurement, let an open sticky masthead scroll as a whole. A long strapline
		   and every route stay reachable even in landscape. */
		.so-header:where(.so-header--sticky:not(.so-header--live):has(.so-header__menu[open])) {
			max-block-size: 100dvh;
			overflow-y: auto;
		}
		:where(.so-header--sticky:not(.so-header--live), .so-header[data-tall]) .so-header__nav {
			max-height: none;
		}
		:where(.so-header__menu[open]) ~ .so-header__nav {
			display: flex;
		}
		.so-header__list {
			display: block;
		}
		.so-header__item {
			flex-wrap: wrap;
			border-block-end: 1px solid var(--header-rule);
		}
		.so-header__item:where(:last-child) {
			border-block-end: 0;
		}
		:where(.so-header__item) :global(.so-header__link) {
			flex: 1 1 0;
			justify-content: flex-start;
			min-block-size: 48px;
			font-size: var(--so-text-body-size);
		}
		/*
		 * On a phone a parent's chevron sits in the middle of its own square at the row's end, set off from the link by a
		 * hairline, so the row reads as two targets: the page, and its list.
		 */
		.so-header__sub-toggle:where(:not([hidden])) {
			justify-content: center;
			min-width: 48px;
			padding-inline-start: 0;
			align-self: stretch;
			min-height: 48px;
			margin-inline: 0;
			border-inline-start: 1px solid var(--header-rule);
		}
		/* The panel scrolls, so a focus ring is drawn inside each row rather than clipped at the panel's edge. */
		:where(.so-header__nav) :global(.so-header__link:where(:focus-visible)),
		.so-header__sub-toggle:where(:focus-visible) {
			outline-offset: -2px;
		}
		.so-header__sub-toggle:where(.so-header__sub-toggle--label:not([hidden])) {
			flex: 1 1 0;
			justify-content: space-between;
			border-inline-start: 0;
			min-height: 48px;
			padding-inline-end: var(--so-space-sm);
			font-size: var(--so-text-body-size);
		}
		.so-header__sub {
			position: static;
			flex: 0 0 calc(100% - var(--so-space-md));
			min-width: 0;
			margin-inline-start: var(--so-space-md);
			padding-block: 0;
			border: 0;
			border-inline-start: 1px solid var(--header-rule);
			max-inline-size: none;
			box-shadow: none;
			opacity: 1;
			pointer-events: auto;
		}
		:where(.so-header__sub) :global(.so-header__link) {
			padding-inline: var(--so-space-md);
			font-size: var(--so-text-small-size);
		}
	}
</style>
