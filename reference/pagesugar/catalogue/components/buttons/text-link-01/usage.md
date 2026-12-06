# Text link

One anchor for every text link on a site: inline links in prose, quiet footer and sidebar
lists, the current page, an action link with an arrow, a whole card or row, and a link to
another site. It renders a plain `<a>` and inherits its size and weight from the text around
it, so set those on the paragraph or list.

| Where                    | Props                                               |
| ------------------------ | --------------------------------------------------- |
| A sentence in body copy  | defaults (`tone="accent"`, `underline="always"`)    |
| Inside a coloured note   | `tone="inherit"`                                    |
| Footer and sidebar lists | `tone="muted" underline="hover"`                    |
| The page you are on      | add `current` (ink and weight 500)                  |
| End of a card or section | `icon="arrow" underline="hover"` (or `icon="back"`) |
| Another site, new tab    | `icon="external" newTab`                            |
| A whole card or list row | `stretched` on the title link                       |

## The underline

At rest the underline is the link's colour at 45%, one pixel (or 1/16 em) thick and set 0.2 em
below the baseline so it clears descenders. On hover it turns full strength and doubles in
thickness. Keyboard focus replaces it with a two-pixel ring and a faint tinted fill, cloned onto
every line a wrapped link spans. Keep `underline="always"` inside sentences: hover-only
underlines leave colour as the only signal, which fails WCAG 1.4.1. Use `underline="hover"` for
links that stand on their own, such as lists and an action link under a paragraph.

The current page (`current`) is ink and weight 500. In a hover-underline list it has no resting
underline, so only the link under the pointer shows one.

## Stretched links

`stretched` adds an overlay that covers the nearest positioned ancestor. Give the card
`position: relative`, put the card's title in the link, and set `--text-link-card-radius` to the
card's radius so the focus ring follows it. Raise any other link or button in the card above the
overlay:

```svelte
<li class="relative rounded-xl p-5 [--text-link-card-radius:12px]">
	<h3>
		<TextLink href="/guides/timelines" stretched tone="inherit" underline="hover" icon="arrow">
			Plan a quarter on one timeline
		</TextLink>
	</h3>
	<p>Set the quarter's dates and share the view with guests.</p>
	<a class="relative z-2" href="/authors/sam">Sam's other guides</a>
</li>
```

Highlight the card on hover yourself with `:has(a:hover)` on the card.

## New tabs

Opening a new tab is the visitor's choice; only set `newTab` when leaving the page would lose
their work. When you do, the link gains `target="_blank"`, `rel="noopener noreferrer"` (alongside
any `rel` you pass) and `newTabText`, read by screen readers and shown on screen, small and
muted after the link. `showNewTabText={false}` keeps it for screen readers only. Translate
`newTabText` with the rest of the page.

## Retoning

On a `#09090b` band:

```css
.band {
	background: #09090b;
	color: #d4d4d8;
	--text-link-accent: #fafafa;
	--text-link-ink: #fafafa;
	--text-link-muted: #a1a1aa;
	--text-link-visited: #d4d4d8;
}
```
