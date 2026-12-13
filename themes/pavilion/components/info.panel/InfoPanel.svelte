<script>
	/**
	 * Practical information: the facts a visitor needs (where, when, cost, access, contact) as one ruled panel of
	 * label and value rows, with an optional primary action. A row with no value is left out; a value may be a link;
	 * a new line in a value is a line break. Beside, the heading, supporting text and action sit at the start and the
	 * panel at the end; stacked, the heading comes first and the panel and action follow. A phone always stacks, with
	 * each label above its value.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Plan your visit',
		headingLevel = 'h2',
		lead = 'The shared table is open to everyone. Let us know if you’re coming for lunch or joining the cooks.',
		items = [],
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'beside',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Only the rows that say something: an empty value hides its whole row, label and all. */
	const rows = $derived((items ?? []).filter((item) => has(item.value)));
	/** A value's lines: a new line in the text is a line break in the panel. */
	const lines = (value) => String(value ?? '').split(/\r?\n/).filter((line) => line.trim() !== '');
	/** A section with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const action = $derived(has(actionLabel) && has(actionLink));
	const shown = $derived(hasIntro || rows.length || action || !!so_editing);
	// A mixed list can include a note without a label. Keep a definition list for full pairs.
	const defined = $derived(rows.every((item) => has(item.label)));
	const three = $derived(rows.length === 3 || (rows.length >= 5 && rows.length !== 8));
	// The introduction and its action use the full width when there are no facts.
	const introOnly = $derived(hasIntro && !rows.length);
	const clockRange = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet value(text)}
	{#each lines(text) as line, i (i)}
		{#if i > 0}<br />{/if}
		{#if clockRange.test(line)}
			{#each line.split(clockRange) as run, j (j)}{#if j % 2}<bdo dir="ltr">{run}</bdo>{:else}{run}{/if}{/each}
		{:else}
			<bdi>{line}</bdi>
		{/if}
	{/each}
{/snippet}

{#if shown}
<section
	class={['info', 'so-section', `info--tone-${variant_tone}`, `info--layout-${variant_layout}`, !hasIntro && 'info--bare', introOnly && 'info--intro-only', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['info__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['info__intro-column', so_o?.introColumn]}>
				<div class={['info__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['info__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['info__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['info__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			</div>
		{/if}
		{#if rows.length}
			<svelte:element this={defined ? 'dl' : 'ul'} role={defined ? undefined : 'list'} class={['info__list', three && 'info__list--three', so_o?.list]}>
				{#each items as item (item.id)}
					{#if rows.includes(item)}
						<svelte:element this={defined ? 'div' : 'li'} class={['info__row', item.emphasis === 'brand' && 'info__row--brand', item.emphasis === 'accent' && 'info__row--accent', so_o?.row, so_oi?.[item.id]?.row]}>
							{#if has(item.label)}
								<svelte:element this={defined ? 'dt' : 'p'} data-so-text={so_text?.('items.label', item.id)} class={['info__label', so_o?.rowLabel, so_oi?.[item.id]?.rowLabel]}>{item.label}</svelte:element>
							{/if}
							<svelte:element this={defined ? 'dd' : 'div'} class="info__answer">
								<div class={['info__value', so_o?.rowValue, so_oi?.[item.id]?.rowValue]}>
									{#if has(item.link)}
										<SoLink link={item.link} appearance="link" class="info__link"><span data-so-text={so_text?.('items.value', item.id)}>{@render value(item.value)}</span></SoLink>
									{:else}
										<span data-so-text={so_text?.('items.value', item.id)}>{@render value(item.value)}</span>
									{/if}
								</div>
							</svelte:element>
						</svelte:element>
					{/if}
				{/each}
			</svelte:element>
		{/if}
		{#if action}
			<div class="info__actions">
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance={variant_tone === 'inverse' ? 'light' : 'primary'} class={['info__action', so_o?.action]}>{actionLabel}</SoLink>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.info {
		align-content: center;
		overflow-wrap: anywhere;
		--info-cell: var(--so-color-surface);
		--info-rule: var(--so-color-border);
		--info-label: var(--so-surface-ink, var(--so-color-brand));
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.info:where(.info--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.info:where(.info--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--info-cell: color-mix(in srgb, var(--so-color-on-inverse) 5%, var(--so-color-inverse));
		--info-rule: color-mix(in srgb, var(--so-color-on-inverse) 20%, var(--so-color-inverse));
		--info-label: var(--so-color-accent);
	}

	/* Stacked: intro, panel, action, one under the other. Beside (below) lays the same three on a grid, the intro taking
	   the Container's share of its twelve columns. */
	.info__inner {
		--info-intro-share: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The eyebrow close over the heading, the lead a step further, as the theme's other section intros. */
	.info__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 44em;
	}
	.info__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--info-label);
	}
	.info__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
		overflow-wrap: anywhere;
	}
	.info__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.info__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:where(.info--tone-inverse) .info__lead {
		color: var(--so-color-on-inverse);
	}

	/* The panel: rows divided by the 1px between them. */
	.info__list {
		--info-label-share: 34;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 1px;
		background: var(--info-rule);
		border: 1px solid var(--info-rule);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		overflow: hidden;
		min-width: 0;
	}
	.info__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xs);
		padding: var(--so-space-md) var(--so-space-lg);
		background: var(--info-cell);
	}
	.info__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: calc(var(--so-text-body-size) * var(--so-text-body-line-height));
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-muted);
	}
	:where(.info--tone-inverse) .info__label {
		color: var(--so-color-on-inverse);
	}
	.info__value {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-variant-numeric: tabular-nums;
	}
	.info__intro-column,
	.info__answer {
		min-width: 0;
	}
	/* The row's padding gives the link its room: it is a fingertip tall without moving the text. */
	:where(.info__value) :global(.info__link) {
		display: inline-block;
		outline-color: currentColor;
		/* A full-strength underline: on the panel it is the only sign that the row can be tapped. */
		text-decoration-color: currentColor;
		/* Tabular figures widen the hyphens and dots of an email address or a web address; a link keeps the face's own. */
		font-variant-numeric: normal;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		vertical-align: top;
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block: min(0px, (1lh - 44px) / 2);
	}

	@media (min-width: 640px) {
		.info__row:where(:has(> .info__label)):where(:not(.info--layout-grid *)) {
			grid-template-columns: min(12em, var(--info-label-share) * 1%) minmax(0, 1fr);
			column-gap: var(--so-space-lg);
			align-items: start;
		}
	}

	/* A marked row carries both colours, including the value when it is a link. */
	.info__row:where(.info__row--brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.info__row:where(.info__row--accent) {
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}
	.info__label:where(.info__row--brand *, .info__row--accent *),
	:where(.info__row--brand, .info__row--accent) :global(.info__link) {
		color: inherit;
	}

	/* Keep complete rows. A pair shares the last row after three, and a lone fact fills its own. */
	.info__row:where(.info--layout-grid *) {
		align-content: start;
		padding: var(--so-space-lg);
	}
	@media (min-width: 640px) {
		.info__list:where(.info--layout-grid *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.info__row:where(.info--layout-grid :last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.info__list:where(.info--layout-grid .info__list--three) {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		.info__row:where(.info--layout-grid .info__list--three > *) {
			grid-column: span 2;
		}
		.info__row:where(.info--layout-grid .info__list--three > :nth-child(3n+1):last-child) {
			grid-column: 1 / -1;
		}
		.info__row:where(.info--layout-grid .info__list--three:has(> :nth-child(3n+2):last-child) > :nth-last-child(-n+2)) {
			grid-column: span 3;
		}
	}

	/* Beside, on the site's twelve columns: the heading and action at the start, the panel at the end. */
	@media (min-width: 1024px) {
		:where(.info--layout-beside) .info__inner {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-lg);
			align-items: start;
		}
		:where(.info--layout-beside) .info__intro-column {
			grid-row: 1;
			grid-column: 1 / calc(var(--info-intro-share) + 1);
		}
		:where(.info--layout-beside) .info__list {
			grid-row: 1 / span 2;
			grid-column: calc(var(--info-intro-share) + 1) / -1;
		}
		:where(.info--layout-beside) .info__actions {
			grid-row: 2;
			grid-column: 1 / calc(var(--info-intro-share) + 1);
		}
		/* With no heading or lead beside it, the panel starts on the container's edge at a reading width, rather than
		   sitting in the end columns beside nothing. */
		:where(.info--layout-beside.info--bare) .info__inner {
			display: flex;
		}
		:where(.info--layout-beside.info--bare) .info__list {
			width: 100%;
			max-width: var(--so-container-reading);
		}
		:where(.info--layout-beside.info--intro-only) .info__inner {
			display: flex;
		}
	}
	/* The intro alone: one column at the reading measure, its lead running the full width of it. */
	:where(.info--intro-only) .info__intro {
		max-width: var(--so-container-reading);
	}
	:where(.info--intro-only) .info__lead {
		max-width: none;
	}

	/*
	 * Beside is one joined board: the title cell, with the action at its foot, and the ruled facts in the cell next to
	 * it, all inside one outline. On a phone the title cell sits on top.
	 */
	:where(.info--layout-beside:not(.info--bare, .info--intro-only)) .info__inner {
		gap: 0;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--info-cell);
		overflow: hidden;
	}
	:where(.info--layout-beside:not(.info--bare, .info--intro-only)) .info__intro {
		max-width: none;
		padding: var(--so-space-board, var(--so-space-xl));
	}
	:where(.info--layout-beside:not(.info--bare, .info--intro-only)) .info__actions {
		order: 1;
		padding: var(--so-space-lg) var(--so-space-board, var(--so-space-xl)) var(--so-space-board, var(--so-space-xl));
	}
	:where(.info--layout-beside:not(.info--bare, .info--intro-only)) .info__list {
		align-content: stretch;
		border-width: 0;
		border-block-start-width: 1px;
		border-radius: 0;
	}
	:where(.info--layout-beside:not(.info--bare, .info--intro-only)) .info__row {
		align-content: center;
		padding-inline: var(--so-space-board, var(--so-space-xl));
	}
	@media (min-width: 1024px) {
		:where(.info--layout-beside:not(.info--bare, .info--intro-only)) .info__inner {
			align-items: stretch;
		}
		:where(.info--layout-beside:not(.info--bare, .info--intro-only)) .info__actions {
			align-self: end;
		}
		:where(.info--layout-beside:not(.info--bare, .info--intro-only)) .info__list {
			border-block-start-width: 0;
			border-inline-start-width: 1px;
		}
	}
</style>
