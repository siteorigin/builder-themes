# Page container

A width primitive. Use one per band of content: the section around it owns vertical space and
background, the container owns the measure and the gutter.

## Sizes

| Size      | Content width | Use                            |
| --------- | ------------- | ------------------------------ |
| `prose`   | 65ch          | Articles, help pages, policies |
| `narrow`  | 48rem         | Forms, sign-in, checkout       |
| `default` | 72rem         | Marketing sections             |
| `wide`    | 80rem         | Headers, footers, dense grids  |
| `full`    | none          | Boards, tables, dashboards     |

The width is the content width. The box is `box-content`, so the gutter (16 px, 24 px from
`sm`, 32 px from `lg`) sits outside it. A `default` container therefore starts on the same x as
the inner column of every PageSugar section.

## A full-bleed band

```svelte
<div class="bg-zinc-950 py-24 text-zinc-50">
	<Container>
		<h2 class="text-3xl font-semibold tracking-tight">Plan the next quarter in one afternoon</h2>
	</Container>
</div>
```

## An article inside a page layout

```svelte
<Container as="main" size="wide">
	<Container as="article" size="prose">
		<!-- 65ch, centred, no second gutter -->
	</Container>
</Container>
```

## Changing the gutter

```css
.docs-page {
	--page-container-gutter: clamp(1.5rem, 6vw, 5rem);
}
```
