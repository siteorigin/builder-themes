<script>
	/**
	 * The visitor can mark a whole line with a click or use the native checkbox with the keyboard. Only the
	 * ticks live in this page, never in storage or a form. Printed copies always leave space to tick by hand.
	 * In a file the heading becomes a tab and a pair of punched holes shows the ground through the sheet.
	 */
	import { onMount, tick } from 'svelte';
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'What to bring with you',
		headingLevel = 'h2',
		lead = 'Tick things off as you find them. You do not need everything before we meet.',
		items,
		note = '',
		showProgress = true,
		progressLabel = 'Gathered',
		resetLabel = 'Clear ticks',
		printLabel = 'Print this page',
		printListsOnly = false,
		printLines = 'none',
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
		so_text,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const lines = $derived(printLines === 'five' ? 5 : printLines === 'three' ? 3 : printLines === 'one' ? 1 : 0);
	const entry = (item) => has(item.title) || has(item.description);
	const entries = $derived((items ?? []).filter(entry));
	const empty = $derived(!entries.length && !so_editing);
	let checked = $state([]);
	const count = $derived(entries.filter((item) => checked.includes(item.id)).length);

	// The list itself works without scripts. Only the live count, clear and print controls need them.
	let ready = $state(false);
	onMount(() => {
		ready = true;
	});

	let printing = $state(false);
	async function printList() {
		printing = printListsOnly;
		await tick();
		window.print();
	}
</script>

<svelte:window onafterprint={() => (printing = false)} />

