<script>
	/**
	 * A sponsorship rate set as a run of days, issues or performances. One date is editable. The other
	 * impressions are decorative, so a reader using speech hears the unit and quantity just once.
	 * A compact rate card prints the same quantity beside the unit, with hairlines between offers.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'What a Friday costs',
		headingLevel = 'h2',
		lead = '',
		items = [],
		note = 'Prices are in US dollars. Write to reserve a date before sending your copy.',
		variant_tone = 'default',
		variant_layout = 'display',
		so_editing = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const quantity = (item) => Math.max(1, Math.min(12, Math.floor(Number(item.count) || 1)));
	const present = (item) => so_editing || has(item.unit) || has(item.price) || has(item.name)
		|| has(item.description) || (has(item.actionLabel) && has(item.actionLink));
	const listed = $derived(items?.some(present));
	const compact = $derived(variant_layout === 'compact');
</script>

<section
	hidden={!so_editing && !has(heading) && !has(lead) && !listed && !has(note)}
	class={['series', 'so-section', `series--tone-${variant_tone}`, `series--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['series__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class="series__intro">
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['series__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['series__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul role="list" hidden={!listed} class={['series__list', so_o?.list]}>
				{#each items as item (item.id)}
					{@const count = quantity(item)}
					<li hidden={!present(item)} class={['series__offer', so_o?.offer, so_oi?.[item.id]?.offer]}>
						{#if has(item.name)}
							<svelte:element this={itemHeading} data-so-text={so_text?.('items.name', item.id)} class={['series__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</svelte:element>
						{/if}
						{#if has(item.unit) || has(item.price)}
							<div class="series__line">
								{#if has(item.unit)}
									<p class="series__run">
										<span class={['series__dates', so_o?.dates, so_oi?.[item.id]?.dates]}>
											<span data-so-text={so_text?.('items.unit', item.id)}>{item.unit}</span>
											{#if count > 1}
												<span class={compact ? 'series__count' : 'so-visually-hidden'}>× {count}</span>
												{#if !compact}
													{#each Array(count - 1) as _, i (i)}
														<span aria-hidden="true">{item.unit}</span>
													{/each}
												{/if}
											{/if}
										</span>
										{#if has(item.qualifier)}
											<span data-so-text={so_text?.('items.qualifier', item.id)} class={['series__extra', so_o?.extra, so_oi?.[item.id]?.extra]}>{item.qualifier}</span>
										{/if}
									</p>
								{/if}
								{#if has(item.price)}
									<p class={['series__price', so_o?.price, so_oi?.[item.id]?.price]}>
										<bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi>
									</p>
								{/if}
							</div>
						{/if}
						{#if has(item.description)}
							<p data-so-text={so_text?.('items.description', item.id)} class={['series__description', so_o?.description, so_oi?.[item.id]?.description]}>{item.description}</p>
						{/if}
						{#if has(item.actionLabel)}
							<SoLink
								link={item.actionLink}
								data-so-text={so_text?.('items.actionLabel', item.id)}
								appearance="text"
								class={['series__action', so_o?.action, so_oi?.[item.id]?.action]}>{item.actionLabel}</SoLink
							>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
		{#if has(note)}
			<p data-so-text={so_text?.('note')} class={['series__note', so_o?.note]}>{note}</p>
		{/if}
	</div>
</section>

<style>
	.series {
		container: series / inline-size;
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.series:where(.series--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.series:where(.series--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.series__inner,
	.series__list,
	.series__offer {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
	}
	.series__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.series__list {
		--series-scale: 100;
		--series-size: var(--so-text-h1-size);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.series__heading,
	.series__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.series__lead,
	.series__note,
	.series__extra {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 44rem;
		font-style: italic;
		text-wrap: pretty;
	}
	:where(.series__heading) + .series__lead {
		margin-block-start: var(--so-space-md);
	}
	.series__offer {
		container: offer / inline-size;
		row-gap: var(--so-space-sm);
		justify-items: start;
	}
	/* Name the package first in reading order. Its date and price share the line above. */
	.series__line {
		order: -1;
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(40%);
		column-gap: var(--so-space-md);
		align-items: baseline;
		width: 100%;
	}
	.series__run {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		column-gap: var(--so-space-sm);
		min-width: 0;
		color: var(--so-color-brand);
	}
	:where(.series--tone-inverse) .series__run {
		color: var(--so-color-accent);
	}
	.series__run:where(:only-child),
	.series__price:where(:only-child) {
		grid-column: 1 / -1;
	}
	.series__price:where(:not(:only-child)) {
		text-align: end;
		justify-self: end;
	}
	.series__dates,
	.series__price {
		min-width: 0;
		font-family: var(--so-text-display-family);
		font-size: calc(var(--series-size) * var(--series-scale) / 100);
		line-height: 1.1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}
	.series__dates {
		display: contents;
		font-weight: 400;
		font-style: italic;
	}
	.series__price {
		font-variant-numeric: lining-nums;
	}
	.series__description {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	:where(.series__offer) :global(.series__action) {
		min-height: 44px;
	}
	@container series (min-width: 56rem) {
		.series__list {
			--series-size: var(--so-text-display-size);
		}
	}
	@container offer (min-width: 40rem) {
		.series__run {
			column-gap: var(--so-space-lg);
		}
		.series__line {
			column-gap: var(--so-space-xl);
		}
	}
	/* On a very narrow measure give each amount a line and room for its currency and separators. */
	@container offer (width < 18rem) {
		.series__dates,
		.series__price {
			font-size: min(calc(var(--series-size) * var(--series-scale) / 100), max(1.2 * var(--so-text-h3-size), 21cqi));
		}
		.series__line {
			grid-template-columns: minmax(0, 1fr);
			row-gap: var(--so-space-xs);
		}
		.series__price:where(:not(:only-child)) {
			justify-self: start;
			text-align: start;
		}
	}
	:where(.series--layout-compact) .series__list {
		--series-size: var(--so-text-h2-size);
		row-gap: var(--so-space-lg);
	}
	:where(.series--layout-compact) .series__offer {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 24%, transparent);
	}
	.series__count {
		font-style: normal;
		font-variant-numeric: lining-nums;
		white-space: normal;
	}
	.series:where([hidden]),
	.series__list:where([hidden]),
	.series__offer:where([hidden]) {
		display: none;
	}
	@media print {
		.series__offer {
			break-inside: avoid;
		}
	}
</style>
