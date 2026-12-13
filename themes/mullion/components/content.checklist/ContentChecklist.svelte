<script>
	/**
	 * A studio's list for a first visit. One tick per job, one mark for each
	 * in the line beneath the title. The boxes are native controls inside
	 * their labels. They still work before the count and print button arrive.
	 * Nothing is stored or sent. Printing can leave a fresh set of boxes.
	 */
	import { flushSync } from 'svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'Before we visit',
		headingLevel = 'h2',
		lead = 'A few things to have to hand when we walk through the rooms.',
		items,
		note = '',
		progressLabel = 'Ready',
		resetLabel = 'Clear ticks',
		printLabel = 'Print',
		printOnly = true,
		printMarks = false,
		variant_layout = 'split',
		variant_mode = 'check',
		variant_tone = 'default',
		slot_resources,
		so_text,
		so_oi,
		so_o,
		so_id,
		so_editing,
		so_appear,
		so_stagger,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const interactive = $derived(variant_mode !== 'read');
	const filled = (item) => has(item.title) || has(item.detail);
	const tasks = $derived((items ?? []).filter(filled));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const available = $derived(tasks.length > 0);
	const empty = $derived(!intro && !available && !slot_resources && !has(note));
	// A cleared heading leaves its level to the items. Only the page title can be Heading 1.
	const sectionLevel = $derived(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2));
	const itemHeading = $derived(`h${has(heading) ? Math.min(sectionLevel + 1, 6) : Math.max(sectionLevel, 2)}`);

	// Keep each mark with its own item, including when the author reorders the list.
	let checked = $state([]);
	const done = $derived(tasks.filter((item) => checked.includes(item.id)).length);
	const tools = $derived(available && (has(printLabel) || (interactive && (has(progressLabel) || has(resetLabel)))));

	// Apply the list view before the browser takes its print snapshot. The
	// browser's own Print command still prints the whole page.
	let printing = $state(false);
	function printGuide() {
		if (so_editing) return;
		flushSync(() => (printing = printOnly));
		window.print();
	}
</script>

<svelte:window onafterprint={() => (printing = false)} />

