<script>
	/** A local working estimate, in one currency. Selecting services never places an order or changes the enquiry link. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Example rates',
		heading = 'What might a garden visit cost?',
		headingLevel = 'h2',
		lead = 'Start with the visit, then add the jobs you have in mind. These prices are examples.',
		items,
		currency = '$',
		suffix = false,
		format = 'point',
		maxUnits = 10,
		itemised = true,
		fixedLabel = 'Included',
		extraLabel = 'Add',
		quantityLabel = 'Quantity',
		totalLabel = 'Estimated total',
		resetLabel = 'Start again',
		note = 'Choices stay on this page. Ask for a written quote before arranging the work.',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'split',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const action = $derived(has(actionLabel) && (has(actionLink?.href) || so_editing));
	const rates = $derived((items ?? []).filter((item) => so_editing || has(item.title)));
	const adjustable = $derived(rates.some((item) => item.basis !== 'fixed'));
	const limit = $derived(Math.min(25, Math.max(1, Math.round(maxUnits) || 1)));
	const options = $derived(Array.from({ length: limit + 1 }, (_, i) => i));

	// Use the item ID, not its position, to keep the choices with the right services through edits.
	let choices = $state([]);
	const units = (item) => {
		if (item.basis === 'fixed') return 1;
		const selected = choices.find((c) => c.id === item.id)?.quantity ?? 0;
		return Math.min(item.basis === 'quantity' ? limit : 1, selected);
	};
	function choose(id, quantity) {
		const others = choices.filter((c) => c.id !== id);
		choices = quantity > 0 ? [...others, { id, quantity }] : others;
	}

	// Round each rate to hundredths once, before multiplying or adding. The displayed lines always add up.
	const cents = (item) => Number.isFinite(item.rate) ? Math.max(0, Math.round(item.rate * 100)) : 0;
	const selected = $derived(rates.filter((item) => units(item) > 0));
	const total = $derived(selected.reduce((sum, item) => sum + units(item) * cents(item), 0));
	const changed = $derived(selected.some((item) => item.basis !== 'fixed'));
	const decimal = $derived(new Intl.NumberFormat(format === 'comma' ? 'de-DE' : format === 'space' ? 'fr-FR' : 'en-US', {
		minimumFractionDigits: 2, maximumFractionDigits: 2
	}));
	const money = (amount) => {
		const digits = decimal.format(amount / 100).replaceAll('\u202f', '\u00a0');
		const symbol = currency?.trim();
		if (!symbol) return digits;
		if (suffix) return `${digits} ${symbol}`;
		return /\p{L}$/u.test(symbol) ? `${symbol} ${digits}` : `${symbol}${digits}`;
	};
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
</script>

{#if has(rates) || so_editing}
<section
	class={['estimate', 'so-section', `estimate--tone-${variant_tone}`, `estimate--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['estimate__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['estimate__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['estimate__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['estimate__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['estimate__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['estimate__body', so_o?.body]}>
			<ul class={['estimate__list', so_o?.list]}>
				{#each items ?? [] as item, i (item.id)}
					{#if rates.includes(item)}
						{@const id = `${uid}-service-${i}`}
						{@const fixed = item.basis === 'fixed'}
						{@const quantity = item.basis === 'quantity'}
						{@const label = quantity ? quantityLabel : extraLabel}
						<li class={['estimate__item', units(item) > 0 && 'estimate__item--selected', so_o?.item, so_oi?.[item.id]?.item]}>
							<div class="estimate__service">
								<span id={id} data-so-text={so_text?.('items.title', item.id)} class={['estimate__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</span>
								{#if has(item.detail)}
									<span data-so-text={so_text?.('items.detail', item.id)} class={['estimate__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</span>
								{/if}
							</div>
							<div class="estimate__price" id={`${id}-price`}>
								<span class={['estimate__rate', so_o?.rate, so_oi?.[item.id]?.rate]}><bdi dir="ltr">{money(cents(item))}</bdi></span>
								{#if has(item.unit)}
									<span data-so-text={so_text?.('items.unit', item.id)} class={['estimate__unit', so_o?.unit, so_oi?.[item.id]?.unit]}>{item.unit}</span>
								{/if}
							</div>
							{#if fixed}
								{#if has(fixedLabel)}<span class="estimate__fixed">{fixedLabel}</span>{/if}
							{:else}
								<label class="estimate__choice">
									{#if has(label)}<span id={`${id}-label`}>{label}</span>{/if}
									{#if quantity}
										<select
											class="estimate__select" disabled={!ready} autocomplete="off"
											aria-labelledby={has(label) ? `${id}-label ${id}` : id} aria-describedby={`${id}-price`}
											value={units(item)} onchange={(event) => choose(item.id, Number(event.currentTarget.value))}
										>
											{#each options as n (n)}<option value={n}>{n}</option>{/each}
										</select>
									{:else}
										<input
											class="estimate__check" type="checkbox" disabled={!ready} autocomplete="off"
											aria-labelledby={has(label) ? `${id}-label ${id}` : id} aria-describedby={`${id}-price`}
											checked={units(item) > 0} onchange={(event) => choose(item.id, event.currentTarget.checked ? 1 : 0)}
										/>
									{/if}
								</label>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
			<div class={['estimate__summary', so_o?.summary]}>
				<div class="estimate__receipt">
					{#if has(selected)}
						<ul class={['estimate__selected', !itemised && 'estimate__selected--print']}>
							{#each selected as service (service.id)}
								<li class="estimate__line">
									<span>{#if service.basis === 'quantity'}<span class="estimate__multiple"><bdi dir="ltr">{units(service)}</bdi> ×</span>{/if}{service.title}</span>
									<bdi dir="ltr">{money(units(service) * cents(service))}</bdi>
								</li>
							{/each}
						</ul>
					{/if}
					<div class="estimate__result" role="status">
						{#if has(totalLabel)}<span class="estimate__label">{totalLabel}</span>{/if}
						<bdi dir="ltr" class={['estimate__total', so_o?.total]}>{money(total)}</bdi>
					</div>
					{#if adjustable && has(resetLabel)}
						<button type="button" class="estimate__reset" aria-disabled={!changed} onclick={() => (choices = [])}>{resetLabel}</button>
					{/if}
				</div>
				{#if has(note)}<p class={['estimate__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
				{#if action}
					<SoLink link={actionLink} appearance="primary" class={['estimate__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
				{/if}
			</div>
		</div>
	</div>
</section>
{/if}

<style>
	:where(.estimate--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.estimate--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.estimate--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.estimate) {
		--estimate-rule: var(--so-color-border);
		--estimate-quiet: var(--so-color-muted);
		--estimate-field: var(--so-color-surface);
	}
	.estimate {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.estimate--tone-inverse) {
		--estimate-rule: color-mix(in srgb, currentColor 26%, transparent);
		--estimate-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--estimate-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.estimate__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.estimate__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.estimate__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.estimate__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.estimate__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	/* As a page's title the heading takes the page title's size. */
	.estimate__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.estimate__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--estimate-quiet); text-wrap: pretty; }
	.estimate__body {
		--estimate-share: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		align-items: stretch;
	}
	.estimate__list, .estimate__selected {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		padding: 0;
		margin: 0;
		min-width: 0;
		list-style: none;
	}
	.estimate__list { container: rates / inline-size; }
	.estimate__item {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(4rem, min(48%, 12rem));
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-sm);
		border-block-end: 1px solid var(--estimate-rule);
		padding-block: var(--so-space-sm);
	}
	.estimate__item--selected::before {
		content: '';
		position: absolute;
		inset-block-start: -1px;
		inset-inline-start: 0;
		width: 2rem;
		height: 3px;
		background: var(--so-surface-ink, var(--so-color-brand));
	}
	.estimate__item:where(:first-child) { border-block-start: 1px solid var(--estimate-rule); }
	.estimate__service, .estimate__price { display: grid; gap: var(--so-space-2xs); min-width: 0; }
	.estimate__service { grid-column: 1 / -1; }
	.estimate__title, .estimate__rate, .estimate__total {
		font-family: var(--so-text-h3-family);
		font-weight: var(--so-text-h3-weight);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.estimate__rate, .estimate__total, .estimate__line { font-variant-numeric: tabular-nums; }
	.estimate__detail { color: var(--estimate-quiet); max-width: 30em; }
	.estimate__unit, .estimate__fixed, .estimate__choice, .estimate__note, .estimate__reset { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	.estimate__unit { color: var(--estimate-quiet); }
	.estimate__fixed, .estimate__choice {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		align-items: center;
		justify-content: end;
		min-width: 0;
		min-height: 44px;
		font-weight: var(--so-text-h3-weight);
	}
	.estimate__choice { cursor: pointer; justify-self: end; min-width: 44px; max-width: 100%; }
	.estimate__select, .estimate__check { accent-color: var(--so-surface-ink, var(--so-color-brand)); cursor: pointer; margin: 0; }
	.estimate__select {
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
		font: inherit;
		font-variant-numeric: tabular-nums;
		text-align: center;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-sm);
		width: 3.75rem;
		max-width: 100%;
		min-height: 44px;
	}
	.estimate__check { flex: none; width: 1.625rem; height: 1.625rem; }
	.estimate__choice:where(:has(:focus-visible)) { text-decoration: underline; text-underline-offset: 0.2em; }
	.estimate__summary {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.estimate__receipt {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-sm);
		padding: var(--so-space-lg);
		border: 1px solid var(--estimate-rule);
		border-block-start: 0.375rem dashed currentColor;
		border-radius: var(--so-radius-sm);
		container-type: inline-size;
	}
	.estimate__selected { gap: var(--so-space-xs); padding-block-end: var(--so-space-sm); border-block-end: 1px solid var(--estimate-rule); }
	.estimate__line {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: var(--so-space-2xs) var(--so-space-sm);
		min-width: 0;
	}
	.estimate__multiple { margin-inline-end: var(--so-space-2xs); white-space: nowrap; }
	:where(.estimate__line) > bdi { margin-inline-start: auto; }
	.estimate__result { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-2xs); }
	.estimate__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.estimate__total {
		font-size: clamp(var(--so-text-h3-size), 11cqi, var(--so-text-h2-size));
		font-weight: var(--so-text-h2-weight);
		font-stretch: var(--so-container-display-lettering, normal);
		justify-self: start;
		max-width: 100%;
	}
	.estimate__reset {
		font-family: inherit;
		justify-self: start;
		min-height: 44px;
		min-width: 44px;
		max-width: 100%;
		padding: var(--so-space-2xs) 0;
		color: inherit;
		background: none;
		border: 0;
		cursor: pointer;
		text-align: start;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.estimate__reset:where([aria-disabled='true']) { cursor: default; color: var(--estimate-quiet); text-decoration: none; }
	.estimate__note { max-width: 42em; text-wrap: pretty; }
	:where(.estimate__summary) :global(.estimate__action) { justify-self: start; }
	@container rates (min-width: 36rem) {
		.estimate__item { grid-template-columns: minmax(0, 1fr) minmax(0, 28%) minmax(0, 26%); }
		.estimate__service { grid-column: 1; }
		.estimate__price { text-align: end; }
	}
	@container (min-width: 60rem) {
		:where(.estimate--layout-split) .estimate__body { flex-direction: row; align-items: start; }
		:where(.estimate--layout-split) .estimate__list { flex: var(--estimate-share) 1 0; }
		:where(.estimate--layout-split) .estimate__summary { flex: calc(12 - var(--estimate-share)) 1 0; }
	}
	/* Without a script these are unit rates. A printed estimate always includes the selected quantities. */
	:where(:global(html:not(.so-js))) .estimate__choice, :where(:global(html:not(.so-js))) .estimate__receipt { display: none; }
	@media not print {
		.estimate__selected--print { display: none; }
	}
	@media print {
		.estimate__choice, .estimate__reset { display: none; }
		.estimate__item, .estimate__line, .estimate__result { break-inside: avoid; }
	}
	@media (forced-colors: active) {
		.estimate__eyebrow::before { background: Highlight; }
		.estimate__item--selected { border-block-end: 2px solid Highlight; }
	}
</style>
