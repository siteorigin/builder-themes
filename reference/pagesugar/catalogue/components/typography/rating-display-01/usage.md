# Rating display

A rating display shows a score someone else collected. Pass the average and the count exactly as
your review source gives them; the component formats them, but it never computes, rounds up or
invents a rating.

## Picking a size

- **sm** (default): one 14 px row for product cards, list rows and search results.
- **md**: the same row at 16 px, for a card header or a product page's title area.
- **lg**: the score as a 48 px numeral with its scale beside it, the gauge and count beneath.
  Use it once, at the top of a reviews section.

## Stars or a bar

Stars are what shoppers expect on a 5-point scale. Ten-point scores (hotels, venues) read better as
a bar, since ten stars are hard to count and star rows on a hotel page get confused with its
official classification.

## Precision

`precision={0.5}` (default) fills half stars; `0.1` fills tenths. Both round down: 4.9 at 0.5 shows
four and a half stars, and the score beside it still says 4.9. Five full stars appear only for a
perfect score.

## No reviews

`count={0}` shows "No reviews yet" instead of the stars and score, so a new item never looks rated
zero. Leave `count` out entirely when you have a score but no count to show.

## Another language

```svelte
<RatingDisplay
	value={4.6}
	locale="de-DE"
	count={2318}
	labels={{
		scale: 'von {max}',
		rated: 'Bewertet mit {value} von {max}',
		ratedWithCount: 'Bewertet mit {value} von {max} aus {count}',
		reviews: { one: '{count} Bewertung', other: '{count} Bewertungen' },
		noReviews: 'Noch keine Bewertungen'
	}}
/>
```

`reviews` is keyed by `Intl.PluralRules` category; give every form your language uses.

## Rich results

The component outputs no structured data. If you want search engines to show the rating, add
schema.org `AggregateRating` JSON-LD to the page from the same numbers, for reviews you collected
yourself.
