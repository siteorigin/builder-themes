<script>
	/**
	 * A working list for a site visit, print proof or project handover. The browser can tick and print the boxes
	 * on its own. The running total and reset belong to this copy alone. Nothing is submitted or stored.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Before the first call',
		heading = 'Bring the brief.',
		headingLevel = 'h2',
		lead = 'A few things to have to hand when we talk about the job.',
		items,
		countLabel = 'Checked',
		resetLabel = 'Clear ticks',
		note = '',
		variant_layout = 'split',
		variant_mode = 'checks',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const checks = $derived(variant_mode !== 'numbers');
	const present = (item) => has(item.title) || has(item.detail);
	const rows = $derived((items ?? []).filter(present));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const tools = $derived(checks && rows.length > 0 && (has(countLabel) || has(resetLabel)));

	let marked = $state([]);
	const count = $derived(rows.filter((item) => marked.includes(item.id)).length);
</script>

<section
	class={[
		'checklist', 'so-section', `checklist--tone-${variant_tone}`, `checklist--layout-${variant_layout}`,
		intro && 'checklist--intro', so_editing && 'checklist--editing', so_o?.root, className
	]}
	hidden={!intro && !rows.length && !has(note)}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['checklist__inner', so_o?.container]}>
		{#if intro}
			<div class={['checklist__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['checklist__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['checklist__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['checklist__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if rows.length || has(note)}
			<div class={['checklist__body', so_o?.body]}>
				{#if tools}
					<div class={['checklist__tools', so_o?.tools]}>
						{#if has(countLabel)}
							<p class="checklist__count" role="status" aria-atomic="true">
								<span class="checklist__counter" data-so-text={so_text?.('countLabel')}>{countLabel}</span>
								<bdi>{count} / {rows.length}</bdi>
							</p>
						{/if}
						{#if has(resetLabel)}
							<SoLink so_control appearance="plain" class="checklist__reset" aria-disabled={count === 0} onclick={() => { if (count) marked = []; }}>
								<span class="checklist__clear" data-so-text={so_text?.('resetLabel')}>{resetLabel}</span>
							</SoLink>
						{/if}
					</div>
				{/if}
				{#if rows.length}
					<ol class={['checklist__list', so_o?.list]}>
						{#each items as item (item.id)}
							{#if present(item)}
								<li class={['checklist__item', so_o?.item, so_oi?.[item.id]?.item]}>
									<svelte:element this={checks ? 'label' : 'div'} class={['checklist__row', so_o?.row, so_oi?.[item.id]?.row]}>
										{#if checks}
											<input class="checklist__box" type="checkbox" disabled={so_editing} value={item.id} bind:group={marked} />
										{:else}
											<span class="checklist__number" aria-hidden="true"></span>
										{/if}
										<span class="checklist__words">
											{#if has(item.title)}
												<span data-so-text={so_text?.('items.title', item.id)} class={['checklist__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</span>
											{/if}
											{#if has(item.detail)}
												<span data-so-text={so_text?.('items.detail', item.id)} class={['checklist__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</span>
											{/if}
										</span>
									</svelte:element>
								</li>
							{/if}
						{/each}
					</ol>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['checklist__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.checklist {
		container: checklist / inline-size;
		padding-inline: var(--so-container-gutter);
		padding-block: var(--so-space-section);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.checklist:where(.checklist--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.checklist:where(.checklist--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.checklist:where(.checklist--tone-brand) {
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}
	.checklist__inner {
		--checklist-share: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		row-gap: var(--so-space-xl);
		align-items: start;
	}
	.checklist__intro,
	.checklist__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-inline-size: 0;
		gap: var(--so-space-md);
	}
	:where(.checklist:not(.checklist--layout-split)) .checklist__intro {
		max-width: var(--so-container-reading);
	}
	.checklist__eyebrow,
	.checklist__tools,
	.checklist__number {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.checklist__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.checklist__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		text-wrap: pretty;
	}
	.checklist__tools {
		display: none;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-md);
	}
	:where(:global(.so-js), .checklist--editing) .checklist__tools {
		display: flex;
	}
	.checklist__count {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
	}
	:where(.checklist__tools) :global(.checklist__reset) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
		margin-inline-start: auto;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-align: start;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		overflow-wrap: anywhere;
	}
	:where(.checklist__tools) :global(.checklist__reset:where([aria-disabled='true'])) {
		text-decoration: none;
		cursor: default;
	}
	:where(.checklist__tools) :global(.checklist__reset:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
	.checklist__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
		list-style: none;
		padding: 0;
		margin: 0;
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		counter-reset: question;
	}
	.checklist__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		border-block-end: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		counter-increment: question;
		break-inside: avoid;
	}
	.checklist__row {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-md);
		padding-block: var(--so-space-md);
	}
	.checklist__row:where(label) {
		cursor: pointer;
	}
	.checklist__box,
	.checklist__number {
		display: grid;
		place-items: center;
		inline-size: 44px;
		block-size: 44px;
		color: inherit;
	}
	.checklist__box {
		appearance: none;
		margin: 0;
		padding: 0;
		background: transparent;
		border: 2px solid;
		border-radius: 0;
		cursor: inherit;
	}
	.checklist__box:where(:checked)::before {
		content: '';
		inline-size: 0.75rem;
		block-size: 1.45rem;
		direction: ltr;
		border-block-end: 3px solid;
		border-inline-end: 3px solid;
		transform: translateY(-0.18rem) rotate(45deg);
	}
	.checklist__row:where(:has(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}
	.checklist__box:where(:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -6px;
	}
	@media (hover: hover) {
		:where(.checklist__row:hover) .checklist__box {
			background: color-mix(in srgb, currentColor 12%, transparent);
		}
	}
	.checklist__number::before {
		content: counter(question, decimal-leading-zero);
	}
	.checklist__words {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		align-content: center;
		min-block-size: 44px;
	}
	.checklist__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: pretty;
	}
	.checklist__detail {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		max-width: var(--so-container-reading);
		text-wrap: pretty;
	}
	.checklist__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		max-width: var(--so-container-reading);
	}
	@container checklist (min-width: 48rem) {
		:where(.checklist--layout-columns) .checklist__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.checklist--layout-columns) .checklist__item:where(:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		:where(.checklist--layout-split.checklist--intro) .checklist__inner {
			grid-template-columns: minmax(0, calc(var(--checklist-share) * 100% / 12 - var(--so-space-xl) / 2)) minmax(0, 1fr);
			column-gap: var(--so-space-xl);
		}
		:where(.checklist--layout-split.checklist--intro) .checklist__body {
			margin-block-start: var(--so-space-step, var(--so-space-xl));
		}
		:where(.checklist--layout-table) .checklist__words {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			gap: var(--so-space-xl);
		}
		:where(.checklist--layout-table) .checklist__title:where(:only-child),
		:where(.checklist--layout-table) .checklist__detail:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
	@media (forced-colors: active) {
		.checklist__box {
			appearance: auto;
		}
		.checklist__box:where(:checked)::before {
			content: none;
		}
	}
	@media print {
		:where(.checklist) .checklist__tools {
			display: none;
		}
	}
	.checklist:where([hidden]) {
		display: none;
	}
</style>
