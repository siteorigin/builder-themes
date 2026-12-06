# Autosizing textarea

A textarea that starts at `minRows` lines, grows a line at a time as the text gets longer, and
scrolls once it reaches `maxRows`. The text and an optional footer share one frame, so a count
or a Comment button rides along under the text as it grows.

```svelte
<AutosizeTextarea label="Add a comment" name="comment" minRows={2} maxRows={8} bind:value>
	{#snippet footer()}
		<span class="ps-2 text-[13px] text-zinc-600">Visible to your team</span>
		<button type="submit" class="h-8 rounded-lg bg-zinc-900 px-3 text-[13px] text-white">
			Comment
		</button>
	{/snippet}
</AutosizeTextarea>
```

## How it sizes

- Browsers with `field-sizing: content` (Chrome and Edge 123+, Safari 26.2+, Firefox 152+) do
  the growing in CSS. A prefilled value is the right height in the server-rendered HTML,
  before any script runs.
- Elsewhere a client effect measures the text whenever the value changes, whether typed or set
  from code, and whenever the field's width changes. It holds the frame's height while it
  measures, so the page below never jumps.
- Both paths share the same floor and cap in CSS: `minRows` and `maxRows` lines of `1lh` plus
  the padding. The server renders `rows={minRows}`, so an empty field never shifts when the
  script starts.

## Field or composer

`variant="field"` (the default) is a form control: a 3:1 edge, a 12 px radius, a two-pixel focus
edge. Use it in forms and comment boxes.

`variant="composer"` drops the field edge for a raised 16 px frame with a hairline ring and one
soft shadow, for the reply box at the foot of a thread. Pair it with `hideLabel` and a
placeholder that says who will read the reply, and put the send action last in the footer.

## What it leaves to you

- **Enter.** It inserts a line break. For send-on-Enter, add a `keydown` handler that skips
  `event.isComposing` and Shift+Enter, and say so near the field.
- **Length.** Pass `maxlength` through and put a counter in the footer.
- **Validation.** Set `error` from your own checks; clear it with `null`.
