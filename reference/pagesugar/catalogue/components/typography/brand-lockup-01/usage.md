# Brand lockup

The site's mark and name as one unit. Give it the name, a logo and, in a header, `href="/"`.

```svelte
<script lang="ts">
	import BrandLockup from '$lib/components/brand-lockup-01/BrandLockup.svelte';
</script>

<BrandLockup name="Halcyon" href="/" logo={{ src: '/logo-mark.svg', width: 32, height: 32 }} />
```

## Sizes

| Size | Mark  | Name  | Gap   | Tagline | Where                            |
| ---- | ----- | ----- | ----- | ------- | -------------------------------- |
| `sm` | 24 px | 16 px | 8 px  | 12 px   | footers, dense app bars          |
| `md` | 32 px | 18 px | 12 px | 13 px   | site headers (the default)       |
| `lg` | 40 px | 24 px | 16 px | 14 px   | sign-in screens, stacked lockups |

The mark is as tall as the name's line, so the two centre on the capitals. A logo image's
`width` and `height` are its own intrinsic size; the component sets the height and lets the
width follow, so a 4:1 logo stays 4:1.

## An inline SVG mark

Pass a snippet when the mark should follow the text colour, on a dark footer band say. (Hover retones only the name; the mark stays as it is.)

```svelte
{#snippet mark()}
	<svg viewBox="0 0 32 32" fill="currentColor">
		<rect width="32" height="32" rx="8" />
	</svg>
{/snippet}

<BrandLockup name="Halcyon" href="/" logo={mark} />
```

The SVG fills the mark's height and keeps its ratio. The component hides it from assistive
technology, so don't give it a `<title>`.

## Mark only

`showWordmark={false}` hides the name visually and keeps it in the markup. Add
`linkSuffix="home"` if you want the link read as "Halcyon home". For a mark-only lockup on
phones and a full one above, render both and hide one at each width:

```svelte
<BrandLockup class="sm:hidden" name="Halcyon" href="/" {logo} showWordmark={false} />
<BrandLockup class="max-sm:hidden" name="Halcyon" href="/" {logo} />
```

## Dark bands

The name takes the surrounding text colour, so set the band's colour and leave the tokens
alone. A logo image keeps its own colours; use a snippet in `currentColor` or a light file.
