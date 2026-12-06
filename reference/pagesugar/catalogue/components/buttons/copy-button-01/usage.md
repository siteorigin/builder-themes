# Copy button

## Three shapes, one component

- **Joined field** (`showValue`): the value in a read-only mono field and the button at its end,
  as one control under one outline. Use it for install commands, tokens and share links, where
  the reader should see exactly what they are copying.
- **Standalone** (default): a labelled button, for when the value is already shown in your own
  markup, such as a coupon code set large on an offer card.
- **Icon only** (`iconOnly`): a square button, alone or at the end of the field. `label` becomes
  its accessible name, so name the object: "Copy board link", not "Copy".

## What happens on a press

1. `navigator.clipboard.writeText(value)` runs inside the click, before anything else is
   awaited, so the browser still counts it as a user action. Pass `writeText` to replace it.
2. Success: the copy mark crossfades to a check, `copiedLabel` takes the label's place inside
   the width the button already had, and the status region announces it. After `resetAfter`
   milliseconds (2000 by default) it returns to idle; another press restarts the timer.
3. Failure, or no Clipboard API at all (plain HTTP, an iframe without permission): the field is
   focused and selected, `errorLabel` is announced, and a short note floats under the control.
   The note closes on the next press, on Escape, or when focus or a click moves elsewhere.
   The field is a text input and drops line breaks, so keep `showValue` for single-line values.

`onCopy({ ok })` runs after every press, so you can log or count copies yourself; the component
sends nothing anywhere.

## Placing it

With `showValue` the root fills its container's width. Cap it with `class="max-w-md"` or put it in
a column. The failure note is absolutely positioned below the control, so leave it room or
avoid an `overflow: hidden` parent.

## Dark code blocks

The `code` palette retones the control for a dark code block on a light page. To do the same
yourself, set the seven variables listed in the customization guide on any ancestor.
