# Tag field

A free-text field that turns what people type into removable chips. Use it for skills,
keywords, labels or allergies: short values where the list is the answer.

## Adding tags

- Enter or a comma adds the typed tag. Change the keys with `separators`; any single
  character in it also splits pasted text, as do line breaks and tabs.
- Pasting `svelte, tailwind, kit` adds three tags. Any the field refuses stay in the input,
  joined by the first separator, with the reason under the field.
- An empty Enter is left alone, so it still submits the form.
- A tag left in the input is added when focus leaves the field.

## What gets refused

In order: a full list (`maxTags`), a tag over `maxTagLength`, a duplicate (unless
`allowDuplicates`, compared without case), then your `validate`. The message shows under the
field, is announced politely, and clears as soon as the input changes. A refused duplicate
briefly outlines the chip it matches.

## Keyboard

| Where | Key                            | Does                                                               |
| ----- | ------------------------------ | ------------------------------------------------------------------ |
| Input | Enter, comma                   | Adds the typed tag                                                 |
| Input | Backspace or back arrow, empty | Moves to the last chip                                             |
| Input | Escape                         | Cancels an edit, or clears a refusal                               |
| Chip  | Left and right arrows          | Previous and next chip (mirrored in RTL); past the last, the input |
| Chip  | Home, End                      | First chip; the input                                              |
| Chip  | Backspace, Delete              | Removes it; focus goes to the next chip or the input               |
| Chip  | Enter, F2, double-click        | Returns its text to the input to edit                              |
| Chip  | Escape                         | Back to the input                                                  |

While a tag is being edited its chip stays in place as a dashed outline and keeps submitting
its original text. Enter saves the new text in that place; Escape, an emptied Enter, or leaving
the field with the text refused cancels the edit and leaves the chip as it was.

Once a chip has focus, Tab reaches its remove button, so every chip can be removed with a named
button from the keyboard as well as with Backspace or Delete.

## Forms

With `name`, each tag renders `<input type="hidden" name="{name}" value="{tag}">`, so
`formData.getAll('skills')` returns the list. The visible input has no name and never submits.

## Translating

Every visible and announced string is in `messages`. Pass the ones you need; the rest fall
back to English. The type `TagFieldMessages` is exported from the component's module script.
