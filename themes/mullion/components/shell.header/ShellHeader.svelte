<script>
	/**
	 * A single line for the name, links and enquiry. When it needs a second line,
	 * fold the links into a menu of ruled rows. A notice scrolls away above it.
	 *
	 * It keeps the behaviour the Builder and the theme rely on. The phone menu is a native disclosure (.so-header__menu)
	 * whose open attribute is its only state, and choosing a link, Escape, or a press or focus outside the header closes
	 * it. Each link marked to show under the one above joins the submenu of the nearest top-level link before it; the
	 * submenu opens from the button beside its link, as the disclosure navigation pattern does, and before the script
	 * starts it opens under the pointer or focus (so-header--plain). The current page's link is marked (and a section's
	 * link on the pages under it, such as Journal on an essay), Cmd+K or Ctrl+K follows the search link, and a header
	 * that stays at the top publishes how far down it reaches (--so-header-offset), so links to a section land below it; Stick to top is the so-header--sticky class. The
	 * so-header classes are hooks: the Builder's header script, the Light/Dark switch and Cart button it puts before the
	 * menu button in .so-header__inner, and the theme's print and scroll rules read them.
	 */
	import { onMount, tick, untrack } from 'svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { fillParts, visitorHome, visitorSearch, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		siteName = 'Site name',
		logo = { src: null, alt: '' },
		showSiteName = true,
		logoSize = 'medium',
		links = [],
		menuMode = 'auto',
		ctaLabel = '',
		ctaLink = null,
		ctaStyle = 'text',
		showSearch = false,
		notice = '',
		noticeLabel = '',
		noticeLink = null,
		// A reminder for the author (Project health reads it); the header shows the notice until it is cleared.
		noticeEndDate: _noticeEndDate = '',
		surface = 'background',
		sticky = true,
		so_editing,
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
		// Keep an unlinked heading for its submenu. If that heading is
		// cleared, bring the valid children up a level.
		return out.flatMap(({ item, children }) => {
			const usable = children.filter((child) => has(child.label) && (child.link?.href || so_editing));
			if (!has(item?.label)) return usable.map((child) => ({ item: child, children: [] }));
			return item.link?.href || usable.length || so_editing ? [{ item, children: usable }] : [];
		});
	});

	// Route IDs ("/about") do not depend on the base path the site is published under.
	const current = $derived(page.route.id);
	const route = (href) => (href.length > 1 && href.endsWith('/') ? href.slice(0, -1) : href);
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && route(link.href) === current;
	// A link to a section (an index such as /journal/) stays marked on the pages under it (an essay, a project), as the
	// part of the site the visitor is in rather than the page itself: only while no link goes to the page itself, and
	// only the deepest such section, so one link is marked at a time.
	const isWithin = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && route(link.href) !== '/' && !!current?.startsWith(`${route(link.href)}/`);
	const section = $derived.by(() => {
		const all = groups.flatMap(({ item, children }) => [item.link, ...children.map((c) => c.link)]);
		if (all.some(isCurrent)) return undefined;
		return all.filter(isWithin).map((link) => route(link.href)).sort((a, b) => b.length - a.length)[0];
	});
	const marked = (link) => (isCurrent(link) ? 'page' : section && isWithin(link) && route(link.href) === section ? 'true' : undefined);

	// The visible name, when there is one to show. Beside it the logo is decorative, so the brand is announced once; a
	// logo shown alone names the link by its own alternative text.
	const name = $derived(typeof siteName === 'string' ? siteName.trim() : '');
	const nameShown = $derived(!!name && (showSiteName || !logo?.src));
	const logoAlt = $derived(logo?.src && !logo.decorative && typeof logo.alt === 'string' ? logo.alt.trim() : '');

	// The notice's words show it, so clearing them removes it; its link follows once it has a label and somewhere to go.
	const noticeText = $derived(typeof notice === 'string' ? notice.trim() : '');
	const noticeLinked = $derived(!!noticeText && has(noticeLabel) && !!noticeLink?.href);
	// The action is left out on the page it leads to: a visitor already there is not asked to go there.
	const ctaShown = $derived(has(ctaLabel) && !!ctaLink?.href && !isCurrent(ctaLink));
	// A plain text link by default; a filled or outlined button where the owner chooses one.
	const ctaAppearance = $derived(ctaStyle === 'primary' ? 'primary' : ctaStyle === 'secondary' ? 'secondary' : 'text');
	// Only a header with links or an action has a menu: a button that opens nothing is left out.
	const hasMenu = $derived(groups.length > 0 || ctaShown);

	// The search link shows only while the site has a search page to lead to, and is marked as the current page there.
	const searchRoute = $derived(showSearch === true ? searchPage() : null);
	const onSearchPage = $derived(!!searchRoute && route(searchRoute) === current);

	// Before the fonts arrive, start a very long menu folded. A group with no page
	// needs the sheet's always-visible children when scripts never start.
	const estimate = $derived.by(() => {
		let width = (nameShown ? name.length * 11 : 0) + (logo?.src ? 170 : 0);
		for (const { item, children } of groups) width += item.label.length * 8 + (children.length ? 58 : 24);
		if (ctaShown) width += ctaLabel.length * 9 + 60;
		if (searchRoute) width += 84;
		return width;
	});
	let fits = $state(null);
	const compact = $derived(menuMode === 'always' || (fits === null
		? estimate > 1070 || groups.some(({ item }) => !item.link?.href)
		: !fits));
	const tablet = $derived(menuMode === 'tablet' || (fits === null && estimate > 640));

	// Read the unbroken row, then restore it before the browser paints. This includes
	// a Cart or colour switch the Builder adds alongside the menu. A focused link or
	// an open sheet keeps its arrangement until its visitor leaves it.
	function measure(el, row) {
		const doc = el.ownerDocument;
		const win = doc.defaultView;
		if (menuMode === 'always' || win.matchMedia('(max-width: 767.98px)').matches) return;
		const active = doc.activeElement;
		if (menu && shown(menu) && (menu.open || active === toggle)) return;
		if (nav?.contains(active)) return;
		const available = row.getBoundingClientRect().width;
		if (!available) return;
		el.classList.add('so-header--measure');
		const needed = Math.max(row.scrollWidth, row.getBoundingClientRect().width);
		el.classList.remove('so-header--measure');
		fits = needed <= Math.ceil(available);
	}

	// Measure again as the site is edited and when fonts, media or the viewport change.
	$effect(() => {
		const el = header;
		const row = el?.querySelector('.so-header__inner');
		if (!row) return;
		const doc = el.ownerDocument;
		const win = doc.defaultView;
		const disclosure = menu;
		void menuMode;
		let frame = 0;
		const later = () => {
			win.cancelAnimationFrame(frame);
			frame = win.requestAnimationFrame(() => measure(el, row));
		};
		untrack(() => measure(el, row));
		const resized = new ResizeObserver(later);
		resized.observe(row);
		const brand = row.querySelector('.so-header__brand');
		if (brand) resized.observe(brand);
		const changes = new MutationObserver(later);
		changes.observe(row, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['src', 'class', 'hidden'] });
		changes.observe(doc.head, { childList: true, subtree: true, characterData: true });
		doc.fonts?.addEventListener('loadingdone', later);
		disclosure?.addEventListener('toggle', later);
		el.addEventListener('focusout', later);
		win.addEventListener('resize', later);
		return () => {
			resized.disconnect();
			changes.disconnect();
			doc.fonts?.removeEventListener('loadingdone', later);
			disclosure?.removeEventListener('toggle', later);
			el.removeEventListener('focusout', later);
			win.removeEventListener('resize', later);
			win.cancelAnimationFrame(frame);
		};
	});

	// Only the visible part of the masthead counts against the menu's height.
	// The notice may already have scrolled partway or entirely out of view.
	let expanded = $state(false);
	$effect(() => {
		const el = header;
		const disclosure = menu;
		const panel = openSub === null ? null : el?.querySelector(`[id="${subId(openSub)}"]`);
		if (!el || !(expanded || panel)) return;
		const doc = el.ownerDocument;
		const win = doc.defaultView;
		const place = () => {
			if (disclosure?.open && !shown(disclosure) && nav && shown(nav)) {
				if (doc.hasFocus() && nav.contains(doc.activeElement) && panel?.contains(doc.activeElement)) subToggle(openSub)?.focus({ preventScroll: true });
				chose();
				return;
			}
			const top = Math.max(0, el.getBoundingClientRect().bottom);
			el.style.setProperty('--menu-top', Math.ceil(top) + 'px');
			if (!panel || getComputedStyle(panel).position !== 'absolute') return;
			const box = panel.getBoundingClientRect();
			const available = doc.documentElement.clientWidth;
			const left = box.left - (parseFloat(panel.style.getPropertyValue('--menu-shift')) || 0);
			const start = Math.max(0, Math.min(left, available - box.width));
			panel.style.setProperty('--menu-shift', start - left + 'px');
		};
		place();
		const observer = new ResizeObserver(place);
		observer.observe(el);
		if (panel) observer.observe(panel);
		win.addEventListener('scroll', place, { passive: true });
		win.addEventListener('resize', place);
		return () => {
			observer.disconnect();
			win.removeEventListener('scroll', place);
			win.removeEventListener('resize', place);
			el.style.removeProperty('--menu-top');
			panel?.style.removeProperty('--menu-shift');
		};
	});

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
		expanded = !!menu?.open;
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

	// With a long list WebKit can stop scrolling before it reaches the
	// focussed link. Reveal it inside the menu, leaving the page in place.
	function focusLink(link) {
		if (!link) return;
		link.focus({ preventScroll: true });
		link.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
	}

	/** The arrow keys open a submenu at its first or last link. */
	async function onSubToggleKeydown(event, id) {
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
		event.preventDefault();
		openSub = id;
		await tick();
		const links = subLinks(id);
		focusLink(links[event.key === 'ArrowUp' ? links.length - 1 : 0]);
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
			focusLink(items[next]);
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

	// If a change of orientation hides the focussed link, stay at the
	// menu button instead of sending the keyboard back to the page start.
	function onNavFocusout(event) {
		if (event.relatedTarget || !toggle || !nav) return;
		const doc = nav.ownerDocument;
		doc.defaultView.requestAnimationFrame(() => {
			if (!nav || shown(nav) || !toggle || !shown(toggle)) return;
			if (doc.hasFocus() && doc.activeElement === doc.body) toggle.focus({ preventScroll: true });
		});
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

<header class={['so-header', `so-header--surface-${surface}`, sticky && 'so-header--sticky', compact && 'so-header--compact', tablet && 'so-header--tablet', !live && 'so-header--plain', so_o?.root, className]} id={so_id} data-search-ignore bind:this={header}>
	{#if noticeText}
		<div class="so-header__notice">
			<p class={['so-header__notice-text', so_o?.noticeText]}>
				<span data-so-text={so_text?.('notice')}>{noticeText}</span>
				{#if noticeLinked}
					<SoLink data-so-text={so_text?.('noticeLabel')} link={noticeLink} data-siteorigin-event={noticeLink.event} onclick={chose} class={['so-header__notice-link', so_o?.noticeLink]}>{noticeLabel}</SoLink>
				{/if}
			</p>
		</div>
	{/if}
	<div class={['so-header__inner', so_o?.container]}>
		<!-- Without a visible name or a logo's own words, the link is still named for screen readers. -->
		<a
			class={['so-header__brand', `so-header__brand--${logoSize}`]}
			href={resolve(home())}
			aria-label={nameShown || logoAlt || !logo?.src ? undefined : name || text().home}
			lang={nameShown || logoAlt || name ? undefined : textLang('home')}
		>
			{#if logo?.src}<SoImage image={nameShown ? { ...logo, decorative: true } : logo} eager class={['so-header__logo', so_o?.logo]} />{/if}
			{#if !name && !logo?.src}<span class="so-header__name" lang={textLang('home')}>{text().home}</span>{/if}
			{#if nameShown}<span data-so-text={so_text?.('siteName')} class={['so-header__name', so_o?.brand]}>{name}</span>{/if}
		</a>
		{#if searchRoute}
			<a class={['so-header__search', so_o?.search]} href={resolve(searchRoute)} aria-current={onSearchPage ? 'page' : undefined} bind:this={searchLink}>
				<span class="so-header__search-label" lang={textLang('searchLink')}>{text().searchLink}</span>
				<span class="so-header__search-mark" aria-hidden="true"><SoIcon name="search" /></span>
			</a>
		{/if}
		{#if hasMenu}
			<!-- The browser says whether the menu is expanded, so the button's name stays the same either way. -->
			<details class="so-header__menu" bind:this={menu} ontoggle={onMenuToggle}>
				<summary class={['so-header__toggle', so_o?.menuButton]} aria-controls="so-site-nav" bind:this={toggle}><span lang={textLang('menu')}>{text().menu}</span><span class="so-header__toggle-mark" aria-hidden="true"></span></summary>
			</details>
			<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
			<nav id="so-site-nav" class="so-header__nav" aria-labelledby={navNameId} bind:this={nav} onfocusout={onNavFocusout}>
				<span id={navNameId} hidden lang={textLang('mainNav')}>{text().mainNav}</span>
				{#if groups.length}
					<ul class="so-header__list">
						{#each groups as { item, children } (item.id)}
							{#if children.length}
								<!-- A link with others under it keeps going to its own page; the button beside it shows and hides them. -->
								<li
									class={['so-header__item', 'so-header__group', (marked(item.link) || children.some((c) => marked(c.link))) && 'so-header__item--current']}
									onfocusout={(e) => onGroupFocusout(e, item.id)}
								>
									{#if item.link?.href || !live}{@render menuLink(item)}{/if}
									<button
										type="button"
										class={['so-header__sub-toggle', !item.link?.href && 'so-header__sub-toggle--label']}
										aria-labelledby={subId(item.id) + '-name'}
										hidden={!live}
										aria-expanded={live ? openSub === item.id : undefined}
										aria-controls={subId(item.id)}
										onclick={() => (openSub = openSub === item.id ? null : item.id)}
										onkeydown={(e) => onSubToggleKeydown(e, item.id)}
									>
										<!-- The link's own name keeps the page's language; the words around it may be English. -->
										<span id={subId(item.id) + '-name'} class="so-visually-hidden">{#each fillParts(text().submenu, { link: item.label }) as part}{#if part.name || !textLang('submenu')}{part.text}{:else}<span lang={textLang('submenu')}>{part.text}</span>{/if}{/each}</span>
										{#if !item.link?.href && live}{@render menuLink(item)}{/if}
										<svg class="so-header__sub-icon" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 4 4-4" /></svg>
									</button>
									<ul id={subId(item.id)} class="so-header__sub" hidden={live ? openSub !== item.id : undefined} inert={live ? openSub !== item.id : undefined}>
										{#each children as child (child.id)}
											<li class={['so-header__item', marked(child.link) && 'so-header__item--current']}>{@render menuLink(child, true)}</li>
										{/each}
									</ul>
								</li>
							{:else}
								<li class={['so-header__item', marked(item.link) && 'so-header__item--current']}>{@render menuLink(item)}</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if ctaShown}
					<SoLink
						data-so-text={so_text?.('ctaLabel')}
						link={ctaLink}
						appearance={ctaAppearance}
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
{#snippet menuLink(item, sub = false)}
	<SoLink
		data-so-text={so_text?.('links.label', item.id)}
		link={item.link}
		appearance="plain"
		aria-current={marked(item.link)}
		lang={item.lang}
		hreflang={item.lang}
		dir={item.dir}
		data-siteorigin-event={item.link?.event}
		onclick={item.link?.href ? chose : undefined}
		class={['so-header__link', so_o?.link, sub && so_o?.subLinks, marked(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink
	>
{/snippet}

<style>
	.so-header {
		/* Its small pictures are never mounted, whatever the look does with photographs. */
		--so-space-mount: 0px;
		--so-color-mount: transparent;
		/* Its own light ground: the theme's colours for what is drawn straight on it (focus rings, the action). */
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		--header-muted: var(--so-color-muted);
		--header-rule: var(--so-color-border);
		--header-ground: var(--so-color-background);
		position: relative;
		z-index: 50;
		/* Nearly invisible: no rule under it, so the picture below is the first edge on the page. */
		background: var(--header-ground);
		/* Everything inside takes its colour from here, so one colour change reaches the whole header. */
		color: var(--so-color-text);
	}
	.so-header:where(.so-header--sticky) {
		position: sticky;
		/* Pinned by the masthead row: a notice above it scrolls away with the page (publishOffset measures it). */
		inset-block-start: calc(-1 * var(--so-header-notice, 0px));
	}
	/* While the keyboard is on the notice's link the header scrolls with the page, so the browser can bring the link into
	   view however long the notice is. */
	.so-header:where(.so-header--sticky:has(.so-header__notice-link:focus-visible)) {
		position: relative;
		inset-block-start: 0;
	}
	.so-header:where(.so-header--surface-surface) {
		--header-ground: var(--so-color-surface);
	}
	.so-header:where(.so-header--surface-subtle) {
		--header-ground: var(--so-color-surface-alt);
	}
	.so-header:where(.so-header--surface-inverse) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--header-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--header-rule: color-mix(in srgb, var(--so-color-on-inverse) 18%, transparent);
		--header-ground: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The notice: a slim soft band over the masthead, its words and link on the page's start edge. */
	.so-header__notice {
		padding-inline: var(--so-container-gutter);
		border-block-end: 1px solid var(--header-rule);
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.so-header--surface-inverse) .so-header__notice {
		background: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
	}
	.so-header__notice-text {
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.so-header__notice-text) :global(.so-header__notice-link) {
		margin-inline-start: var(--so-space-xs);
		color: inherit;
	}
	/* A linked notice wraps the action as a unit. Its full touch target stays inside the strip. */
	@media (max-width: 767.98px), (any-pointer: coarse) {
		.so-header__notice-text:where(:has(:global(.so-header__notice-link))) {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			gap: var(--so-space-xs);
			padding-block: var(--so-space-xs);
		}
		:where(.so-header__notice-text) :global(.so-header__notice-link) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
			min-width: 44px;
			margin-inline-start: 0;
			margin-block: calc(-1 * var(--so-space-xs));
		}
	}

	/* The Header row part: one line, the brand at the start and the navigation at the end. */
	.so-header__inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-lg);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		min-height: 72px;
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The brand: a small wordmark, in the headings' weight and tracking, with a logo at its size beside it. */
	.so-header__brand {
		--header-mark: var(--so-space-xl);
		min-width: min(44px, 100%);
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-sm);
		flex: 0 1 auto;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	.so-header__brand:where(.so-header__brand--small) {
		--header-mark: var(--so-space-lg);
	}
	.so-header__brand:where(.so-header__brand--large) {
		--header-mark: calc(var(--so-space-xl) + var(--so-space-sm));
	}
	.so-header__name {
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
	}
	:where(.so-header__brand) :global(.so-header__logo) {
		width: auto;
		max-width: min(10rem, 100%);
		min-width: 0;
		height: var(--header-mark);
		object-fit: contain;
	}

	/* Links share one voice: the button's size at the body's weight, muted at rest and in the ink where a click lands
	   or the page is. A target is a whole 44px. */
	.so-header__search,
	:where(.so-header__item, .so-header__sub-toggle--label) > :global(.so-header__link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding-inline: var(--so-space-sm);
		color: var(--header-muted);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-button-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-decoration: none;
	}
	@media (hover: hover) {
		.so-header__search:where(:hover),
		:where(.so-header__item) > :global(.so-header__link:where(:hover)) {
			color: var(--so-surface-ink, var(--so-color-text));
		}
	}
	/* The current page is marked by more than colour: a hairline underline held off the words. */
	.so-header__search:where([aria-current='page']),
	:where(.so-header__item--current) > :global(.so-header__link),
	:where(.so-header__item) > :global(.so-header__link:where([aria-current='page'], [aria-current='true'])) {
		color: var(--so-surface-ink, var(--so-color-text));
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.5em;
	}
	.so-header__search-mark {
		display: none;
	}
	.so-header__search {
		flex: none;
		margin-inline-start: auto;
	}

	.so-header__nav {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-end;
		min-width: 0;
		/* The links' own padding sits outside the container's edge, so the last word ends on it. */
		margin-inline-end: calc(-1 * var(--so-space-sm));
	}
	:where(.so-header__search) ~ .so-header__nav {
		margin-inline-start: 0;
	}
	.so-header__list {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
	}
	.so-header__item {
		min-width: 0;
		position: relative;
		display: flex;
		align-items: center;
	}
	.so-header__menu {
		display: none;
	}

	/* The action, a plain text link with the theme's arrow; a filled or outlined button where the owner chose one. */
	:where(.so-header__nav) :global(.so-header__cta) {
		align-self: center;
		margin-inline-start: var(--so-space-sm);
	}
	:where(.so-header__nav) :global(.so-header__cta:where(.so-btn--text)) {
		padding-block: calc((44px - 1em * var(--so-text-button-line-height)) / 2);
		padding-inline: var(--so-space-sm);
	}
	:where(.so-header__nav) :global(.so-header__cta:where(.so-btn--primary, .so-btn--secondary)) {
		min-height: 44px;
		margin-inline-end: var(--so-space-sm);
	}

	/* A link with others under it: the link, then a small button that shows them in a panel hanging below it. */
	.so-header__group {
		gap: 0;
	}
	:where(.so-header__group) > :global(.so-header__link) {
		padding-inline-end: var(--so-space-xs);
	}
	.so-header__sub-toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		margin-inline-start: calc(-1 * var(--so-space-sm));
		padding: 0;
		border: 0;
		background: none;
		color: var(--header-muted);
		cursor: pointer;
	}
	.so-header__sub-toggle:where(.so-header__sub-toggle--label) {
		width: auto;
		height: auto;
		min-width: 44px;
		min-height: 44px;
		margin-inline-start: 0;
		padding-inline-end: var(--so-space-sm);
		text-align: start;
		font: inherit;
	}
	.so-header__sub-toggle:where([aria-expanded='true']) {
		color: var(--so-surface-ink, var(--so-color-text));
	}
	.so-header__sub-icon {
		flex: none;
		width: 1rem;
		height: 1rem;
	}
	:where(.so-header__sub-toggle[aria-expanded='true']) .so-header__sub-icon {
		transform: rotate(180deg);
	}
	@media (hover: hover) {
		.so-header__sub-toggle:where(:hover) {
			color: var(--so-surface-ink, var(--so-color-text));
		}
	}
	/* The one raised surface: a plain panel on the header's ground with a hairline, no shadow, flush under the link. */
	.so-header__sub {
		position: absolute;
		inset-block-start: 100%;
		inset-inline-start: 0;
		z-index: 1;
		display: flex;
		flex-direction: column;
		translate: var(--menu-shift, 0) 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		max-height: max(9rem, 100dvh - var(--menu-top, 5rem) - var(--so-space-md));
		min-width: min(14rem, 100vw - 2 * var(--so-container-gutter));
		max-width: min(20rem, calc(100vw - 2 * var(--so-container-gutter)));
		padding: var(--so-space-xs);
		border: 1px solid var(--header-rule);
		border-radius: var(--so-radius-sm);
		background: var(--header-ground);
		color: inherit;
	}
	:where(.so-header__group:last-child, .so-header--plain .so-header__group:nth-last-child(2)) > .so-header__sub {
		inset-inline-start: auto;
		inset-inline-end: 0;
	}
	.so-header__sub:where([hidden]) {
		display: none;
	}
	/* Before the script, a submenu shows under the pointer or focus. */
	:where(.so-header--plain) .so-header__sub {
		display: none;
	}
	/* design-lint-allow hover-guard selector-weight: before the script, hover or focus is how a submenu opens, and the group's class outweighs the submenu's own display */
	:where(.so-header--plain) .so-header__group:where(:hover, :focus-within) > .so-header__sub {
		display: flex;
	}
	:where(.so-header__sub) :global(.so-header__link) {
		display: flex;
		align-items: center;
		min-height: 44px;
		padding-inline: var(--so-space-sm);
		color: inherit;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-body-weight);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	@media (hover: hover) {
		/* Mixed from the ink, so it shows on every ground the header takes (the subtle one is surface-alt itself). */
		:where(.so-header__sub) :global(.so-header__link:where(:hover)) {
			background: color-mix(in srgb, currentColor 6%, transparent);
		}
		:where(.so-header--surface-inverse .so-header__sub) :global(.so-header__link:where(:hover)) {
			background: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		}
	}

	/* From a tablet's width the row is a little tighter: the words sit as far apart as they need to. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.so-header__inner {
			gap: var(--so-space-sm);
		}
		.so-header__search,
		:where(.so-header__item, .so-header__sub-toggle--label) > :global(.so-header__link),
		:where(.so-header__nav) :global(.so-header__cta:where(.so-btn--text)) {
			padding-inline: var(--so-space-xs);
		}
		.so-header__nav {
			margin-inline-end: calc(-1 * var(--so-space-xs));
		}
	}

	/*
	 * Both the phone and a crowded header share the same menu: a Menu button at the end of the row opens the navigation as a full-screen sheet hanging
	 * from the masthead, on the header's own ground. The sheet is a window: the links divide the whole of it into equal
	 * panes between thin bars, each pane one target with its name across the middle, and the action is the last pane, tinted.
	 * More links than the screen has room for keep a pane's least height and scroll; submenus open in place.
	 */
	/* Measure without a forced line break. An author's chosen row width still
	   limits the space available when the measurement is finished. */
	:where(.so-header--measure) .so-header__inner {
		width: max-content;
		max-width: none !important;
	}
	:where(.so-header--measure) .so-header__nav,
	:where(.so-header--measure) .so-header__brand {
		flex-shrink: 0;
	}
	:where(.so-header--measure) .so-header__nav,
	:where(.so-header--measure) .so-header__list {
		flex-wrap: nowrap;
	}
	:where(.so-header--measure) .so-header__name,
	:where(.so-header--measure) :global(.so-header__link),
	:where(.so-header--measure) :global(.so-header__cta) {
		white-space: nowrap;
	}

	/* One set of menu styles serves both small screens and a crowded row. */
	.so-header:where(.so-header--compact:not(.so-header--measure)) {
		container: menu / inline-size;
	}
	@media (max-width: 1023.98px) {
		.so-header:where(.so-header--tablet:not(.so-header--measure)) {
			container: menu / inline-size;
		}
	}
	@media (max-width: 767.98px) {
		.so-header {
			container: menu / inline-size;
		}
	}
	@container menu (min-width: 0px) {
		.so-header__inner {
			min-height: 56px;
			column-gap: var(--so-space-sm);
		}
		.so-header__search {
			margin-inline-start: auto;
			padding-inline: 0;
			min-width: 44px;
			justify-content: center;
		}
		.so-header__menu {
			display: block;
			flex: none;
		}
		.so-header__toggle {
			display: flex;
			align-items: center;
			gap: var(--so-space-xs);
			min-width: 44px;
			min-height: 44px;
			padding-inline: var(--so-space-sm);
			margin-inline-end: calc(-1 * var(--so-space-sm));
			color: inherit;
			font-family: var(--so-text-body-family);
			font-size: var(--so-text-button-size);
			font-weight: var(--so-text-button-weight);
			cursor: pointer;
			list-style: none;
		}
		/* The whole button takes the click, so Tab after a click starts at
		   the summary in WebKit even when the pointer lands on the label. */
		:where(.so-header__toggle) > span {
			pointer-events: none;
		}
		.so-header__toggle::-webkit-details-marker {
			display: none;
		}
		/* A plus that becomes a minus while the menu is open: the state in a shape as well as the sheet. */
		.so-header__toggle-mark {
			position: relative;
			width: 0.75rem;
			height: 0.75rem;
		}
		.so-header__toggle-mark::before,
		.so-header__toggle-mark::after {
			content: '';
			position: absolute;
			inset-block-start: 50%;
			inset-inline: 0;
			height: 1.5px;
			background: currentColor;
			transform: translateY(-50%);
		}
		.so-header__toggle-mark::after {
			transform: translateY(-50%) rotate(90deg);
		}
		:where(.so-header__menu[open]) .so-header__toggle-mark::after {
			transform: translateY(-50%) rotate(0deg);
		}
		.so-header__nav {
			position: absolute;
			inset-block-start: 100%;
			inset-inline: 0;
			display: none;
			flex-direction: column;
			flex-wrap: nowrap;
			align-items: stretch;
			justify-content: flex-start;
			height: max(9rem, 100vh - 100%);
			height: max(9rem, 100dvh - var(--menu-top, 100%));
			margin: 0;
			overflow-y: auto;
			overscroll-behavior: contain;
			padding: 0;
			border-block-start: 1px solid var(--header-rule);
			background: var(--header-ground);
		}
		.so-header__nav:where(:not(:has(.so-header__list))) {
			height: auto;
		}
		:where(.so-header__menu[open]) ~ .so-header__nav {
			display: flex;
		}
		.so-header__list {
			flex: 1 0 auto;
			flex-direction: column;
			flex-wrap: nowrap;
			align-items: stretch;
			gap: 0;
		}
		.so-header__item {
			display: flex;
			flex: 1 0 auto;
			min-height: 64px;
			border-block-end: 1px solid var(--header-rule);
		}
		:where(.so-header__item, .so-header__sub-toggle--label) > :global(.so-header__link) {
			display: flex;
			flex: 1 1 auto;
			align-items: center;
			padding-block: var(--so-space-sm);
			padding-inline: var(--so-container-gutter);
			color: inherit;
			font-family: var(--so-text-h1-family);
			font-size: var(--so-text-h1-size);
			line-height: var(--so-text-h1-line-height);
			font-weight: var(--so-text-h1-weight);
			letter-spacing: var(--so-text-h1-tracking);
		}
		.so-header__group {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			align-content: center;
			align-items: center;
		}
		.so-header__item:where(:not(.so-header__group)) {
			align-items: stretch;
		}
		:where(.so-header__list:not(:has(> :nth-child(4)))) > .so-header__item {
			flex-grow: 0;
			min-height: clamp(4rem, 16dvh, 9rem);
		}
		:where(.so-header__nav) :global(.so-header__link:where(:focus-visible)),
		:where(.so-header__nav) :global(.so-header__cta:where(:focus-visible)),
		.so-header__sub-toggle:where(:focus-visible) {
			outline-offset: -3px;
		}
		:where(.so-header__group) > :global(.so-header__link) {
			flex: 1 1 auto;
			min-width: 0;
		}
		.so-header__sub-toggle {
			margin-inline: 0 calc(var(--so-container-gutter) - var(--so-space-sm));
		}
		.so-header__sub-toggle:where(.so-header__sub-toggle--label) {
			grid-column: 1 / -1;
			justify-content: space-between;
			padding-inline-end: var(--so-space-sm);
		}
		.so-header__sub {
			position: static;
			grid-column: 1 / -1;
			min-width: 0;
			max-width: none;
			max-height: none;
			overflow: visible;
			translate: none;
			padding: 0;
			padding-block-end: var(--so-space-md);
			border: 0;
			border-radius: 0;
			background: transparent;
		}
		.so-header__item:where(.so-header__sub *) {
			min-height: 48px;
			border-block-end: 0;
		}
		:where(.so-header__sub) :global(.so-header__link) {
			padding-block: var(--so-space-2xs);
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			color: var(--header-muted);
		}
		:where(.so-header--plain) .so-header__sub {
			display: flex;
		}
		:where(.so-header--plain) .so-header__sub-toggle {
			display: none;
		}
		:where(.so-header__nav) :global(.so-header__cta) {
			flex: none;
			align-self: stretch;
			align-items: center;
			justify-content: space-between;
			min-height: 88px;
			margin: 0;
			padding-block: var(--so-space-sm) calc(var(--so-space-sm) + env(safe-area-inset-bottom, 0px));
			padding-inline: var(--so-container-gutter);
			border-radius: 0;
			font-size: var(--so-text-h3-size);
		}
		/* A text action's pane takes the faintest tint of its own ink; a filled or outlined one keeps its own ground. */
		:where(.so-header__nav) :global(.so-header__cta:where(:not(.so-btn--primary, .so-btn--secondary))) {
			background: color-mix(in srgb, currentColor 7%, transparent);
		}
	}
	/* Keep the name legible beside Search, Cart and the colour switch. */
	@container menu (max-width: 32rem) {
		.so-header__inner {
			column-gap: var(--so-space-xs);
			flex-wrap: wrap;
		}
		.so-header__brand {
			flex: 1 1 5rem;
		}
		.so-header__search-label {
			position: absolute;
			clip-path: inset(50%);
			width: 1px;
			height: 1px;
			overflow: hidden;
		}
		.so-header__search-mark {
			display: inline-flex;
			font-size: var(--so-text-lead-size);
		}
	}
</style>
