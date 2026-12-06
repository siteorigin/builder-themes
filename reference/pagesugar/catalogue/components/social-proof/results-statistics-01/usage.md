# Results statistics

A band of headline figures. Each figure is paired with a label that says what it measures and a
context line that says when, and can point at a numbered note that says how it was counted.

## Writing figures that hold up

- Pass `value` exactly as it should read, with its unit: `"12,400"`, `"99.95%"`, `"14 ms"`. The
  component never formats, rounds or animates it.
- Give every figure a context line with a date or period. An undated figure goes stale without
  anyone noticing.
- Use a note for anything a reader could reasonably ask about: what was counted, what was left
  out, the period, and who checked it. A note qualifies a figure; it cannot rescue a misleading
  one.
- One note can explain several figures. Each figure that cites it gets its own back link.

## Layouts and tones

| Prop     | Value      | Result                                                        |
| -------- | ---------- | ------------------------------------------------------------- |
| `layout` | `row`      | Up to four figures across from `lg`; they pair up below it    |
|          | `grid`     | Two by two                                                    |
|          | `split`    | Heading on the left, figures and notes on the right from `lg` |
| `tone`   | `plain`    | No background; sits on the page                               |
|          | `panel`    | Content on a raised surface with a hairline edge              |
|          | `inverted` | A full-width dark band                                        |

`intro` is a snippet rendered under the description, for a link to the full report:

```svelte
<ResultsStatistics layout="split" title="What your donations did last year" {stats} {notes}>
	{#snippet intro()}
		<a href="/annual-report-2025">Read the 2025 annual report</a>
	{/snippet}
</ResultsStatistics>
```

## Retoning for a tinted page

```css
.results-statistics {
	--results-statistics-surface: #f5f0e6;
	--results-statistics-ink: #292524;
	--results-statistics-muted: #57534e;
	--results-statistics-hairline: rgb(41 37 36 / 0.12);
	--results-statistics-accent: #9a3412;
}
```

The inverted band reads `--results-statistics-inverted-*` instead, so a light retone never leaks
into it. Set those separately if you use `tone="inverted"`.

## Other languages

Translate `noteLabel`, `backLabel` and `notesLabel` with the page. Under `dir="rtl"` the layout
mirrors, tracking resets and the back-link glyph flips.
