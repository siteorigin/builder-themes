# Toggle group

A set of related toggle buttons that report one value or several. It draws the pressed state
and handles the keyboard; what the value changes (alignment, a view, a filter) is up to you.

| Mode                 | Looks like                                                   | Use it for                             |
| -------------------- | ------------------------------------------------------------ | -------------------------------------- |
| `attached` (default) | one hairline track, pressed items as accent plates inside it | alignment, text styles, view switchers |
| `attached={false}`   | separate hairline buttons, 8 px apart, wrapping              | filter chips, longer sets              |
| `type="single"`      | one plate at a time; a new press replaces the old one        | alignment, List / Grid / Map           |
| `type="multiple"`    | any number of plates; neighbours join into one run           | bold / italic / underline, filters     |

```svelte
<ToggleGroup
	type="single"
	label="View locations as"
	bind:value={view}
	items={[
		{ value: 'list', label: 'List', icon: listIcon },
		{ value: 'grid', label: 'Grid', icon: gridIcon },
		{ value: 'map', label: 'Map', icon: mapIcon }
	]}
/>
```

## Value

- Single: a string, `''` when nothing is pressed. Without `allowEmpty`, pressing the pressed
  item leaves it pressed, so once a choice is made one always stays made. Pass an initial
  `value` if the choice is required from the start.
- Multiple: an array, reported in item order (`['bold', 'italic']`, never `['italic', 'bold']`
  because of the order they were pressed).
- `onValueChange` fires once per change and not for a press that changes nothing. `bind:value`
  and `onValueChange` can be used together.

## Why toggle buttons and not radios

Both modes render buttons with `aria-pressed` inside a `role="group"`, the toolbar model. A
single-choice picker that should read as a form field (a billing period, a shipping speed)
is a segmented control with radio semantics, which is a different component. Keeping one
model here means a screen reader announces every item the same way, whichever mode it is in.

## Keyboard

| Key                    | Does                                                                   |
| ---------------------- | ---------------------------------------------------------------------- |
| Tab                    | Enters the group on the pressed (or last focused) item, then leaves it |
| ArrowRight / ArrowLeft | Moves focus right or left on screen, in LTR and RTL; wraps             |
| Home / End             | First / last enabled item                                              |
| Space / Enter          | Presses the focused item                                               |
| Escape                 | Hides an icon-only item's hint                                         |

## Narrow columns

An attached track never wraps. When it is wider than its column it scrolls sideways, fades the
edge that hides items, and scrolls a focused item clear of that fade. For sets that should
wrap instead, use `attached={false}`.
