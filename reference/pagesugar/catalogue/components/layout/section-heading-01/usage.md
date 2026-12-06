## Placing it in a section

Copy `SectionHeading.svelte` into `src/lib/components/section-heading-01/`. The heading draws text and an optional action and nothing else: no padding, no background, no container. Put it at the top of your own section and name the section after it:

```svelte
<section aria-labelledby="faq-heading" class="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
	<SectionHeading id="faq-heading" eyebrow="Help" title="Questions before you switch" />
	<!-- the section's content -->
</section>
```

## Level and size

`level` sets the tag and `size` sets the look, and neither affects the other. An h1 page introduction can use `xl`, a section `md`, a subsection inside a long page `level={3} size="sm"`.

| Size | Title (phone → wide) | Eyebrow gap | Description |
| ---- | -------------------- | ----------- | ----------- |
| `sm` | 24 px                | 8 px        | 16 px       |
| `md` | 30 → 36 px           | 8 px        | 16 → 18 px  |
| `lg` | 36 → 48 px           | 8 px        | 18 px       |
| `xl` | 36 → 48 → 60 px      | 8 px        | 18 px       |

Leading and tracking tighten as the title grows. All of it lives in three maps at the top of the script.

## The action

Pass `actionLink={{ label, href }}` for the built-in outline link with an arrow. For anything else (a filled button, a button that opens a dialog, two links) pass a snippet; it takes precedence:

```svelte
<SectionHeading title="Check-ups, cleans and everything after">
	{#snippet action()}
		<a href="/book" class="rounded-lg bg-zinc-900 px-5 py-3 text-sm font-medium text-white">
			Book a check-up
		</a>
	{/snippet}
</SectionHeading>
```

Start-aligned, the action sits beside the text from the `md` breakpoint, on the text's last baseline (the description's last line, or the title's when there is no description), and drops below the text on phones. Centred, it always sits below.

## Retoning

| Variable                     | Default          | Draws                    |
| ---------------------------- | ---------------- | ------------------------ |
| `--section-heading-ink`      | `#18181b`        | Title, link label        |
| `--section-heading-muted`    | `#52525b`        | Description              |
| `--section-heading-eyebrow`  | `#52525b`        | Eyebrow                  |
| `--section-heading-hairline` | `rgb(0 0 0/.12)` | Built-in link outline    |
| `--section-heading-accent`   | `#18181b`        | Built-in link focus ring |

On a dark band:

```svelte
<div
	class="bg-zinc-950"
	style="--section-heading-ink: #fafafa; --section-heading-muted: #a1a1aa; --section-heading-eyebrow: #a1a1aa; --section-heading-hairline: rgb(255 255 255 / 0.16); --section-heading-accent: #fafafa;"
>
	<SectionHeading title="Plan the quarter where the work happens" />
</div>
```
