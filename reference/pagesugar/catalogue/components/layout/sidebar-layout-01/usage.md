# Content-and-sidebar layout

A fluid main column beside a fixed-width sidebar landmark, with one hairline between them. Put
it inside your own page container and give both regions their own content.

```svelte
<SidebarLayout sidebarLabel="On this page" sidebarElement="nav" side="end" sidebarWidth="sm" sticky>
	{#snippet sidebar()}…contents…{/snippet}
	<article>…</article>
</SidebarLayout>
```

## Choosing the props

| You have                        | Use                                                            |
| ------------------------------- | -------------------------------------------------------------- |
| Docs or help section navigation | `side="start"`, `sidebarElement="nav"`, `sm` or `md`, `sticky` |
| An "On this page" contents list | `side="end"`, `sidebarElement="nav"`, `sm`, `sticky`           |
| Filters beside a listing        | `side="start"`, `sidebarElement="aside"`, `md`                 |
| Details or related links        | `side="end"`, `sidebarElement="aside"`, `lg`                   |

## Sticky and the header

A sticky sidebar stops 2rem below `--sidebar-layout-offset` and ends 2rem above the bottom of
the screen; anything taller scrolls inside it, with its top and bottom edges fading while there
is more to see. Set the offset to your sticky header's height:

```css
:root {
	--sidebar-layout-offset: 4rem;
}
```

Inside `site-shell-01` with `stickyHeader`, you can leave it unset: the layout takes the larger
of the variable and the shell's measured header height. An ancestor with `overflow: hidden`, `auto` or `scroll` between the
layout and the page becomes the scroll container the sidebar sticks to, so it stops sticking.

## Order

The DOM order follows `mobilePosition`: `before` puts the sidebar first, `after` puts it after
the content. It defaults to `before` for a start sidebar and `after` for an end one, so the
reading order matches the screen at every width. Filters usually belong before the results;
a table of contents after the article. Long section navigation with no drawer of your own also
reads better after the article on a phone (`mobilePosition="after"`): the visitor opened the
page for the article, and keyboard users then reach it before the menu on every screen.

## Container, not viewport

The split happens when the layout itself is 56rem wide (896 px at the default root size), so
it stays stacked inside a narrow column on a desktop. Swap the `@4xl:` prefixes for `lg:` if
you want a viewport breakpoint.

## Wide content

The main track is `minmax(0, 1fr)` with `min-w-0`, so a wide table or code block cannot push
the sidebar off screen, but unwrapped it spills past the column: wrap it in an element with
`overflow-x-auto`, `tabindex="0"` and a label.
