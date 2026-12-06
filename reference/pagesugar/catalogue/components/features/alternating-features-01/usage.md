# Alternating feature sections

A run of text-and-media rows for the middle of a landing page. From the `lg` breakpoint each row
gives its copy five parts of the width and its image seven, and the image swaps sides from row
to row. Below `lg`, every row stacks the same way: copy first, image under it.

## Rows

Each row takes a heading and a short body, and optionally an eyebrow, up to three or four
points, one image and one link.

```svelte
<AlternatingFeatures
	title="Plan the work, then watch it move"
	numbered
	items={[
		{
			eyebrow: 'Boards',
			title: 'Every project on one board',
			body: 'Cards carry an owner, a due date and a status.',
			points: ['Backlog, Doing, Review and Done', 'Files on every card'],
			media: { src: '/img/board.png', alt: 'A board with four columns.', width: 1200, height: 900 },
			link: { label: 'Explore boards', href: '/features/boards' }
		}
	]}
/>
```

Keep bodies to one to three sentences. The text column is about 480 px wide at 1280 px; a
paragraph that runs longer than the image beside it makes the row look lopsided.

## Alternation

`startWith` sets the first image's side (`'media-end'` by default) and each later image takes the
other side. Only rows with media count, so a text-only row in the middle does not leave two
images on the same side one after the other. Start and end follow the text direction, so under
`dir="rtl"` the whole zig-zag mirrors.

The DOM order never changes: heading, copy, link, then image. The swap is grid placement only,
so keyboard and screen reader order match the phone layout.

## A row without media

Leave `media` off and the row spans the full width: the eyebrow and heading take the narrow
column and the body, points and link take the wide one. Use it for a capability that has no
good picture, rather than inventing one.

## Media

Pass each file's own `width` and `height`; they reserve the frame before the image loads.

- `mediaAspect: 'auto'` (default) keeps each file's ratio. Give every row the same shape, or
  the rows will be different heights.
- `'video'` (16:9) and `'square'` (1:1) crop every image with `object-cover` from the centre.

Images load lazily. If this section is the first thing on a page, change the first image to
`loading="eager"`.

## Numbering

`numbered` puts `01`, `02`, `03` before each eyebrow and renders the rows as an ordered list. Use
it when the rows are a tour that reads in order; leave it off for a list of services.

## Links

One text link per row, never a button: the page's primary action belongs to the hero or a CTA
band. Make each label specific ("See how timelines work", not "Learn more"). The row heading is
attached as the link's description, but a screen reader's links list usually shows only the
label, so the label has to make sense on its own.

## Empty

An empty `items` array renders nothing at all, not a heading with nothing under it.
