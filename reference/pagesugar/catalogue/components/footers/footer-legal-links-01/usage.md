# Legal links row

A row of policy links for a footer's small print or a checkout page. It renders the links,
copyright and button you pass; it holds no policy text and implements no cookie consent.

## Cookie settings

Pass `onOpenCookieSettings` and a **Cookie settings** button renders after the links. It is a
real `<button>`, because it opens a panel instead of going somewhere. Call your consent
manager's "show preferences" method from it:

```svelte
<LegalLinks {links} onOpenCookieSettings={() => window.CookieConsent?.showPreferences()} />
```

Leave it out and the row is plain links that work without JavaScript.

## Current page

Pass the current path as `currentHref` (in SvelteKit, `page.url.pathname` from `$app/state`,
read in your own layout) and the matching link carries `aria-current="page"`. Matching ignores
a trailing slash, the query and the hash.

## Separators

The dots or bars are CSS generated content, so screen readers never read them. Each item holds
its separator in its own 24 px leading padding, and the list is pulled back by that padding and
clipped, so the mark before the first item of a start-aligned line is never shown. Centred rows
hide it with a small `ResizeObserver` once JavaScript runs. If you change the gap, change the
item's `ps-6`, the list's `-ms-6` and the `clip-path` inset together.

## Dark footer

The row paints no background. On a dark footer, set:

```css
.site-footer {
	--footer-legal-links-ink: #fafafa;
	--footer-legal-links-muted: #a1a1aa;
	--footer-legal-links-hairline: #ffffff47;
	--footer-legal-links-accent: #fafafa;
}
```
