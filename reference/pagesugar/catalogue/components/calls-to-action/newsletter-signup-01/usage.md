## Connecting your email service

Copy `NewsletterSignup.svelte` into `src/lib/components/newsletter-signup-01/`. There are no extra runtime packages, but you must implement `onSubscribe` and connect it to a provider through your server.

The quick-start example calls `/api/newsletter`, which you must create. Keep provider credentials on the server. Replace the example mailing frequency and privacy note with your actual practices before publishing. Set `successMessage` to match the real outcome: an accepted request may still need email confirmation.

## Callback contract

```ts
onSubscribe: (email: string) => Promise<{ ok: true } | { ok: false; message: string }>;
```

- Called once per submission with the trimmed address; the input is read-only and repeat submits are
  ignored while pending.
- `{ ok: true }` shows `successMessage` and clears the input (and the consent checkbox, if any).
- `{ ok: false, message }` shows `message` (or `errorMessage` if empty) and keeps the input so the
  user can retry.
- A rejected promise shows `errorMessage`.
- Editing the address, or changing the consent checkbox, clears the previous success or error
  message. Feedback always describes the values it was produced for.

## Consent

Set `consentLabel` to render a required checkbox with that wording under the input. The browser
blocks submission until it is ticked, so `onSubscribe` is only ever called with consent given.
The component does not pass the wording, time or source to `onSubscribe`; record those on your
server, using the same text you passed as `consentLabel`.

## Colours

The button, focus rings and checkbox use two CSS variables, set on any ancestor:

```css
--newsletter-signup-accent: #1d4ed8;
--newsletter-signup-on-accent: #ffffff;
```

Keep the pair at 4.5:1 or better. The card, borders and message colours are Tailwind utilities in
the source.

## What you must implement elsewhere

| Responsibility                     | Where it belongs                           |
| ---------------------------------- | ------------------------------------------ |
| Storing subscribers                | Email provider                             |
| Server-side validation, rate limit | Your endpoint                              |
| Double opt-in confirmation         | Provider (tell users via `successMessage`) |
| Consent records                    | Your endpoint / provider                   |
| Unsubscribe and deletion requests  | Provider                                   |

## Preview

The catalogue preview supplies a fake `onSubscribe` that waits briefly and returns a fixed result
per fixture: success, a double opt-in success message, a returned error, an empty error message, a
rejected promise, a first failure followed by success, and a request that never settles. It is
labelled "Demonstration — no data is sent". It is not evidence of a working integration.
