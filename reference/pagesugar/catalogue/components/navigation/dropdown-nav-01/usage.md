# Dropdown navigation

A header's top-level row where some items open a short panel of related pages. Use it when a
section has five to ten destinations worth naming in the header; when it has three columns of
them and a promotion, reach for a mega menu instead.

## Groups and the overview link

A group is `{ label, href?, description?, id?, children }`. Its button only opens the panel, so
the section's own page, when there is one, becomes the panel's first row: the overview link,
labelled by `overviewLabel` ("Product overview" by default) with the group's `description`
under it. Leave `href` off a group that has no landing page.

## Placing it in a header

Put the nav beside the brand in a flex row. The row pulls out by its items' 12 px padding, so
label text lines up with the edge of whatever sits above or below it. Panels hang 8 px under
their trigger, pulled out by their own padding so each row's text starts under the trigger's
label; near the end of the viewport they hang from the trigger's end edge instead.

Give the header room for the panel to overlap the page (it is absolutely positioned with
`z-30`), and do not clip it with `overflow: hidden` on an ancestor.

## Footer shelf

`panelFooter` receives the group and renders into a raised shelf across the panel's foot. One
line and one link reads best: a price note, a support line, a link to the full index. Render
nothing for a group and its shelf disappears.

## Small screens

The row wraps; it does not become a menu button. Below your breakpoint, hide this nav and show
a drawer or an accordion of the same items.
