# URL field

A web address field built on the text field's label, hint and error structure, with the rules a
website field needs: add `https://` when it is missing, refuse unsafe schemes, and optionally
restrict the host.

```svelte
<UrlField label="Website" name="website" placeholder="example.com" bind:value={website} />
```

## Three ways to handle the scheme

- **`add-https`** (default). The person can type `northwind.studio`. On blur the field saves
  `https://northwind.studio`, shows "Added https://" under it and announces the change politely.
  A typed `http://` address is kept if `allowedProtocols` allows it.
- **`require`**. The person must type the scheme. Use it with `allowedProtocols={['https:']}` for
  webhooks and callback URLs, where a missing or plain-HTTP scheme is a mistake worth flagging.
- **`prefix-adornment`**. A fixed `https://` sits inside the border and the person types only the
  rest. The bound value and the submitted field are the full URL. Pasting a full address strips
  its scheme, so the field never reads `https://https://`.

`javascript:`, `data:` and `vbscript:` are refused in every mode, whatever `allowedProtocols`
says.

## Restricting the host

```svelte
<UrlField
	label="GitHub profile"
	name="github"
	allowedHosts={['github.com']}
	placeholder="github.com/your-name"
/>
```

Hosts are compared on the parsed hostname, exactly or as a subdomain: `www.github.com` passes,
`github.com.example.net` and `notgithub.com` do not.

## Messages and errors

Each failed check has a reason, `unparseable`, `protocol` or `host`. The field shows a default
English message for it, sets a custom validity so native submission stops, and calls
`onInvalid(reason)`. Pass `messages` to use your own words:

```svelte
<UrlField
	label="Sitio web"
	name="website"
	addedNotice="Se añadió https://"
	messages={{ unparseable: 'Escribe una dirección web, como ejemplo.com.' }}
/>
```

`error` is for your server's reply ("Another workspace already links to this address"). It shows
instead of a local error. The field never fetches the address or checks that it resolves.

## Checking on submit

Blur and Enter run the checks. To run them yourself, bind the component and call `validate()`;
the same rules are exported as `checkUrl` for use anywhere else, including the server.

```svelte
<script lang="ts">
	import UrlField, { checkUrl } from './UrlField.svelte';
	let field: ReturnType<typeof UrlField>;
</script>

<UrlField bind:this={field} label="Website" name="website" />
```

## Without JavaScript

Before hydration the field is a plain `type="url"` input, so the browser's own URL validation
applies and a bare domain is refused until the script runs. If your server normalises addresses
itself, set `novalidate` on the form. The custom checks (scheme, host) apply from the first
render once the script runs, so an untouched field with a refused value still blocks submission.
`prefix-adornment` shows its fixed prefix only after hydration; before that it is an ordinary
`type="url"` field holding the full URL, so it submits the same value either way.
