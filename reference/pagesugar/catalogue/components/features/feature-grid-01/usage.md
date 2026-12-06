# Feature grid

A section heading over a grid of feature cards. Every card has the same four rows (media, title,
description, link), and the grid lines those rows up across each row of cards with CSS subgrid,
so a long description never pushes one card's link below its neighbours'.

## Choosing a surface

- `bordered` (default): the cards are cells of one panel ruled by one-pixel hairlines. Suits
  product and home pages, and reads as one object rather than a row of boxes.
- `plain`: no panel; a single rule above each card. Suits dense lists of short features and
  editorial pages.
- `filled`: the same panel of cells, set on the `--feature-grid-surface` fill with no outer
  rule. Suits softer consumer sites: clinics, cafés, courses.

## Columns

`columns` sets the count from 1024px up. Phones show one column and tablets two, and the grid
never uses more columns than there are features. Choose a feature count that divides by the
column count so the last row is full.

## Links

Give a feature a `link` and the whole card becomes the target. The link label sits at the foot
of the card with an arrow; hovering anywhere on the card tints it and nudges the arrow. The
card title is appended to the link's accessible name, so several "Learn more" links stay
distinct for screen reader users.

## The card part

`parts/FeatureCard.svelte` renders one feature as four sibling elements with no wrapper, so the
grid's list item can align them with subgrid. It is an internal renderer: the card's positioning
(which the stretched link needs), padding, image bleed, hover tone and focus ring all come from
`FeatureGrid.svelte`. Edit it to change what a card shows; use the grid to place cards, even a
single one.
