<script>
	/**
	 * One year, month by month, drawn the same way for every choice: regular pay that stops and starts again, and
	 * beneath it what each policy would pay and when. A monthly amount is a run of blocks, a single sum one tall block,
	 * nothing an empty line. A rule through every row marks the month something happened. The drawing is for the eye
	 * alone; each row says the same in words, and the visitor needs no script or click to compare them.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Sam falls ill in March and goes back to work in November.',
		headingLevel = 'h2',
		lead = 'An example. The same year, with each kind of cover.',
		months = 'Jan, Feb, Mar, Apr, May, Jun, Jul, Aug, Sep, Oct, Nov, Dec',
		event = 'Sam falls ill',
		eventMonth = 3,
		payLabel = 'Sam’s pay',
		payText = 'The employer pays to the end of May.',
		payUntil = 5,
		payAgain = 11,
		items,
		note = 'Every policy has its own terms, and pays only within them.',
		variant_tone = 'inverse',
		so_text,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const names = $derived((months ?? '').split(',').map((name) => name.trim()).filter(Boolean));
	const marked = $derived(eventMonth >= 1 && eventMonth <= names.length);
	/** The months regular pay arrives in. */
	const paid = (month) => month <= payUntil || (payAgain > 0 && month >= payAgain);
	/** The months a choice pays in: one for a single sum, else from its first to its last, or to the year's end. */
	const covered = (item, month) => item.from > 0 && month >= item.from && month <= (item.single ? item.from : item.to || names.length);
</script>

