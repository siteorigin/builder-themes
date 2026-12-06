# Quantity stepper

A whole number with a decrease and an increase button, joined into one shape. Use it for cart
quantities, guest and ticket counts, and seats.

## Committing changes

`value` is bindable, and every change the stepper makes is a clamped whole number. `onChange` runs once for each
committed change:

- a press on either button,
- an arrow, Page Up, Page Down, Home or End key in the field,
- a typed value when the field loses focus or Enter is pressed.

Typing itself never calls `onChange`. An empty field, or one left holding only a minus sign,
goes back to the last value on blur. An edit that is not a whole number (a decimal point, a
letter) is refused as it is typed or pasted.

The stepper reads `value` inside the current bounds, but it does not write back when you change
`value`, `min` or `max` yourself. If you lower `max` below the current value, set `value` too.

## Limits and messages

`min` defaults to 0 and `max` to no limit. At a bound the matching button stays focusable but
does nothing, and `minMessage` or `maxMessage` appears under the control, is announced politely
and becomes the button's description. The line is reserved whenever either message is set, so
reaching a limit moves nothing on the page.

The stepper only shows limits you pass. Check stock and order rules on your server.

## Saving to a server

Set `pending` while your save runs. The value is muted and read-only and the buttons ignore
presses, so a second change cannot race the first. Clear it when the save settles, and set
`value` back if the server refused the change.

## Translating

Pass `decreaseLabel` and `increaseLabel` in the page's language; the built-in names are English
("Decrease quantity of Linen shirt"). Under `dir="rtl"` the decrease button moves to the right.
