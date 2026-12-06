## Where it goes

The component is the Menu button and the drawer it opens. Put it in your header where the button should sit and hide it at the width where your inline navigation takes over:

```svelte
<div class="lg:hidden">
	<MobileNavDrawer {items} cta={{ label: 'Get started', href: '/signup' }} />
</div>
```

It does not decide the breakpoint. If the viewport can grow past it while the drawer is open, close it from the parent with `bind:open`.

## Marking the current page

The drawer never reads the router. Pass the current pathname, for example `page.url.pathname` from `$app/state` in SvelteKit. The link whose `href` matches it (query, hash and a trailing slash are ignored) gets `aria-current="page"`, a quiet fill and a heavier weight.

## Closing

Escape, the close button, a press on the backdrop and choosing any link inside the drawer all close it, and focus goes back to the Menu button. Links inside the `content` and `footer` snippets close it too. Anything else that should close it, such as a button that changes the language, calls the `close` function the `content` snippet receives, or sets `open` to `false` through `bind:open`.

## Nested navigation

`items` is a flat list. For grouped destinations, pass a mobile navigation accordion in the `content` snippet; it replaces `items` and `secondaryItems` inside the same nav landmark, and the call to action stays pinned to the foot.

## Before JavaScript runs

On the server the Menu button renders as a link to a hidden full-screen list of the same links, which the browser shows through `:target`. After hydration the link becomes the button and the list is replaced by the dialog. A visitor who had already opened the list lands in the open drawer.

## Other languages

Pass `title`, `triggerLabel`, `closeLabel` and `navLabel` in the page's language. Text direction comes from the document: in `dir="rtl"` the end side is the left edge, and the panel enters from there.
