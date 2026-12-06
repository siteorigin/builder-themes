## Opening it

Either give it a `trigger` snippet and spread the `props` it receives on your button, or keep the button yourself and drive `bind:open`. The trigger's props carry `aria-haspopup`, `aria-expanded`, `aria-controls` and the click handler, and focus goes back to whichever element opened the dialog when it closes.

```svelte
<ModalDialog bind:open title="Rename board" size="sm">
	{#snippet trigger({ props })}
		<button {...props}>Rename</button>
	{/snippet}
	...
</ModalDialog>
```

## Forms and the footer

The footer sits outside the body, so a form in `children` reaches its submit button through the `form` attribute:

```svelte
{#snippet children()}
	<form id="rename" onsubmit={rename}>...</form>
{/snippet}
{#snippet footer({ close })}
	<button type="button" onclick={close}>Cancel</button>
	<button type="submit" form="rename">Rename</button>
{/snippet}
```

Put the secondary action first and the primary last. From 640 px they sit at the end of the footer band; below it they stack full width with the primary on top. A note that belongs in the footer, such as a count, can take `sm:me-auto` to sit at the start.

## While a request is pending

The dialog does not submit anything. While your request is in flight, set `dismissible={false}`: the close button reads as disabled, and Escape and the backdrop do nothing. The `close` your snippets receive still works, so close it from your success handler. Hold your submit button's width while its label changes.

To ask before discarding changes, pass `onEscapeKeydown` and call `event.preventDefault()` when there is something to lose.

## Tokens and direction

The dialog renders at the end of `<body>`, not where you put the component, so a wrapper's CSS variables and `dir` never reach it. Set `--modal-dialog-*` on `:root` (or on `.modal-dialog` in a global stylesheet) and `dir`/`lang` on `<html>`.

Inside the dialog, `var(--_accent)`, `var(--_on-accent)`, `var(--_ink)`, `var(--_muted)`, `var(--_hairline)`, `var(--_surface)` and `var(--_raised)` resolve to the current tokens, so your footer buttons and fields can follow a retone without repeating colours.
