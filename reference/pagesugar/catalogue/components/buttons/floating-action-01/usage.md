# Floating action

One action held in a bottom corner of the viewport. Use it for the one thing a long page should
always offer: Talk to sales, Book a check-up, Back to top. One per page.

## Back to top

```svelte
<h1 id="top">Changelog</h1>
<!-- … -->
<FloatingAction label="Back to top" href="#top" icon={arrowUp} showAfter={400} />
```

It stays hidden, inert and out of the tab order until the page has scrolled 400 px, and hides
again above that. A click scrolls to the element with `id="top"` (smoothly, unless reduced
motion is set) and moves focus to it, adding `tabindex="-1"` if it is not focusable. With no
such element, `#top` scrolls to the top and focuses the scroll container or the body. The URL
hash does not change.

## Button or link

With `href` it renders a link; without one it is a `<button type="button">` that calls
`onclick`. It never opens a chat, form or dialog itself: point `onclick` at yours, and pass
`aria-haspopup="dialog"` or `aria-expanded` through when it opens one.

## Staying clear of other fixed things

It does not measure the page. Lift it over a cookie bar or bottom toolbar with `offset`, or from
CSS while the bar is showing:

```css
body:has(.cookie-bar) {
	--floating-action-offset: 5.5rem;
}
```

Give focused elements room underneath it too (WCAG 2.4.11), for example
`html { scroll-padding-bottom: 6rem; }`. Set a `z-index` through `class` if your page stacks
other layers above `z-40`.

## In an app pane

When the page scrolls inside an element rather than the window, pass it as `scrollContainer`
so `showAfter` and `#top` follow that element.

## Retoning

```css
.dark-page {
	--floating-action-accent: #fafafa;
	--floating-action-on-accent: #09090b;
	--floating-action-hairline: rgb(255 255 255 / 0.12);
}
```
