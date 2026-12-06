# Search query field

A search box that is a plain GET form first. With no script at all, typing and pressing Enter
goes to `action?q=…`, which is how site and docs search should work. JavaScript adds the clear
button, Escape to clear, the shortcut and the two callbacks.

```svelte
<SearchQueryField
	label="Search Halcyon docs"
	placeholder="Search the docs"
	action="/docs/search"
	shortcut="/"
	class="w-full max-w-72"
/>
```

## Give it a width

The form is a container (its submit button collapses to an arrow under 24rem), so it sizes from
its parent rather than its content. In a flex header pass `class="flex-1"` or a width.

## Handling the search yourself

`onSearch` turns off navigation and hands you the query. Keep it off when a results page exists:
the GET form already works, survives a failed script and gives every search a URL.

```svelte
<SearchQueryField
	label="Search orders"
	onSearch={(q) => goto(`/orders?q=${encodeURIComponent(q)}`)}
/>
```

## Live filtering

`onInput` fires once typing pauses for `debounceMs` (250 by default), never on mount, and straight
away with `''` when the field is cleared. Use it to filter a list that is already on the page,
and announce the count from your own status region:

```svelte
<script lang="ts">
	let filter = $state('');
	const shown = $derived(boards.filter((b) => b.name.toLowerCase().includes(filter.toLowerCase())));
</script>

<SearchQueryField label="Filter boards" size="sm" onInput={(q) => (filter = q.trim())} />
<p role="status">{shown.length} of {boards.length} boards</p>
```

If both callbacks are set, pressing Enter flushes a pending `onInput` before `onSearch`, so the
two never disagree.

## Shortcut

`shortcut="/"` focuses the field when `/` is pressed anywhere on the page, unless focus is in
another field or a modifier key is held. The chip showing it hides on focus, once there is a
query, and on touch screens. Only single keys are handled.

A single-character shortcut gets in the way of people using speech input or switching keyboards,
so WCAG 2.1.4 asks for a way to turn it off. Drive the prop from a setting:

```svelte
<SearchQueryField label="Search Halcyon docs" shortcut={prefs.shortcuts ? '/' : undefined} />
```

## Retoning

On a `#09090b` header:

```css
.header {
	background: #09090b;
	color-scheme: dark;
	--search-query-field-accent: #fafafa;
	--search-query-field-on-accent: #09090b;
	--search-query-field-ink: #fafafa;
	--search-query-field-muted: #a1a1aa;
	--search-query-field-placeholder: #a1a1aa;
	--search-query-field-hairline: rgb(255 255 255 / 0.35);
	--search-query-field-surface: #18181b;
}
```
