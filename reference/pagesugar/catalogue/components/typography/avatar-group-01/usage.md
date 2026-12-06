# Avatar group

A list of faces for the people on something: a board, a class, a course. Up to `max` faces show,
then a `+N` bubble counts the rest.

## The count

`N` is `(total ?? people.length)` minus the faces shown. Pass `total` when `people` is a sample
(the first five learners of 1,284), and take it from the same query that produced the sample.
The component never rounds, estimates or pads it. The bubble formats `N` with
`Intl.NumberFormat(locale)`, so `1279` becomes `+1,279` and the bubble widens into a pill
rather than shrinking its type. Write the caption's number yourself from the same total.

## The ring

Overlapping faces are cut apart by a two-pixel ring in `--avatar-group-ring`. It has to be the
colour of the surface directly behind the group, or it shows as an outline:

```svelte
<div class="rounded-xl bg-zinc-50 p-4 [--avatar-group-ring:#fafafa]">
	<AvatarGroup people={members} label="Reviewers" />
</div>
```

On a photo or gradient, use `overlap={false}`.

## Stacking and focus

The first face sits on top. A hovered link rises above its neighbours and lifts by two pixels;
a keyboard-focused link rises above everything so its focus ring is never covered. The root
isolates its stacking, so none of this escapes onto your page.

## Images

A face without `src`, or whose image fails to load, shows the name's initials on the neutral
fill at the same size. That fallback is the only client-side work the component does.
