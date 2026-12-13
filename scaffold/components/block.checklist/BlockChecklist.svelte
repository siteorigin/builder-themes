<script>
	/** Checklist, plain. The boxes work with or without scripts. */
	import { has } from '../runtime/util.js';

	let {
		heading = 'Things to do',
		headingLevel = 'h3',
		lead = '',
		items,
		showProgress = true,
		progressLabel = 'Completed',
		completeLabel = 'All done',
		resetLabel = 'Clear checks',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Keep a tick with its task when the list is reordered. Ignore removed and empty tasks.
	const tasks = $derived((items ?? []).filter((item) => has(item.task) || has(item.note)));
	let checked = $state([]);
	const done = $derived(tasks.filter((item) => checked.includes(item.id)).length);
	let ready = $state(false);
	$effect(() => { ready = true; });
</script>

<div class={['checklist', `checklist--tone-${variant_tone}`, `checklist--layout-${variant_layout}`, so_editing && 'checklist--editing', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(heading)}
		<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['checklist__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p class={['checklist__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
	{#if tasks.length}
		<ul class="checklist__list">
			{#each tasks as item (item.id)}
				<li class="checklist__item">
					<label class={['checklist__row', so_o?.row, so_oi?.[item.id]?.row]}>
						<input class="checklist__box" type="checkbox" value={item.id} bind:group={checked} />
						<span class="checklist__text">
							{#if has(item.task)}<span class={['checklist__task', so_o?.task, so_oi?.[item.id]?.task]} data-so-text={so_text?.('items.task', item.id)}>{item.task}</span>{/if}
							{#if has(item.note)}<span class={['checklist__note', so_o?.note, so_oi?.[item.id]?.note]} data-so-text={so_text?.('items.note', item.id)}>{item.note}</span>{/if}
						</span>
					</label>
				</li>
			{/each}
		</ul>
		{#if ready && showProgress}
			<div class="checklist__tools">
				<div class={['checklist__status', so_o?.progress]} role="status" aria-atomic="true">
					<span class="checklist__counter">
						{#if done === tasks.length && has(completeLabel)}
							{completeLabel}
						{:else if has(progressLabel)}
							{progressLabel}
						{/if}
						<bdi dir="ltr">{done} / {tasks.length}</bdi>
					</span>
				</div>
				{#if has(resetLabel)}
					<button class="checklist__reset so-plain-link" type="button" disabled={!done} onclick={() => (checked = [])}>{resetLabel}</button>
				{/if}
			</div>
		{/if}
	{/if}
</div>

<style>
	:where(.checklist--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.checklist--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.checklist--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
</style>
