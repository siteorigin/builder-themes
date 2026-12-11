<script>
	/**
	 * Header. The strong move: a quiet bar. The identity at the start, five to seven literal links, one primary action
	 * at the end, a hairline under it; the page being shown is marked with a 2 px bar under its link. An optional
	 * notice above it carries one practical line (the next gathering, a deadline, a closure) on the dark ground, and
	 * scrolls away while the bar stays when the header is sticky. Below desktop the links fold into a menu: a labelled
	 * 44 px button, an opaque panel of ruled 48 px rows, the action at its foot.
	 *
	 * The header's parts: an optional notice with its link, then the brand (the logo, the site name or both) leading
	 * home, an optional link to the site's search page, the button that opens the phone menu, and the navigation: the
	 * site's links, each link marked to show under the one above in the submenu of the nearest top-level link, and one
	 * action.
	 *
	 * It keeps the behaviour the Builder and the theme rely on. The phone menu is a native disclosure (.so-header__menu)
	 * whose open attribute is its only state, and choosing a link, Escape, or a press or focus outside the header closes
	 * it. The disclosure is hidden at desktop width, where the navigation is a row; below it the disclosure shows and
	 * the navigation is hidden while it is closed.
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
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { fillParts, visitorHome, visitorSearch, visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		siteName = 'Open Hands Initiative',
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
		surface = 'surface',
		sticky = true,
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
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && route(link.href) === current;

	// The visible name, when there is one to show. Beside it the logo is decorative, so the brand is announced once; a
	// logo shown alone names the link by its own alternative text.
	const name = $derived(typeof siteName === 'string' ? siteName.trim() : '');
	const nameShown = $derived(!!name && (showSiteName || !logo?.src));
	const logoAlt = $derived(logo?.src && !logo.decorative && typeof logo.alt === 'string' ? logo.alt.trim() : '');

	// The notice's words show it, so clearing them removes it; its link follows once it has a label and somewhere to go.
	const noticeText = $derived(typeof notice === 'string' ? notice.trim() : '');
	const noticeLinked = $derived(!!noticeText && has(noticeLabel) && !!noticeLink?.href);
	const ctaShown = $derived(has(ctaLabel) && !!ctaLink?.href);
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

<header class={['so-header', `so-header--surface-${surface}`, sticky && 'so-header--sticky', !live && 'so-header--plain', so_o?.root, className]} id={so_id} data-search-ignore bind:this={header}>
	{#if noticeText}
		<div class="so-header__notice">
			<div class="so-header__notice-inner">
				<p class="so-header__notice-text"><span data-so-text={so_text?.('notice')}>{noticeText}</span></p>
				{#if noticeLinked}
					<SoLink data-so-text={so_text?.('noticeLabel')} link={noticeLink} data-siteorigin-event={noticeLink.event} onclick={chose} class="so-header__notice-link">{noticeLabel}</SoLink>
				{/if}
			</div>
		</div>
	{/if}
	<div class={['so-header__inner', so_o?.container]}>
		<!-- Without a visible name or a logo's own words, the link is still named for screen readers. -->
		<a
			class={['so-header__brand', `so-header__brand--${logoSize}`]}
			href={resolve(home())}
			aria-label={nameShown || logoAlt ? undefined : name || text().home}
			lang={nameShown || logoAlt || name ? undefined : textLang('home')}
		>
			{#if logo?.src}<SoImage image={nameShown ? { ...logo, decorative: true } : logo} eager class="so-header__logo" />{/if}
			{#if nameShown}<span data-so-text={so_text?.('siteName')} class={['so-header__name', so_o?.brand]}>{name}</span>{/if}
		</a>
		{#if searchRoute}
			<a class="so-header__search" href={resolve(searchRoute)} aria-current={onSearchPage ? 'page' : undefined} bind:this={searchLink}>
				<svg class="so-header__search-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></svg>
				<span class="so-visually-hidden" lang={textLang('searchLink')}>{text().searchLink}</span>
			</a>
		{/if}
		{#if hasMenu}
			<!-- The browser says whether the menu is expanded, so the button's name stays the same either way. -->
			<details class="so-header__menu" hidden bind:this={menu} ontoggle={onMenuToggle}>
				<summary class="so-header__toggle" aria-controls="so-site-nav" bind:this={toggle}>
					<span class="so-header__toggle-label" lang={textLang('menu')}>{text().menu}</span>
					<svg class="so-header__toggle-icon so-header__icon-open" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
					<svg class="so-header__toggle-icon so-header__icon-close" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18" /></svg>
				</summary>
			</details>
			<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
			<nav id="so-site-nav" class="so-header__nav" aria-labelledby={navNameId} bind:this={nav}>
				<span id={navNameId} hidden lang={textLang('mainNav')}>{text().mainNav}</span>
				{#if groups.length}
					<ul class="so-header__list">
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
										<svg class="so-header__sub-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m7 10 5 5 5-5" /></svg>
										<!-- The link's own name keeps the page's language; the words around it may be English. -->
										<span class="so-visually-hidden">{#each fillParts(text().submenu, { link: item.label }) as part}{#if part.name || !textLang('submenu')}{part.text}{:else}<span lang={textLang('submenu')}>{part.text}</span>{/if}{/each}</span>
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
						link={ctaLink}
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
		class={['so-header__link', so_o?.link, isCurrent(item.link) && so_o?.linkCurrent]}>{item.label}</SoLink
	>
{/snippet}

<style>
	.so-header {
		/* The header's own ground and hairline, read by the row, the menu and the submenu so one change reaches all. */
		--so-header-bg: var(--so-color-surface);
		--so-header-line: var(--so-color-border);
		/* The submenu button: small beside a link under a mouse, a whole 44 px target under a finger. */
		--so-header-sub-toggle: 32px;
		/* The logo's height at its size. */
		--so-header-mark: 36px;
		/* Its own light ground: the theme's colours for what is drawn straight on it. */
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		position: relative;
		z-index: 50;
		border-block-end: 1px solid var(--so-header-line);
		background: var(--so-header-bg);
		/* Everything inside takes its colour from here, so one colour change reaches the whole header. */
		color: var(--so-color-text);
	}
	.so-header:where(.so-header--sticky) {
		position: sticky;
		/* Pinned by the bar: a notice above it scrolls away with the page (publishOffset measures it). */
		inset-block-start: calc(-1 * var(--so-header-notice, 0px));
	}
	/* While the keyboard is on the notice's link, the header scrolls with the page like the rest of it, so the browser
	   can bring the link into view however long the notice is. */
	.so-header:where(.so-header--sticky:has(.so-header__notice-link:focus-visible)) {
		position: relative;
		inset-block-start: 0;
		transition-property: none;
	}
	.so-header:where(.so-header--surface-background) {
		--so-header-bg: var(--so-color-background);
	}
	.so-header:where(.so-header--surface-subtle) {
		--so-header-bg: var(--so-color-surface-alt);
	}
	/* Dark: what is drawn straight on it (focus rings, the action) takes its light ink, and hairlines are the ink at a
	   low strength. */
	.so-header:where(.so-header--surface-inverse) {
		--so-header-bg: var(--so-color-inverse);
		--so-header-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		color: var(--so-color-on-inverse);
	}

	/* The notice: one practical line on the dark ground, above the bar. Its words, then its link on the same line when
	   there is room and on a line of its own (a 44 px target) when there is not. Over a dark header it steps one tone
	   lighter, so the two stay apart. */
	.so-header__notice {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: var(--so-color-on-inverse);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.so-header--surface-inverse) .so-header__notice {
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, var(--so-color-inverse));
	}
	.so-header__notice-inner {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-md);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.so-header__notice-text {
		padding-block: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		text-wrap: pretty;
	}
	:where(.so-header__notice-inner) :global(.so-header__notice-link) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--so-color-on-inverse);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
	}
	@media (min-width: 768px) {
		.so-header__notice-text {
			padding-block: var(--so-space-xs);
		}
	}

	/* The Container part: the bar. */
	.so-header__inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		min-height: 72px;
		margin-inline: auto;
		/* Air above and below a brand that wraps past the row's height; a one-line row is the 72 px it was. */
		padding-block: var(--so-space-sm);
		padding-inline: var(--so-container-gutter);
	}

	/* The identity: the logo and/or the name, at the section-title weight, a whole 44 px target. */
	.so-header__brand {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-sm);
		min-width: 0;
		min-height: 44px;
		overflow-wrap: anywhere;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.2;
		letter-spacing: var(--so-text-h3-tracking);
		text-decoration: none;
	}
	.so-header__brand:where(.so-header__brand--small) {
		--so-header-mark: 28px;
	}
	.so-header__brand:where(.so-header__brand--large) {
		--so-header-mark: 48px;
	}
	/* On a narrow phone the name gives up its room before the menu button does. */
	.so-header__name {
		flex-shrink: 1000;
	}
	:where(.so-header__brand) :global(.so-header__logo) {
		width: auto;
		min-width: 0;
		max-width: 180px;
		height: var(--so-header-mark);
		object-fit: contain;
	}

	/* The search link: a whole 44 × 44 target on the bar, quiet until it is pointed at or leads to the page shown. It
	   takes the bar's spare room before it, so the links (or the menu button) follow it at the row's end. */
	.so-header__search {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		margin-inline-start: auto;
		border-radius: var(--so-radius-sm);
		color: var(--so-color-muted);
	}
	:where(.so-header--surface-inverse) .so-header__search {
		color: inherit;
	}
	.so-header__search:where([aria-current='page']) {
		background: color-mix(in srgb, currentColor 8%, transparent);
		color: inherit;
	}
	.so-header__search-icon {
		width: 22px;
		height: 22px;
	}
	@media (min-width: 1024px) {
		.so-header__search {
			margin-inline-start: 0;
		}
	}

	/* The menu button, below desktop: a labelled 44 px control with a hairline edge, so it reads as a button and not
	   as decoration. The summary's marker is replaced by the icon. */
	.so-header__menu {
		display: none;
		flex: none;
	}
	.so-header__toggle {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-height: 44px;
		padding-inline: var(--so-space-sm);
		border: 1px solid var(--so-header-line);
		border-radius: var(--so-radius-button);
		color: inherit;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: 1;
		cursor: pointer;
		list-style: none;
	}
	.so-header__toggle::-webkit-details-marker {
		display: none;
	}
	:where(.so-header__menu[open]) .so-header__toggle {
		background: color-mix(in srgb, currentColor 7%, transparent);
	}
	.so-header__toggle-icon {
		width: 22px;
		height: 22px;
	}
	.so-header__icon-close {
		display: none;
	}
	:where(.so-header__menu[open]) .so-header__icon-open {
		display: none;
	}
	:where(.so-header__menu[open]) .so-header__icon-close {
		display: block;
	}

	/* The navigation, on desktop: the links, then the action, at the end of the bar. */
	.so-header__nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		align-items: center;
		min-width: 0;
		gap: var(--so-space-md);
	}
	.so-header__list {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--so-space-2xs);
	}
	.so-header__item {
		position: relative;
		display: flex;
		align-items: center;
	}
	/* Each link: the ink at the button weight, brand-blue under the pointer, and the current page's link in brand-blue
	   with a 2 px underline in place of any fill. Literal labels, a whole 44 px target. */
	:where(.so-header__item) > :global(.so-header__link) {
		display: block;
		padding-block: 0.75em;
		padding-inline: var(--so-space-sm);
		color: inherit;
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		line-height: 1.3;
		letter-spacing: var(--so-text-button-tracking);
		text-decoration: none;
		text-underline-offset: 0.45em;
		text-decoration-thickness: 2px;
		text-decoration-color: transparent;
	}
	:where(.so-header__item) > :global(.so-header__link):where([aria-current='page']),
	:where(.so-header__item--current) > :global(.so-header__link) {
		color: var(--so-color-brand);
		text-decoration-line: underline;
		text-decoration-color: currentColor;
	}
	:where(.so-header--surface-inverse .so-header__item) > :global(.so-header__link):where([aria-current='page']),
	:where(.so-header--surface-inverse .so-header__item--current) > :global(.so-header__link) {
		color: var(--so-color-on-inverse);
	}

	/* A link with others under it: the link, then a button that shows them in a panel hanging below it. */
	:where(.so-header__group) > :global(.so-header__link) {
		padding-inline-end: var(--so-space-xs);
	}
	.so-header__sub-toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: var(--so-header-sub-toggle);
		height: var(--so-header-sub-toggle);
		padding: 0;
		border: 0;
		border-radius: var(--so-radius-sm);
		background: transparent;
		color: var(--so-color-muted);
		cursor: pointer;
	}
	:where(.so-header--surface-inverse) .so-header__sub-toggle {
		color: inherit;
	}
	.so-header__sub-toggle:where([hidden]) {
		display: none;
	}
	.so-header__sub-toggle:where([aria-expanded='true']) {
		background: color-mix(in srgb, currentColor 8%, transparent);
		color: inherit;
	}
	.so-header__sub-icon {
		width: 18px;
		height: 18px;
	}
	:where(.so-header__sub-toggle[aria-expanded='true']) .so-header__sub-icon {
		transform: rotate(180deg);
	}
	/* The one raised surface: a compact panel with the popover shadow, 8 px below the bar. */
	.so-header__sub {
		position: absolute;
		inset-block-start: calc(100% + var(--so-space-xs));
		inset-inline-start: 0;
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 15rem;
		max-width: min(20rem, calc(100vw - 2 * var(--so-container-gutter)));
		max-height: min(70vh, 480px);
		overflow-y: auto;
		padding: var(--so-space-xs);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
	}
	/* On the dark header a black shadow vanishes: the panel steps one tone lighter, with a ring. */
	:where(.so-header--surface-inverse) .so-header__sub {
		border-color: transparent;
		background: color-mix(in srgb, var(--so-color-inverse) 94%, var(--so-color-on-inverse));
		color: var(--so-color-on-inverse);
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--so-color-on-inverse) 14%, transparent);
	}
	/* The last link's panel opens back from the row's end edge, so it stays inside the window. */
	:where(.so-header__group:last-child) > .so-header__sub {
		inset-inline-start: auto;
		inset-inline-end: 0;
	}
	.so-header__sub:where([hidden]) {
		display: none;
	}
	:where(.so-header__sub) > :where(.so-header__item) > :global(.so-header__link) {
		width: 100%;
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-sm);
		border-radius: var(--so-radius-sm);
		overflow-wrap: anywhere;
		text-decoration: none;
	}
	/* Before the script, a submenu shows under the pointer or focus, where it can only be reached that way. */
	:where(.so-header--plain) .so-header__sub {
		display: none;
	}
	/* design-lint-allow hover-guard selector-weight: without scripts, hover is how a finger opens a submenu too, and the
	   group's class outweighs the submenu's own display at every size */
	:where(.so-header--plain) .so-header__group:where(:hover, :focus-within) > .so-header__sub {
		display: flex;
	}

	.so-header__cta {
		align-self: center;
	}

	/* The current page's link and any hover share the one tone shift: hover is a colour, never a fill on a bar link.
	   Submenu rows take a faint fill so the panel's rows read as rows. */
	@media (hover: hover) {
		:where(.so-header__item) > :global(.so-header__link):where([href]:hover) {
			color: var(--so-color-brand);
		}
		:where(.so-header--surface-inverse .so-header__item) > :global(.so-header__link):where([href]:hover) {
			color: var(--so-color-accent);
		}
		:where(.so-header__sub) > :where(.so-header__item) > :global(.so-header__link):where([href]:hover) {
			background: color-mix(in srgb, currentColor 7%, transparent);
		}
		.so-header__sub-toggle:where(:hover),
		.so-header__search:where(:hover),
		.so-header__toggle:where(:hover) {
			background: color-mix(in srgb, currentColor 7%, transparent);
			color: inherit;
		}
		:where(.so-header__notice-inner) :global(.so-header__notice-link):where(:hover) {
			text-decoration-thickness: max(2px, 0.125em);
		}
	}

	/* Under a finger every control in the bar clears 44 px. */
	@media (pointer: coarse) {
		.so-header {
			--so-header-sub-toggle: 44px;
		}
	}

	@media (prefers-reduced-motion: no-preference) {
		.so-header__sub {
			transition:
				opacity 150ms cubic-bezier(0.4, 0, 1, 1),
				translate 150ms cubic-bezier(0.4, 0, 1, 1),
				display 150ms allow-discrete;
		}
		.so-header__sub:where(:not([hidden])) {
			transition-duration: 200ms;
			transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
		}
		.so-header__sub:where([hidden]) {
			opacity: 0;
			translate: 0 -4px;
		}
		@starting-style {
			.so-header__sub:where(:not([hidden])) {
				opacity: 0;
				translate: 0 -4px;
			}
		}
		:where(.so-header__item) > :global(.so-header__link) {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.so-header__search,
		.so-header__toggle,
		.so-header__sub-toggle {
			transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.so-header__sub-icon {
			transition: transform 150ms cubic-bezier(0.4, 0, 1, 1);
		}
	}

	/*
	 * Below desktop the links fold into the menu: an opaque panel hanging from the bar, full width, each link a ruled
	 * 48 px row from the page's edge, a submenu open in place under its link, and the action at the foot, full width.
	 * Taller than the space under the bar, it scrolls on its own. It takes the header's own ground.
	 */
	@media (max-width: 1023.98px) {
		.so-header__menu {
			display: block;
		}
		.so-header__nav {
			position: absolute;
			inset-block-start: 100%;
			inset-inline: 0;
			display: none;
			flex-direction: column;
			flex-wrap: nowrap;
			justify-content: flex-start;
			align-items: stretch;
			gap: var(--so-space-lg);
			max-height: calc(100vh - 100% + var(--so-header-notice, 0px));
			max-height: calc(100dvh - 100% + var(--so-header-notice, 0px));
			overflow-y: auto;
			padding-block: 0 var(--so-space-lg);
			padding-inline: var(--so-container-gutter);
			border-block-end: 1px solid var(--so-header-line);
			background: var(--so-header-bg);
			box-shadow: var(--so-shadow-md);
		}
		:where(.so-header--surface-inverse) .so-header__nav {
			box-shadow: none;
		}
		:where(.so-header__menu[open]) ~ .so-header__nav {
			display: flex;
		}
		.so-header__list {
			flex-direction: column;
			align-items: stretch;
			gap: 0;
		}
		.so-header__item {
			display: block;
		}
		:where(.so-header__list) > .so-header__item {
			border-block-end: 1px solid var(--so-header-line);
		}
		:where(.so-header__item) > :global(.so-header__link) {
			display: flex;
			align-items: center;
			min-height: 48px;
			padding-block: var(--so-space-xs);
			padding-inline: 0;
			font-size: var(--so-text-body-size);
			text-underline-offset: 0.3em;
		}
		.so-header__group {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
		}
		/* Its own width first, then the spare room: a basis of nothing would sit beside the submenu's full-width row. */
		:where(.so-header__group) > :global(.so-header__link) {
			flex: 1 0 auto;
			min-width: 0;
		}
		.so-header__sub-toggle {
			width: 48px;
			height: 48px;
			margin-inline-end: calc(-1 * var(--so-space-sm));
		}
		/* A submenu lies open in the menu, under its link, indented, its rows ruled like the others. */
		.so-header__sub {
			position: static;
			flex-basis: 100%;
			min-width: 0;
			max-width: none;
			max-height: none;
			overflow: visible;
			margin: 0;
			padding: 0;
			padding-inline-start: var(--so-space-md);
			border: 0;
			border-radius: 0;
			background: transparent;
			color: inherit;
			box-shadow: none;
			transition: none;
		}
		:where(.so-header__sub) > .so-header__item {
			border-block-start: 1px solid var(--so-header-line);
		}
		:where(.so-header__sub) > :where(.so-header__item) > :global(.so-header__link) {
			display: flex;
			align-items: center;
			min-height: 44px;
			padding-block: var(--so-space-xs);
			padding-inline: 0;
			border-radius: 0;
			color: var(--so-color-muted);
			font-size: var(--so-text-body-size);
			font-weight: var(--so-text-small-weight);
		}
		:where(.so-header--surface-inverse .so-header__sub) > :where(.so-header__item) > :global(.so-header__link) {
			color: inherit;
		}
		.so-header__cta {
			align-self: stretch;
			justify-content: center;
			min-height: 48px;
		}
		/* Before the script, every submenu lies open in the menu. */
		:where(.so-header--plain) .so-header__sub {
			display: flex;
		}
		:where(.so-header--plain) .so-header__sub-toggle {
			display: none;
		}
	}

	@media (forced-colors: active) {
		:where(.so-header__item) > :global(.so-header__link):where([aria-current='page']) {
			text-decoration-color: LinkText;
		}
	}
</style>
