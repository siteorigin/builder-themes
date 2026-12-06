# Button group

A wrapper for buttons that belong together. It names them as a group for assistive technology
and lays them out one of two ways:

| Mode     | Looks like                                            | Use it for                                    |
| -------- | ----------------------------------------------------- | --------------------------------------------- |
| spaced   | separate buttons, one 8 px gap, wrapping when narrow  | dialog and form footers, card actions         |
| attached | one strip, single hairline seams, round outer corners | Previous / Today / Next, toolbars, small sets |

```svelte
<ButtonGroup label="Dialog actions" align="end">
	<ActionButton variant="ghost">Cancel</ActionButton>
	<ActionButton>Save changes</ActionButton>
</ButtonGroup>

<ButtonGroup label="Timeline navigation" attached>
	<ActionButton variant="secondary">Previous</ActionButton>
	<ActionButton variant="secondary">Today</ActionButton>
	<ActionButton variant="secondary">Next</ActionButton>
</ButtonGroup>
```

## What the group does to your buttons

Spaced, nothing: it only sets the gap and where the row sits.

Attached, it styles each direct child (a visually hidden `aria-live` sibling, such as the one
ActionButton renders, is skipped):

- the edge becomes a one-pixel inset hairline in `--button-group-hairline`, and each segment
  overlaps the previous one by a pixel, so a seam is one line, not two;
- inner corners go square, outer corners keep the button's own radius (logical properties, so
  this holds in a right-to-left page);
- a hovered or pressed segment is raised one level, a focused one two, so its focus ring is drawn
  over its neighbours;
- a press tints the segment instead of scaling it.

These rules sit outside any cascade layer on purpose: they have to beat the radius, shadow and
scale utilities on your buttons.

## Width and placement

The group fills the width it is given, and `align` places the buttons in it: `end` for a footer,
`between` to spread a pair to both edges. With `between`, an attached strip or a vertical group
spans the full width and its segments share it.

## Narrow columns

A spaced row wraps (turn `wrap` off to let the labels wrap inside the buttons instead). An
attached row cannot wrap without breaking its seams, so below a 16rem column it becomes a column
of full-width segments. For a long toolbar, set `narrow="scroll"`: the row keeps its shape and
scrolls sideways, with four pixels of room for focus rings.

Stacking uses a container query on the group, so the group needs a width from its parent. Inside a
grid track sized to its content, give the track a width or use `narrow="scroll"`.

## Not included

No selection (use a toggle group with `aria-pressed` for Day, Week, Month), no arrow-key navigation
and no `role="toolbar"`, no overflow menu.
