# Timestamp

An inline `<time>` element for comments, posts, feeds and audit logs. It shows an instant as an
absolute date or as a relative phrase, and always carries the exact instant twice: as an ISO
`datetime` attribute for machines, and as the full weekday, date, time and zone in visually
hidden text for screen readers.

```svelte
<script lang="ts">
	import Timestamp from '$lib/components/timestamp-01/Timestamp.svelte';
</script>

<p class="text-sm text-zinc-500">
	Amara Osei commented
	<Timestamp value={comment.createdAt} locale="en-GB" timeZone="Europe/London" />
</p>
```

## Server first, relative after mount

The server always renders the absolute text, whatever the mode. The relative phrase is computed
in an effect once the component has mounted, against the browser's clock. So the HTML never
depends on when the request ran, the clock never causes a hydration mismatch, and visitors without JavaScript
still see a correct date.

In `auto` mode (the default) an instant within `relativeThresholdDays` of now (7 by default)
reads as a phrase and an older one keeps its date. `relative` never switches; `absolute` never
computes a phrase and starts no timer.

## Values

Pass an ISO 8601 instant with `Z` or an offset (`2026-10-21T14:05:00+01:00`), or a `Date`. A date
alone (`2026-10-21`) reads as midnight UTC. A time without an offset, an impossible date such as
30 February, or any other string renders `fallback` with no `datetime` attribute.

## Locale and time zone are yours to pass

Both are required, because guessing them on the server is how timestamps end up an hour out.
Read them from the signed-in user's profile, or from a cookie the browser sets, and pass them
down. The relative phrases come from `Intl.RelativeTimeFormat` with `numeric: 'auto'`, so
"yesterday", "in 2 days" and their equivalents in Arabic, German or Japanese need no
translation table.

## Refresh

Relative text refreshes every `refreshSeconds` (60 by default). The timer pauses while the tab
is hidden, re-reads the clock when it comes back, and is cleared when the component is
destroyed. Updates are silent: there is no live region. Pass `refreshSeconds={0}` for static
pages or very long lists.

## Previews and tests

Pass `now` to fix the current time. The phrase is then computed against it and never refreshes,
which is what the catalogue preview uses to show "3 hours ago" on every visit.
