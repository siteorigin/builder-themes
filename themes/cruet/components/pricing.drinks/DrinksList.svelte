<script>
	/**
	 * A drinks list with room for three measures. Only a named measure that has a price earns a column.
	 * Each drink keeps the measure names with its own prices, including when only one is offered.
	 * The wide list lines them up under one set of headings. Phones read each drink as a small list.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'At the bar',
		heading = 'Wine list',
		headingLevel = 'h2',
		lead = '',
		firstLabel = 'Glass',
		secondLabel = 'Carafe',
		thirdLabel = 'Bottle',
		items,
		note = '',
		actionLabel = '',
		actionLink = { type: 'none', target: '' },
		variant_tone = 'default',
		variant_layout = 'sheet',
		showPrices = true,
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const action = $derived(has(actionLabel) && has(actionLink));
	const listed = $derived(has(items));
	const first = $derived(has(showPrices) && has(firstLabel));
	const second = $derived(has(showPrices) && has(secondLabel));
	const third = $derived(has(showPrices) && has(thirdLabel));
	const prices = $derived(first || second || third);
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section
	class={['drinks', 'so-section', `drinks--tone-${variant_tone}`, `drinks--layout-${variant_layout}`, so_o?.root, className]}
	hidden={!intro && !listed && !has(note) && !action && !so_editing}
	data-empty={!intro && !has(note) && !action && !so_editing ? '' : undefined}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['drinks__inner', so_o?.container]}>
		<div class={['drinks__sheet', so_o?.sheet]}>
			{#if intro}
				<div class={['drinks__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['drinks__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['drinks__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['drinks__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if listed}
				<div class={['drinks__menu', so_o?.menu]}>
					{#if prices}
						<!-- Visual guide for the wide list. Each price below has its own term in the description list. -->
						<div class="drinks__guide" aria-hidden="true">
							{#if first}<span class={['drinks__guide-first', 'drinks__measure', so_o?.firstLabel]}>{firstLabel}</span>{/if}
							{#if second}<span class={['drinks__guide-second', 'drinks__measure', so_o?.secondLabel]}>{secondLabel}</span>{/if}
							{#if third}<span class={['drinks__guide-third', 'drinks__measure', so_o?.thirdLabel]}>{thirdLabel}</span>{/if}
						</div>
					{/if}
					<ul class={['drinks__list', so_o?.list]}>
						{#each items as item (item.id)}
							{#if has(item.name)}
								<li class={['drinks__item', so_o?.item, so_oi?.[item.id]?.item]}>
									{#if has(item.group)}
										{#if has(heading)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('items.group', item.id)} class={['drinks__group', so_o?.group, so_oi?.[item.id]?.group]}>{item.group}</svelte:element>
										{:else}
											<svelte:element this={headingLevel} data-so-text={so_text?.('items.group', item.id)} class={['drinks__title', 'drinks__group', so_o?.group, so_oi?.[item.id]?.group]}>{item.group}</svelte:element>
										{/if}
									{/if}
									<div class="drinks__line">
										<div class="drinks__copy">
											<p data-so-text={so_text?.('items.name', item.id)} class={['drinks__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</p>
											{#if has(item.detail)}
												<p data-so-text={so_text?.('items.detail', item.id)} class={['drinks__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.detail}</p>
											{/if}
										</div>
										{#if prices && ((first && has(item.first)) || (second && has(item.second)) || (third && has(item.third)))}
											<dl class="drinks__prices">
												{#if first && has(item.first)}
													<div class="drinks__offer-first drinks__offer">
														<dt class={['drinks__measure', so_o?.firstLabel]}>{firstLabel}</dt>
														<dd data-so-text={so_text?.('items.first', item.id)} class={['drinks__price', so_o?.first, so_oi?.[item.id]?.first]}>{item.first}</dd>
													</div>
												{/if}
												{#if second && has(item.second)}
													<div class="drinks__offer-second drinks__offer">
														<dt class={['drinks__measure', so_o?.secondLabel]}>{secondLabel}</dt>
														<dd data-so-text={so_text?.('items.second', item.id)} class={['drinks__price', so_o?.second, so_oi?.[item.id]?.second]}>{item.second}</dd>
													</div>
												{/if}
												{#if third && has(item.third)}
													<div class="drinks__offer-third drinks__offer">
														<dt class={['drinks__measure', so_o?.thirdLabel]}>{thirdLabel}</dt>
														<dd data-so-text={so_text?.('items.third', item.id)} class={['drinks__price', so_o?.third, so_oi?.[item.id]?.third]}>{item.third}</dd>
													</div>
												{/if}
											</dl>
										{/if}
									</div>
								</li>
							{/if}
						{/each}
					</ul>
				</div>
			{/if}
			<div class={['drinks__foot', so_o?.foot]} hidden={!has(note) && !action}>
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['drinks__note', so_o?.note]}>{note}</p>{/if}
				{#if has(actionLabel) && has(actionLink)}
					<SoLink link={actionLink} appearance="secondary" data-so-text={so_text?.('actionLabel')} class={['drinks__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	.drinks {
		padding-block: var(--so-space-section);
		color: var(--so-color-text);
		background-color: var(--so-color-background);
		overflow-wrap: anywhere;
	}
	.drinks:where(.drinks--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.drinks:where(.drinks--tone-inverse) {
		color: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
	}
	.drinks:where([data-empty]:not(:has(.drinks__item))),
	.drinks__menu:where(:not(:has(.drinks__item))) {
		display: none;
	}
	.drinks__inner {
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-menu, var(--so-container-content)));
		margin-inline: auto;
		container: sheet / inline-size;
	}
	.drinks__sheet {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		border-block-start: 3px double currentColor;
	}
	.drinks__intro {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
	}
	.drinks__eyebrow,
	.drinks__measure {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.drinks__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.drinks__lead {
		margin: 0;
		max-inline-size: 40em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.drinks__menu {
		min-inline-size: 0;
		container: menu / inline-size;
		--drinks-share: 44;
	}
	.drinks__menu:where(:has(.drinks__offer-first)) {
		--drinks-first: minmax(0, 1fr);
		--drinks-count-first: 1;
	}
	.drinks__menu:where(:has(.drinks__offer-second)) {
		--drinks-second: minmax(0, 1fr);
		--drinks-count-second: 1;
	}
	.drinks__menu:where(:has(.drinks__offer-third)) {
		--drinks-third: minmax(0, 1fr);
		--drinks-count-third: 1;
	}
	.drinks__list {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.drinks__item {
		break-inside: avoid;
		border-block-end: 1px dotted color-mix(in srgb, currentColor 42%, transparent);
	}
	.drinks__group {
		margin: 0;
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-category-tracking, var(--so-text-h3-tracking));
		text-wrap: balance;
	}
	:where(.drinks__item + .drinks__item) .drinks__group {
		padding-block-start: var(--so-space-lg);
	}
	.drinks__group::before {
		content: '';
		flex: none;
		inline-size: 0.36em;
		block-size: 0.36em;
		background-color: var(--so-color-olive, currentColor);
		transform: rotate(45deg);
		margin-inline-start: var(--so-space-2xs);
	}
	:where(.drinks--tone-inverse) .drinks__group::before {
		background-color: currentColor;
	}
	.drinks__line {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
	}
	.drinks__name {
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
		text-wrap: pretty;
	}
	.drinks__detail,
	.drinks__note {
		margin: 0;
		max-inline-size: 52ch;
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		white-space: pre-line;
	}
	:where(.drinks--tone-inverse) .drinks__detail,
	:where(.drinks--tone-inverse) .drinks__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.drinks__detail {
		margin-block-start: var(--so-space-2xs);
	}
	.drinks__guide {
		display: none;
	}
	.drinks__prices {
		display: grid;
		gap: var(--so-space-2xs);
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
	}
	.drinks__offer {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-xs);
	}
	.drinks__offer::before {
		content: '';
		flex: 1 0 var(--so-space-xs);
		border-block-end: 1px dotted color-mix(in srgb, currentColor 52%, transparent);
	}
	:where(.drinks__offer) .drinks__measure {
		order: -1;
		max-inline-size: 52%;
	}
	.drinks__price {
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		font-variant-numeric: tabular-nums lining-nums;
		unicode-bidi: plaintext;
		text-align: end;
	}
	.drinks__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
	}
	.drinks__foot:where([hidden]) {
		display: none;
	}
	.drinks__note {
		flex: 1 1 22rem;
	}
	.drinks__action {
		min-inline-size: 0;
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}

	/* Room for the headings. A missing price leaves a space under its measure. */
	@container menu (min-width: 38rem) {
		.drinks__guide,
		.drinks__prices {
			--drinks-count: calc(var(--drinks-count-first, 0) + var(--drinks-count-second, 0) + var(--drinks-count-third, 0));
			display: grid;
			grid-template-columns: var(--drinks-first, 0) var(--drinks-second, 0) var(--drinks-third, 0);
			inline-size: min(calc(var(--drinks-count) * 10rem), calc(var(--drinks-share) * 1%));
			gap: 0;
			text-align: end;
			text-wrap: balance;
		}
		.drinks__guide {
			margin-inline-start: auto;
			padding-block-end: var(--so-space-xs);
		}
		:where(.drinks__menu:not(:has(.drinks__offer-first))) .drinks__guide-first,
		:where(.drinks__menu:not(:has(.drinks__offer-second))) .drinks__guide-second,
		:where(.drinks__menu:not(:has(.drinks__offer-third))) .drinks__guide-third,
		:where(.drinks__menu:not(:has(.drinks__offer))) .drinks__guide {
			display: none;
		}
		.drinks__guide-first,
		.drinks__offer-first { grid-column: 1; }
		.drinks__guide-second,
		.drinks__offer-second { grid-column: 2; }
		.drinks__guide-third,
		.drinks__offer-third { grid-column: 3; }
		:where(.drinks__guide) .drinks__measure,
		.drinks__price {
			padding-inline-start: var(--so-space-xs);
		}
		.drinks__line {
			flex-direction: row;
			align-items: baseline;
			gap: 0;
		}
		.drinks__copy {
			min-inline-size: 0;
			flex: 1;
		}
		.drinks__offer {
			justify-content: end;
			gap: 0;
		}
		/* Carry the leader through unused measures as far as the first available price. */
		.drinks__offer-second:where(:first-child) { grid-column: 1 / 3; }
		.drinks__offer-third:where(:first-child) { grid-column: 1 / -1; }
		.drinks__offer:where(:not(:first-child))::before {
			content: none;
		}
		.drinks__offer:where(:first-child)::before {
			flex-basis: 0;
		}
		:where(.drinks__offer) .drinks__measure {
			position: absolute;
			inline-size: 1px;
			block-size: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		:where(.drinks__line:has(.drinks__prices)) .drinks__name {
			display: flex;
			align-items: baseline;
			gap: var(--so-space-xs);
		}
		:where(.drinks__line:has(.drinks__prices)) .drinks__name::after {
			content: '';
			flex: 1 1 auto;
			border-block-end: 1px dotted color-mix(in srgb, currentColor 52%, transparent);
		}
	}
	/* An inset list for a short selection. A second hairline sits just inside its edge. */
	:where(.drinks--layout-card) .drinks__sheet {
		max-inline-size: var(--so-container-reading);
		margin-inline: auto;
		background-color: var(--so-color-surface);
		padding: clamp(var(--so-space-md), 5cqi, var(--so-space-lg));
		border: 1px solid currentColor;
		outline: 1px solid color-mix(in srgb, currentColor 36%, transparent);
		outline-offset: calc(-1 * var(--so-space-xs));
		border-radius: var(--so-radius-md);
	}
	:where(.drinks--layout-card.drinks--tone-inverse) .drinks__sheet {
		background-color: var(--so-color-inverse);
	}
	:where(.drinks--layout-card) .drinks__intro {
		justify-items: center;
		text-align: center;
	}
	/* A full drinks page can set the introduction in the margin. */
	:where(.drinks--layout-rail) .drinks__inner {
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-content));
	}
	@container sheet (min-width: 62rem) {
		:where(.drinks--layout-rail) .drinks__sheet:where(:has(.drinks__intro):has(.drinks__menu)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: var(--so-space-2xl);
		}
		:where(.drinks--layout-rail .drinks__sheet:has(.drinks__intro):has(.drinks__menu)) .drinks__foot {
			grid-column: 2;
		}
	}
</style>
