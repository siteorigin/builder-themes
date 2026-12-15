<script>
	/** A working list to take to an appointment or print. Ticks live only in this instance and are never posted. */
	import { has } from '../runtime/util.js';

	let {
		heading = 'Before we meet',
		headingLevel = 'h3',
		lead = 'Have these handy when we call. A photo on your phone is fine.',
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
						<span class="checklist__mark" aria-hidden="true">
							<svg class="checklist__tick" viewBox="0 0 20 20" width="20" height="20" fill="none">
								<path d="M4 10l4 4 8-9" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" />
							</svg>
						</span>
						<span class="checklist__text">
							{#if has(item.task)}<span class={['checklist__task', so_o?.task, so_oi?.[item.id]?.task]} data-so-text={so_text?.('items.task', item.id)}>{item.task}</span>{/if}
							{#if has(item.note)}<span class={['checklist__note', so_o?.note, so_oi?.[item.id]?.note]} data-so-text={so_text?.('items.note', item.id)}>{item.note}</span>{/if}
						</span>
					</label>
				</li>
			{/each}
		</ul>
		{#if showProgress}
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
					<span class="checklist__track" aria-hidden="true">
						<span class="checklist__bar" style:width={100 * done / tasks.length + '%'}></span>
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
	.checklist {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-md);
		container-type: inline-size;
		width: 100%;
		padding: var(--so-space-lg);
		border: var(--so-border-default);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.checklist:where(.checklist--tone-muted) {
		border: 0;
		background: var(--so-color-surface-alt);
	}
	.checklist:where(.checklist--tone-inverse) {
		border: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.checklist__heading {
		max-width: 32em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}

	.checklist:where(:not(.checklist--editing):not(:has(.checklist__heading, .checklist__lead, .checklist__list))) {
		display: none;
	}
	.checklist__lead {
		max-width: 54ch;
		white-space: pre-line;
	}
	.checklist__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	@container (min-width: 36rem) {
		:where(.checklist--layout-columns) .checklist__list:where(:has(.checklist__item + .checklist__item)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
	}
	.checklist__item {
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		break-inside: avoid;
	}
	.checklist__row {
		position: relative;
		display: flex;
		gap: var(--so-space-sm);
		align-items: start;
		padding-block: var(--so-space-md);
		min-height: 44px;
		height: 100%;
		cursor: pointer;
	}
	:where(.checklist--layout-compact) .checklist__row {
		padding-block: var(--so-space-xs);
	}
	/* Keep the native input and the whole label tappable. Draw the mark
	   in the current ink so it also works on paper and in forced colours. */
	.checklist__box {
		position: absolute;
		inset-inline-start: 0;
		inset-block-start: 0;
		margin: 0;
		width: 44px;
		height: 100%;
		opacity: 0;
		cursor: pointer;
	}
	.checklist__mark {
		width: 1.25em;
		aspect-ratio: 1;
		flex: none;
		margin-block-start: 2px;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		pointer-events: none;
	}
	.checklist__tick {
		display: none;
		width: 100%;
		height: 100%;
	}
	:where(.checklist__box:checked + .checklist__mark) .checklist__tick {
		display: block;
	}
	:where(.checklist__box:focus-visible) + .checklist__mark {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	.checklist__text {
		display: grid;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	.checklist__task {
		font-weight: var(--so-text-h3-weight);
	}
	:where(.checklist__row:has(:checked)) .checklist__task {
		text-decoration: line-through;
	}
	.checklist__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
		white-space: pre-line;
	}
	:where(.checklist--tone-inverse) .checklist__note {
		color: var(--so-color-on-inverse);
	}
	.checklist__tools {
		display: none;
	}
	/* A paper list needs only the boxes. The browser can tick them even without scripts. */
	@media screen {
		:where(:global(.so-js)) .checklist__tools {
			display: flex;
			align-items: baseline;
			flex-wrap: wrap;
			gap: var(--so-space-xs) var(--so-space-lg);
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		}
	}
	.checklist__status {
		display: grid;
		gap: var(--so-space-xs);
		flex: 1 1 10em;
		min-width: 0;
	}
	.checklist__counter {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		align-items: baseline;
		justify-content: space-between;
		font-variant-numeric: tabular-nums;
	}
	.checklist__track {
		background: color-mix(in srgb, currentColor 20%, transparent);
		border-radius: var(--so-radius-pill);
		overflow: clip;
	}
	.checklist__bar {
		display: block;
		height: 4px;
		background: currentColor;
	}
	.checklist__reset {
		min-height: 44px;
		max-width: 100%;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-decoration: underline;
		text-underline-offset: 3px;
	}
	.checklist__reset:where(:disabled) {
		cursor: default;
		text-decoration-style: dotted;
		color: var(--so-color-muted);
	}
	:where(.checklist--tone-inverse) .checklist__reset:where(:disabled) {
		color: var(--so-color-on-inverse);
	}
	@media (forced-colors: active) {
		.checklist__bar {
			background: Highlight;
		}
	}
</style>
