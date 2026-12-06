## Filling it in

Copy `FooterMultiColumn.svelte` into `src/lib/components/footer-multi-column-01/`. The types `FooterBrand`, `FooterColumn`, `FooterLink` and `FooterContact` are exported from its module script.

- `brand` is `{ name, href?, tagline? }`. Pass your mark through the `logo` snippet; it renders inside the brand link, before the name, so keep it `aria-hidden`.
- `columns` is the link groups in display order. Two to five read best. A link with `external: true` opens a new tab, shows an arrow and reads `newTabLabel` to screen readers; nothing else opens a new tab.
- `contact` renders in an `<address>`: address lines first, then the email and phone as `mailto:` and `tel:` links. Leave it out and no address renders.
- `copyright` is the whole string, year included. The component never computes the year, so the server and the browser always render the same text.
- `social` is your own snippet, rendered under the contact details. Give its list a name such as "Follow us".

## Layout

| Width       | `brandPlacement="start"` (default)               | `brandPlacement="top"`                                                       |
| ----------- | ------------------------------------------------ | ---------------------------------------------------------------------------- |
| under 1024  | Brand above, columns two to a row                | Brand above, columns two to a row                                            |
| 1024 and up | Brand on the start third, columns share the rest | Brand across the width, contact on the end third, columns share the full row |

Every group, the brand block included, hangs from one rule, so columns of different lengths still start on the same line. With `mobileBehaviour="disclosure"`, below 640 px each column folds into a native `<details>` with the heading as its summary; from 640 px the plain headed lists show instead.

## Retoning

| Variable                          | Default             | Draws                                          |
| --------------------------------- | ------------------- | ---------------------------------------------- |
| `--footer-multi-column-ink`       | `#18181b`           | Brand name, headings, link hover               |
| `--footer-multi-column-muted`     | `#52525b`           | Tagline, links, contact, small print           |
| `--footer-multi-column-rule`      | the ink value       | The rule each group hangs from                 |
| `--footer-multi-column-hairline`  | `rgb(0 0 0 / 0.08)` | Top edge, small-print divider, disclosure rows |
| `--footer-multi-column-accent`    | `#18181b`           | Focus ring, selection fill                     |
| `--footer-multi-column-on-accent` | `#ffffff`           | Selected text                                  |
| `--footer-multi-column-surface`   | `#ffffff`           | Background                                     |

A dark band:

```svelte
<div
	style="
		--footer-multi-column-surface: #09090b;
		--footer-multi-column-ink: #fafafa;
		--footer-multi-column-muted: #a1a1aa;
		--footer-multi-column-rule: #fafafa;
		--footer-multi-column-hairline: rgb(255 255 255 / 0.1);
		--footer-multi-column-accent: #fafafa;
		--footer-multi-column-on-accent: #18181b;
	"
>
	<FooterMultiColumn {brand} {columns} {copyright} />
</div>
```
