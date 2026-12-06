# Choice cards

Radio or checkbox choices set as cards, for delivery methods, plan choice, add-ons and
onboarding questions. Each card is a `<label>` around a native input, so the group works in a
plain HTML form: clicking anywhere on a card chooses it, the arrow keys move between radios, and
the checked values submit with the form without JavaScript.

```svelte
<script lang="ts">
	import ChoiceCards from '$lib/components/choice-cards-01/ChoiceCards.svelte';

	let delivery = $state('standard');
</script>

<form method="post">
	<ChoiceCards
		legend="How should we get your order to you?"
		name="delivery"
		bind:value={delivery}
		required
		options={[
			{
				value: 'standard',
				title: 'Standard delivery',
				description: 'Two to three working days.',
				meta: '£3.95'
			},
			{
				value: 'express',
				title: 'Next-day delivery',
				description: 'Order by 2 pm.',
				meta: '£7.50'
			},
			{
				value: 'collect',
				title: 'Collect from the shop',
				description: 'Ready from 10 am.',
				meta: 'Free'
			}
		]}
	/>
	<button type="submit">Continue to payment</button>
</form>
```

## Radio or checkbox

`type="radio"` (the default) takes a string `value`; `type="checkbox"` takes a `string[]` and
reports the chosen values in option order. A value of the wrong shape is treated as nothing
chosen. Radios carry a round mark and checkboxes a square one, so one-of and many-of read
differently at a glance.

## Columns and rows

`columns` is the most the grid reflows up to, measured against the component's own width (a
container query), not the viewport, and never more than the number of options, so one or two
cards fill the width instead of leaving empty tracks:

| `columns` | Under 448 px | 448 px and up | 672 px and up | 896 px and up |
| --------- | ------------ | ------------- | ------------- | ------------- |
| 1         | 1            | 1             | 1             | 1             |
| 2         | 1            | 2             | 2             | 2             |
| 3         | 1            | 2             | 2             | 3             |
| 4         | 1            | 2             | 2             | 4             |

Cards in a row share their internal lines through CSS subgrid: the media, the title line, the
description and the meta line each sit level across the row, and every card in a row is the
same height. Put the price or the one fact people compare in `meta`, which sits at the foot.

## Media

Give an option `image: { src, alt }`, or pass a `media` snippet that receives each option and
renders its own media (an icon, an inline SVG, a picture element). With `layout="stacked"` the
media fills the top of the card at 16:9; with `layout="row"` it sits beside the text at 96 px
wide, at the same 16:9, so one set of images serves both layouts. Give every option media, or none: a card without it leaves its media area empty
so the row's lines still line up.

`alt` defaults to empty, because the title usually says what the picture shows. Set it when the
image carries information the text does not.

## Validation

`error` shows a message under the legend with a mark and a hidden "Error:" prefix, turns every
card edge to the error colour and marks each input `aria-invalid`. The component never decides
when to show it; set it after your own validation, usually on submit.

`required` puts native `required` on every radio, so the browser blocks a submit with nothing
chosen. It also holds the error line open under the legend from the first render, so the cards
stay put when a message arrives or clears. An optional group adds the line only when `error` is
set. The held line is one line tall: keep required errors short ("Choose how you want
to receive your order"), as a second line would still push the cards down. HTML has no group-level required for checkboxes, so with `type="checkbox"` it only adds
the legend's marker; check the count yourself.

## Retone

Every colour goes through a `--choice-cards-*` variable. For a cream bakery page:

```css
.checkout {
	--choice-cards-accent: #7c2d12;
	--choice-cards-surface: #fffdf8;
	--choice-cards-hairline: rgb(68 32 8 / 0.14);
}
```
