# Load more button

Place the control directly after the list it pages through. It fills its parent's width, so the
closing rule spans the list; constrain it with the `class` prop if the list is narrower.

## The onLoadMore contract

`onLoadMore` is called once per press. Fetch the next page, append it to your own list state, and
resolve one of:

- `{ ok: true, added, hasMore }`: `added` is announced ("12 more items loaded"); when `hasMore` is
  false the button is replaced by `endLabel`.
- `{ ok: false, message }`: the message takes the count's line and the button becomes a retry. A
  rejected promise or an empty message shows `errorMessage`.

Keep `shown` (and `total`, when you know it) in step with your list. The control shows what it
is given; it does not count items itself.

## Focus

Without `focusTarget`, focus stays on the button so a keyboard user can press again. Pass
`focusTarget` to move focus to the first new item instead; return a link inside the item when
there is one. If the button is replaced by the end line while it has focus, focus moves to that
line rather than falling back to the top of the page.

## Other languages

`formatCount(shown, total)` and `formatLoaded(added)` replace the English wording. Pass the
button labels and `endLabel` as props.

## Back button

The control does not touch the URL. If returning to the list should restore the pages already
loaded, store the cursor or page count in a query parameter inside `onLoadMore`.

## Resetting the list

When a filter or search replaces the list, wrap the control in `{#key filter}` so it starts
fresh: its pending state, failure and end state belong to the old list. Ignore responses for an
old filter inside `onLoadMore` as well, since the control cannot tell which list a late
response belongs to.
