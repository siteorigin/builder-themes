# Icon button

A compact action with no visible text: close, edit, bookmark, more options. The `label` prop is
required, and a blank label throws. It becomes the button's `aria-label` and the text of a small hint that appears above
the button on hover and keyboard focus, so the button never ships without a name.

| Variant     | Use it for                                                         |
| ----------- | ------------------------------------------------------------------ |
| `ghost`     | Toolbar actions inside cards, panels and rows. The default.        |
| `secondary` | A close or dismiss that needs an edge, or a button on a busy fill. |
| `primary`   | The one action the view exists for, such as sending a comment.     |

## Icons

Pass an inline SVG on a 24 px viewBox with `currentColor` strokes. The button sizes it to half the
square: 16 px at `sm`, 20 px at `md`, 24 px at `lg`. A stroke of about 1.8 on a 24 px viewBox
renders near 1.5 px at `md`. The component does not ship an icon set.

## The hint

- Hover shows it after 500 ms, so sweeping across a toolbar stays quiet. Keyboard focus shows it
  at once.
- It sits above the button and flips below when there is no room, through CSS anchor positioning.
  Browsers without anchor positioning place it above, absolutely, and do not flip it.
- Escape hides it without moving focus, until the pointer leaves or focus moves on. It works on
  the focused button and anywhere while the pointer is over the button. The key event is not
  stopped, so a dialog that closes on Escape still closes.
- Hover shows it only on devices with hover, and a tap never shows it. Keyboard focus does,
  including on a tablet with a keyboard.
- With anchor positioning the hint is fixed with `z-index: 50`, so `overflow: hidden` cannot clip
  it, but an ancestor's stacking context still can cover it.
- It is `aria-hidden`: the name comes from `aria-label`, so it is announced once.

Set `showHint={false}` when the label is already visible nearby.

## Toggles

Set `pressed` to render `aria-pressed`. Keep the label the same in both states ("Bookmark card",
not "Remove bookmark") and swap to a filled icon when on, so the state is not carried by colour
alone.

```svelte
<IconButton
	label="Bookmark card"
	icon={bookmarked ? bookmarkFilled : bookmark}
	pressed={bookmarked}
	onclick={() => (bookmarked = !bookmarked)}
/>
```

## Retoning

Every colour is a CSS variable. On a `#09090b` band:

```css
.band {
	background: #09090b;
	--icon-button-accent: #fafafa;
	--icon-button-on-accent: #09090b;
	--icon-button-ring: #fafafa;
	--icon-button-ink: #fafafa;
	--icon-button-muted: #a1a1aa;
	--icon-button-surface: #18181b;
	--icon-button-hairline: rgb(255 255 255 / 0.12);
}
```

The hint uses `ink` as its fill and `surface` as its text, so it turns into a light chip there.
