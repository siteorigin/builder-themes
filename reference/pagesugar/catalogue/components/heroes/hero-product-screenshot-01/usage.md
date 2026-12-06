# Product-screenshot hero

An opening section for a product page: the headline, a paragraph and one or two actions, then a
large screenshot of the product. The screenshot is wider than the copy, starts on the same left
edge as the headline, and sits in a browser frame, a phone frame or no frame at all.

## The screenshot

Use a real screenshot of your product, exported at about twice the size it is shown at (about
2300 px wide for the browser frame, 640 px for the phone), and pass its real `width` and
`height`. They reserve the image's space before it loads.

Write `alt` as a description of what the interface shows: "The Q4 roadmap board with four
columns of cards, from Planned to Done", not "Screenshot of our app". Do not rely on text inside
the image to make your point; say it in the headline or paragraph too.

If your interface shows numbers, make sure they are either real or clearly sample data. A
dashboard of invented revenue figures reads as a claim. The `caption` prop is a good place to
say "A sample workspace".

### A crop for phones

A desktop screenshot shrunk to a 360 px screen is unreadable. Pass a `narrow` crop of the part
that matters, and the component serves it under 640 px. Take it from your product's own phone
layout, or crop the desktop view to one column or panel, and export it at the size it is shown:
about 330 px wide on the page, so 660 to 1000 px for a sharp 2x or 3x image, with the interface's
text at its real size. A crop that still has to shrink three times is not a fix.

```svelte
<ProductScreenshotHero
	title="The whole quarter on one board."
	primaryAction={{ label: 'Start free', href: '/signup' }}
	screenshot={{
		src: '/images/board.png',
		alt: 'The Q4 roadmap board: cards grouped by status, each with an owner and a due date.',
		width: 2400,
		height: 1500,
		narrow: { src: '/images/board-column.png', width: 1080, height: 1716 }
	}}
/>
```

### A view for tablets

Between 640 and 1023 px the frame is about 600 to 980 px wide, so a full desktop screenshot shows
at roughly half size. Pass `medium` (for example two board columns, drawn for about 720 px) and
the component serves it there:

```ts
medium: { src: '/images/board-two-columns.png', width: 1600, height: 1200 }
```

The narrow crop and the medium view share the wide image's `alt`, so write alt text that is true of both: describe
what the crop keeps ("cards grouped by status, each with an owner and a due date") rather than
everything only the wide image shows ("four columns").

## Frames

- `browser` (default): a title bar with three quiet dots. Pass `frameTitle` for the page name in
  the bar; the component never invents an address.
- `device`: a phone with concentric corners. From the md breakpoint it sits beside the copy
  instead of under it. Use a portrait screenshot, about 9:19.5.
- `none`: the image with rounded corners and a hairline edge.

## Bleed

From the lg breakpoint the browser and bare frames run into the section's bottom edge: the
section drops its bottom padding, and the frame's lower corners are square, so the screenshot
reads as continuing past the fold. Put a section with its own background or a top hairline
after it, or set `bleed={false}` for the usual padding and four rounded corners.

## Retoning for a dark page

```css
.dark-hero {
	--hero-product-screenshot-ink: #fafafa;
	--hero-product-screenshot-muted: #a1a1aa;
	--hero-product-screenshot-hairline: rgb(255 255 255 / 0.1);
	--hero-product-screenshot-frame: #27272a;
	--hero-product-screenshot-accent: #fafafa;
	--hero-product-screenshot-on-accent: #18181b;
}
```

Pair it with a screenshot taken in your product's dark theme; the component cannot recolour an
image.
