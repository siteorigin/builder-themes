# Toggle button

A button that stays on or off: Show grid, Bold, Save to favourites. It renders a native
`<button>` with `aria-pressed`, flips on click, Enter and Space, and keeps its label the same in
both states. Screen readers announce the state; the label names the option.

## State

Bind it:

```svelte
<ToggleButton label="Show grid" bind:pressed={showGrid} />
```

Or pass it down and hear about changes:

```svelte
<ToggleButton label="Show grid" pressed={showGrid} onPressedChange={(next) => save(next)} />
```

`onPressedChange` runs after the state flips and never while the button is disabled. The
component does not store the state; persist it yourself.

## How on and off look

| State    | Fill                      | Edge                    | Mark                      |
| -------- | ------------------------- | ----------------------- | ------------------------- |
| Off      | `--toggle-button-surface` | one-pixel hairline      | an empty ring             |
| On       | `--toggle-button-accent`  | none, a faint top light | a filled disc with a tick |
| Disabled | the same, at 50% opacity  | the same                | the same                  |

The mark's box is always there, and the label's weight never changes, so the button keeps its
width when it flips and nothing beside it moves.

## Icons

Pass `icon` to replace the ring with your own glyph. The snippet receives the pressed state:

```svelte
{#snippet heart(on: boolean)}
	<svg viewBox="0 0 16 16" fill="none">
		<path d="..." fill={on ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="1.5" />
	</svg>
{/snippet}

<ToggleButton label="Save to favourites" icon={heart} bind:pressed={saved} />
```

Swap to a filled glyph when on, so the state is carried by shape as well as by the fill. With
`iconOnly`, the label becomes the `aria-label` and the button is a 32 or 36 px square.

## Toggle button or switch

Use a toggle button for an option or tool that the user turns on as an action: a view option, a
text style, a favourite. If the control is a setting that takes effect at once and reads as on or
off (Email notifications, Airplane mode), a switch is clearer. For several toggles where one or
more can be chosen, use a toggle group.
