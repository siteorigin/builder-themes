# Sticky region

Keeps one block in view while its parent scrolls, with `position: sticky` and nothing else. It
positions your block; what goes inside is yours.

```svelte
<div class="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-16">
	<article>…</article>
	<StickyRegion offset="header" enableAt="lg">
		<OrderSummary />
	</StickyRegion>
</div>
```

## Choosing the props

| You have                                    | Use                                                      |
| ------------------------------------------- | -------------------------------------------------------- |
| A summary beside a form, under a header     | `offset="header" enableAt="lg"`                          |
| A contents list on a page with no header    | `offset="md" enableAt="lg"`                              |
| A contents list that can outgrow the screen | `maxHeight label="On this page"`                         |
| A total and a button on phones              | `position="bottom"`, last in `main`, `class="md:static"` |

## Where it sticks

A sticky element sticks inside its parent and nowhere else.

- **Top**: put it in a column that is taller than the region, usually a grid track beside the
  main content. The root has `self-start`, so a grid or flex parent doesn't stretch it to the
  column's height (a stretched region has nowhere to move).
- **Bottom**: put it last in an element that spans the page, usually `main`. It sticks to the
  bottom edge while that element is on screen and settles after your content at the end, so it
  never covers the last paragraph. That is the difference from `position: fixed`, which needs
  matching padding at the end of the page.

Any ancestor with `overflow: hidden`, `auto` or `scroll` breaks this: the region sticks inside
that ancestor instead of the page. Use `overflow: clip` if you need clipping.

## The header offset

`offset="header"` stops the region 16 px below `--sticky-region-header-height`. Set it once:

```css
:root {
	--sticky-region-header-height: 4.5rem;
	scroll-padding-top: calc(4.5rem + 1rem);
}
```

With `site-shell-01`, point one variable at the other:
`--sticky-region-header-height: var(--site-shell-header-height)`.

## Keeping focus visible

WCAG 2.2 asks that a focused control is not hidden behind sticky content (SC 2.4.11). The
browser scrolls focused elements clear of `scroll-padding`, so set it on `html` (or on the pane
that scrolls, if the region lives in one) for every edge that has something stuck to it. Keep
the bar's height in one variable so the padding follows it:

```css
:root {
	--bar-height: 4.5rem; /* the bar's content and padding at your largest text size */
}
html {
	scroll-padding-top: calc(var(--sticky-region-header-height) + 1rem);
	scroll-padding-bottom: calc(var(--bar-height) + env(safe-area-inset-bottom, 0px) + 1rem);
}
```

The bar's bottom padding grows to `env(safe-area-inset-bottom)` where the screen has a home
indicator, which is why the padding above allows for it. On iPhones the inset is only non-zero when the page opts into the full screen
with `viewport-fit=cover` in its viewport meta tag. If your bar can wrap onto two lines at
narrow widths or under zoom, size `--bar-height` for that, then check by tabbing through the
last fields on the page at 360 px.

## Tall content

CSS can't tell whether a block is taller than the screen, so it can't stop sticking when it is.
`maxHeight` caps the region at the viewport height less its offset and scrolls inside it, only
while it sticks. The scroller takes keyboard focus and becomes a named region when you pass a
`label`. Where scroll-driven animations are supported (Chromium, Safari 26), its bottom edge fades
while there is more below. The fade is dropped while anything inside has focus, so focus rings
are never clipped.
