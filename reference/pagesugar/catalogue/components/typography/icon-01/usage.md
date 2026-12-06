# Icon

`label` is required, and it is the whole point: every icon on the page has made its
accessibility decision in the markup. `null` hides the icon from assistive technology; a string
names it.

```svelte
<script lang="ts">
	import Icon from '$lib/components/icon-01/Icon.svelte';

	const clock = 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.5V12l3 2';
	const warning = 'M12 3 22 20H2Z';
</script>

<!-- Decorative: the text beside it says the same thing. -->
<p class="text-sm text-zinc-600">
	<Icon label={null} path={clock} strokeMode /> Due Thursday 9 October
</p>

<!-- Meaningful: nothing else says "Overdue". -->
<Icon label="Overdue" size="sm" path={warning} class="text-amber-700" />
```

## Which one to choose

| The icon…                                     | label       | Renders                                   |
| --------------------------------------------- | ----------- | ----------------------------------------- |
| sits beside text that says the same thing     | `null`      | `aria-hidden="true"`, `focusable="false"` |
| is the only child of a button or link         | `null`      | the same; name the button instead         |
| carries meaning nothing else on the page does | `"Overdue"` | `role="img"`, `aria-label="Overdue"`      |

An icon-only button names the button, not the icon:

```svelte
<button type="button" aria-label="Close" class="grid size-11 place-items-center rounded-lg">
	<Icon label={null} size="md" path="M6 6l12 12M18 6 6 18" strokeMode />
</button>
```

## Sizes

| size      | Pixels | Stroke weight | Use                                  |
| --------- | ------ | ------------- | ------------------------------------ |
| (omitted) | 1em    | 1/12 of grid  | inside text: paragraphs, headings    |
| `xs`      | 12     | 1.25 px       | captions, badges                     |
| `sm`      | 16     | 1.75 px       | buttons, dense rows, beside 13–14 px |
| `md`      | 20     | 1.5 px        | navigation, lists                    |
| `lg`      | 24     | 1.5 px        | illustrations, empty states          |
| `xl`      | 32     | 2 px          | large illustrations                  |

Stroke weights are on-screen pixels, converted through the longer side of the `viewBox`, so a
set drawn on a 20 or 16 unit grid gets the same weight when it passes its own `viewBox`. A 1em icon drops by
0.125em so it centres on the capitals of the text around it rather than sitting on the baseline.

## Beside text that wraps

Centre the icon on the first line, not on the paragraph. Put it in a box exactly as tall as one
line of the text beside it (`h-6` for `text-base/6`):

```svelte
<p class="flex gap-3 text-base/6">
	<span class="flex h-6 items-center text-lg">
		<Icon label={null} path="M5 12.5l4.5 4.5L19 7.5" strokeMode />
	</span>
	<span>Guests can comment on milestones and follow the timeline without taking a paid seat.</span>
</p>
```

## Several shapes

Pass children when an icon needs more than one element, a `fill-rule`, or a filled part inside
an outline icon:

```svelte
<Icon label={null} strokeMode>
	<path d="M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM4 10h16" />
	<path d="M8 13h3v3H8Z" fill="currentColor" stroke="none" />
</Icon>
```

Children are drawing only. A `<title>`, link or `tabindex` inside them would add a tooltip or a
focus stop the icon otherwise never has.

## Right to left

Arrows and chevrons pass `mirror` and flip when their resolved direction is right to left (a
`dir="ltr"` island inside an Arabic page stays unflipped). Icons whose meaning has no
direction (a check, a clock, a calendar) leave it off.

## Alignment

A 1em icon sits at `vertical-align: -0.125em`, a fixed step at `middle`. Override with an
important utility, `class="align-baseline!"`: two alignment utilities on the same element are
resolved by Tailwind's order, not by which one you wrote last.
