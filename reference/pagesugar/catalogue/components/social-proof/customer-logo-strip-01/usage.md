# Customer logo strip

One row of customer, partner or stockist logos under a short label, usually straight after a
hero. Pass only logos you have permission to show; the component cannot check that for you.

```svelte
<script lang="ts">
	import CustomerLogoStrip, {
		type CustomerLogo
	} from '$lib/components/customer-logo-strip-01/CustomerLogoStrip.svelte';

	const logos: CustomerLogo[] = [
		{ name: 'Fernhill', src: '/logos/fernhill.svg', width: 177, height: 37 },
		{ name: 'Oakline', src: '/logos/oakline.svg', width: 109, height: 60 },
		{ name: 'Ledgerly', src: '/logos/ledgerly.svg', width: 48, height: 48, scale: 0.75 }
	];
</script>

<CustomerLogoStrip label="Trusted by teams at" {logos} tone="mono" />
```

## How logos are sized

A fixed height makes a square mark look twice the size of a long wordmark. Each logo's height is
the base size (32 px on phones, 36 px from `sm`, 40 px from `lg`) times `ratio^-0.4`, where ratio is
`width / height`. A square mark sits at the full base height; a 6:1 wordmark sits at about half.
The result is clamped between 40% and 100% of the base.

That only works if `width` and `height` describe the artwork itself:

- Trim SVGs to the mark's edges. Built-in padding makes a logo look small.
- Filled marks (an app icon, a solid badge) carry more weight than outlines at the same size;
  give them `scale: 0.75` to `0.9`.
- Thin or light wordmarks, and marks stacked over small lettering, can take `scale: 1.1` to `1.25`.

## Layout

- `align="center"` (default) centres the label and clusters up to six logos in one row. Longer
  lists balance their rows, six at most, with the last row centred.
- `align="between"` starts the label on the start edge and spreads the logos edge to edge from
  `lg`. Below `lg` both layouts use two or three logos a row; `between` keeps them on the start
  edge.
- `motion="marquee"` scrolls the list at about 40 px a second. It pauses while the pointer is
  over it or anything inside has focus, and the button at the end of the row pauses it for
  good. Visitors who ask for reduced motion get the static wrap.

## Dark band retone

```svelte
<div
	class="bg-zinc-950"
	style="
		--customer-logo-strip-muted: #a1a1aa;
		--customer-logo-strip-ink: #fafafa;
		--customer-logo-strip-hairline: rgb(255 255 255 / 0.12);
		--customer-logo-strip-accent: #fafafa;
		--customer-logo-strip-filter: brightness(0) invert(1) opacity(0.7);
	"
>
	<CustomerLogoStrip label="Trusted by teams at" {logos} tone="mono" />
</div>
```

The mono filter turns every mark into a white silhouette, so a logo with a knocked-out detail
(a white letter in a coloured square) loses that detail. Check each logo on the dark band, or
supply light versions and use `tone="original"`.
