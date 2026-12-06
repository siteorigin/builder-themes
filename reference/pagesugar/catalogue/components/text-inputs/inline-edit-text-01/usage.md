# Inline editable text

A saved value shown as text with an Edit button. Edit opens an input (or a textarea with
`multiline`) in the same box, so the value stays where it was and the field's edge grows
around it. Save and Cancel are explicit: blur never saves.

## The save contract

`onSave(next)` returns a promise of:

- `{ ok: true }`: the draft is saved and shown.
- `{ ok: true, value }`: `value` is shown instead, for a server that trims or normalises.
- `{ ok: false, message }`: the editor stays open with the draft, `message` sits under the
  field and focus returns to the field. A thrown error behaves the same with `errorMessage`.

`validate(next)` runs first and blocks the save when it returns a message. A draft equal to
the saved value closes the editor without calling `onSave`. While a save runs, further saves,
Cancel and Escape are ignored.

## Keys and focus

| Key                 | Single line | Multiline |
| ------------------- | ----------- | --------- |
| Enter               | Save        | New line  |
| Ctrl or Cmd + Enter | Save        | Save      |
| Escape              | Cancel      | Cancel    |

Focus moves into the field on Edit and back to the Edit button after Save or Cancel.

## A title

```svelte
<InlineEditText
	class="text-2xl leading-8 font-semibold tracking-tight rtl:tracking-normal"
	label="Board title"
	hideLabel
	bind:value={title}
	onSave={renameBoard}
>
	{#snippet display(text)}
		<h1 class="[letter-spacing:inherit] [font:inherit]">{text}</h1>
	{/snippet}
</InlineEditText>
```

In a page header, let the title and its pencil hug the text while it rests, and give the
editor the row once it opens; the root carries `data-editing` while the editor is open:

```css
.board-title:not(:has([data-editing])) {
	width: fit-content;
	max-width: 100%;
}
```

## Room around it

The box hangs 13 px past the start edge so the value lines up with the label and the text
around it. Leave that room (17 px with the focus halo) before any ancestor with
`overflow: hidden`.