<section
	class={['checklist', !empty && 'so-section', !empty && `checklist--tone-${variant_tone}`, `checklist--layout-${variant_layout}`, so_o?.root, className]}
	data-tenure-list={empty ? undefined : printing ? 'printing' : 'ready'}
	hidden={empty}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['checklist__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['checklist__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['checklist__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['checklist__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['checklist__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if entries.length}
			<ul class={['checklist__list', so_o?.list]} role="list">
				{#each items as item (item.id)}
					{#if entry(item)}
						{@const more = has(item.title) && has(item.description)}
						<li class={['checklist__item', so_o?.item, so_oi?.[item.id]?.item]}>
							<label class="checklist__line">
								<input
									class="checklist__box"
									type="checkbox"
									autocomplete="off"
									value={item.id}
									bind:group={checked}
									aria-labelledby={`${uid}-name-${item.id}`}
									aria-describedby={more ? `${uid}-detail-${item.id}` : undefined}
								/>
								{#if has(item.title)}
									<span id={`${uid}-name-${item.id}`} data-so-text={so_text?.('items.title', item.id)} class={['checklist__title', so_o?.itemTitle, so_oi?.[item.id]?.itemTitle]}>{item.title}</span>
								{/if}
								{#if has(item.description)}
									<span id={`${uid}-${more ? 'detail' : 'name'}-${item.id}`} data-so-text={so_text?.('items.description', item.id)} class={['checklist__text', so_o?.itemText, so_oi?.[item.id]?.itemText]}>{item.description}</span>
								{/if}
							</label>
							{#if lines}
								<span class="checklist__writing" aria-hidden="true">
									{#each Array(lines) as _, i (i)}<span class="checklist__rule"></span>{/each}
								</span>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['checklist__note', so_o?.note]}>{note}</p>{/if}
			{#if ready && (showProgress || has(printLabel))}
				<div class="checklist__actions">
					{#if showProgress}
						<span class={['checklist__progress', so_o?.progress]} role="status" aria-atomic="true">
							{#if has(progressLabel)}<span data-so-text={so_text?.('progressLabel')}>{progressLabel}</span>{/if}
							<bdi dir="ltr">{count} / {entries.length}</bdi>
						</span>
						{#if has(resetLabel)}
							<button type="button" class={['checklist__reset', so_o?.reset]} aria-disabled={!count} onclick={() => (checked = [])}>
								<span data-so-text={so_text?.('resetLabel')}>{resetLabel}</span>
							</button>
						{/if}
					{/if}
					{#if has(printLabel)}
						<button type="button" class={['checklist__print', so_o?.print]} onclick={printList}>
							<span data-so-text={so_text?.('printLabel')}>{printLabel}</span>
						</button>
					{/if}
				</div>
			{/if}
		{/if}
	</div>
</section>

<style>
	.checklist {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.checklist:where([hidden]) {
		display: none;
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.checklist) {
		--checklist-mark: var(--so-color-brand);
		--checklist-on-mark: var(--so-color-on-brand);
		--checklist-ring: var(--so-color-focus);
		--checklist-ground: var(--so-color-background);
		--checklist-rule: var(--so-color-border);
	}
	:where(.checklist--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.checklist--tone-muted) {
		--checklist-ground: var(--so-color-surface-alt);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.checklist--tone-inverse) {
		--checklist-ground: var(--so-color-inverse);
		--checklist-mark: var(--so-color-on-inverse);
		--checklist-on-mark: var(--so-color-inverse);
		--checklist-ring: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.checklist__inner {
		--checklist-tab: 0;
		--box-size: 2.75rem;
		grid-template-columns: minmax(0, 1fr);
		container: checklist / inline-size;
		display: grid;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
		overflow-wrap: anywhere;
	}
	.checklist__intro {
		display: grid;
		margin-inline-start: calc(var(--checklist-tab) * 2%);
		gap: var(--so-space-xs);
	}
	.checklist__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.checklist__heading {
		max-width: 24em;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	.checklist__lead,
	.checklist__note {
		max-width: 36em;
		text-wrap: pretty;
	}

	.checklist__list {
		--checklist-title-share: 8;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.checklist__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
		column-gap: var(--so-space-md);
	}
	.checklist__line {
		cursor: pointer;
		column-gap: inherit;
		display: grid;
		grid-template-columns: var(--box-size) minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xs);
	}
	/* The same check mark points the same way in both writing directions. */
	.checklist__box {
		appearance: none;
		display: grid;
		place-items: center;
		width: var(--box-size);
		height: var(--box-size);
		margin: 0;
		border: 1.5px solid currentColor;
		border-radius: var(--so-radius-sm);
		background-color: transparent;
		color: inherit;
		cursor: pointer;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	.checklist__box::before {
		content: '';
		width: 0.7rem;
		height: 1.3rem;
		border: solid var(--checklist-on-mark);
		direction: ltr;
		border-block-width: 0 3px;
		border-inline-width: 0 3px;
		opacity: 0;
		transform: translateY(-12%) rotate(42deg);
	}
	.checklist__box:where(:checked) {
		border-color: var(--checklist-mark);
		background-color: var(--checklist-mark);
	}
	.checklist__box:where(:checked)::before {
		opacity: 1;
	}
	.checklist__box:where(:focus-visible) {
		outline: 3px solid var(--checklist-ring);
		outline-offset: 3px;
	}
	@media (hover: hover) {
		:where(.checklist__line:hover) .checklist__box:where(:not(:checked)) {
			background-color: color-mix(in srgb, currentColor 12%, transparent);
		}
	}
	.checklist__title {
		align-self: center;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-display-weight);
		line-height: 1.15;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.checklist__text {
		grid-column: 2;
		align-self: center;
		max-width: 32em;
		text-wrap: pretty;
	}
	/* Found: the line steps back. The mix keeps its words readable on every ground. */
	:is(.checklist__title, .checklist__text):where(.checklist__box:checked ~ *) {
		color: color-mix(in srgb, currentColor 84%, transparent);
	}

	.checklist__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	.checklist__progress {
		display: inline-flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	:is(.checklist__print, .checklist__reset) {
		max-width: 100%;
		min-height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-weight: var(--so-text-button-weight);
		overflow-wrap: anywhere;
		text-align: start;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
		cursor: pointer;
	}
	.checklist__reset:where([aria-disabled='true']) {
		text-decoration: none;
		cursor: default;
		font-weight: var(--so-text-body-weight);
	}
	:is(.checklist__print, .checklist__reset):where(:focus-visible) {
		outline: 2px solid var(--checklist-ring);
		outline-offset: 3px;
	}
	@media (hover: hover) {
		:is(.checklist__print, .checklist__reset):where(:hover:not([aria-disabled='true'])) {
			text-decoration-thickness: 2px;
		}
	}

	@container checklist (min-width: 40rem) {
		:where(.checklist__progress) ~ .checklist__print {
			margin-inline-start: auto;
		}
		.checklist__intro {
			margin-inline-start: calc(var(--checklist-tab) * 100% / 12);
		}
		.checklist__list {
			--box-size: 3.5rem;
			gap: var(--so-space-xl);
		}
		.checklist__item {
			column-gap: var(--so-space-lg);
		}
		.checklist__line {
			align-items: center;
		}
		/* Allow a useful minimum for the explanation even at the widest name setting. */
		.checklist__line:where(:has(.checklist__title + .checklist__text)) {
			grid-template-columns: var(--box-size) minmax(0, calc((100% - var(--box-size) - 2 * var(--so-space-lg)) * var(--checklist-title-share) / 13)) minmax(min(36%, 12rem), 1fr);
		}
		.checklist__title {
			line-height: 1.05;
		}
		:where(.checklist__title) + .checklist__text {
			grid-column: 3;
		}
	}
	@container checklist (min-width: 60rem) {
		.checklist__title {
			font-size: var(--so-text-display-size);
		}
	}

	/* A compact register for longer lists, with one rule between entries. */
	:where(.checklist--layout-compact) .checklist__list {
		--box-size: 2.75rem;
		row-gap: 0;
		border-block-start: 1px solid currentColor;
	}
	:where(.checklist--layout-compact) .checklist__item {
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.checklist--layout-compact) .checklist__title {
		font-size: var(--so-text-h3-size);
	}

	/* A filed sheet: paper lying on the section's ground, its heading on a tab above its top edge, holes punched through
	   to the ground down the side it is filed by. */
	.checklist:where(.checklist--layout-sheet) {
		padding-block: var(--so-space-xl);
	}
	.checklist__inner:where(.checklist--layout-sheet .checklist__inner) {
		--checklist-sheet: var(--so-color-background);
		--checklist-sheet-ink: var(--so-color-text);
		--checklist-margin: 2.5rem;
		--box-size: 2.75rem;
		row-gap: 0;
	}
	.checklist__inner:where(.checklist--tone-default.checklist--layout-sheet .checklist__inner) {
		--checklist-sheet: var(--so-color-surface-alt);
	}
	/* On the deep ground the sheet is still paper, so the marks on it are drawn for paper. */
	.checklist:where(.checklist--tone-inverse.checklist--layout-sheet) {
		--checklist-mark: var(--so-color-brand);
		--checklist-on-mark: var(--so-color-on-brand);
		--checklist-ring: var(--so-color-focus);
	}
	.checklist__intro:where(.checklist--layout-sheet .checklist__intro) {
		display: contents;
	}
	.checklist__eyebrow:where(.checklist--layout-sheet .checklist__eyebrow) {
		margin-block-end: var(--so-space-sm);
	}
	.checklist__heading:where(.checklist--layout-sheet .checklist__heading) {
		justify-self: start;
		max-width: calc(100% - var(--checklist-tab) * 2%);
		margin-inline-start: calc(var(--checklist-tab) * 2%);
		padding: var(--so-space-sm) var(--so-space-lg) var(--so-space-xs);
		border-radius: var(--so-radius-md) var(--so-radius-md) 0 0;
		background-color: var(--checklist-sheet);
		color: var(--checklist-sheet-ink);
	}
	:is(.checklist__lead, .checklist__list, .checklist__note, .checklist__actions):where(.checklist--layout-sheet *) {
		justify-self: stretch;
		max-width: none;
		margin: 0;
		padding-inline: calc(var(--checklist-margin) + var(--so-space-md)) var(--so-space-md);
		background-color: var(--checklist-sheet);
		color: var(--checklist-sheet-ink);
		text-align: start;
	}
	.checklist__lead:where(.checklist--layout-sheet *) {
		padding-block: var(--so-space-md);
	}
	:is(.checklist__note, .checklist__actions):where(.checklist--layout-sheet *) {
		padding-block: var(--so-space-sm) var(--so-space-md);
	}
	.checklist__list:where(.checklist--layout-sheet *) {
		position: relative;
		row-gap: 0;
		padding-block-end: var(--so-space-md);
		/* The line the sheet is filed along, and two holes beside it. */
		background-image:
			radial-gradient(circle at center, var(--checklist-ground) 0.5rem, transparent 0.53rem),
			radial-gradient(circle at center, var(--checklist-ground) 0.5rem, transparent 0.53rem);
		background-position: left 0.75rem top 18%, left 0.75rem top 78%;
		background-repeat: no-repeat;
		background-size: 1.25rem 1.25rem;
	}
	.checklist__list:where(.checklist--layout-sheet *):where(:dir(rtl)) {
		background-position: right 0.75rem top 18%, right 0.75rem top 78%;
	}
	.checklist__item:where(.checklist--layout-sheet *) {
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--checklist-rule);
	}
	.checklist__title:where(.checklist--layout-sheet *) {
		font-size: var(--so-text-h3-size);
	}
	.checklist__box:where(.checklist--layout-sheet *) {
		background-color: var(--so-color-background);
	}
	.checklist__box:where(.checklist--layout-sheet *):where(:checked) {
		background-color: var(--checklist-mark);
	}
	@media (min-width: 48rem) {
		.checklist__inner:where(.checklist--layout-sheet .checklist__inner) {
			--checklist-margin: 4.5rem;
		}
		.checklist__heading:where(.checklist--layout-sheet .checklist__heading) {
			max-width: calc(100% - var(--checklist-tab) * 100% / 12);
			margin-inline-start: calc(var(--checklist-tab) * 100% / 12);
		}
		:is(.checklist__lead, .checklist__list, .checklist__note, .checklist__actions):where(.checklist--layout-sheet *) {
			padding-inline-end: var(--so-space-xl);
		}
		.checklist__list:where(.checklist--layout-sheet *) {
			background-position: left 1.75rem top 22%, left 1.75rem top 74%;
			background-size: 1.75rem 1.75rem;
			background-image:
				radial-gradient(circle at center, var(--checklist-ground) 0.7rem, transparent 0.73rem),
				radial-gradient(circle at center, var(--checklist-ground) 0.7rem, transparent 0.73rem);
		}
		.checklist__list:where(.checklist--layout-sheet *):where(:dir(rtl)) {
			background-position: right 1.75rem top 22%, right 1.75rem top 74%;
		}
		.checklist__title:where(.checklist--layout-sheet *) {
			font-size: var(--so-text-h2-size);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.checklist__box {
			transition: none;
		}
	}
	@media (forced-colors: active) {
		.checklist__box:where(:checked)::before {
			border-color: CanvasText;
		}
	}
	.checklist__writing {
		display: none;
	}
	@media print {
		.checklist__writing {
			display: block;
			margin-inline-start: calc(var(--box-size) + var(--so-space-md));
			padding-block-end: var(--so-space-md);
		}
		.checklist__rule {
			display: block;
			height: 1.875rem;
			border-block-end: 1px solid color-mix(in srgb, CanvasText 38%, transparent);
		}
		/* A printout is a fresh checklist. Clearing the ink here leaves the on-screen ticks intact. */
		.checklist {
			padding-block: var(--so-space-xs);
			background: none;
			color: CanvasText;
			break-inside: avoid;
		}
		.checklist__actions {
			display: none;
		}
		.checklist__inner {
			display: block;
			padding-inline: 0;
			container-type: normal;
		}
		:is(.checklist__intro, .checklist__heading, .checklist__lead, .checklist__list, .checklist__note) {
			background: none;
			color: CanvasText;
			max-width: none;
			margin: 0;
			padding: 0;
		}
		:is(.checklist__heading, .checklist__lead) {
			margin-block-end: var(--so-space-xs);
		}
		.checklist__list {
			--box-size: 1.3rem;
			display: block;
		}
		.checklist__item {
			padding-block: var(--so-space-xs);
			column-gap: var(--so-space-md);
			break-inside: avoid;
			border-block-start: 1px solid currentColor;
		}
		.checklist__line {
			row-gap: 0;
		}
		.checklist__title {
			font-size: var(--so-text-lead-size);
			text-wrap: wrap;
		}
		:is(.checklist__title, .checklist__text) {
			color: CanvasText;
			max-width: none;
		}
		.checklist__box {
			transition: none;
			border: 1px solid CanvasText;
			background: none;
		}
		.checklist__box::before {
			opacity: 0;
		}
		:is(.checklist__lead, .checklist__text, .checklist__note) {
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
	}
</style>
