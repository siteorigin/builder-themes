## Adding the complete file set

Copy all four files into `src/lib/components/site-header-01/`, keeping these relative paths:

```text
SiteHeader.svelte
parts/MobileDrawer.svelte
parts/NavDropdown.svelte
types.ts
```

The entry imports both parts and the types file, so copying it alone does not compile. There are no package dependencies.

## Marking the current page

The header never reads the router. Pass the current pathname yourself, for example `page.url.pathname` from `$app/state` in SvelteKit. The link whose `href` matches it exactly (query, hash and a trailing slash are ignored) gets `aria-current="page"`. Keep destinations unique within the items: two links that normalise to the same pathname would both be marked. In the bar that link, or the dropdown whose group `href` or child matches, carries a 2 px accent rule sitting on the bar's bottom hairline; the dropdown also gets a visually hidden `(current section)` suffix, so the section is announced without a second `aria-current`. Inside the panel and the drawer the current link is marked by a fill and a heavier weight.

## Before JavaScript runs

Below the breakpoint the menu control is server-rendered as an anchor to a hidden list of every navigation link (the items, flattened), which the browser reveals through `:target`. After hydration the anchor becomes the menu button and that list is replaced by the drawer; a visitor who had already opened the list lands in the open drawer. The `actions` snippet is not part of that list, so below `sm` its links are unavailable until JavaScript runs. Above the breakpoint the inline links work immediately, but dropdown buttons only open once the component has hydrated.

## Sticky headers

`sticky` pins the header with a translucent, blurred surface. Because it now covers the top of the viewport, add scroll padding so anchors and focused elements are not hidden under it:

```css
html {
	scroll-padding-top: 4rem;
}
```

The bar is 4rem tall when its links fit on one row; measure it if your labels wrap.

## Moving the breakpoint

Inline links show from `lg` (64rem) and the menu button below it. To change that, replace every `lg:` utility in `SiteHeader.svelte` with the breakpoint you want, and change the `(min-width: 64rem)` query in its `onMount` to match, so the drawer still closes when the viewport grows past the new breakpoint. The `actions` snippet shows in the bar from `sm` (`sm:flex`) and always in the drawer footer, because the open drawer covers the bar. When the brand, the call to action and Menu do not fit on one line below the breakpoint (long labels, a narrow phone), the header measures that and gives the call to action a full-width row of its own under the brand; until JavaScript runs the labels wrap instead.

## Colours and dark mode

Four variables recolour everything; set them on any ancestor:

```css
:root {
	--site-header-surface: #0f172a;
	--site-header-text: #f8fafc;
	--site-header-accent: #f8fafc;
	--site-header-on-accent: #0f172a;
}
```

The hairline, the two muted text tones, the hover fills and the shadow rings are mixed from the text colour, and the primary action's hover tone from the accent, so they all follow the four variables. An ancestor with the class `dark` switches the built-in fallbacks to a dark surface. If your site uses `prefers-color-scheme` instead, set the four variables inside your own media query.

## Other languages

`navLabel` names the nav landmarks and `labels` replaces the menu button text, the drawer's close label and the current-section suffix. Text direction comes from the document: set `dir="rtl"` on `<html>` and the layout, dropdown alignment and drawer side follow.
