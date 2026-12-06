# Radio group

A fieldset of native radios for one choice from a short, visible set: delivery speed, billing
interval, a survey answer. Because every option is a real `<input type="radio">` sharing one
`name`, the browser supplies the keyboard model (arrow keys move and select, one tab stop) and
the group submits with its form before any JavaScript runs.

## Options

Each option takes a `value` and a `label`, plus three optional fields:

- `description`: one or two short lines under the label, for what the option means.
- `meta`: a short note at the end of the label's line, for the one thing people compare across
  options (a price, a time, a size). It is set in tabular numerals and never wraps.
- `disabled`: the option stays visible, faded, and arrow keys skip it. Say why in its
  description.

The label alone names the radio; the description, the note and the group error describe it.

## Validation

The component never validates. Set `required` and the browser blocks an empty submit; set `error`
from your own code to show a message under the options. Clear it once the person chooses:

```svelte
<RadioGroup
	legend="Preferred appointment time"
	name="time-of-day"
	required
	{options}
	bind:value={time}
	error={submitted && !time ? 'Choose a time of day so we can offer you a slot.' : null}
	reserveError
/>
```

`reserveError` holds one line for the message, so content below does not move when it appears.

## Layout

Vertical is the default. `orientation="horizontal"` sets the options in a wrapping row once the
group is at least 24rem wide (a container query, so it responds to its column, not the
viewport), and stacks them below that. Use it for two to four short answers.

## What it does not do

- It does not style options as cards; that is the choice cards pattern.
- It does not let the person clear a choice once made. Add a "No preference" option when none
  is a valid answer.
