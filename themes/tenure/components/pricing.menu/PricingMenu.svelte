<script>
	/** Grouped fees, each with its own terms. The summary can sit beside an introduction and link to the full list. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Fees for a single piece of work',
		headingLevel = 'h2',
		lead = 'Ask for help with one question. We agree a fixed fee before we start.',
		actionLabel = '',
		actionLink = null,
		items,
		note = 'If your question needs more work, we explain why and agree the extra fee with you first.',
		noteLabel = '',
		compact = false,
		so_editing,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** One level below the section's heading, or its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	/** A value's words, a number a collection's field gives among them. */
	const words = (value) => ((typeof value === 'string' || typeof value === 'number') ? String(value).trim() : '');
	/** An item's badges, each of the words between its commas (Arabic, Chinese and Japanese ones too). */
	const badges = (tags) => words(tags).split(/[,،，、]/).map(words).filter(Boolean);
	/**
	 * The items by category, each category once, in the order the items first name it and spelt as it is there ("Reviews"
	 * and " reviews" are one). Items that name none come first. An item with no words of its own shows nothing.
	 */
	const groups = $derived.by(() => {
		const named = [];
		const plain = { key: '', label: '', items: [] };
		for (const item of Array.isArray(items) ? items : []) {
			if (!has(item?.name) && !has(item?.description)) continue;
			const label = words(item.category);
			const key = label.toLowerCase();
			let group = key ? named.find((g) => g.key === key) : plain;
			if (!group) named.push((group = { key, label, items: [] }));
			group.items.push(item);
		}
		return [plain, ...named].filter((g) => g.items.length);
	});
	const hasAction = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || hasAction);
	const empty = $derived(!hasIntro && !groups.length && !has(note));
</script>

