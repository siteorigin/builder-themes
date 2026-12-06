# Combobox

A select-only combobox. The person types to narrow a list and must choose one of the listed
options; the field never keeps text that is not a choice. On blur, unmatched text returns to the
chosen option's label, or empties when nothing is chosen.

## Local filtering

Matching ignores case and accents and checks the label first, then `keywords`. Results are
ranked: a match at the start of the label, then at the start of a later word, then inside a
word, then keyword matches. Ties keep your order, so pass options in the order you want an empty
query to show them.

```svelte
<Combobox label="Billing country" name="country" {options} bind:value={country} />
```

## Searching your own endpoint

```svelte
<script lang="ts">
	import Combobox from '$lib/components/combobox-01/Combobox.svelte';
	import type { ComboboxOption } from '$lib/components/combobox-01/match';

	let assignee = $state<string | undefined>();

	async function searchMembers(query: string, signal: AbortSignal): Promise<ComboboxOption[]> {
		const response = await fetch(`/api/members?q=${encodeURIComponent(query)}`, { signal });
		if (!response.ok) throw new Error(`Search failed: ${response.status}`);
		return response.json();
	}
</script>

<Combobox
	label="Assignee"
	name="assignee"
	options={[]}
	onSearch={searchMembers}
	bind:value={assignee}
/>
```

- `onSearch` runs `debounce` ms (default 200) after typing stops, and immediately with `''`
  when the popup opens. A newer query aborts the previous signal; an answer that arrives
  after its signal aborted is ignored.
- Throw or reject to show `errorText`. Aborts are not errors.
- Your endpoint owns ranking, rate limits and paging. Return a page, not the whole table.
- For an initial value, put that option in `options` so the field can show its label.

## Form posting

`name` renders a hidden input holding the value. `required` sets native `required` on it, so
the browser blocks submission with nothing chosen. Labels are never posted.
