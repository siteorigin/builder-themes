# Text reveal

An introductory reveal for one line of display text: words rise in a staggered pass, whole
lines rise a row at a time, or characters are typed behind a caret. It runs once, finishes
inside the `duration` cap (900 ms by default, clamped to 200–3000 ms) however long the text is,
and then turns back into plain text.

## How it stays readable

- The server renders the plain text in the element you choose. Visitors without JavaScript,
  search engines and screen readers get the text and nothing else.
- On the client, the text is split only when motion is allowed. While the animated spans play
  they are `aria-hidden`, and a visually hidden copy of the full text stays in the element, so
  the accessible text never changes.
- Under `prefers-reduced-motion: reduce`, or with `animate={false}`, nothing is split.
- A server-rendered heading that is already on screen when the page hydrates more than a
  second after navigation start stays static: the visitor has been reading it, and taking it
  away to replay an intro would be worse than no intro.

## Typography

The component sets no type styles. Pass your heading classes through `class`:

```svelte
<TextReveal
	as="h1"
	text="Trace every deploy from commit to edge in one timeline."
	class="max-w-4xl text-5xl font-semibold tracking-tight text-balance text-zinc-950 sm:text-7xl"
/>
```

## Choosing an effect

- `words` suits hero headings up to two or three lines.
- `lines` suits longer section titles, where thirty words arriving one by one would read as
  noise.
- `typewriter` suits a short status line or tagline. On long text each character gets only a
  few milliseconds, so the effect reads as a wipe; use `words` instead.

## Replaying

The reveal runs once per mount. Changing the text or any setting while it runs cancels it and
shows the current text at once. Wrap the component in `{#key}` to replay it, and pass
`animate={false}` on repeat visits if the intro has already been seen.
