# Vertical stack

A layout primitive: it spaces its children in one column and paints nothing itself. Use it
wherever you would otherwise put `mt-*` or `space-y-*` on a run of siblings.

## The gap scale

| Preset | Gap                      | Typical use                                  |
| ------ | ------------------------ | -------------------------------------------- |
| `0`    | 0                        | Rows that draw their own boundaries          |
| `xs`   | 4 px                     | A value and its caption, tight totals        |
| `sm`   | 8 px                     | Label to field, heading to description       |
| `md`   | 16 px                    | Paragraphs, list items, fields in a dense UI |
| `lg`   | 24 px, 32 px from 640 px | Groups in a form or card, text to its action |
| `xl`   | 48 px, 64 px from 640 px | Whole groups in a section                    |

Each step is at least three times the step two below it, which is the proximity ratio that makes
a group read as a group. Nest them:

```svelte
<Stack gap="lg">
	<Stack gap="sm">
		<h2>Invite guests to Q4 roadmap</h2>
		<p>Guests can comment on the timeline but can't move work.</p>
	</Stack>
	<Stack gap="sm">
		<label for="emails">Email addresses</label>
		<input id="emails" />
	</Stack>
</Stack>
```

The two large steps change at the viewport's 640 px breakpoint. In a narrow sidebar on a wide
screen, pick one step smaller.

## Alignment

`align="stretch"` (the default) makes every child as wide as the stack, which suits fields and
cards. A button or badge stretches too, so use `align="start"` on the stack that holds them.
In every alignment a child is held to the stack's width, so a long URL cannot push it out;
the text itself still needs `break-words` to wrap. That cap sits in the components layer, so a
`max-w-*` class on a child wins.

## Pushing a child to the end

Give the stack a height and put `mt-auto` on the child:

```svelte
<Stack gap="md" class="h-full">
	<h3>Team</h3>
	<p>For teams up to 50.</p>
	<a class="mt-auto" href="/signup">Choose Team</a>
</Stack>
```

## Lists

`as="ul"` and `as="ol"` drop the markers and add `role="list"`, because Safari stops announcing
a list once its markers are gone. An ordered list therefore shows no numbers: write them into
each `li`. Padding and margin on the list are reset by Tailwind's preflight.

## Empty

An empty stack renders an element with no height. Render your own empty state instead.
