# Lead paragraph

The paragraph that opens a page, an article or a hero, set one step above the body copy and
softer than the heading above it. It is always a `<p>`: the emphasis is visual and never
enters the outline.

```svelte
<script lang="ts">
	import LeadParagraph from '$lib/components/lead-paragraph-01/LeadParagraph.svelte';
</script>

<h1 class="text-4xl font-semibold tracking-tight">Bring clients into the plan</h1>
<LeadParagraph class="mt-5">
	Guests can read the roadmap, comment on milestones and follow the dates that affect them.
</LeadParagraph>
```

## Sizes

| Size | Base       | From `sm`  | Tracking           | Use                          |
| ---- | ---------- | ---------- | ------------------ | ---------------------------- |
| `lg` | 18 / 28 px | 20 / 32 px | −0.011 → −0.013 em | page and section intros      |
| `xl` | 20 / 32 px | 24 / 36 px | −0.013 → −0.017 em | under a 48 px+ hero headline |

Both keep a 28em measure, about sixty characters, so the line length does not change when the
size does. Set `--lead-paragraph-measure` (in em) to change it.

## Centred under a hero

`align="center"` centres the text and the measure and balances the lines. Keep it to two or
three lines; a longer lead reads better start-aligned.

```svelte
<LeadParagraph size="xl" align="center" class="mt-6">
	Boards, milestones and dependencies share one timeline, so a slipped date moves everything that
	waits on it.
</LeadParagraph>
```

## Colour

The lead takes the surrounding text colour, and the default muted tone is a 72% mix of it. On a
dark band, set the band's text colour and leave the tokens alone. To tint it:

```svelte
<div style="--lead-paragraph-muted: #6b4a33">
	<LeadParagraph>Order by Thursday evening and we will hold your loaf until 11.</LeadParagraph>
</div>
```
