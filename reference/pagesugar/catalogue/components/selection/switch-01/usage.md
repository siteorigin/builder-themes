# Switch

A switch is for a setting that changes the moment it is flipped. If the choice only applies when
a form is submitted, use a checkbox instead.

## Saving a change

`onCheckedChange` receives the new state. Return nothing for a local setting. Return a promise
to save it: the switch moves at once, shows a spinner in the thumb, and ignores clicks until the
promise settles.

```ts
async function save(on: boolean) {
	const res = await fetch('/api/settings/digest', { method: 'PUT', body: JSON.stringify({ on }) });
	if (res.ok) return { ok: true };
	return { ok: false, message: 'Couldn’t save, so the weekly digest is still off. Try again.' };
}
```

If the promise resolves `{ ok: false }` or rejects, the switch moves back and the message takes
the description's place until the next flip. Write it as what happened and what is still set,
and keep it no longer than the description so the row holds its height.

An async switch with no description has no line for the message to take, so the row grows by
one line when a save fails. Where that would move rows below, reserve the line through `class`:

```svelte
<Switch label="Weekly digest" class="min-h-11" onCheckedChange={save} bind:checked={digest} />
```

## Settings rows

The component is one row. A settings panel is a list of them with a hairline between rows:

```svelte
<ul class="divide-y divide-black/8 rounded-xl px-5 ring-1 ring-black/8">
	<li class="py-4"><Switch label="Mentions and replies" bind:checked={mentions} /></li>
	<li class="py-4"><Switch label="Weekly digest" bind:checked={digest} /></li>
</ul>
```

## Forms

Set `name` and a hidden input posts `value` (default `on`) while the switch is on and enabled.
An off switch posts nothing, as a checkbox does, so treat a missing field as off.
