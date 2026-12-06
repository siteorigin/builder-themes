# Site shell

## Where it goes

Use the shell once, in your root `+layout.svelte`, so every page shares the same skip link, header, main and footer. Pages render into `children`. The shell adds no width or padding of its own: put your container classes inside each snippet and page, so a full-bleed banner or a dark footer band can still run edge to edge.

## Why the footer stays down

The shell is a column at least `--site-shell-min-height` tall (100dvh by default), and `main` takes whatever height the header and footer leave. On a short page, such as a 404 or a sign-in form, the spare height goes to `main` and the footer rests on the bottom of the viewport. On a long page nothing changes.

`100dvh` follows the mobile address bar as it hides and shows. If you would rather the footer never moved, set:

```css
:root {
	--site-shell-min-height: 100svh;
}
```

## Sticky header and anchors

`stickyHeader` pins the header region, not your snippet, because a sticky element only sticks within its parent. It then sets `scroll-padding-top` on `html`, so these all land below the header:

- in-page anchors (`<a href="#pricing">`) and links from other pages to `/page#pricing`
- the skip link's jump to `main`
- keyboard focus moving to a link or field near the top of the viewport

Before JavaScript runs, the padding uses `--site-shell-header-height` (4rem) plus `--site-shell-scroll-gap` (1rem). Once the page is running the shell measures the header as it mounts, then with a `ResizeObserver`, and uses its real height instead, including when navigation wraps onto a second row. Changing the padding does not scroll the page again, so if your header changes height after the browser has already jumped to an anchor, scroll to it again yourself. Set both variables on `:root`, because the padding lives on `html`:

```css
:root {
	--site-shell-header-height: 4.5rem;
	--site-shell-scroll-gap: 1.5rem;
}
```

Only the header sticks. The banner scrolls away above it, which keeps an announcement from permanently taking viewport height on a phone. Avoid `overflow: hidden` or `overflow-x: hidden` on `body` or any ancestor of the shell: it turns off sticky positioning.

## Landmarks

The shell renders `<header>`, `<main>` and `<footer>`, so your snippets should render their contents, not another `<header>` or `<footer>`. If your header component renders its own `<header>` (site-header-01 does), pass `landmarks={false}` and the shell wraps the snippets in plain `div`s instead. The switch covers both regions, so your footer snippet then has to render its own `<footer>` as well:

```svelte
<SiteShell stickyHeader landmarks={false}>
	{#snippet header()}
		<SiteHeader {brand} {items} {currentPath} />
	{/snippet}
	{@render children()}
	{#snippet footer()}
		<SiteFooter />
	{/snippet}
</SiteShell>
```

Use the shell's `stickyHeader` rather than the header's own `sticky` prop in that case: inside the shell, the header component's parent is the header region, so its own sticky positioning would have nowhere to go.

## Skip link

The skip link waits above the viewport and slides in when it receives focus, which in practice means the first press of Tab. It links to `#main` (or your `mainId`), and `main` has `tabindex="-1"`, so both the browser's own fragment navigation and the shell's click handler move focus there. Translate `skipLabel` along with the rest of the page.

## Print

In print the skip link and banner are hidden, the header stops sticking, and the minimum height is dropped, so a short page does not print a blank sheet before its footer.
