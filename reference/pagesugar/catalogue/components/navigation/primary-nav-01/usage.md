# Primary navigation

The main row of a site's destinations, for use inside a header you build yourself. It marks the
current page and, as the row narrows, moves the trailing items into a More disclosure so the row
never wraps or scrolls.

## Placing it in a header

The nav measures its own width, so that width has to come from the layout, not from its links:

- On its own row (under the brand, as in the preview), it is a block and fills the row.
- Beside the brand in a flex row, wrap it so it takes the remaining width: `<div class="min-w-0 flex-1"><PrimaryNav … /></div>`.

With the underline indicator the nav draws a hairline under itself and the current page's bar sits
on it. If your header already draws a bottom border, set `--primary-nav-hairline: transparent`
and put the nav flush against that border.

## Current page

Pass the pathname (`page.url.pathname` in SvelteKit). Use `match="prefix"` when sections have
pages below them: `/blog` is then current for `/blog/planning-in-quarters`, with
`aria-current="true"` because the link is the section, not the page. The longest matching href
wins, so `/docs/api` beats `/docs` for `/docs/api/webhooks`.

If the current item has been collected into More, the More button carries the bar (or pill) and
announces `moreCurrentHint`, so the visitor is never left without a mark.

## Before hydration

The server renders every item in a wrapping row, and so does the first client frame. Once the
component has hydrated it measures the labels (and measures again when a web font arrives or the
row resizes), then collects what does not fit. Put the destinations that must always be visible
first in `items`.

## Small screens

The component does not switch to a drawer. At phone widths most items will be in More; if you
prefer a drawer, hide this nav below your breakpoint and show a drawer there instead.