{#snippet opening()}
	{#if hasIntro}
		<div class={['menu__intro', so_o?.intro]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['menu__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['menu__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['menu__lead', so_o?.lead]}>{lead}</p>{/if}
			{#if hasAction}
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="link" class={['menu__action', so_o?.action]}>{actionLabel}</SoLink>
			{/if}
		</div>
	{/if}
{/snippet}

{#snippet prices()}
	{#each groups as group (group.key)}
		<div class="menu__group">
			{#if has(group.label)}
				<svelte:element this={itemHeading} data-so-text={so_text?.('items.category', group.items[0].id)} class={['menu__category', so_o?.category]}>{group.label}</svelte:element>
			{/if}
			<ul role="list" class={['menu__items', so_o?.itemsList]}>
				{#each group.items as item (item.id)}
					<li class={['menu__item', so_o?.item]}>
						{#if has(item.name)}
							<p class={['menu__name', so_o?.name]}>
								{#if has(item.link)}
									<SoLink link={item.link} appearance="link" data-so-text={so_text?.('items.name', item.id)} class={['menu__service', so_o?.service]}>{item.name}</SoLink>
								{:else}
									<span data-so-text={so_text?.('items.name', item.id)}>{item.name}</span>
								{/if}
							</p>
						{/if}
						<!-- A price reads in its own direction, so "$12–$15" never runs backwards in right-to-left text. -->
						{#if has(item.price)}
							<p class={['menu__price', so_o?.price]}>
								<bdi data-so-text={so_text?.('items.price', item.id)}>{item.price}</bdi>
								{#if has(item.period)}
									<span data-so-text={so_text?.('items.period', item.id)} class={['menu__period', so_o?.period]}>{item.period}</span>
								{/if}
							</p>
						{/if}
						{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['menu__description', so_o?.description]}>{item.description}</p>{/if}
						{#if has(badges(item.tags))}
							<ul role="list" class={['menu__badges', so_o?.tags]}>
								{#each badges(item.tags) as badge, i (i)}<li class="menu__badge"><bdi>{badge}</bdi></li>{/each}
							</ul>
						{/if}
					</li>
				{/each}
			</ul>
		</div>
	{/each}
{/snippet}

<section
	class={['menu', !empty && 'so-section', compact && 'menu--compact', groups.length === 1 && 'menu--single', `menu--tone-${variant_tone}`, `menu--layout-${variant_layout}`, so_o?.root, className]}
	hidden={empty}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['menu__inner', so_o?.container]}>

		{#if variant_layout === 'summary' && hasIntro && groups.length}
			<div class={['menu__opening', so_o?.headingRail]}>{@render opening()}</div>
			<div class={['menu__prices', so_o?.summaryPrices]}>{@render prices()}</div>
		{:else}
			{@render opening()}
			{@render prices()}
		{/if}

		{#if has(note)}
			<div class="menu__foot">
				{#if has(noteLabel)}
					<p class={['menu__label', so_o?.noteLabel]} data-so-text={so_text?.('noteLabel')}>{noteLabel}</p>
				{/if}
				<p data-so-text={so_text?.('note')} class={['menu__note', so_o?.note]}>{note}</p>
			</div>
		{/if}
	</div>
</section>

<style>
	:where(.menu) {
		--menu-mark: var(--so-color-brand);
		--menu-quiet: var(--so-color-muted);
		--menu-rule: var(--so-color-border);
	}
	:where(.menu--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.menu--tone-sheet) {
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
	:where(.menu--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.menu--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--menu-mark: var(--so-color-accent);
		--menu-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--menu-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.menu {
		container: schedule / inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}

	.menu__inner {
		--menu-summary-share: 6;
		--menu-category-share: 4;
		display: grid;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
		grid-template-columns: minmax(0, 1fr);
	}
	.menu__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.menu__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--menu-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.menu__heading {
		max-width: 18em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.menu__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	:where(.menu__intro) :global(.menu__action) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		max-inline-size: 100%;
		margin-block-start: var(--so-space-xs);
		font-weight: var(--so-text-button-weight);
	}

	:where(.menu__intro) > .menu__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
	}
	:where(.menu__name) :global(.menu__service) {
		display: inline-block;
		min-height: 44px;
		align-content: center;
		max-width: 100%;
	}
	/* A group: its serif heading, then its items under an ink rule. */
	.menu__group {
		display: grid;
		gap: var(--so-space-md);
		align-items: start;
		min-width: 0;
	}
	.menu__category {
		break-after: avoid;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.menu__items {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.menu__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(48%);
		align-items: baseline;
		break-inside: avoid;
		column-gap: var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--menu-rule);
	}
	.menu__name {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.menu__price {
		grid-column: 2;
		grid-row: 1;
		font-family: var(--so-text-h4-family, var(--so-text-h3-family));
		font-size: var(--so-text-h4-size, var(--so-text-h3-size));
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-body-tracking);
		text-align: end;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.menu__name:where(:not(:has(+ .menu__price))),
	.menu__price:where(:first-child) {
		grid-column: 1 / -1;
	}
	.menu__price:where(:first-child) {
		text-align: start;
	}
	.menu__period {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.menu__description,
	.menu__badges {
		grid-column: 1 / -1;
		max-width: 36em;
		margin-block-start: var(--so-space-xs);
		color: var(--menu-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* Qualifiers sit with the service and follow its writing direction. */
	.menu__badges {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-xs);
		padding: 0;
		list-style: none;
	}
	.menu__badge:where(:not(:last-child))::after {
		content: ',';
	}
	.menu__badge:where(:lang(ar):not(:last-child))::after {
		content: '،';
	}
	.menu__label {
		color: var(--menu-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.menu__description,
	.menu__note {
		white-space: pre-line;
	}
	.menu__note {
		max-width: 48em;
		color: var(--menu-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* Summary bands can sit in pairs. Align the amounts by their end edge and separate them with space. */
	.menu:where(.menu--layout-summary) {
		padding-block: var(--so-space-lg);
	}
	:where(.menu--layout-summary) .menu__inner {
		gap: var(--so-space-md);
	}
	:where(.menu--layout-summary) .menu__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	:where(.menu--layout-summary) .menu__lead {
		margin-block-start: var(--so-space-xs);
	}
	:where(.menu--layout-summary) .menu__items {
		display: grid;
		gap: var(--so-space-md);
		border-block-start: 0;
	}
	:where(.menu--layout-summary) .menu__item {
		padding-block: 0;
		border-block-end: 0;
	}
	:where(.menu--layout-summary) .menu__name {
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
	}
	:where(.menu--layout-summary) .menu__price {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.menu__prices {
		display: grid;
		gap: var(--so-space-md);
		min-width: 0;
	}
	@media (min-width: 48rem) {
		.menu:where(.menu--layout-summary) {
			padding-block: var(--so-space-2xl);
		}
	}
	@container schedule (min-width: 48rem) {
		:where(.menu--layout-summary) .menu__inner:where(:has(.menu__intro):has(.menu__group)) {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--menu-summary-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.menu--single.menu--layout-summary) .menu__inner {
			align-items: center;
		}
		:where(.menu--layout-summary .menu__prices) ~ .menu__foot {
			grid-column: 2;
		}

		:where(.menu--layout-summary) .menu__price {
			font-size: calc(var(--so-text-h3-size) * 1.25);
		}
	}

	/* Tablet up, one column: each category in a start rail beside its items. */
	@container schedule (min-width: 48rem) {
		:where(.menu--layout-default) .menu__group:where(:has(.menu__category)) {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--menu-category-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		:where(.menu--layout-default) .menu__category {
			padding-block-start: var(--so-space-md);
		}
		:where(.menu--layout-default .menu__category) + .menu__items {
			grid-column: 2;
		}
	}
	/* Desktop, columns: two groups across. */
	@container schedule (min-width: 59rem) {
		:where(.menu--layout-columns:not(.menu--single)) .menu__inner {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
		}
		:where(.menu--layout-columns) :is(.menu__intro, .menu__foot) {
			grid-column: 1 / -1;
		}
	}
	:where(.menu--single:not(.menu--layout-summary)) .menu__inner:where(:not(:has(.menu__category))) {
		max-width: var(--so-container-reading);
	}
	:where(.menu--compact:not(.menu--layout-summary)) .menu__item {
		padding-block: var(--so-space-sm);
	}
	:where(.menu--compact.menu--layout-summary) .menu__items {
		gap: var(--so-space-sm);
	}
	:where(.menu--compact) .menu__inner {
		row-gap: var(--so-space-lg);
	}
</style>
