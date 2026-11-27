<script>
	/**
	 * Site header with a working, accessible mobile menu.
	 * Foundation theme code component. Props are edited in SiteOrigin Builder.
	 */
	import { onMount, tick, untrack } from 'svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import SoImage from '../runtime/Image.svelte';
	import { fill, visitorText } from '../runtime/visitor-text.js';

	let {
		siteName = 'Studio',
		logo = null,
		links = [],
		ctaLabel = '',
		ctaLink = null,
		ctaStyle = 'primary',
		sticky = true,
		surface = 'background',
		showSiteName = true,
		logoSize = 'medium',
		notice = '',
		noticeLabel = '',
		noticeLink = null,
		class: className = ''
	} = $props();

	// The names of the menu and submenu buttons and of the navigation, in the language of the page.
	const text = visitorText();
	// The item ID of the link whose submenu is open; one at a time.
	let openSub = $state(null);
	let header = $state();
	// The phone menu is a native disclosure, and its open attribute is the menu's only state: the browser opens it
	// before the site's script runs (or when it never does), and the script keeps whatever the visitor chose.
	let menu = $state();
	let toggle = $state();
	let nav = $state();
	// A link marked to show under the link above joins the submenu of the nearest top-level link before it; one
	// with none before it stays at the top level.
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
	// The visible name, when there is one to show. Beside it the logo is decorative, so the brand is announced once.
	const name = $derived(typeof siteName === 'string' ? siteName.trim() : '');
	const nameShown = $derived(!!name && (showSiteName || !logo?.src));
	// A logo shown alone names the link by its own alternative text, which matches what it visibly says.
	const logoAlt = $derived(logo?.src && !logo.decorative && typeof logo.alt === 'string' ? logo.alt.trim() : '');
	// The logo shows at one of three heights, each with its widest, so a small copy of the picture is all it needs.
	const LOGO_BOXES = { small: [26, 130], medium: [34, 160], large: [46, 220] };
	const logoBox = $derived(typeof logoSize === 'string' && Object.hasOwn(LOGO_BOXES, logoSize) ? logoSize : 'medium');
	const logoSizes = $derived.by(() => {
		const [tall, wide] = LOGO_BOXES[logoBox];
		return logo?.width > 0 && logo?.height > 0 ? `${Math.min(wide, Math.ceil((tall * logo.width) / logo.height))}px` : `${wide}px`;
	});
	// The notice above the header, on every page that shows it. Its words show it, so clearing them removes it
	// (link and all); its link follows them once it has both a label and somewhere to go.
	const noticeText = $derived(typeof notice === 'string' ? notice.trim() : '');
	const noticeLinkText = $derived(noticeText && typeof noticeLabel === 'string' && noticeLink?.href ? noticeLabel.trim() : '');
	// A notice too long for one line is set as a short paragraph, its lines starting on one edge so the eye finds each.
	const noticeLong = $derived(noticeText.length + noticeLinkText.length > 110);
	// The last word carries the dot before the link, so when the link wraps the dot ends the line like punctuation. A
	// "word" too long to hold together (a phrase in a script without spaces) is left free to break.
	const noticeWords = $derived.by(() => {
		const at = noticeText.lastIndexOf(' ');
		const last = noticeText.slice(at + 1);
		return { head: noticeText.slice(0, at + 1), last, keep: last.length <= 24 };
	});

	/**
	 * Wider than a phone, the brand, the links and the action share one row while it holds them on one line, and fold
	 * into the menu (the compact header) when it cannot. Until the script has measured the row, and wherever it never
	 * runs, an estimate from their words decides, against the content width the row has at most; a full menu beside a
	 * long name starts compact, so it never shows wrapped. The script measures the row once it starts and again
	 * whenever its width or contents change (see measureFit).
	 */
	const crowded = $derived.by(() => {
		const words = (value) => (typeof value === 'string' ? value.trim().length : 0);
		let width = (nameShown ? words(name) * 12.5 : 0) + (logo?.src ? LOGO_BOXES[logoBox][1] + 10 : 0);
		if (groups.length) width += 24 + groups.reduce((sum, { item, children }) => sum + words(item?.label) * 8.5 + (children.length ? 30 : 0), 0) + (groups.length - 1) * 24;
		if (ctaLabel && ctaLink?.href) width += 24 + 32 + words(ctaLabel) * 8.8 + 37;
		return width > 1200;
	});
	// What the row measured as, once the script has measured it: null until then.
	let fits = $state(null);
	const compact = $derived(fits === null ? crowded : !fits);

	const hasMenu = $derived(groups.length > 0 || !!(ctaLabel && ctaLink?.href));

	/** Site-relative links go through resolve() so the site works under a sub-path. */
	const href = (link) => (link?.href?.startsWith('/') && !link.href.startsWith('//') ? resolve(link.href) : link?.href);
	/** A new tab's security tokens, then what the author said about the site the link goes to, each once. */
	const relOf = (link) => [...new Set([...(link?.newTab ? ['noopener', 'noreferrer'] : []), ...(typeof link?.rel === 'string' ? link.rel.split(/\s+/) : [])].filter(Boolean))].join(' ') || undefined;
	/** A link to one of the site's documents downloads it under its own file name. */
	const download = (link) => (link?.href?.startsWith('/') && typeof link.download === 'string' && link.download ? link.download : undefined);
	const isCurrent = (link) => !!link?.href?.startsWith('/') && !link.href.includes('#') && (link.href.length > 1 && link.href.endsWith('/') ? link.href.slice(0, -1) : link.href) === current;

	function closeMenu() {
		if (menu?.open) menu.open = false;
	}

	// Arriving on another page closes any open submenu.
	$effect(() => {
		void current;
		openSub = null;
	});

	/** The element ID of the submenu under the link with this item ID: by its place in the menu, unique and safe.
	 *  A section's anchor cannot hold a colon, so it never shares an ID with one. */
	const subId = (id) => `so-sub:${groups.findIndex((g) => g.item.id === id)}`;
	const subToggle = (id) => header?.querySelector(`[aria-controls="${subId(id)}"]`);
	/** The links in a submenu that go somewhere, in their order. */
	const subLinks = (id) => [...(header?.querySelectorAll(`[id="${subId(id)}"] a[href]`) ?? [])];

	/** Down Arrow on a submenu's button opens it and moves to its first link (the disclosure navigation pattern). */
	async function onSubToggleKeydown(event, id) {
		if (event.key !== 'ArrowDown') return;
		event.preventDefault();
		openSub = id;
		await tick();
		subLinks(id)[0]?.focus();
	}

	// A submenu panel that would cross the window's end edge opens back from its link's end edge instead (leftwards,
	// or rightwards on a right-to-left page). In the phone menu a submenu opens in place, so nothing is measured.
	$effect(() => {
		const id = openSub;
		const panel = id === null ? null : header?.querySelector(`[id="${subId(id)}"]`);
		if (!panel) return;
		panel.classList.remove('so-header__sub--end');
		const style = getComputedStyle(panel);
		if (style.position !== 'absolute') return;
		const box = panel.getBoundingClientRect();
		const width = header.ownerDocument.documentElement.clientWidth;
		if (style.direction === 'rtl' ? box.left < 0 : box.right > width) panel.classList.add('so-header__sub--end');
	});

	/** Choosing a link closes the menus, including links to the current page or an anchor on it. */
	function chose() {
		closeMenu();
		openSub = null;
	}

	/**
	 * Publishes how far down the window the header reaches while it stays at the top (0 when it scrolls away, is
	 * hidden or stays at the bottom) as --so-header-offset on the page root. The theme's [id] scroll margin adds
	 * to it, so jump links land below it. The computed style also counts a position set as a style: a sticky
	 * header stays in view at its top inset (only when it has one), a fixed one where it is, and either covers
	 * the top of the window when it sits nearer the top edge than the bottom.
	 *
	 * First it measures the notice above the brand row as --so-header-notice on the header: a sticky header is
	 * pinned that far above the window's top edge, so the notice scrolls away with the page however long it is,
	 * and the brand row, the menu button and the menu stay on screen.
	 */
	function publishOffset(el) {
		// Down to the notice's bottom edge, so the header's own padding and border above it scroll away too.
		const notice = el.querySelector('.so-header__notice');
		const noticeHeight = notice ? notice.getBoundingClientRect().bottom - el.getBoundingClientRect().top + 'px' : '';
		if (el.style.getPropertyValue('--so-header-notice') !== noticeHeight) {
			if (noticeHeight) el.style.setProperty('--so-header-notice', noticeHeight);
			else el.style.removeProperty('--so-header-notice');
		}
		const root = el.ownerDocument.documentElement;
		const style = getComputedStyle(el);
		const box = el.getBoundingClientRect();
		const top = parseFloat(style.top);
		const pinned = style.position === 'sticky' && Number.isFinite(top) ? top : style.position === 'fixed' ? box.top : NaN;
		const bottom = pinned + box.height;
		const reach = box.height > 0 && pinned < el.ownerDocument.defaultView.innerHeight - bottom ? Math.max(bottom, 0) : 0;
		const value = Math.ceil(reach) + 'px';
		if (root.style.getPropertyValue('--so-header-offset') !== value) root.style.setProperty('--so-header-offset', value);
	}

	// The height changes when the brand or the links wrap, at a breakpoint, and when the fonts load; an inset in
	// window units changes with the window. The sticky setting changes the position without the size, which the
	// observer would miss.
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
	 * Measures whether the row holds the brand, the links and the action on one line at the width it has. For a
	 * moment within one task (nothing is painted, and focus stays where it is) the header lays the row out
	 * as wide as its contents on one line, outside the compact header; the row's own width does not depend on its
	 * contents, so the answer does not depend on which arrangement shows, and the two never take turns. A phone
	 * always has the compact header, by the phone query.
	 */
	function measureFit(el) {
		const row = el.querySelector(':scope > .so-header__inner');
		const win = el.ownerDocument.defaultView;
		if (!row || win.matchMedia('(max-width: 767.98px)').matches) return;
		const available = row.getBoundingClientRect().width;
		const wasCompact = el.classList.contains('so-header--compact');
		el.classList.remove('so-header--compact');
		el.classList.add('so-header--measure');
		const needed = row.getBoundingClientRect().width;
		el.classList.remove('so-header--measure');
		if (wasCompact) el.classList.add('so-header--compact');
		const next = needed <= available - 1;
		// A change that would hide the control with focus waits, and so does one that would fold away the open menu:
		// checked again once the menu closes or focus moves on.
		const active = el.ownerDocument.activeElement;
		if (next !== !compact && (compact ? menu?.open || active === toggle : !!active && !!nav?.contains(active))) return;
		if (fits !== next) fits = next;
	}

	// Measured as the script starts, then (a frame later, once) whenever the row changes width, the brand changes
	// size (a logo loading), the row's contents change (an edited label, the colour scheme switch joining it), the
	// fonts load, the window crosses a width where the row's gaps change, or the menu or focus moves on.
	$effect(() => {
		const el = header;
		if (!el) return;
		const row = el.querySelector(':scope > .so-header__inner');
		if (!row) return;
		const doc = el.ownerDocument;
		const win = doc.defaultView;
		let frame = 0;
		const later = () => {
			win.cancelAnimationFrame(frame);
			frame = win.requestAnimationFrame(() => measureFit(el));
		};
		// Not a dependency of the effect: the arrangement it settles on is what it reads.
		untrack(() => measureFit(el));
		const resized = new ResizeObserver(later);
		resized.observe(row);
		const brand = row.querySelector('.so-header__brand');
		if (brand) resized.observe(brand);
		const changed = new MutationObserver(later);
		changed.observe(row, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['src', 'hidden'] });
		doc.fonts?.addEventListener?.('loadingdone', later);
		menu?.addEventListener('toggle', later);
		el.addEventListener('focusout', later);
		const widths = ['(max-width: 767.98px)', '(max-width: 1023.98px)'].map((query) => win.matchMedia(query));
		for (const query of widths) query.addEventListener('change', later);
		return () => {
			menu?.removeEventListener('toggle', later);
			el.removeEventListener('focusout', later);
			for (const query of widths) query.removeEventListener('change', later);
			resized.disconnect();
			changed.disconnect();
			doc.fonts?.removeEventListener?.('loadingdone', later);
			win.cancelAnimationFrame(frame);
		};
	});

	/**
	 * A visitor who opens a link to an anchor is scrolled there by the browser before the height above is
	 * published, so a tall header can cover the target. Once that scroll (smooth by default) has come to rest, and
	 * again once the fonts have loaded (they can make the header taller), reveals the target if the header covers
	 * it, until the visitor moves on. Returns a function that stops it.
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

	// Only on arriving at the site with an anchor in a fresh visit: a reload, a history visit or a reopened tab
	// (whose position SvelteKit has restored) keeps that position, and a header shown again later in the visit
	// leaves the page where it is.
	let stopReveal;
	afterNavigate(({ type }) => {
		// Arriving on another page folds the menu away; the page the visit starts on keeps it as the visitor left it.
		if (type !== 'enter') closeMenu();
		stopReveal?.();
		stopReveal = undefined;
		const win = header?.ownerDocument.defaultView;
		if (type !== 'enter' || !win || win.location.hash.length < 2) return;
		if (win.performance.getEntriesByType?.('navigation')[0]?.type !== 'navigate' || win.history.scrollRestoration === 'manual') return;
		stopReveal = revealBookmark(header);
	});
	// Leaving the page, the outgoing one stays put until the next one renders.
	beforeNavigate(() => {
		stopReveal?.();
		stopReveal = undefined;
	});
	onMount(() => () => stopReveal?.());
	// A menu opened before the script started, which focus has since left for the page, folds away as it starts.
	onMount(() => {
		const active = header?.ownerDocument.activeElement;
		if (active && active !== header.ownerDocument.body && !header.contains(active)) closeMenu();
	});

	// Up and Down Arrow, Home and End move through an open submenu's links. Escape closes an open submenu first, back
	// to its toggle, and then the phone menu, back to its button. Focus goes back only from inside the header (or from
	// nowhere), never from the page.
	function onKeydown(event) {
		const active = header?.ownerDocument.activeElement;
		if (openSub !== null && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
			const links = subLinks(openSub);
			const at = links.indexOf(active);
			if (at === -1) return;
			event.preventDefault();
			const step = event.key === 'ArrowDown' ? 1 : -1;
			const next = event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1 : Math.min(Math.max(at + step, 0), links.length - 1);
			links[next]?.focus();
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

	// A press outside the open submenu's link and list closes it; one outside the header closes the phone menu.
	function onPointerdown(event) {
		if (openSub !== null && !subToggle(openSub)?.closest('li')?.contains(event.target)) openSub = null;
		if (menu?.open && header && !header.contains(event.target)) closeMenu();
	}

	// Focus that leaves the header (Tab past the last link, Shift+Tab past the brand) folds the menu away and stays
	// on the control it reached. Moving between the button and the links keeps it open.
	function onFocusin(event) {
		if (menu?.open && header && !header.contains(event.target)) closeMenu();
	}

	// Focus moving to something outside a submenu's link and list closes it. Focus going nowhere (a press on the
	// page, another window) is left to the press.
	function onGroupFocusout(event, id) {
		if (openSub === id && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) openSub = null;
	}
</script>

<svelte:window onkeydown={onKeydown} onpointerdown={onPointerdown} onfocusin={onFocusin} />

<header class={['so-header', `so-header--${surface}`, sticky && 'so-header--sticky', compact && 'so-header--compact', className]} bind:this={header}>
	{#if noticeText}
		<div class="so-header__notice">
			<div class="so-header__notice-inner">
				<p class={['so-header__notice-text', noticeLong && 'so-header__notice-text--long']}>
					<span>{noticeWords.head}<span class={noticeWords.keep ? 'so-header__notice-last' : undefined}
							>{noticeWords.last}{#if noticeLinkText}<span class="so-header__notice-dot" aria-hidden="true">·</span>{/if}</span
						></span
					>{#if noticeLinkText}<wbr /><a
							href={href(noticeLink)}
							target={noticeLink.newTab ? '_blank' : undefined}
							rel={relOf(noticeLink)}
							onclick={chose}
							><span class="so-header__notice-link"
								><span>{noticeLinkText}</span>&#8288;<svg class="so-header__notice-arrow" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"
									><path d="M3 8h10M9 4l4 4-4 4" /></svg
								></span
							></a
						>{/if}
				</p>
			</div>
		</div>
	{/if}
	<div class="so-header__inner">
		<!-- Without the visible name, the link is still named for screen readers. -->
		<!-- The logo and the name are one lockup, the mark level with the name's first line. -->
		<a class={['so-header__brand', `so-header__brand--${logoBox}`, logo?.src && nameShown && 'so-header__brand--lockup']} href={resolve('/')} aria-label={nameShown || logoAlt ? undefined : name || text().home}>
			{#if logo?.src}
				<SoImage image={nameShown ? { ...logo, decorative: true } : logo} class={`so-header__logo so-header__logo--${logoBox}`} sizes={logoSizes} eager />
			{/if}
			{#if nameShown}
				<span>{name}</span>
			{/if}
		</a>

		<!-- Only a header with links or an action has a menu: a phone menu button that opens nothing is left out.
		     The browser announces whether the menu is expanded, so the button's name stays the same either way. Opening
		     or closing it folds any open submenu away. -->
		{#if hasMenu}
		<details class="so-header__menu" bind:this={menu} ontoggle={() => (openSub = null)}>
			<summary bind:this={toggle} class="so-header__toggle" aria-controls="so-site-nav">
				<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
					<path class="so-header__icon-open" d="M4 7h16M4 12h16M4 17h16" />
					<path class="so-header__icon-close" d="M6 6l12 12M18 6L6 18" />
				</svg>
				<span class="so-visually-hidden">{text().menu}</span>
			</summary>
		</details>

		<!-- A link with others under it keeps going to its own page; the button beside it shows and hides them. -->
		<nav id="so-site-nav" class="so-header__nav" aria-label={text().mainNav} bind:this={nav}>
			<ul class="so-header__list">
				{#each groups as { item, children } (item.id)}
					{#if children.length}
						<li class={['so-header__group', (isCurrent(item.link) || children.some((c) => isCurrent(c.link))) && 'so-header__group--current']} onfocusout={(e) => onGroupFocusout(e, item.id)}>
							{@render menuLink(item)}
							<button
								type="button"
								class="so-header__sub-toggle"
								aria-expanded={openSub === item.id}
								aria-controls={subId(item.id)}
								onclick={() => (openSub = openSub === item.id ? null : item.id)}
								onkeydown={(e) => onSubToggleKeydown(e, item.id)}
							>
								<span class="so-visually-hidden">{fill(text().submenu, { link: item.label })}</span>
								<svg viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
									<path d="M4 6l4 4 4-4" />
								</svg>
							</button>
							<ul id={subId(item.id)} class="so-header__sub" hidden={openSub !== item.id} inert={openSub !== item.id}>
								{#each children as child (child.id)}
									<li>{@render menuLink(child)}</li>
								{/each}
							</ul>
						</li>
					{:else}
						<li class={isCurrent(item.link) ? 'so-header__item--current' : undefined}>{@render menuLink(item)}</li>
					{/if}
				{/each}
			</ul>
			{#if ctaLabel && ctaLink?.href}
				<a
					class={['so-btn', ctaStyle === 'secondary' ? 'so-btn--secondary' : 'so-btn--primary', 'so-header__cta']}
					href={href(ctaLink)}
					download={download(ctaLink)}
					target={ctaLink.newTab ? '_blank' : undefined}
					rel={relOf(ctaLink)}
					onclick={chose}>{ctaLabel}</a
				>
			{/if}
		</nav>
		{/if}
	</div>
</header>

<!-- A link with nowhere to go yet shows its words as a placeholder (an <a> without href): it neither jumps to the top
     of the page nor closes the menu, and a submenu under it still opens from its button. -->
{#snippet menuLink(item)}
	<a
		href={href(item.link)}
		download={download(item.link)}
		target={item.link?.newTab ? '_blank' : undefined}
		rel={relOf(item.link)}
		aria-current={isCurrent(item.link) ? 'page' : undefined}
		onclick={href(item.link) ? chose : undefined}><span class="so-header__label" data-label={item.label}><span>{item.label}</span></span></a
	>
{/snippet}

<style>
	.so-header {
		/* The submenu button: small beside a link under a mouse, a whole 44 px target under a finger. */
		--so-header-sub-toggle: 28px;
		/* A bar link's inline padding: the room each pill takes beside its words, narrower on a tablet's shorter row. */
		--so-header-link-x: var(--so-space-sm);
		position: relative;
		z-index: 50;
		background: var(--so-color-background);
		/* Everything inside takes its colour from here, so one colour change reaches the whole header. */
		color: var(--so-color-text);
		border-bottom: 1px solid color-mix(in srgb, var(--so-color-border) 70%, transparent);
	}
	.so-header--sticky {
		position: sticky;
		/* Pinned by the brand row: a notice above it scrolls away with the page (publishOffset measures it). */
		top: calc(-1 * var(--so-header-notice, 0px));
	}
	/* The phone menu takes the header's own background and text colour (see the phone rules), so a colour set on
	   the header reaches the menu too. A submenu's panel, which hangs over the page on wider screens, takes the
	   header's surface. */
	.so-header--surface,
	.so-header--surface .so-header__sub {
		background: var(--so-color-surface);
	}
	.so-header--subtle,
	.so-header--subtle .so-header__sub {
		background: var(--so-color-surface-alt);
	}
	.so-header--inverse,
	.so-header--inverse .so-header__sub {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.so-header--inverse,
	.so-header--inverse .so-header__nav,
	.so-header--inverse .so-header__sub {
		border-color: transparent;
	}
	/* The notice spans the header's full width above the brand row. On a phone its words wrap and push the row
	   (and the menu that hangs from the header's bottom edge) down, so it never covers the menu button, and it
	   scrolls away with the page while the brand row stays (see .so-header--sticky). Its brand colour is painted
	   over the page colour over white, as the theme's contrast check measures Text on brand on Brand, whatever
	   the header's own background. */
	.so-header__notice {
		background: linear-gradient(var(--so-color-brand), var(--so-color-brand)), linear-gradient(var(--so-color-background), var(--so-color-background)) #fff;
		color: var(--so-color-on-brand);
	}
	.so-header__notice-inner {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin: 0 auto;
		padding: 12px var(--so-container-gutter);
	}
	/* PageSugar's announcement bar: one sentence, then a dot and the link with its arrow, centred on the band and
	   balanced when it wraps. A notice too long for one line is a short paragraph instead, its lines starting on one
	   edge, held to 32em and centred as a block, with the link on a line of its own. */
	.so-header__notice-text {
		margin-inline: auto;
		overflow-wrap: anywhere;
		font-size: 0.9rem;
		font-weight: 500;
		line-height: 1.4;
		text-align: center;
		text-wrap: balance;
	}
	.so-header__notice-text--long {
		max-width: 32em;
		text-align: start;
		text-wrap: pretty;
	}
	.so-header__notice-text:lang(ja) {
		word-break: auto-phrase;
	}
	.so-header__notice-last {
		white-space: nowrap;
	}
	/* The link's own inline padding (for its focus ring) makes up the space after the dot. */
	.so-header__notice-dot {
		margin-inline: 0.5em calc(0.5em - 12px);
	}
	/* The link, in the band's ink at the title weight with an arrow that leans forward under the pointer, needs no
	   resting underline: the underline comes with the hover. It keeps its line's height, and the band's padding
	   holds a 44 px target. The arrow is joined to the last word, so it never starts a line alone. */
	.so-header__notice a {
		padding: 14px 12px;
		margin-inline-end: -12px;
		color: inherit;
		font-weight: 600;
		text-decoration: none;
		text-underline-offset: 0.22em;
	}
	.so-header__notice a:hover .so-header__notice-link > span {
		text-decoration: underline;
	}
	.so-header__notice-arrow {
		display: inline-block;
		width: 0.875rem;
		height: 0.875rem;
		margin-inline-start: 0.25rem;
		vertical-align: -0.125em;
	}
	.so-header__notice-arrow:dir(rtl) {
		scale: -1 1;
	}
	@media (prefers-reduced-motion: no-preference) {
		.so-header__notice-arrow {
			transition: translate 150ms cubic-bezier(0.2, 0, 0, 1);
		}
		.so-header__notice a:hover .so-header__notice-arrow {
			translate: 2px 0;
		}
		.so-header__notice a:hover .so-header__notice-arrow:dir(rtl) {
			translate: -2px 0;
		}
	}
	/* Long, or on a phone, the link takes a row of its own under the words, 44 px tall, and the dot goes. */
	.so-header__notice-text--long .so-header__notice-dot {
		display: none;
	}
	.so-header__notice-text--long a {
		display: flex;
		width: fit-content;
		align-items: center;
		min-height: 44px;
		margin-block-end: -12px;
		margin-inline-start: -12px;
		padding-block: 0;
	}
	/* The theme's focus colour can match the band (or nearly): the outline takes the band's text colour instead. */
	/* The link's box reaches the band's edges, so its ring is drawn round its words and arrow instead, and stays on the
	   band. */
	.so-header__notice a:focus-visible {
		outline: none;
	}
	.so-header__notice a:focus-visible > .so-header__notice-link {
		outline: 2px solid currentColor;
		outline-offset: 3px;
		border-radius: 2px;
	}

	.so-header__inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-lg);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		min-height: 72px;
		margin-inline: auto;
		/* Air above and below a brand that wraps past the row's height; a one-line row is the 72 px it was. */
		padding-block: var(--so-space-sm);
		padding-inline: var(--so-container-gutter);
	}
	.so-header__brand {
		/* The logo's height at its size; the gap between it and the name is about a third of it (brand-lockup-01). */
		--so-header-mark: 34px;
		display: inline-flex;
		align-items: center;
		gap: 12px;
		min-width: 0;
		/* A whole 44 px target however short the name, inside the 72 px row. */
		min-height: 44px;
		overflow-wrap: anywhere;
		color: inherit;
		font-family: var(--so-font-display);
		font-size: 1.35rem;
		font-weight: 520;
		line-height: 1.2;
		/* A heading's tracking, which the theme resets for right-to-left and East Asian scripts. */
		letter-spacing: var(--so-text-h2-tracking);
		text-decoration: none;
	}
	.so-header__brand--small {
		--so-header-mark: 26px;
		gap: 8px;
	}
	.so-header__brand--large {
		--so-header-mark: 46px;
		gap: 16px;
	}
	/* With a logo and the name, one line of the name is padded to the logo's height, so the two centre on each other
	   and the logo stays level with the first line when a long name wraps. The link's own padding makes up the 44 px
	   target a small logo leaves. */
	.so-header__brand--lockup {
		align-items: flex-start;
		min-height: 0;
		padding-block: max(0px, calc((44px - var(--so-header-mark)) / 2));
	}
	.so-header__brand--lockup > span {
		padding-block: max(0px, calc((var(--so-header-mark) - 1.2em) / 2));
	}
	/* Under the pointer the name softens a step, the logo as it is; pressed, the lockup gives a little. */
	.so-header__brand > span {
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.so-header__brand:hover > span {
		color: color-mix(in srgb, currentColor 72%, transparent);
	}
	@media (prefers-reduced-motion: no-preference) {
		.so-header__brand {
			transition: scale 80ms cubic-bezier(0.2, 0, 0, 1);
		}
		.so-header__brand:active {
			scale: 0.98;
		}
	}
	/* A name in Chinese, Japanese or Korean breaks between phrases, never inside a word. */
	.so-header__brand > span:is(:lang(zh), :lang(ja), :lang(ko)) {
		line-break: strict;
		word-break: keep-all;
	}
	.so-header__brand > span:lang(ja) {
		word-break: auto-phrase;
	}
	/* On a narrow phone a logo shrinks, letterboxed, to leave the menu and the switch their room: only once the name
	   beside it has wrapped as far as it can (it gives up its room first), so a logo that fits keeps its size. */
	.so-header__brand > :global(span) {
		flex-shrink: 1000;
	}
	.so-header__brand :global(.so-header__logo) {
		width: auto;
		min-width: 0;
		max-width: 160px;
		height: 34px;
		object-fit: contain;
	}
	.so-header__brand :global(.so-header__logo--small) {
		max-width: 130px;
		height: 26px;
	}
	.so-header__brand :global(.so-header__logo--large) {
		max-width: 220px;
		height: 46px;
	}
	/* The menu button keeps its whole 44 × 44 target beside the brand, however long the name: the brand wraps instead.
	   Pulled out by its own padding, so the icon ends on the page's edge. */
	.so-header__menu {
		display: none;
		flex: none;
		margin-inline-end: -10px;
	}
	.so-header__toggle {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: var(--so-radius-sm);
		color: inherit;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.so-header__toggle:hover,
	.so-header__menu[open] .so-header__toggle {
		background: color-mix(in srgb, currentColor 6%, transparent);
	}
	.so-header__toggle svg {
		width: 24px;
		height: 24px;
	}
	.so-header__icon-close,
	.so-header__menu[open] .so-header__icon-open {
		display: none;
	}
	.so-header__menu[open] .so-header__icon-close {
		display: inline;
	}
	/* The links stand the full height of the row, so the mark under the current one sits on the header's hairline. */
	.so-header__nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: flex-end;
		align-items: stretch;
		align-self: stretch;
		min-width: 0;
		/* With the links' own padding, the action sits a step further from the last link's words than they are apart. */
		gap: var(--so-space-sm);
	}
	/* The pills' padding takes no room of its own at the list's ends: the first link's words keep the row's gap from
	   the brand, and without an action after them the last link's words end on the page's edge. */
	.so-header__list {
		display: flex;
		flex-wrap: wrap;
		align-items: stretch;
		gap: 2px;
		margin-inline-start: calc(-1 * var(--so-header-link-x));
	}
	.so-header__list:last-child {
		margin-inline-end: calc(-1 * var(--so-header-link-x));
	}
	.so-header__list > li {
		position: relative;
		display: flex;
		align-items: center;
	}
	/* A tablet's row is short: the words sit as far apart as they did without pills, and the brand a step closer. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.so-header {
			--so-header-link-x: var(--so-space-xs);
		}
		.so-header__inner {
			gap: var(--so-space-md);
		}
		.so-header__nav {
			gap: var(--so-space-xs);
		}
		.so-header__list {
			gap: 0;
		}
	}
	/* Each link is a quiet pill: muted at rest, the header's ink and a faint fill on hover. The fill shows where the
	   click lands without drawing a line under a navigation label. */
	.so-header__nav ul a {
		display: block;
		padding: var(--so-space-xs) var(--so-header-link-x);
		border-radius: var(--so-radius-sm);
		color: color-mix(in srgb, currentColor 72%, transparent);
		font-size: 0.95rem;
		font-weight: 500;
		line-height: 1.35;
		text-decoration: none;
		transition:
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.so-header__nav ul a[href]:hover {
		background: color-mix(in srgb, currentColor 6%, transparent);
		color: inherit;
	}
	/* The current page, or the section holding it, is set in the ink at the title weight. Every label reserves its
	   heavier width (an invisible copy at that weight sharing its cell), so marking another page never moves the
	   links after it. */
	.so-header__nav ul a[aria-current='page'],
	.so-header__nav .so-header__group--current > a {
		color: inherit;
		font-weight: 600;
	}
	.so-header__label {
		display: grid;
		justify-items: start;
		min-width: 0;
	}
	.so-header__label > span,
	.so-header__label::before {
		grid-area: 1 / 1;
	}
	.so-header__label::before {
		content: attr(data-label);
		height: 0;
		overflow: hidden;
		visibility: hidden;
		font-weight: 600;
	}
	/* The current page (or the section holding it) is a 2 px rule standing on the header's bottom hairline, under the
	   link's words. A border, so forced colours keep it. */
	.so-header__item--current::after,
	.so-header__group--current::after {
		content: '';
		position: absolute;
		inset-inline: var(--so-header-link-x);
		bottom: -1px;
		border-bottom: 2px solid var(--so-surface-ink, var(--so-color-brand));
	}
	/* Under a section's link, it ends where the words do, before the submenu button. */
	.so-header__group--current::after {
		inset-inline-end: calc(var(--so-header-sub-toggle) + 4px);
	}
	/* A link with others under it: the link, then a button that shows them in a panel hanging below it. */
	.so-header__group {
		gap: 0;
	}
	.so-header__list > .so-header__group > a {
		padding-inline-end: 4px;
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
		color: color-mix(in srgb, currentColor 72%, transparent);
		cursor: pointer;
		transition:
			color 150ms cubic-bezier(0.2, 0, 0, 1),
			background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.so-header__sub-toggle:hover,
	.so-header__sub-toggle[aria-expanded='true'] {
		background: color-mix(in srgb, currentColor 6%, transparent);
		color: inherit;
	}
	/* Pressed, a step deeper and quicker, over the hover and the open state alike. */
	.so-header__nav ul a[href]:active,
	.so-header__nav .so-header__sub-toggle:active,
	.so-header__menu .so-header__toggle:active {
		background: color-mix(in srgb, currentColor 11%, transparent);
		transition-duration: 80ms;
	}
	.so-header__sub-toggle svg {
		width: 16px;
		height: 16px;
		transition: transform 150ms cubic-bezier(0.4, 0, 1, 1);
	}
	.so-header__sub-toggle[aria-expanded='true'] svg {
		transform: rotate(180deg);
		transition-duration: 200ms;
		transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
	}
	/* The one raised surface: a compact panel with the popover shadow, 8 px below the header, pulled back by its own
	   padding so the rows' words start under the link's. Rows round to the panel's corner less its padding. */
	.so-header__sub {
		position: absolute;
		top: calc(100% + var(--so-space-xs));
		inset-inline-start: calc(var(--so-header-link-x) - var(--so-space-xs) - var(--so-space-sm));
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 15rem;
		max-width: min(20rem, calc(100vw - 2 * var(--so-container-gutter)));
		max-height: min(70vh, 480px);
		overflow-y: auto;
		padding: var(--so-space-xs);
		background: var(--so-color-background);
		color: var(--so-color-text);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		box-shadow: var(--so-shadow-md);
	}
	/* On the dark header a black shadow vanishes: the panel steps one tone lighter, with a ring and a top highlight. */
	.so-header--inverse .so-header__sub {
		background: color-mix(in srgb, var(--so-color-inverse) 94%, var(--so-color-on-inverse));
		color: var(--so-color-on-inverse);
		border-color: transparent;
		box-shadow:
			0 0 0 1px color-mix(in srgb, var(--so-color-on-inverse) 12%, transparent),
			inset 0 1px 0 color-mix(in srgb, var(--so-color-on-inverse) 8%, transparent);
	}
	/* The last link's panel opens back from its end edge (leftwards, or rightwards on a right-to-left page), so it
	   stays inside the window; a long one scrolls. */
	.so-header__list > .so-header__group:last-child .so-header__sub,
	.so-header__list > .so-header__group > .so-header__sub--end {
		inset-inline-start: auto;
		inset-inline-end: calc(-1 * var(--so-space-xs));
	}
	.so-header__sub[hidden] {
		display: none;
	}
	.so-header__nav .so-header__sub a {
		padding: var(--so-space-xs) var(--so-space-sm);
		border-radius: max(0px, calc(var(--so-radius-md) - var(--so-space-xs)));
		color: inherit;
		overflow-wrap: anywhere;
	}
	.so-header__nav .so-header__sub a[aria-current='page'] {
		background: color-mix(in srgb, currentColor 8%, transparent);
		font-weight: 600;
	}
	/* Opens over 200 ms from 4 px above on the enter curve, and closes faster on the exit curve. */
	@media (prefers-reduced-motion: no-preference) {
		.so-header__sub {
			transition:
				opacity 150ms cubic-bezier(0.4, 0, 1, 1),
				translate 150ms cubic-bezier(0.4, 0, 1, 1),
				display 150ms allow-discrete;
		}
		.so-header__sub:not([hidden]) {
			transition-duration: 200ms;
			transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
		}
		.so-header__sub[hidden] {
			opacity: 0;
			translate: 0 -4px;
		}
		@starting-style {
			.so-header__sub:not([hidden]) {
				opacity: 0;
				translate: 0 -4px;
			}
		}
	}
	.so-header__cta {
		align-self: center;
		min-height: 40px;
		padding: 0.55em 1.15em;
		font-size: 0.92rem;
	}
	/* Under a finger (a tablet, a touch laptop) every control in the bar clears 44 px. */
	@media (pointer: coarse) {
		.so-header {
			--so-header-sub-toggle: 44px;
		}
		.so-header__list > li > a {
			display: flex;
			align-items: center;
			min-height: 44px;
		}
		.so-header__cta {
			min-height: 44px;
		}
	}

	/* For a moment, while the script measures it (measureFit): the row as wide as everything in it needs, on one line. */
	.so-header--measure .so-header__inner {
		width: max-content;
		max-width: none;
	}
	.so-header--measure .so-header__brand,
	.so-header--measure .so-header__brand > :global(span) {
		flex-shrink: 0;
	}
	.so-header--measure .so-header__brand > :global(span),
	.so-header--measure .so-header__nav ul a,
	.so-header--measure .so-header__cta {
		white-space: nowrap;
	}
	.so-header--measure .so-header__nav,
	.so-header--measure .so-header__list {
		flex-wrap: nowrap;
	}

	/* A phone's notice starts on the page's edge, where a centred paragraph is hard to read. */
	@media (max-width: 767.98px) {
		.so-header__notice-text {
			text-align: start;
			text-wrap: pretty;
		}
		.so-header__notice-dot {
			display: none;
		}
		.so-header__notice a {
			display: flex;
			width: fit-content;
			align-items: center;
			min-height: 44px;
			margin-block-end: -12px;
			margin-inline-start: -12px;
			padding-block: 0;
		}
	}

	/* Matches the phone breakpoint used by every other component (MEDIA_QUERIES.phone). */
	@media (max-width: 767.98px) {
		.so-header__menu {
			display: block;
		}
		/* An opaque panel (navigation text over a blurred page fails contrast) hanging from the brand row, with the
		   drawer's craft: large rows the full width, the submenus open in place, and the action at the foot. Its
		   rows are pulled out by their own padding, so their words start on the brand's edge. */
		.so-header__nav {
			position: absolute;
			top: 100%;
			inset-inline: 0;
			display: none;
			flex-direction: column;
			flex-wrap: nowrap;
			justify-content: flex-start;
			align-items: stretch;
			gap: var(--so-space-lg);
			padding: var(--so-space-xs) max(0px, calc(var(--so-container-gutter) - var(--so-space-sm))) var(--so-space-lg);
			border-bottom: 1px solid var(--so-color-border);
			box-shadow: var(--so-shadow-md);
			/* The menu hangs from a sticky header, so the page cannot scroll to it. When enlarged text or a short
			   screen makes it taller than the space below the header's brand row (a notice above that row scrolls
			   away with the page), it scrolls on its own. */
			max-height: calc(100vh - 100% + var(--so-header-notice, 0px));
			max-height: calc(100dvh - 100% + var(--so-header-notice, 0px));
			overflow-y: auto;
		}
		/* The menu hangs below the brand row in the header's own background, which the row passes on, and its links
		   inherit the header's text colour: whatever colours the header has, the menu reads the same. */
		.so-header__inner,
		.so-header__nav {
			background: inherit;
		}
		.so-header__menu[open] ~ .so-header__nav {
			display: flex;
		}
		.so-header__list {
			flex-direction: column;
			align-items: stretch;
			gap: 2px;
			margin-inline: 0;
		}
		.so-header__list > li {
			display: block;
		}
		/* Top-level pages in the ink at a larger size and medium weight; the pages under them muted and regular, so
		   the two levels read apart. Each row is at least 44 px tall. */
		.so-header__list > li > a {
			display: flex;
			align-items: center;
			min-height: 44px;
			padding: var(--so-space-xs) var(--so-space-sm);
			color: inherit;
			font-size: 1.0625rem;
		}
		/* The section holding the current page, while its submenu is folded. */
		.so-header__nav .so-header__group--current > a {
			font-weight: 600;
		}
		.so-header__item--current::after,
		.so-header__group--current::after {
			display: none;
		}
		.so-header__nav ul a[aria-current='page'] {
			background: color-mix(in srgb, currentColor 8%, transparent);
			font-weight: 600;
		}
		/* A submenu opens in place, indented under its link; its button is finger-sized, at the row's end. */
		.so-header__list > .so-header__group {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
		}
		.so-header__list > .so-header__group > a {
			flex: 1;
			min-width: 0;
			padding-inline-end: var(--so-space-sm);
		}
		.so-header__sub-toggle {
			width: 44px;
			height: 44px;
		}
		.so-header__sub,
		.so-header__list > .so-header__group:last-child .so-header__sub {
			position: static;
			flex-basis: 100%;
			min-width: 0;
			max-width: none;
			max-height: none;
			overflow: visible;
			margin: 0 0 var(--so-space-xs);
			padding: 0;
			padding-inline-start: var(--so-space-sm);
			background: transparent;
			border: 0;
			border-radius: 0;
			box-shadow: none;
			/* It opens in place, pushing the rows below down: at once, so they never wait on a fade. */
			transition: none;
		}
		/* There it takes the menu's own background and text colour, like the links above it. */
		.so-header__sub,
		.so-header--surface .so-header__sub,
		.so-header--subtle .so-header__sub,
		.so-header--inverse .so-header__sub {
			background: transparent;
			color: inherit;
			box-shadow: none;
		}
		.so-header__nav .so-header__sub a {
			display: flex;
			align-items: center;
			min-height: 44px;
			padding: var(--so-space-xs) var(--so-space-sm);
			border-radius: var(--so-radius-sm);
			color: color-mix(in srgb, currentColor 72%, transparent);
			font-size: 1rem;
			font-weight: 400;
		}
		.so-header__nav .so-header__sub a[href]:hover,
		.so-header__nav .so-header__sub a[aria-current='page'] {
			color: inherit;
		}
		/* The action at the foot of the menu, the full width, as the drawer has it. */
		.so-header__cta {
			align-self: stretch;
			justify-content: center;
			min-height: 48px;
			margin-inline: var(--so-space-sm);
			font-size: 1rem;
		}
	}
	/* Wider, while the row cannot hold everything on one line (see measureFit). */

		:where(.so-header--compact) .so-header__menu {
			display: block;
		}
		/* An opaque panel (navigation text over a blurred page fails contrast) hanging from the brand row, with the
		   drawer's craft: large rows the full width, the submenus open in place, and the action at the foot. Its
		   rows are pulled out by their own padding, so their words start on the brand's edge. */
		:where(.so-header--compact) .so-header__nav {
			position: absolute;
			top: 100%;
			inset-inline: 0;
			display: none;
			flex-direction: column;
			flex-wrap: nowrap;
			justify-content: flex-start;
			align-items: stretch;
			gap: var(--so-space-lg);
			padding: var(--so-space-xs) max(0px, calc(var(--so-container-gutter) - var(--so-space-sm))) var(--so-space-lg);
			border-bottom: 1px solid var(--so-color-border);
			box-shadow: var(--so-shadow-md);
			/* The menu hangs from a sticky header, so the page cannot scroll to it. When enlarged text or a short
			   screen makes it taller than the space below the header's brand row (a notice above that row scrolls
			   away with the page), it scrolls on its own. */
			max-height: calc(100vh - 100% + var(--so-header-notice, 0px));
			max-height: calc(100dvh - 100% + var(--so-header-notice, 0px));
			overflow-y: auto;
		}
		/* The menu hangs below the brand row in the header's own background, which the row passes on, and its links
		   inherit the header's text colour: whatever colours the header has, the menu reads the same. */
		:where(.so-header--compact) .so-header__inner,
		:where(.so-header--compact) .so-header__nav {
			background: inherit;
		}
		:where(.so-header--compact) .so-header__menu[open] ~ .so-header__nav {
			display: flex;
		}
		:where(.so-header--compact) .so-header__list {
			flex-direction: column;
			align-items: stretch;
			gap: 2px;
			margin-inline: 0;
		}
		:where(.so-header--compact) .so-header__list > li {
			display: block;
		}
		/* Top-level pages in the ink at a larger size and medium weight; the pages under them muted and regular, so
		   the two levels read apart. Each row is at least 44 px tall. */
		:where(.so-header--compact) .so-header__list > li > a {
			display: flex;
			align-items: center;
			min-height: 44px;
			padding: var(--so-space-xs) var(--so-space-sm);
			color: inherit;
			font-size: 1.0625rem;
		}
		/* The section holding the current page, while its submenu is folded. */
		:where(.so-header--compact) .so-header__nav .so-header__group--current > a {
			font-weight: 600;
		}
		:where(.so-header--compact) .so-header__item--current::after,
		:where(.so-header--compact) .so-header__group--current::after {
			display: none;
		}
		:where(.so-header--compact) .so-header__nav ul a[aria-current='page'] {
			background: color-mix(in srgb, currentColor 8%, transparent);
			font-weight: 600;
		}
		/* A submenu opens in place, indented under its link; its button is finger-sized, at the row's end. */
		:where(.so-header--compact) .so-header__list > .so-header__group {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
		}
		:where(.so-header--compact) .so-header__list > .so-header__group > a {
			flex: 1;
			min-width: 0;
			padding-inline-end: var(--so-space-sm);
		}
		:where(.so-header--compact) .so-header__sub-toggle {
			width: 44px;
			height: 44px;
		}
		:where(.so-header--compact) .so-header__sub,
		:where(.so-header--compact) .so-header__list > .so-header__group:last-child .so-header__sub {
			position: static;
			flex-basis: 100%;
			min-width: 0;
			max-width: none;
			max-height: none;
			overflow: visible;
			margin: 0 0 var(--so-space-xs);
			padding: 0;
			padding-inline-start: var(--so-space-sm);
			background: transparent;
			border: 0;
			border-radius: 0;
			box-shadow: none;
			/* It opens in place, pushing the rows below down: at once, so they never wait on a fade. */
			transition: none;
		}
		/* There it takes the menu's own background and text colour, like the links above it. */
		:where(.so-header--compact) .so-header__sub,
		.so-header--surface:where(.so-header--compact) .so-header__sub,
		.so-header--subtle:where(.so-header--compact) .so-header__sub,
		.so-header--inverse:where(.so-header--compact) .so-header__sub {
			background: transparent;
			color: inherit;
			box-shadow: none;
		}
		:where(.so-header--compact) .so-header__nav .so-header__sub a {
			display: flex;
			align-items: center;
			min-height: 44px;
			padding: var(--so-space-xs) var(--so-space-sm);
			border-radius: var(--so-radius-sm);
			color: color-mix(in srgb, currentColor 72%, transparent);
			font-size: 1rem;
			font-weight: 400;
		}
		:where(.so-header--compact) .so-header__nav .so-header__sub a[href]:hover,
		:where(.so-header--compact) .so-header__nav .so-header__sub a[aria-current='page'] {
			color: inherit;
		}
		/* The action at the foot of the menu, the full width, as the drawer has it. */
		:where(.so-header--compact) .so-header__cta {
			align-self: stretch;
			justify-content: center;
			min-height: 48px;
			margin-inline: var(--so-space-sm);
			font-size: 1rem;
		}

</style>
