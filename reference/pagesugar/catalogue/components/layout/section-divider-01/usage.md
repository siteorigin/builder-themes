# Section divider

Four ways to separate content, all from one component:

| Variant | Renders                                         | Exposed as                  |
| ------- | ----------------------------------------------- | --------------------------- |
| `rule`  | a one-pixel hairline (`hr`)                     | separator, or hidden        |
| `label` | a hairline split by visible text                | separator named by the text |
| `wave`  | one long, uneven swell from one tone to another | always hidden               |
| `slant` | a straight edge from one tone to another        | always hidden               |

## Rules and labels

Use a rule or label where the content changes topic: two releases in a changelog, the chapters of
a course, "or" between two ways to sign in. Between things that space already separates, you
probably want no divider at all; where you want one for rhythm only, pass `decorative`.

```svelte
<SectionDivider />
<SectionDivider variant="label" label="or" spacing="sm" />
<SectionDivider variant="label" label="Week 2 · Shaping and proofing" />
```

A long label wraps, up to about 75 characters a line, with its lines filling its box. Each rule keeps at least 32 px, so the label never
squeezes them away on a phone.

## Shapes between sections

Put a wave or slant directly between two full-width sections. It paints no section of its own:
the upper region is the `fromTone` surface and the lower region the `toTone` surface, and it
tucks one pixel under each neighbour so no sub-pixel crack opens between them.

```svelte
<section class="py-24">…</section>
<SectionDivider variant="wave" fromTone="default" toTone="muted" />
<section class="bg-zinc-100 py-24">…</section>
```

The shape only looks seamless when its surfaces match your sections. The defaults are
`transparent` (the page), `#f4f4f5` (`bg-zinc-100`) and `#09090b` (`bg-zinc-950`). Set them once,
on a page wrapper:

```css
.page {
	--section-divider-surface: #fffdf8;
	--section-divider-muted-surface: #f5efe6;
	--section-divider-inverse-surface: #1c1917;
}
```

With `section-wrapper-01`, point the divider at the wrapper's tokens so one retone moves both:

```css
.page {
	--section-divider-muted-surface: var(--section-wrapper-muted-surface, #f4f4f5);
	--section-divider-inverse-surface: var(--section-wrapper-inverse-surface, #09090b);
}
```

`spacing` sets the shape's depth rather than a margin: the sections either side already have
their padding. The depth steps up with the viewport so the angle stays low on a phone.

## Right to left

Shapes mirror under `dir="rtl"`, so the lower tone still rises toward the end of the line.
