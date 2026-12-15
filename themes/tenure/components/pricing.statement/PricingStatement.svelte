<script>
	/**
	 * The practice sets each amount and the total, including the currency and a word or two of qualification
	 * ("From £1,800"). A longer condition is the charge's explanation, which stays on the same line of the
	 * ledger, under the charge and its amount on a phone. The account keeps that order, and a second rule
	 * marks the final sum.
	 */
	import { onMount, tick } from 'svelte';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'A worked example',
		heading = 'The first year in full',
		headingLevel = 'h2',
		lead = 'A couple ask for a plan, take up two recommendations and stay with us for a year.',
		linkLabel = '',
		link = null,
		reference = '',
		items,
		totalLabel = 'First year',
		total = '£3,800',
		note = 'An example only. Platform and fund charges are separate.',
		ruled = true,
		ink = 'var(--so-color-accent)',
		printLabel = '',
		variant_tone = 'default',
		variant_layout = 'beside',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing,
		class: className = ''
	} = $props();

	const complete = (item) => has(item.label) && has(item.amount);
	const action = $derived(has(linkLabel) && (has(link) || so_editing));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead) || action);
	const closing = $derived(has(totalLabel) && has(total));
	const ledger = $derived(closing || items?.some(complete));
	const account = $derived(ledger || has(reference) || has(note));
	const empty = $derived(!intro && !account);

	// Only this button asks for an individual copy. A normal print command keeps the whole page.
	let ready = $state(false);
	let printing = $state(false);
	onMount(() => {
		ready = true;
	});
	async function printCopy() {
		printing = true;
		await tick();
		window.print();
	}
</script>

<svelte:window onafterprint={() => (printing = false)} />