<section
	class={['tasks', 'so-section', `tasks--layout-${variant_layout}`, `tasks--mode-${variant_mode}`, `tasks--tone-${variant_tone}`, !printMarks && 'tasks--fresh', so_o?.root, className]}
	class:tasks--printing={printing}
	data-print-list={printing || undefined}
	hidden={empty && !so_editing} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tasks__measure', so_o?.container]}>
		<div class={['tasks__rows', so_o?.rows]}>
			{#if intro || tools}
				<div class={['tasks__rail', so_o?.rail]}>
					{#if intro}
						<div class={['tasks__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p class={['tasks__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} class={['tasks__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p class={['tasks__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
						</div>
					{/if}
					{#if tools}
						<div class={['tasks__tools', so_o?.tools]}>
							{#if interactive && has(progressLabel)}
								<output class={['tasks__count', so_o?.count]} aria-live="polite" aria-atomic="true">
									<span data-so-text={so_text?.('progressLabel')}>{progressLabel}</span>
									<bdi dir="ltr">{done} / {tasks.length}</bdi>
								</output>
								<div class="tasks__line" aria-hidden="true">
									{#each tasks as item (item.id)}
										<span class={['tasks__point', checked.includes(item.id) && 'tasks__point--ready']}></span>
									{/each}
								</div>
							{/if}
							{#if interactive && has(resetLabel)}
								<button type="button" class={['tasks__button', so_o?.reset]} data-so-text={so_text?.('resetLabel')} aria-disabled={done === 0} onclick={() => (checked = [])}>{resetLabel}</button>
							{/if}
							{#if has(printLabel)}
								<button type="button" class={['tasks__button', so_o?.print]} data-so-text={so_text?.('printLabel')} onclick={printGuide}>{printLabel}</button>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if available || has(note) || slot_resources}
				<div class={['tasks__sheet', so_o?.sheet]}>
					{#if available}
						<ul role="list" class={['tasks__list', so_o?.list]}>
							{#each items as item, index (item.id)}
								{#if filled(item)}
									<li class={['tasks__item', so_o?.item, so_oi?.[item.id]?.item]}>
										{#if has(item.group)}
											<svelte:element this={itemHeading} class={['tasks__group', so_o?.group, so_oi?.[item.id]?.group]} data-so-text={so_text?.('items.group', item.id)}>{item.group}</svelte:element>
										{/if}
										<svelte:element this={interactive ? 'label' : 'div'} class="tasks__row">
											{#if interactive}
												<span class="tasks__mark">
													<input
														type="checkbox"
														class="tasks__check"
														value={item.id}
														bind:group={checked}
														aria-labelledby={uid + '-task-' + index}
														aria-describedby={has(item.title) && has(item.detail) ? uid + '-detail-' + index : undefined}
													/>
													<span class="tasks__square" aria-hidden="true"></span>
												</span>
											{:else}
												<span class="tasks__index" aria-hidden="true"></span>
											{/if}
											{#if has(item.title)}
												<span id={uid + '-task-' + index} class={['tasks__title', so_o?.title, so_oi?.[item.id]?.title]} data-so-text={so_text?.('items.title', item.id)}>{item.title}</span>
											{/if}
											{#if has(item.detail)}
												<span id={uid + (has(item.title) ? '-detail-' : '-task-') + index} class={['tasks__detail', so_o?.detail, so_oi?.[item.id]?.detail]} data-so-text={so_text?.('items.detail', item.id)}>{item.detail}</span>
											{/if}
										</svelte:element>
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
					{#if has(note)}<p class={['tasks__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
					{#if slot_resources}<div class={['tasks__resources', so_o?.resources]}>{@render slot_resources()}</div>{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	.tasks {
		--tasks-quiet: var(--so-color-muted);
		--tasks-line: var(--so-color-border);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--nested-ground, var(--so-color-sheet, var(--so-color-background)));
		color: var(--so-color-text);
		align-content: center;
		overflow-wrap: anywhere;
	}
	.tasks:where(.tasks--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tasks:where(.tasks--tone-inverse) {
		--tasks-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--tasks-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.tasks__measure {
		container: tasks / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.tasks__rows,
	.tasks__rail,
	.tasks__sheet,
	.tasks__intro,
	.tasks__resources {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		gap: var(--so-space-lg);
	}
	.tasks__rows {
		--tasks-share: 4;
		gap: var(--so-space-2xl) var(--so-grid-gutter);
		align-items: start;
	}
	.tasks__intro {
		gap: var(--so-space-xs);
	}
	.tasks__eyebrow,
	.tasks__group {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--tasks-quiet);
	}
	.tasks__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.tasks__lead,
	.tasks__title {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.tasks__lead {
		max-width: 32em;
		color: var(--tasks-quiet);
	}
	.tasks__tools,
	.tasks__note,
	.tasks__index {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.tasks__tools {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		max-width: 24rem;
	}
	/* Keep the sheet still as the script arrives. The controls take up no
	   room where it never runs, and the boxes work on their own. */
	:where(:global(:root:not(.so-js))) .tasks__tools,
	:where(:global(:root:not(.so-js))) .tasks__rail:where(:not(:has(.tasks__intro))) {
		display: none;
	}
	.tasks__count {
		display: flex;
		justify-content: space-between;
		gap: var(--so-space-sm);
		width: 100%;
		font-variant-numeric: tabular-nums;
	}
	.tasks__count :where(bdi) {
		flex-shrink: 0;
	}
	.tasks__line {
		display: flex;
		flex-basis: 100%;
		gap: min(var(--so-space-xs), 1%);
	}
	.tasks__point {
		flex: 1;
		border-block-start: 2px solid var(--tasks-line);
	}
	.tasks__point:where(.tasks__point--ready) {
		border-color: currentColor;
	}
	.tasks__button {
		min-height: 44px;
		min-width: 44px;
		max-width: 100%;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: start;
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 0.25em;
		text-decoration-thickness: 1px;
	}
	.tasks__button:where([aria-disabled='true']) {
		text-decoration: none;
		color: var(--tasks-quiet);
		cursor: default;
	}
	@media (hover: hover) {
		.tasks__button:where(:not([aria-disabled='true']):hover) {
			text-decoration-thickness: 2px;
		}
	}

	/* A ruled writing sheet. A heading written on one item starts a new run. */
	.tasks__list {
		counter-reset: task;
		list-style: none;
		margin: 0;
		padding: 0;
		container: entries / inline-size;
	}
	.tasks__item {
		--tasks-padding: var(--so-space-md);
		counter-increment: task;
		border-block-start: 1px solid var(--tasks-line);
	}
	.tasks__item:where(:first-child, :has(.tasks__group)) {
		border-color: currentColor;
	}
	.tasks__item:where(:not(:first-child):has(.tasks__group)) {
		margin-block-start: var(--so-space-lg);
	}
	.tasks__group {
		padding-block-start: var(--tasks-padding);
	}
	.tasks__row {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-md);
		min-height: 44px;
		padding-block: var(--tasks-padding);
	}
	:where(.tasks--mode-check) .tasks__row {
		cursor: pointer;
	}
	.tasks__mark,
	.tasks__index {
		grid-row: 1;
		grid-column: 1;
	}
	.tasks__index {
		color: var(--tasks-quiet);
		font-variant-numeric: tabular-nums;
	}
	.tasks__index::before {
		content: counter(task, decimal-leading-zero);
	}
	.tasks__mark {
		display: grid;
		position: relative;
		align-self: start;
		align-items: center;
		min-height: calc(var(--so-text-lead-size) * var(--so-text-lead-line-height));
	}
	.tasks__check {
		position: absolute;
		inset-inline-start: 0;
		inset-block-start: 50%;
		transform: translateY(-50%);
		margin: 0;
		width: 44px;
		height: 44px;
		opacity: 0;
		cursor: pointer;
	}
	.tasks__square {
		display: grid;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
	}
	:where(.tasks__check:checked) + .tasks__square::after {
		content: '';
		width: 0.4em;
		height: 0.7em;
		direction: ltr;
		border-inline-end: 2px solid currentColor;
		border-block-end: 2px solid currentColor;
		transform: translateY(-0.05em) rotate(45deg);
	}
	:where(.tasks__check:focus-visible) + .tasks__square {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	@media (hover: hover) {
		:where(.tasks__row:hover) .tasks__square {
			background: color-mix(in srgb, currentColor 8%, transparent);
		}
	}
	.tasks__title,
	.tasks__detail {
		grid-column: 2;
	}
	.tasks__detail {
		max-width: 45em;
		color: var(--tasks-quiet);
	}
	.tasks__note {
		max-width: 56em;
		color: var(--tasks-quiet);
	}
	@container entries (min-width: 36rem) {
		.tasks__row:where(:has(.tasks__title):has(.tasks__detail)) {
			grid-template-columns: auto minmax(0, 2fr) minmax(0, 3fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.tasks__title) + .tasks__detail {
			grid-column: 3;
		}
	}
	@container tasks (min-width: 50rem) {
		:where(.tasks--layout-split) .tasks__rows:where(:has(.tasks__intro):has(.tasks__sheet)) {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--tasks-share) / 12) minmax(0, 1fr);
		}
		:where(.tasks--layout-wide) .tasks__rail:where(:has(.tasks__intro):has(.tasks__tools)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 22rem);
			align-items: end;
		}
	}
	@media print {
		/* Follow the selected list through any enclosing layout. Keep
		   its notes and resources on the same sheet where possible. */
		:global(:where(body, body *)):has(.tasks--printing) > :global(:where(:not([data-print-list], :has([data-print-list])))) {
			display: none !important;
		}
		:global(:where(body *)):has(.tasks--printing) {
			display: contents !important;
		}
		:global(:where(html, body)):has(.tasks--printing),
		.tasks--printing {
			color-scheme: light;
			background: Canvas;
			color: CanvasText;
		}
		.tasks--printing {
			--tasks-quiet: CanvasText;
			--tasks-line: color-mix(in srgb, CanvasText 30%, Canvas);
			padding: 0;
		}
		.tasks__rows {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--so-space-lg);
			break-inside: avoid;
		}
		.tasks__tools,
		:where(.tasks--fresh) .tasks__square::after {
			display: none;
		}
		.tasks__item,
		.tasks__resources {
			break-inside: avoid;
		}
		.tasks__item {
			--tasks-padding: var(--so-space-sm);
		}
	}
</style>
