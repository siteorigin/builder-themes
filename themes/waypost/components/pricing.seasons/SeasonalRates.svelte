<script>
	/**
	 * A cottage's rate sheet. Keep both bases beside their amounts and compare like columns,
	 * even when only some periods have a rate. A short stay fills one square for each night.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = '',
		heading = 'Seasonal rates',
		headingLevel = 'h2',
		lead = 'Illustrative rates for the whole cottage, including linen and the end-of-stay clean.',
		items,
		note = 'Ask about dates that cross two periods. We’ll confirm the total before you decide.',
		minimumLabel = 'Minimum nights',
		arrivalLabel = 'Arrive on',
		rateLabel = 'Per night',
		secondLabel = 'Per week',
		variant_layout = 'ledger',
		variant_tone = 'default',
		countNights = variant_layout !== 'compact',
		ruleBetween = variant_layout === 'pairs',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		slot_notes = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const seasons = $derived((items ?? []).filter((item) => has(item.name)));
	const itemHeading = $derived(`h${Math.min(6, Math.max(2, Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0)))}`);

	// An empty column label withdraws the whole column, so a price never loses its basis.
	const columns = $derived([
		has(minimumLabel) && seasons.some((item) => has(item.minimum)) && 'minimum',
		has(arrivalLabel) && seasons.some((item) => has(item.arrival)) && 'arrival',
		has(rateLabel) && seasons.some((item) => has(item.rate)) && 'rate',
		has(secondLabel) && seasons.some((item) => has(item.second)) && 'second'
	].filter(Boolean));

	function nights(value) {
		if (!countNights) return 0;
		const number = String(value ?? '').trim().normalize('NFKC').replace(/[٠-٩۰-۹]/g, (digit) => String(digit.charCodeAt(0) % 16));
		return /^(?:[1-9]|1[0-4])$/.test(number) ? Number(number) : 0;
	}
</script>

{#if hasIntro || seasons.length || has(note) || slot_notes || so_editing}
	<section
		class={['seasons', 'so-section', `seasons--tone-${variant_tone}`, `seasons--layout-${variant_layout}`, ruleBetween && 'seasons--divided', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['seasons__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['seasons__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['seasons__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['seasons__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['seasons__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if seasons.length}
				<ul role="list" class={['seasons__list', seasons.length > 1 && 'seasons__list--many', so_o?.list]} style:--seasons-columns={columns.length}>
					{#each items ?? [] as item (item.id)}
						{#if has(item.name)}
							{@const minimum = has(minimumLabel) && has(item.minimum)}
							{@const arrival = has(arrivalLabel) && has(item.arrival)}
							{@const rate = has(rateLabel) && has(item.rate)}
							{@const second = has(secondLabel) && has(item.second)}
							<li class={['seasons__item', so_o?.item, so_oi?.[item.id]?.item]}>
								<div class={['seasons__period', so_o?.period, so_oi?.[item.id]?.period]}>
									<svelte:element this={itemHeading} class={['seasons__name', so_o?.name, so_oi?.[item.id]?.name]} data-so-text={so_text?.('items.name', item.id)}>{item.name}</svelte:element>
									{#if has(item.dates)}
										<p class={['seasons__dates', so_o?.dates, so_oi?.[item.id]?.dates]}><bdi data-so-text={so_text?.('items.dates', item.id)}>{item.dates}</bdi></p>
									{/if}
									{#if has(item.terms)}
										<p class={['seasons__terms', so_o?.terms, so_oi?.[item.id]?.terms]} data-so-text={so_text?.('items.terms', item.id)}>{item.terms}</p>
									{/if}
								</div>
								{#if minimum || arrival || rate || second}
									<dl class={[
										'seasons__facts',
										(minimum || arrival) && columns.includes('rate') && columns.includes('second') && 'seasons__facts--both',
										so_o?.facts, so_oi?.[item.id]?.facts
									]}>
										{#if minimum}
											{@const count = nights(item.minimum)}
											<div class="seasons__cell" style:--seasons-position={columns.indexOf('minimum') + 1}>
												<dt class={['seasons__label', so_o?.label]} data-so-text={so_text?.('minimumLabel')}>{minimumLabel}</dt>
												<dd class={['seasons__value', so_o?.minimum, so_oi?.[item.id]?.minimum]}>
													<bdi data-so-text={so_text?.('items.minimum', item.id)}>{item.minimum}</bdi>
													{#if count}
														<span class="seasons__week" aria-hidden="true">
															{#each Array(count > 7 ? 14 : 7) as _, i (i)}
																<span class={['seasons__night', i < count && 'seasons__night--filled']}></span>
															{/each}
														</span>
													{/if}
												</dd>
											</div>
										{/if}
										{#if arrival}
											<div class="seasons__cell" style:--seasons-position={columns.indexOf('arrival') + 1}>
												<dt class={['seasons__label', so_o?.label]} data-so-text={so_text?.('arrivalLabel')}>{arrivalLabel}</dt>
												<dd class={['seasons__value', so_o?.arrival, so_oi?.[item.id]?.arrival]} data-so-text={so_text?.('items.arrival', item.id)}>{item.arrival}</dd>
											</div>
										{/if}
										{#if rate}
											<div class="seasons__cell seasons__cell--rate" style:--seasons-position={columns.indexOf('rate') + 1}>
												<dt class={['seasons__label', so_o?.label]} data-so-text={so_text?.('rateLabel')}>{rateLabel}</dt>
												<dd class={['seasons__price', so_o?.rate, so_oi?.[item.id]?.rate]}><bdi data-so-text={so_text?.('items.rate', item.id)}>{item.rate}</bdi></dd>
											</div>
										{/if}
										{#if second}
											<div class="seasons__cell seasons__cell--rate seasons__cell--second" style:--seasons-position={columns.indexOf('second') + 1}>
												<dt class={['seasons__label', so_o?.label]} data-so-text={so_text?.('secondLabel')}>{secondLabel}</dt>
												<dd class={['seasons__price', so_o?.second, so_oi?.[item.id]?.second]}><bdi data-so-text={so_text?.('items.second', item.id)}>{item.second}</bdi></dd>
											</div>
										{/if}
									</dl>
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
			{:else if so_editing && !hasIntro && !has(note)}
				<p class="seasons__empty">Add a named period to start a rate sheet.</p>
			{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['seasons__note', so_o?.note]}>{note}</p>{/if}
			{#if slot_notes}
				<div class={['seasons__notes', so_o?.notes]}>
					{@render slot_notes()}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.seasons {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
		--seasons-rule: var(--so-color-border);
		--seasons-muted: var(--so-color-muted);
		--seasons-accent: var(--so-color-brand);
	}
	.seasons:where(.seasons--tone-muted) {
		background: var(--so-color-surface-alt);
		--seasons-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.seasons:where(.seasons--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--seasons-rule: color-mix(in srgb, var(--so-color-on-inverse) 32%, transparent);
		--seasons-muted: var(--so-color-on-inverse);
		--seasons-accent: var(--so-color-accent);
	}
	.seasons__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: seasons / inline-size;
	}
	.seasons__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.seasons__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--seasons-accent);
	}
	.seasons__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: 22ch;
		text-wrap: balance;
	}
	.seasons__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 48ch;
		color: var(--seasons-muted);
	}
	.seasons__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-sm);
	}
	@container seasons (min-width: 52rem) {
		.seasons__intro:where(:has(.seasons__heading + .seasons__lead)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter, var(--so-space-lg));
		}
		.seasons__eyebrow {
			grid-column: 1 / -1;
		}
		.seasons__lead:where(.seasons__heading + *) {
			margin-block-start: 0;
			align-self: end;
		}
	}
	.seasons__list {
		--seasons-share: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		list-style: none;
		padding: 0;
		margin: 0;
		container: rate-sheet / inline-size;
	}
	.seasons__item {
		border-block-start: 1px solid var(--seasons-rule);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-lg);
		padding-block: var(--so-space-lg);
	}
	.seasons__item:where(:last-child) {
		border-block-end: 1px solid var(--seasons-rule);
	}
	.seasons__period {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.seasons__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.seasons__dates {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.seasons__terms,
	.seasons__note,
	.seasons__empty {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		max-inline-size: 72ch;
		color: var(--seasons-muted);
	}
	.seasons__notes {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm);
	}
	.seasons__facts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-lg);
		margin: 0;
	}
	.seasons__cell {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
	}
	.seasons__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--seasons-muted);
	}
	.seasons__value {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		margin: 0;
		font-variant-numeric: tabular-nums;
	}
	.seasons__price {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		color: var(--seasons-accent);
		margin: 0;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.seasons__week {
		display: inline-grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: var(--so-space-2xs);
		width: min(4.5rem, 85%);
		margin-inline-start: var(--so-space-xs);
		vertical-align: middle;
		color: var(--seasons-accent);
	}
	.seasons__night {
		aspect-ratio: 1;
		border: 1px solid currentColor;
	}
	.seasons__night:where(.seasons__night--filled) {
		background: currentColor;
	}
	:where(.seasons--divided) .seasons__facts {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid var(--seasons-rule);
	}
	:where(.seasons--layout-compact) .seasons__item {
		padding-block: var(--so-space-sm);
		gap: var(--so-space-sm);
	}
	/* On the narrow sheet keep the two prices together, even if one is absent. */
	@container rate-sheet (min-width: 17rem) {
		.seasons__facts:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.seasons__facts--both) .seasons__cell:where(.seasons__cell--rate) {
			grid-row: 2;
		}
		:where(.seasons__facts--both) .seasons__cell:where(.seasons__cell--second) {
			grid-column: 2;
		}
	}
	@container seasons (min-width: 50rem) {
		.seasons__list:where(.seasons--layout-pairs .seasons__list--many) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-xl);
		}
		.seasons__item:where(.seasons--layout-pairs .seasons__list--many *) {
			grid-row: span 2;
			grid-template-rows: subgrid;
			border-block-end: none;
		}
	}
	/* Compare like with like once all the facts can share a line. */
	@container rate-sheet (min-width: 39rem) {
		.seasons__facts:where(:not(.seasons--layout-pairs .seasons__list--many *)) {
			grid-template-columns: repeat(var(--seasons-columns), minmax(0, 1fr));
			row-gap: var(--so-space-xs);
		}
		.seasons__cell:where(:not(.seasons--layout-pairs .seasons__list--many *)) {
			grid-column: var(--seasons-position);
			grid-row: 1 / span 2;
			grid-template-rows: subgrid;
			row-gap: var(--so-space-xs);
		}
		.seasons__cell:where(.seasons__cell--rate):where(:not(.seasons--layout-pairs .seasons__list--many *)) {
			text-align: end;
		}
	}
	@container rate-sheet (min-width: 54rem) {
		.seasons__item:where(:not(.seasons--layout-pairs .seasons__list--many *):has(.seasons__facts)) {
			grid-template-columns: minmax(0, calc(var(--seasons-share) * 100% / 12)) minmax(0, 1fr);
		}
		.seasons__facts:where(.seasons--divided *):where(:not(.seasons--layout-pairs .seasons__list--many *)) {
			border-block-start: none;
			padding-block-start: 0;
			border-inline-start: 1px solid var(--seasons-rule);
			padding-inline-start: var(--so-space-lg);
		}
	}
	@media (forced-colors: active) {
		.seasons__night:where(.seasons__night--filled) {
			background-color: CanvasText;
		}
	}
	@media print {
		.seasons__item {
			break-inside: avoid;
		}
		.seasons__week {
			display: none;
		}
	}
</style>
