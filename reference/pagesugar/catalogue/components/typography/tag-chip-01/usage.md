# Tag chip

One chip per tag or filter. The chip decides its mode from the props you pass:

| You pass     | It renders                                   |
| ------------ | -------------------------------------------- |
| `label` only | a static span                                |
| `href`       | a link to the tag page                       |
| `onToggle`   | a toggle button with `aria-pressed`          |
| `onRemove`   | a remove button after the label, in any mode |

A chip is a link or a toggle, never both; `onToggle` wins.

## Filter chips

`selected` is bindable, so a filter row needs no handler beyond keeping the state:

```svelte
<ul role="list" aria-labelledby="teams" class="flex flex-wrap gap-2">
	{#each teams as team (team.label)}
		<li><TagChip label={team.label} bind:selected={team.selected} onToggle={() => {}} /></li>
	{/each}
</ul>
```

A toggle chip always shows a mark in its leading slot: a plus at rest (or your `icon`), a check
when selected. The slot never empties, so selecting a chip does not push the rest of the row.

## Removing chips and moving focus

The chip calls `onRemove`; the page removes the item and decides where focus goes, because the
focused button has just been removed. Send it to the remove button now in that place, the
previous one when the last chip went, and a heading or the input when the list is empty:

```svelte
<script lang="ts">
	import { tick } from 'svelte';
	let filters = $state(['Team: Platform', 'Due this month', 'Label: Billing']);
	let list: HTMLUListElement;
	let input: HTMLInputElement;

	async function remove(index: number) {
		filters.splice(index, 1);
		await tick();
		const buttons = list.querySelectorAll<HTMLButtonElement>('.tag-chip__remove');
		(buttons[Math.min(index, buttons.length - 1)] ?? input).focus();
	}
</script>

<ul role="list" class="flex flex-wrap gap-2" bind:this={list}>
	{#each filters as filter, index (filter)}
		<li><TagChip label={filter} onRemove={() => remove(index)} /></li>
	{/each}
</ul>
<input bind:this={input} placeholder="Add a filter" />
```

Backspace and Delete on a focused remove button call `onRemove` too.

## Sizes

`md` (32 px) suits filter bars and article footers. `sm` (24 px) suits table cells and the
inside of a multi-select field. On touch screens interactive chips of either size grow to 44 px
tall, so space chip rows with at least `gap-2`.
