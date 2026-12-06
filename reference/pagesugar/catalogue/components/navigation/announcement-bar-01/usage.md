# Announcement bar

Place the bar above your site header, full width. It holds one sentence: an optional badge or
icon, the message, and an optional link.

## Dismissal without a flash

Dismissal is stored in `localStorage` under `announcement-bar:dismissed:<id>`. A bar
dismissed on an earlier visit is hidden by a tiny inline script that runs just before the bar's
markup is parsed, so it never paints, and is removed on hydration. Change `id` to show a new announcement to everyone
again.

If your site sends a Content Security Policy without `'unsafe-inline'` for scripts, that
script is blocked and the bar hides only after hydration. Resolve dismissal on the server
instead:

```svelte
<!-- +layout.svelte -->
{#if !data.announcementDismissed}
	<AnnouncementBar
		id="halcyon-3"
		message="Halcyon 3 ships on 14 October."
		now={data.now}
		onDismiss={(id) => {
			document.cookie = `announcement-dismissed=${encodeURIComponent(id)}; path=/; max-age=31536000; samesite=lax`;
		}}
	/>
{/if}
```

```ts
// +layout.server.ts
export const load = ({ cookies }) => ({
	now: new Date().toISOString(),
	// Compare with the id the layout renders; a new id shows again.
	announcementDismissed: cookies.get('announcement-dismissed') === 'halcyon-3'
});
```

## Expiry

Pass `expiresAt` and the request time as `now` from a server load. The comparison happens
during SSR, so an expired bar produces no markup at all. Without `now`, the server cannot know
the time the component should use, so the bar renders and is removed after hydration.

## Stacking with a utility bar

The announcement goes first, above any utility bar and the header. Match the gutters
(`px-4 sm:px-6 lg:px-8`) and container width (`max-w-7xl`) to your header so the sentence and
the brand share a left edge when `align="start"`.
