# Download link

Use it wherever a page offers a file: a brochure, a whitepaper, a price list, release
installers or the forms a customer prints before a visit. The point is that the visitor can
judge the file (what it is, what format, how large) before they commit to the download.

## Choosing a treatment

- **row** (default): one file per row, in a resources panel or a list of release assets. Wrap
  several in a `<ul>`, one `<li>` each, and hairlines appear between them.
- **card**: two or three featured files in a grid, each with a one-line `description`.
- **button**: the single download a section exists to offer. Its label is the `title`, so word
  it as an action: "Download the price list".

## Same-origin only

The `download` attribute, and the `filename` it suggests, only take effect for same-origin,
`blob:` and `data:` URLs. A file on a CDN or object storage opens or navigates as an ordinary
link unless its server sends:

```
Content-Disposition: attachment; filename="product-brochure-2026.pdf"
```

Either set that header on the bucket or route the file through your own origin.

## Supplying format and size

Format and size are shown exactly as passed. Read them from your CMS or build step and pass
them pre-formatted: `format="PDF"`, `size="2.4 MB"`. Leave either out when you do not know it;
the meta line and the accessible name drop it without leaving a stray separator.

## Previewable files

Set `newTab` for a PDF the visitor will want to read before saving. The link loses its
`download` attribute, opens in a new tab with `noopener noreferrer`, shows an out-of-page
arrow, and says "Opens in new tab" in both the meta line and the accessible name. Translate
`newTabText` with the page.
