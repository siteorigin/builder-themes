# Keyboard shortcut hint

Shows a shortcut the page already supports, as keycaps. It never listens for the keys itself.

## Write keys once, choose the platform yourself

Write the platform-dependent modifier as `Mod`, and pass `platform` when you know it:

```svelte
<KeyboardShortcut keys={['Mod', 'K']} platform="mac" />
<!-- ⌘ K, read "Command plus K" -->
<KeyboardShortcut keys={['Mod', 'K']} />
<!-- Ctrl + K, read "Control plus K" -->
```

The component does not sniff the user agent, because the server cannot see it and a guess made
in the browser would change the markup after hydration. Take the platform from a user setting,
or read a client hint such as `Sec-CH-UA-Platform` on the server and pass it down.

## Sequences

`sequence` joins the keys with a word instead of a plus: `G then I`. Pass `thenLabel` (shown and
spoken) and `plusLabel` (spoken only) on non-English pages.

## Inside prose

Use `size="sm"`. The 20 px caps fit inside a 16 px paragraph's line box, so the lines keep their
spacing, and the hint sits on the text baseline.

## Spoken names

Glyphs such as ⌘ ⌥ ⇧ ⌃ ⌫ and the arrows carry a hidden spoken name. `labels` adds or overrides
names: `labels={{ '⌘': 'Cmd' }}`.
