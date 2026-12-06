# Slug field

A path-friendly identifier for a post, product, collection or workspace. It follows a source
such as the title until the person edits it, shows the finished URL inside its own border, and
can ask your backend whether the slug is free.

```svelte
<SlugField
	label="Post URL"
	name="slug"
	source={title}
	basePath="halcyon.app/blog/"
	bind:value={slug}
	{checkAvailability}
/>
```

## Following the source

While the slug follows `source`, `value` is written with `slugify(source)` cut to `maxLength`,
and the label row says "Follows the title". The first keystroke in the slug stops that, and the
marker becomes a "Regenerate from title" button that makes it follow again. A `value` you pass
in that differs from the derivation counts as an edit, so an existing record keeps its slug.

Name the source in `messages.synced` and `messages.regenerate` when it is not a title.

## Normalising

What the person types is left alone until the field loses focus, then normalised with the same
function, so the caret never jumps mid-word. If that changed anything, the hint line under the
field says "Adjusted to a–z, 0–9 and hyphens." until the next edit. Slugs are cut at the last
hyphen before `maxLength` and never end in a hyphen.

The default `slugify` handles Latin text with diacritics. Titles in other scripts produce an
empty slug; pass a `slugify` built on a transliteration library if your content needs it.

## The availability check is advisory

```ts
const checkAvailability: SlugAvailabilityCheck = async (slug, signal) => {
	const res = await fetch(`/api/slugs/${encodeURIComponent(slug)}`, { signal });
	if (!res.ok) throw new Error('Check failed');
	return res.json(); // { available: boolean; message?: string; suggestion?: string }
};
```

- It runs once on mount, then after `checkDelay` (400 ms) of quiet. Each change aborts the
  request in flight through `signal`, and a reply for an old slug is never applied.
- Return `suggestion` with a taken slug and the status line offers "Use spring-sale-2".
- A rejection shows "Couldn't check availability", and the person can still save.
- Report the record's own current slug as available, or an existing post will read as taken.
- Two people can pass the check with the same slug at once. Your server must enforce
  uniqueness on save; pass the failure back through `error`.

## What it does not do

It does not reserve a slug, create redirects when a published slug changes, or decide whether
a slug may change after publishing. Those are your backend's rules.
