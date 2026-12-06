## Filling it in

Copy `FooterMinimal.svelte` into `src/lib/components/footer-minimal-01/`. The `FooterLink` type is exported from its module script.

- `brand` is your organisation's name as a string, or a snippet holding your logo. A snippet renders as given, inside the brand link when `brandHref` is set and inside a plain `div` otherwise. Keep it free of links and buttons of its own, and give any image a text alternative (or keep the mark `aria-hidden` and put the name beside it as text) so the link has a name.
- `links` are the main destinations. Four to six read best; past about eight, use a multi-column footer.
- `legalLinks` are the policy pages. They sit in the small print, in their own navigation named `legalLabel`.
- `copyright` is the whole string, year included. The component never computes the year, so the server and the browser always render the same text.

Leave out `links` and `legalLinks` and no navigation renders; the copyright joins the brand's row.

## Layout

| Width      | `layout="inline"` (default)                                                       | `layout="centered"`                                     |
| ---------- | --------------------------------------------------------------------------------- | ------------------------------------------------------- |
| under 640  | Brand, then links two to a row, then the copyright and policies, all at the start | Brand, links, policies and copyright on the centre line |
| 640 to 767 | As above, with the links in one wrapping row                                      | As above                                                |
| 768 and up | Brand at the start, links at the end; copyright and policies on the same edges    | As above                                                |

## Retoning

| Variable                     | Default             | Draws                                  |
| ---------------------------- | ------------------- | -------------------------------------- |
| `--footer-minimal-ink`       | `#18181b`           | Brand, link hover                      |
| `--footer-minimal-muted`     | `#52525b`           | Links, copyright                       |
| `--footer-minimal-hairline`  | `rgb(0 0 0 / 0.08)` | Top edge, line above the small print   |
| `--footer-minimal-accent`    | `#18181b`           | Focus ring, selection fill             |
| `--footer-minimal-on-accent` | `#ffffff`           | Selected text                          |
| `--footer-minimal-surface`   | `transparent`       | Background (the page shows through it) |

A dark band:

```svelte
<div
	style="
		--footer-minimal-surface: #09090b;
		--footer-minimal-ink: #fafafa;
		--footer-minimal-muted: #a1a1aa;
		--footer-minimal-hairline: rgb(255 255 255 / 0.1);
		--footer-minimal-accent: #fafafa;
		--footer-minimal-on-accent: #18181b;
	"
>
	<FooterMinimal {brand} {links} {legalLinks} {copyright} />
</div>
```

A logo beside the name:

```svelte
{#snippet logo()}
	<span class="inline-flex items-center gap-2 text-lg leading-7 font-semibold">
		<img src="/logo.svg" alt="" class="size-6" />
		Example Co
	</span>
{/snippet}

<FooterMinimal brand={logo} brandHref="/" {copyright} />
```
