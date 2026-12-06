# Newsletter footer

A site footer led by a newsletter signup. The signup is one field-and-button row under a short
title, with the link groups beside it (`signupPlacement="side-column"`, the default) or below it
(`"top-band"`), and a bottom bar for the copyright line and policy links. The signup and every
link group hang from the same ink rule.

## Connecting a provider

`onSubscribe(email)` receives the trimmed address and must resolve `{ ok: true }` or
`{ ok: false, message }`. Call your own server route from it; keep provider keys on the server.
A rejected promise, or an empty `message`, shows `errorMessage`.

```ts
async function subscribe(email: string): Promise<SubscribeResult> {
	const response = await fetch('/api/newsletter', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ email })
	});
	if (response.ok) return { ok: true };
	return { ok: false, message: 'We could not subscribe that address. Please try again.' };
}
```

If your provider sends a confirmation email, say so in `successMessage`.

## Without JavaScript

Every link and the bottom bar work before hydration. The submit button stays disabled until the
component hydrates, so the form never submits natively and never puts an address in a URL. If
you need a no-script signup, give the form a server action in the source.

## Dark palette

Set these on the footer or any ancestor:

```css
.site-footer {
	--footer-newsletter-surface: #09090b;
	--footer-newsletter-field: #18181b;
	--footer-newsletter-ink: #fafafa;
	--footer-newsletter-muted: #a1a1aa;
	--footer-newsletter-rule: #fafafa;
	--footer-newsletter-hairline: rgb(255 255 255 / 0.1);
	--footer-newsletter-accent: #fafafa;
	--footer-newsletter-on-accent: #09090b;
	--footer-newsletter-control-border: #6b6b70;
	--footer-newsletter-success: #4ade80;
	--footer-newsletter-error: #f87171;
	--footer-newsletter-color-scheme: dark;
}
```

## Consent

There is no consent checkbox. If you need explicit consent, add a required checkbox inside the
form in the source and record its wording, time and source on your server when `onSubscribe` is
called.
