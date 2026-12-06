# QR code display

Use it where someone may want the same destination on another device: a desktop page handing
off to a phone, a ticket, a printed notice.

## Text beside the code

The code is never the only way in. Keep `showValue` on unless the same destination is offered
elsewhere on the page (a button, or the Wi-Fi case where the password should stay off screen).

## Phones

A visitor reading the page on a phone cannot scan it. Pair the code with a direct link:

```svelte
<a href={url} class="sm:hidden">Open the board</a>
<QrCode value={url} label="QR code linking to the board" class="max-sm:hidden" />
```

## Sizes

- 96 px: short URLs only (a footer, a receipt).
- 160 px (default): on-screen handoff.
- 192 px and up: codes scanned at arm's length, and long or Q and H level values.
