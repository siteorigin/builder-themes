<script>
	/**
	 * A first visit checklist. Each task is a label for a native box. No form, scripting or saved answers.
	 * A row without its task disappears with its detail. A guide below it can still stand alone.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'Before you come',
		headingLevel = 'h2',
		lead = 'Tick things off as you go. Nothing is sent to us.',
		items,
		showNotes = true,
		note = '',
		variant_tone = 'default',
		variant_layout = 'beside',
		slot_after = undefined,
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shown = $derived((items ?? []).filter((item) => has(item.title) || so_editing));
</script>

{#if shown.length || slot_after || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['checklist', 'so-section', `checklist--tone-${variant_tone}`, `checklist--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['checklist__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['checklist__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['checklist__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['checklist__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['checklist__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length || slot_after}
			<div class={['checklist__body', so_o?.body]}>
				{#if shown.length}
					<ul role="list" class={['checklist__list', so_o?.list]}>
						{#each items as item (item.id)}
							{#if shown.includes(item)}
								<li class="checklist__item">
									<label class={['checklist__row', so_o?.row, so_oi?.[item.id]?.row]}>
										<input type="checkbox" class="checklist__box" />
										<span class="checklist__copy">
											<span data-so-text={so_text?.('items.title', item.id)} class={['checklist__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</span>
											{#if showNotes && has(item.note)}
												<span data-so-text={so_text?.('items.note', item.id)} class={['checklist__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.note}</span>
											{/if}
										</span>
									</label>
								</li>
							{/if}
						{/each}
					</ul>
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['checklist__note', so_o?.note]}>{note}</p>{/if}
				{/if}
				{#if slot_after}<div class="checklist__after">{@render slot_after?.()}</div>{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.checklist {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.checklist:where(.checklist--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.checklist:where(.checklist--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.checklist__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.checklist__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.checklist--tone-inverse) .checklist__eyebrow {
		color: var(--so-color-accent);
	}
	.checklist__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: var(--so-container-reading);
		text-wrap: balance;
	}
	.checklist__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		margin-block-start: var(--so-space-xs);
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.checklist--tone-inverse) .checklist__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	.checklist__inner {
		--checklist-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.checklist--layout-column) .checklist__inner {
		max-width: var(--so-container-reading);
	}
	.checklist__body {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.checklist__list {
		--checklist-box: 24;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	:where(.checklist--layout-across) .checklist__list {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(19rem, 50% - var(--so-grid-gutter))), 1fr));
		column-gap: var(--so-grid-gutter);
	}
	/* With three tasks keep them together on one line when each has enough space.
	   Two tasks can still share the row. The list also works in a single narrow column. */
	:where(.checklist--layout-thirds) .checklist__list {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, max(18rem, (100% - 2 * var(--so-grid-gutter)) / 3)), 1fr));
		column-gap: var(--so-grid-gutter);
	}
	.checklist__item {
		break-inside: avoid;
	}
	.checklist__row {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-md);
		padding-block: var(--so-space-md);
		min-height: 2.75rem;
		height: 100%;
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		cursor: pointer;
	}

	/* A square on the ruled sheet. The tick is a stroke, so it remains visible in print and forced colours. */
	.checklist__box {
		/* Let even a small mark keep a 44px hit area, in addition to its full-row label. */
		--mark: calc(var(--checklist-box) * 1px);
		border-radius: var(--so-radius-md);
		--edge: calc(var(--mark) / 2 - 22px);
		appearance: none;
		flex: none;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		margin-inline: var(--edge);
		margin-block: max(var(--edge), 0.8rem - 22px) var(--edge);
		border: 0;
		padding: 0;
		background: transparent;
		color: inherit;
		cursor: pointer;
	}
	.checklist__box::before {
		content: '';
		grid-area: 1 / 1;
		box-sizing: border-box;
		width: var(--mark);
		aspect-ratio: 1;
		border: 2px solid currentColor;
		border-radius: min(var(--so-radius-sm), 0.375rem);
	}
	.checklist__box:where(:checked)::after {
		content: '';
		grid-area: 1 / 1;
		width: calc(var(--mark) * 0.25);
		height: calc(var(--mark) * 0.53);
		/* The tick points the same way in either reading direction. */
		direction: ltr;
		border-inline-end: 0.18rem solid currentColor;
		border-block-end: 0.18rem solid currentColor;
		transform: translateY(-9%) rotate(45deg);
	}
	.checklist__box:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: calc(var(--edge) + 3px);
	}
	.checklist__copy {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.checklist__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		max-width: 27em;
	}
	.checklist__note,
	.checklist__detail {
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.checklist--tone-inverse) .checklist__note,
	:where(.checklist--tone-inverse) .checklist__detail {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	@media print {
		.checklist {
			padding-block: var(--so-space-lg);
		}
		.checklist__row {
			padding-block: var(--so-space-sm);
		}
	}
	@media (min-width: 1024px) {
		:where(.checklist--layout-beside) .checklist__inner {
			flex-flow: row wrap;
			column-gap: var(--so-grid-gutter);
		}
		:where(.checklist--layout-beside) .checklist__intro {
			flex: 1 0 max(min(100%, 16rem), (100% - var(--so-grid-gutter)) * var(--checklist-split) / 12);
		}
		:where(.checklist--layout-beside) .checklist__body {
			flex: 1 1 max(min(100%, 22rem), (100% - var(--so-grid-gutter)) * (12 - var(--checklist-split)) / 12);
		}
	}
</style>
