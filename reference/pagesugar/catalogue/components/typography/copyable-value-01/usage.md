# Copyable value

One value, one Copy button, one confirmation. Use it for order and invoice numbers on receipts,
IDs and keys on settings pages, wallet addresses, and codes people paste somewhere else.

## Boxed or inline

`layout="boxed"` (the default) sets the value in a tinted read-only well with Copy attached inside
the same hairline, and holds one line under the field for a failure message. Use it on its own or
stacked in a settings panel.

`layout="inline"` runs the value in a row of text with a 28 px icon button, for a details list, a
table cell or a sentence. Set `hideLabel` when the row already names the value; the label still
names the group and the button for screen readers.

## What gets copied

Always `value`, exactly. `display` and truncation change only what is drawn:

- `truncate="middle"` shortens by width with a CSS ellipsis and keeps the last `tailLength`
  characters, so the ellipsis is never copied, even when someone selects the text by hand.
- `truncate="end"` is a plain end ellipsis; `truncate="wrap"` breaks the value across lines.
- `display` draws a fixed short form of your own. Copy still writes `value`, but a manual selection
  copies the display text, so prefer `truncate` when people might select it.

## When copying fails

The Clipboard API needs a user action on a secure page. `copy-text.ts` tries it, then the legacy
`execCommand('copy')` path. If both fail, `failedLabel` shows and is announced, the value is
selected so Ctrl+C or the context menu copies it, and `onCopy` receives `{ ok: false }`. The
failure stays until the next attempt; a success resets after `resetAfter` milliseconds.

`copy-text.ts` has no dependencies on the component. Copy it into a code block or command snippet
that needs the same behaviour.

## Masking

`mask` swaps the value for twelve dots and adds a Show toggle. It is a screen-sharing courtesy, not
security: the value is in the HTML, and Copy writes it without revealing it. Bind `revealed` to
control or read the toggle.
