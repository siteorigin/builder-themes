# Badge

A badge is a label, not a control. Use it to say what kind of thing an item is ("Beta",
"Business plan", "Vegan") or to flag one notable fact about it. It never changes on its own and
never does anything when clicked.

## Picking a tone

Most badges should be **neutral**. Colour earns its place when the label maps to a meaning a
reader already knows: success for done or safe, warning for "look before you go on", danger for
blocked or destructive, info for neutral system facts. **Accent** is for the one label you want
to pull the eye, such as "New" on a navigation item. A panel where every row carries a coloured
badge has no exceptions left to point at.

## Picking a variant

- **Soft** (default): a tint with a hairline ring. Quiet enough to sit beside body text.
- **Solid**: the strongest. One per view, at most.
- **Outline**: a ring only, for secondary facts beside a soft badge, such as a plan name.

## In a heading or a row

```svelte
<h3 class="text-base font-semibold">
	Guest access <Badge class="ms-2">Beta</Badge>
</h3>
```

The badge is `inline-flex` and sits on the text baseline. Keep a space or margin between it and
the text. Inside a flex row, put it after the label and let the row's `items-center` align it.

## Data-driven badges

If the label comes from a status field (`draft`, `in_review`, `merged`) and the tone should follow
it, map the field to a label and tone in your own code, or use a status badge component that does
the mapping for you. This component deliberately takes neither a status key nor a count.