<section
	class={['statement', !empty && 'so-section', `statement--tone-${variant_tone}`, `statement--layout-${variant_layout}`, so_o?.root, className]}
	data-tenure-print={printing ? 'statement' : undefined}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['statement__inner', so_o?.container]}>
		{#if intro}
			<div class={['statement__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['statement__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['statement__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['statement__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if action}
					<SoLink data-so-text={so_text?.('linkLabel')} link={link} appearance="text" class={['statement__link', so_o?.link]}>{linkLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if account}
			<div class={['statement__account', so_o?.account]}>
				{#if has(reference)}<p data-so-text={so_text?.('reference')} class={['statement__reference', so_o?.reference]}>{reference}</p>{/if}
				{#if ledger}
					<dl class={['statement__lines', so_o?.lines]}>
						{#each items as item (item.id)}
							{#if complete(item)}
								<div class={['statement__entry', item.subtotal && 'statement__entry--subtotal', so_o?.entry, so_oi?.[item.id]?.entry]}>
									<dt class="statement__what">
										{#if has(item.group)}
											<span data-so-text={so_text?.('items.group', item.id)} class={['statement__group', so_o?.group, so_oi?.[item.id]?.group]}>{item.group}</span>
										{/if}
										<span data-so-text={so_text?.('items.label', item.id)} class={['statement__charge', so_o?.charge, so_oi?.[item.id]?.charge]}>{item.label}</span>
									</dt>
									<dd class="statement__how">
										<span dir="auto" data-so-text={so_text?.('items.amount', item.id)} class={['statement__amount', so_o?.amount, so_oi?.[item.id]?.amount]}>{item.amount}</span>
									</dd>
									{#if has(item.detail)}
										<dd class="statement__reason">
											<span data-so-text={so_text?.('items.detail', item.id)} class={['statement__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</span>
										</dd>
									{/if}
								</div>
							{/if}
						{/each}
						{#if closing}
							<div class={['statement__closing', ruled && 'statement__closing--ruled', so_o?.closing]} style:--statement-ink={ink}>
								<dt class="statement__subject"><span data-so-text={so_text?.('totalLabel')} class={['statement__total-label', so_o?.totalLabel]}>{totalLabel}</span></dt>
								<dd class="statement__result"><span dir="auto" data-so-text={so_text?.('total')} class={['statement__total', so_o?.total]}>{total}</span></dd>
							</div>
						{/if}
					</dl>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['statement__note', so_o?.note]}>{note}</p>{/if}
				{#if ready && has(printLabel)}
						<button class={['statement__print', so_o?.print]} type="button" onclick={printCopy}>
							<span data-so-text={so_text?.('printLabel')}>{printLabel}</span>
						</button>
					{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.statement {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		container: statement / inline-size;
		align-content: center;
		overflow-wrap: anywhere;
	}
	.statement:where([hidden]) {
		display: none;
	}
	:where(.statement) {
		--statement-mark: var(--so-color-brand);
		--statement-quiet: var(--so-color-muted);
		--statement-rule: var(--so-color-border);
	}
	:where(.statement--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.statement--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.statement--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.statement--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--statement-mark: var(--so-color-accent);
		--statement-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--statement-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.statement__inner {
		--statement-split: 5;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		max-width: var(--so-container-reading);
		margin-inline: auto;
		row-gap: var(--so-space-xl);
	}
	:where(.statement--layout-wide) .statement__inner {
		max-width: var(--so-container-content);
	}
	.statement__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-sm);
	}
	.statement__eyebrow, .statement__group, .statement__reference {
		display: block;
		color: var(--statement-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.statement__heading {
		max-width: 17em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.statement__lead {
		max-width: 28em;
		text-wrap: pretty;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.statement__intro) :global(.statement__link) {
		justify-self: start;
		min-height: 44px;
		max-width: 100%;
	}

	.statement__account {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		min-width: 0;
	}
	.statement__lines {
		--statement-end: 33;
		container: charges / inline-size;
		border-block-start: 1px solid currentColor;
		margin: 0;
	}
	.statement__entry, .statement__closing {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: baseline;
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--statement-rule);
		break-inside: avoid;
	}
	.statement__entry {
		align-items: start;
	}
	.statement__group {
		margin-block-end: var(--so-space-xs);
	}
	.statement__entry:where(:has(.statement__group):not(:first-child)) {
		padding-block-start: var(--so-space-lg);
	}
	.statement__how, .statement__reason, .statement__result {
		margin: 0;
	}
	.statement__charge, .statement__amount {
		display: block;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.statement__amount, .statement__total {
		font-variant-numeric: lining-nums tabular-nums;
	}
	.statement__amount {
		display: inline-block;
		vertical-align: top;
		max-width: 100%;
		font-weight: var(--so-text-eyebrow-weight);
	}
	.statement__entry--subtotal {
		border-block-end-color: currentColor;
	}
	:where(.statement__entry--subtotal) .statement__charge {
		font-weight: var(--so-text-eyebrow-weight);
	}
	.statement__detail, .statement__note {
		display: block;
		max-width: 44em;
		white-space: pre-line;
		text-wrap: pretty;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.statement__detail {
		color: var(--statement-quiet);
	}
	.statement__closing {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		border-block-end: 1px solid currentColor;
	}
	.statement__result {
		text-align: end;
		margin-inline-start: auto;
		max-width: 100%;
	}
	.statement__subject {
		max-width: 100%;
	}
	.statement__closing--ruled {
		position: relative;
		margin-block-end: var(--so-space-xs);
	}
	.statement__closing--ruled::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		inset-block-start: calc(100% + var(--so-space-xs));
		border-block-end: 1px solid var(--statement-ink);
	}
	.statement__total-label {
		display: block;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.statement__total {
		display: inline-block;
		max-width: 100%;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}

	/* Group labels take a row above the figures. Subgrid keeps a long charge and its amount on
	   the same first line, with the explanation below them. */
	@container charges (min-width: 17rem) {
		.statement__entry {
			grid-template-columns: minmax(0, 1fr) minmax(6rem, calc(var(--statement-end) * 1%));
			column-gap: var(--so-space-md);
		}
		.statement__what {
			display: grid;
			grid-row: 1;
			grid-column: 1;
			align-items: start;
		}
		.statement__how {
			grid-row: 1;
			grid-column: 2;
			text-align: end;
		}
		.statement__what:where(:has(.statement__group)) {
			grid-row: 1 / span 2;
			grid-template-rows: subgrid;
		}
		:where(.statement__what:has(.statement__group) + *).statement__how {
			grid-row: 2;
		}
		.statement__reason {
			grid-column: 1 / -1;
		}
	}
	@container charges (min-width: 52rem) {
		.statement__entry {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr) minmax(0, calc(var(--statement-end) * 1%));
			column-gap: var(--so-grid-gutter);
		}
		.statement__how {
			grid-column: 3;
		}
		.statement__reason {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.statement__entry:has(.statement__group)) .statement__reason {
			grid-row: 2;
		}
	}
	@media print {
		.statement__closing {
			break-before: avoid;
		}
	}

	@container statement (min-width: 56rem) {
		.statement__inner:where(:is(.statement--layout-beside *):has(.statement__intro + .statement__account)) {
			--statement-columns: max(2, var(--so-grid-columns));
			--statement-span: round(max(1, min(var(--statement-columns) - 1, var(--statement-columns) * var(--statement-split) / 12)), 1);
			grid-template-columns: repeat(var(--statement-columns), minmax(0, 1fr));
			max-width: var(--so-container-content);
			column-gap: var(--so-grid-gutter);
		}
		:where(.statement__inner:is(.statement--layout-beside *):has(.statement__intro + .statement__account)) .statement__intro {
			grid-column: 1 / span var(--statement-span);
		}
		:where(.statement--layout-beside .statement__intro + *).statement__account {
			grid-column: calc(var(--statement-span) + 1) / -1;
		}
	}

	.statement__print {
		grid-column: 1 / -1;
		justify-self: start;
		max-width: 100%;
		min-height: max(44px, 2.75rem);
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-weight: var(--so-text-button-weight);
		text-align: start;
		text-decoration: underline;
		text-underline-offset: 0.22em;
		overflow-wrap: anywhere;
		cursor: pointer;
	}
	@media (hover: hover) {
		.statement__print:where(:hover) {
			text-decoration-thickness: 2px;
		}
	}
	@media print {
		.statement__print {
			display: none;
		}
		.statement:where([data-tenure-print]) {
			--statement-mark: CanvasText;
			--statement-quiet: CanvasText;
			--statement-rule: color-mix(in srgb, CanvasText 32%, transparent);
			background-color: Canvas;
			color: CanvasText;
			padding: var(--so-space-md) 0;
			container-type: normal;
		}
		:where(.statement[data-tenure-print]) .statement__inner {
			max-width: none;
			row-gap: var(--so-space-md);
		}
		:where(.statement[data-tenure-print]) :is(.statement__entry, .statement__closing) {
			padding-block: var(--so-space-xs);
		}
		:where(.statement[data-tenure-print] .statement__intro) :global(.statement__link) {
			color: CanvasText;
			min-height: auto;
		}
		/* The site sets a display mode on text buttons. Omit local navigation on an individual copy. */
		:where(.statement[data-tenure-print] .statement__intro:has(.statement__heading)) :global(.statement__link:where([href^='/'], [href^='.'], [href^='#'])) {
			display: none !important;
		}
		:where(.statement[data-tenure-print]) .statement__heading {
			max-width: none;
			font-size: var(--so-text-h3-size);
		}
		:where(.statement[data-tenure-print]) :is(.statement__lead, .statement__note) {
			max-width: none;
			font-size: var(--so-text-body-size);
		}
	}
</style>
