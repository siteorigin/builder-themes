# Status badge

A status badge shows a state that comes from your data: a service that is operational, an order
that is paid, a job that failed. You pass the key; the map decides the label, the tone and the
shape. It never changes on its own and never does anything when clicked.

## The map is the design decision

```ts
import type { StatusMap } from '$lib/components/status-badge-01/statuses.js';

const orderStatuses: StatusMap = {
	paid: { label: 'Paid', tone: 'success' },
	awaiting: { label: 'Awaiting payment', tone: 'info' },
	refunded: { label: 'Refunded', tone: 'neutral' },
	disputed: { label: 'Disputed', tone: 'warning' }
};
```

Keep the map in one place and reuse it everywhere the status appears, so "Disputed" is the same
colour and shape on the order list, the order page and the email preview. A map you pass
replaces the defaults; spread `DEFAULT_STATUSES` in if you want both.

## Picking a tone

- **success**: done or healthy. Paid, operational, complete.
- **info**: in progress or scheduled, nothing wrong. Pending, maintenance, syncing.
- **warning**: needs a look. Degraded, disputed, overdue.
- **danger**: broken or blocked. Failed, outage.
- **neutral**: finished without a verdict, or not started. Draft, cancelled, refunded.

Each tone has its own shape (a check disc, a clock, a triangle, a square, a ring), so a column
of statuses still reads for someone who cannot tell green from red. Override `icon` per entry
only when the default shape says the wrong thing.

## Unknown keys

A key that is not in the map renders neutral, labelled with `fallbackLabel` or the key itself,
and logs a warning in development. It never renders blank, so a new backend state shows up as
something you can see and fix.

## Updating in place

The badge is not a live region. If it changes while the page is open (a deploy finishing, a
payment clearing), wrap it:

```svelte
<span role="status"><StatusBadge {status} /></span>
```
