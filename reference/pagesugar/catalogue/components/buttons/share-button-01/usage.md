# Share button

## How a press is decided

The choice happens at the moment of the press, never on the server:

1. If `preferNative` is true and `navigator.share` exists and `navigator.canShare({ url, title, text })`
   accepts the data, the device's share sheet opens and the panel stays shut.
   - It resolves: `onShare({ method: 'native', ok: true })`.
   - It is cancelled (`AbortError`): `onShare({ method: 'native', ok: false })`, nothing on screen.
   - It is refused for another reason (no user activation, blocked in a frame, data the platform
     will not take): `onShare({ method: 'native', ok: false })` and the panel opens instead.
2. Otherwise the panel opens below the trigger.

While a share sheet is open, further presses are ignored.

## Building targets

Targets are plain links. Encode everything you put in a query string:

```ts
const targets = [
	{
		label: 'Share by email',
		href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`
	},
	{ label: 'Send as a text message', href: `sms:?&body=${encodeURIComponent(`${title} ${url}`)}` },
	{
		label: 'Share on WhatsApp',
		href: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`
	},
	{
		label: 'Share on LinkedIn',
		href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
	}
];
```

`https:` links open in a new tab with `rel="noopener noreferrer"`; `mailto:` and `sms:` hand off
in place. The row's mark is read from the scheme: an envelope, a speech bubble or a globe.

## Copying

Copy tries `navigator.clipboard.writeText(url)` first, then the legacy copy command. If both are
refused, the panel says so and leaves the link selected in its field so Ctrl+C or a long press
finishes the job. "Copied" holds for two seconds and a second press restarts the timer.

## Inside an iframe

Embedded pages need the frame to delegate both features, or the press always opens the panel and
copying falls back to the legacy command:

```html
<iframe src="…" allow="web-share; clipboard-write"></iframe>
```
