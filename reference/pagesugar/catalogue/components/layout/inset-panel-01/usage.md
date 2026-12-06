# Inset panel

A tinted panel for the note, tip, warning or key figure that has to stand apart from the copy
around it. It frames whatever you pass and does nothing else: no dismiss button, no live region.

## Say the tone in words

The icon and the colour show the tone to people who can see them. Everyone else reads the title,
so start it with the word that carries the meaning:

```svelte
<InsetPanel tone="warning" title="Warning: archiving removes guest access" as="aside">
	{#snippet icon()}<TriangleIcon />{/snippet}
	<p>Restore the board from Archive within 30 days to give guests access again.</p>
</InsetPanel>
```

With no title, start the body with the word instead (`<p><strong>Note:</strong> …</p>`).

## Which element

- `div` (default): part of the flow, no landmark.
- `aside`: tangential content a reader could skip, such as a tip. Named by the title.
- `section`: a pull-out that is a part of the page in its own right, such as a plan summary.
  Named by the title; give it a `titleLevel` so it sits in the outline.

## Retoning for a dark page

```css
.dark-band {
	--inset-panel-surface: #18181b;
	--inset-panel-ink: #fafafa;
	--inset-panel-muted: #a1a1aa;
	--inset-panel-accent: #fafafa;
	--inset-panel-info: #38bdf8;
	--inset-panel-success: #4ade80;
	--inset-panel-warning: #fbbf24;
}
```

The fills are mixed from each tone into `--inset-panel-surface`, so they darken with the page.
On a cream or tinted page, set `--inset-panel-surface` to the page colour for the same reason.
