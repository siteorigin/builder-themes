# Action button

One labelled button for every action in a view, in four priorities:

| Variant       | Use it for                                                |
| ------------- | --------------------------------------------------------- |
| `primary`     | The one action the view exists for. One per view.         |
| `secondary`   | A second, useful action beside the primary.               |
| `ghost`       | Dismissive or tertiary actions: Cancel, Discard, Filters. |
| `destructive` | Actions that remove data. Name the action in the label.   |

## Pending

Set `pending` while your own request runs and clear it when it settles. The button keeps its
width and keyboard focus, ignores clicks (including a form's implicit submission), sets
`aria-busy`, and writes `pendingLabel` once into a polite live region beside it. The label turns
transparent (keeping its space and the button's accessible name) and `pendingLabel…` takes its
place: with a leading icon the spinner takes the icon's slot, without one the spinner and the
text are centred over the label row. Keep `pendingLabel` shorter than the label; it is clipped to
one line in the label's width.

```svelte
<ActionButton type="submit" pending={saving} pendingLabel="Saving">Save changes</ActionButton>
```

The component never debounces or deduplicates requests, and it does not show a confirmation
before a destructive action. Put a destructive button in your own confirmation dialog, where
it should be the only filled button.

## Links

`href` renders an `<a>` with the same shape. Links keep link behaviour: Enter follows them and
Space scrolls. While `disabled`, the link loses its `href`, keeps `role="link"` and sets
`aria-disabled="true"`.

## Icons

Pass `icon` and `trailingIcon` as snippets holding an inline SVG. The button sizes the SVG to
14, 16 or 18 px for `sm`, `md` and `lg`, and centres it on the label's first line, so a wrapped
label keeps its icon level with the first word. Icons are decorative (`aria-hidden`); the label
carries the meaning. Flip directional arrows yourself under `:dir(rtl)`.

## Retoning

Every colour is a CSS variable, so the same button fits a white SaaS page, a cream bakery page
or a dark band. On a `#09090b` band:

```css
.band {
	background: #09090b;
	--action-button-accent: #fafafa;
	--action-button-on-accent: #09090b;
	--action-button-ink: #fafafa;
	--action-button-muted: #a1a1aa;
	--action-button-surface: #18181b;
	--action-button-hairline: rgb(255 255 255 / 0.12);
}
```

The default danger colour keeps its focus ring at 3:1 on `#09090b`. On a lighter dark band, such as
`#18181b`, set `--action-button-danger` to a lighter red and recheck its label contrast.
