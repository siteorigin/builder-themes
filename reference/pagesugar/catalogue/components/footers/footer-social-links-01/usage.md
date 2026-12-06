# Social links group

Pass your real profiles. The component has no default URLs; the examples here and in the
preview use reserved `.example` domains, so replace every `href` with your own account.

```svelte
<script lang="ts">
	import SocialLinks, {
		type SocialProfile
	} from '$lib/components/footer-social-links-01/SocialLinks.svelte';

	const profiles: SocialProfile[] = [
		{
			platform: 'mastodon',
			href: 'https://mastodon.example/@yourname',
			label: 'Example Co on Mastodon',
			handle: '@yourname@mastodon.example'
		},
		{
			platform: 'linkedin',
			href: 'https://linkedin.example/company/yourname',
			label: 'Example Co on LinkedIn'
		},
		{
			platform: 'github',
			href: 'https://github.example/yourname',
			label: 'Example Co on GitHub',
			handle: 'yourname'
		}
	];
</script>

<div
	class="text-zinc-600 [--footer-social-links-ink:#09090b] [--footer-social-links-subtle:#71717a]"
>
	<SocialLinks {profiles} heading="Follow us" />
</div>
```

## In a footer

Footers take the group through a snippet rather than importing it. With
`footer-multi-column-01`:

```svelte
{#snippet social()}
	<SocialLinks {profiles} heading="Follow us" headingLevel={3} size="sm" />
{/snippet}

<FooterMultiColumn {brand} {columns} {copyright} {social} />
```

## Colour

Everything defaults to `currentColor`, so the group takes the text colour of whatever it sits
in. The recommended light setup is a `zinc-600` container with `ink` at `#09090b` and `subtle` at
`#71717a`. On a `zinc-950` band, use `text-zinc-400` with `ink` at `#fafafa` and `subtle` at
`#a1a1aa`. The hover fill is 8% of the link colour; set `--footer-social-links-hover:
transparent` for a tone-only hover.

## Your own mark

Use `platform: 'other'` and pass `icon`, a snippet that draws an SVG in `currentColor` on a
24 px grid. It is sized for you and wrapped in an `aria-hidden` span; give the SVG `aria-hidden="true"` and
`focusable="false"` too, and nothing inside it that takes focus. Without `icon`, an
`other` profile shows a globe. Set `name` for the visible text, and write a `label` that contains it ("Example Co forum"
for a visible "Forum"), so a voice command that says what is on screen matches the link. When the
label does not contain the name, the name is read after it.

## Trademarks

The built-in marks come from [Simple Icons](https://simpleicons.org) under CC0. That covers the
drawing, not the brand: each mark is a trademark of its owner. Use them to link to your own
profiles, in one colour and at their shipped proportions. LinkedIn asked Simple Icons to remove
its mark in 14.0.0; the path here is from 13.0.0. Replace it with the mark from LinkedIn's own
brand kit if you prefer.

## Mastodon verification

`rel` defaults to `me noopener`. Keep `me`, then add your site's URL to your Mastodon profile's
metadata; Mastodon checks that the page links back with `rel="me"` and shows a verified tick.
