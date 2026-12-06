# Split layout

A layout primitive: two regions, one grid, nothing painted. Put it inside your own section
container and give each region its own content.

```svelte
<SplitLayout ratio="2:3" align="center">
	{#snippet primary()}…text…{/snippet}
	{#snippet secondary()}…image…{/snippet}
</SplitLayout>
```

## Choosing the props

| You have                             | Use                                                       |
| ------------------------------------ | --------------------------------------------------------- |
| Text beside a screenshot or image    | `ratio="2:3"` or `"1:1"`, `align="center"`                |
| A description beside a details panel | `ratio="2:1"`, `align="start"`, `gap="md"`                |
| Text beside a colour field or map    | `align="stretch"`, media with `h-full`                    |
| Alternating feature rows down a page | `reverse` on every other instance                         |
| A split inside a narrow app column   | `breakpoint="lg"`, or leave it: it measures its own width |

## Reading order

The markup is always primary, then secondary. `reverse` and `stackOrder="secondary-first"`
only move the regions on screen. That is safe when the region you move ahead is media; if it
holds links, fields or text that should be read first, put that content in `primary` instead
of reordering.

## Container, not viewport

`breakpoint` is a container query on the root, so `md` means "this component is at least
42rem wide" (672 px at the default root size, which a 768 px screen's content column clears), not "the screen is". A split in a 40rem card on a desktop stays stacked, which is
usually what you want. Replace the `@2xl:` and `@4xl:` prefixes with `md:` and `lg:` if you
prefer viewport breakpoints.

## What the snippets own

The columns shrink to fit, but the content inside them is yours. Break long words and URLs
with `break-words`, give images `w-full` (or `h-full object-cover` with `align="stretch"`), and
put wide tables or code blocks in their own `overflow-x-auto` wrapper. Inside a shrink-to-fit
parent such as an inline-block or a non-growing flex item, give the component a width: its
container query means it sizes from its parent, not from its content.