{#snippet strip(fills, kind)}
	<div class={['months__strip', marked && 'months__strip--marked']} aria-hidden="true">
		{#each names as name, i (i)}<span class={['months__cell', fills(i + 1) && `months__cell--${kind}`]}></span>{/each}
	</div>
{/snippet}

<section
	class={['months', 'so-section', `months--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['months__inner', so_o?.container]} style:--months-count={names.length} style:--months-event={marked ? eventMonth - 1 : 0}>
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['months__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['months__lead', so_o?.lead]}>{lead}</p>{/if}
		<div class="months__year">
			<div class="months__row months__row--names">
				<div class="months__over">
					{#if marked && has(event)}<p data-so-text={so_text?.('event')} class={['months__event', eventMonth > names.length / 2 && 'months__event--late']}>{event}</p>{/if}
					<div class={['months__strip', 'months__strip--names', marked && 'months__strip--marked']} aria-hidden="true">
						{#each names as name, i (i)}<span class="months__name">{#if names.length > 6}<span>{name.slice(0, 1)}</span><span class="months__rest">{name.slice(1)}</span>{:else}{name}{/if}</span>{/each}
					</div>
				</div>
			</div>
			{#if has(payLabel)}
				<div class={['months__row', so_o?.pay]}>
					<div class="months__words">
						<p data-so-text={so_text?.('payLabel')} class={['months__pay-label', so_o?.payLabel]}>{payLabel}</p>
						{#if has(payText)}<p data-so-text={so_text?.('payText')} class={['months__text', so_o?.payText]}>{payText}</p>{/if}
					</div>
					{@render strip(paid, 'pay')}
				</div>
			{/if}
			{#if has(items)}
				<ul role="list" class={['months__list', so_o?.list]}>
					{#each items as item (item.id)}
						<li class={['months__row', so_o?.item]}>
							<div class={['months__words', so_o?.words]}>
								{#if has(item.title)}<p class={['months__title', so_o?.title, so_oi?.[item.id]?.title]}><SoLink link={item.link} appearance="plain" class="months__link"><span data-so-text={so_text?.('items.title', item.id)}>{item.title}</span></SoLink></p>{/if}
								{#if has(item.text)}<p data-so-text={so_text?.('items.text', item.id)} class={['months__text', so_o?.text, so_oi?.[item.id]?.text]}>{item.text}</p>{/if}
							</div>
							{@render strip((month) => covered(item, month), item.single ? 'single' : 'cover')}
						</li>
					{/each}
				</ul>
			{/if}
		</div>
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['months__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	.months {
		padding-block: var(--so-space-2xl);
		overflow-wrap: anywhere;
	}
	/* The colours the drawing uses, at no specificity, so each tone below sets its own. */
	:where(.months) {
		--months-cover: var(--so-color-brand);
		--months-line: var(--so-color-border);
		--months-ink: var(--so-color-text);
		--months-quiet: var(--so-color-muted);
		--months-ring: var(--so-color-focus);
		--months-pay: color-mix(in srgb, var(--so-color-text) 24%, var(--so-color-background));
	}
	:where(.months--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.months--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.months--tone-inverse) {
		--months-cover: var(--so-color-accent);
		--months-line: color-mix(in srgb, var(--so-color-on-inverse) 34%, transparent);
		--months-ink: var(--so-color-on-inverse);
		--months-quiet: var(--so-color-on-inverse);
		--months-pay: var(--so-color-on-inverse);
		--months-ring: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.months__inner {
		--months-label: 4;
		--months-height: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.months__heading {
		max-width: 24em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.months__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.months__year {
		padding-block-start: var(--so-space-sm);
	}
	.months__list {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.months__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-sm);
		padding-block-end: var(--so-space-lg);
	}
	.months__words {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: end;
		row-gap: var(--so-space-2xs);
	}

	/* The months: equal columns on one line, each block standing on it. */
	.months__strip {
		position: relative;
		display: grid;
		grid-template-columns: repeat(var(--months-count), minmax(0, 1fr));
		align-items: end;
		column-gap: 4px;
		padding-block-start: var(--so-space-sm);
		border-block-end: 2px solid var(--months-line);
	}
	.months__strip:where(.months__strip--names) {
		padding-block: 0 var(--so-space-2xs);
		border-block-end: 0;
	}
	/* The month it happened, a rule through every row. */
	.months__strip:where(.months__strip--marked)::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: calc(100% * var(--months-event) / var(--months-count));
		border-inline-start: 2px dotted var(--months-ink);
	}
	.months__cell {
		min-height: 1.5rem;
	}
	.months__cell:where(.months__cell--pay) {
		height: calc(2.75rem * var(--months-height));
		background-color: var(--months-pay);
	}
	.months__cell:where(.months__cell--cover) {
		height: calc(2.75rem * var(--months-height));
		background-color: var(--months-cover);
	}
	.months__cell:where(.months__cell--single) {
		height: calc(5.5rem * var(--months-height));
		background-color: var(--months-cover);
	}
	.months__name {
		padding-inline-start: 0.3em;
		color: var(--months-quiet);
		font-size: var(--so-text-small-size);
		line-height: 1.5;
		white-space: nowrap;
	}
	.months__rest {
		display: none;
	}
	.months__event {
		margin-inline-start: calc(100% * var(--months-event) / var(--months-count));
		padding-inline-start: 0.5em;
		border-inline-start: 2px dotted var(--months-ink);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		font-style: italic;
		line-height: 1.6;
	}
	/* Late in the year the words stand before the line rather than run out of room after it. */
	.months__event:where(.months__event--late) {
		width: calc(100% * var(--months-event) / var(--months-count) + 2px);
		margin-inline-start: 0;
		padding-inline: 0 0.5em;
		border-inline: 0 solid transparent;
		border-inline-end: 2px dotted var(--months-ink);
		text-align: end;
	}

	.months__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.2;
		text-wrap: balance;
	}
	.months__pay-label {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		font-style: italic;
		line-height: 1.2;
	}
	:where(.months__title) :global(a.months__link) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
	}
	:where(.months__title) :global(a.months__link:where(:focus-visible)) {
		outline: 2px solid var(--months-ring);
		outline-offset: 2px;
	}
	.months__text {
		max-width: 34em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	.months__note {
		max-width: 44em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	@media (hover: hover) {
		:where(.months__title) :global(a.months__link:where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	@media (min-width: 768px) {
		.months__rest {
			display: inline;
		}
	}
	@media (min-width: 1024px) {
		/* The words beside the year, and the rows close up so the marked month runs through them as one line. */
		.months__row {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			padding-block-end: 0;
		}
		.months__over {
			grid-column: calc(var(--months-label) + 1) / -1;
		}
		.months__words {
			grid-column: 1 / span var(--months-label);
			padding-block: var(--so-space-sm) var(--so-space-xs);
			padding-inline-end: var(--so-space-xl);
			border-block-end: 2px solid var(--months-line);
		}
		.months__strip:where(:not(.months__strip--names)) {
			grid-column: calc(var(--months-label) + 1) / -1;
			min-height: calc(7rem * var(--months-height));
		}
		.months__cell:where(.months__cell--pay, .months__cell--cover) {
			height: calc(4rem * var(--months-height));
		}
		.months__cell:where(.months__cell--single) {
			height: calc(6.5rem * var(--months-height));
		}
	}
</style>
