<script>
	/**
	 * Hours and facts as a printed list: a heading, then a description list hung from one ink hairline whose rows sit on
	 * dotted hairlines, each a small label and its value in tabular figures. A value links somewhere when it has a link and
	 * shows a dash when it is empty; "Closed" is simply a value. Labels sit beside the values, above them, or the pairs
	 * run in a grid. By default it is set straight on the page, as the menu and the visiting facts are; the soft and dark
	 * tones make it a panel of its own. Given a wide column (a section at the page's width), the heading takes a rail at
	 * the start and the list runs beside it, so the facts fill the width instead of leaving half of it empty.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Opening hours',
		headingLevel = 'h3',
		items,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const listed = $derived(items?.some((item) => has(item.label) || has(item.value)));

	// A range such as $12–$15 has no letters for dir="auto" to follow.
	const direction = (value) => (/\p{Nd}.*[–—-].*\p{Nd}/u.test(value) && !/\p{L}/u.test(value) ? 'ltr' : 'auto');
</script>

{#if has(heading) || listed || so_editing}
<div class={['facts', variant_tone !== 'default' && `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<!-- The inner box is what lays out heading and list: a container query styles what is inside the container. -->
	<div class={['facts__inner', so_o?.inner]}>
		{#if has(heading)}
			<div class={['facts__rail', so_o?.headingColumn]}>
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['facts__heading', so_o?.heading]}>{heading}</svelte:element>
			</div>
		{/if}
		{#if listed}
			<dl class={['facts__list', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if has(item.label) || has(item.value)}
						<div class={['facts__row', so_o?.row, so_oi?.[item.id]?.row]}>
							<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', !has(item.label) && 'so-visually-hidden', so_o?.label, so_oi?.[item.id]?.label]}>{has(item.label) ? item.label : '—'}</dt>
							<!-- A value runs the way its own words do (dir="auto"): on a right-to-left page "09:00–17:00" or a phone number
							     reads as written, while an Arabic date still reads right to left. -->
							<dd class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
								{#if !has(item.value)}
									—
								{:else if has(item.link)}
									<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" dir={direction(item.value)} class="facts__link">{item.value}</SoLink>
								{:else}
									<span data-so-text={so_text?.('items.value', item.id)} dir={direction(item.value)}>{item.value}</span>
								{/if}
							</dd>
						</div>
					{/if}
				{/each}
			</dl>
		{/if}
	</div>
</div>
{/if}

<style>
	/* The block sits in a column of any width, so its own width (not the screen's) decides the labels' place. */
	.facts {
		container-type: inline-size;
	}
	/* A plain list has no ground of its own. Keep the section's link, label and focus colours,
	   including when placed on dark paper or on a band of the brand colour. */
	:where(.facts) {
		--facts-rule: color-mix(in srgb, currentColor 38%, transparent);
		--facts-quiet: var(--so-surface-ink, var(--so-color-muted));
	}
	/* The panels: a soft or a dark ground of their own, with room inside. */
	:where(.facts--tone-muted, .facts--tone-inverse) {
		padding: var(--so-space-lg);
	}
	:where(.facts--tone-muted) {
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.facts--tone-inverse) {
		--facts-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		border-radius: var(--so-radius-md);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The heading's share of twelve columns, where the two sit side by side. */
	.facts__inner {
		--facts-heading-split: 4;
	}
	.facts__heading {
		margin: 0 0 var(--so-space-md);
		font-family: var(--so-text-menu-category-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-category-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-category-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-category-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-category-tracking, var(--so-text-h3-tracking));
		text-wrap: balance;
	}
	/* The list hangs from one ink hairline, as a FAQ's questions, a form and a contact list do. */
	.facts__list {
		margin: 0;
		border-block-start: 1px solid currentColor;
	}
	.facts__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xs);
		padding-block: var(--so-space-sm);
		border-block-end: 1px dotted var(--facts-rule);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.facts__row:where(:last-child) {
		border-block-end: 0;
	}
	.facts__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--facts-quiet);
	}
	.facts__value {
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	/* A linked value is a target of its own, at least 44 px tall. */
	:where(.facts__value) :global(.facts__link) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
		overflow-wrap: anywhere;
	}

	/* A value on its own takes the row. */
	:where(.facts__row:has(> .so-visually-hidden)) .facts__value {
		grid-column: 1 / -1;
	}
	/* Only where the value keeps a reading measure beside a 9rem label: a phone stacks label over value. */
	@container (min-width: 32rem) {
		:where(.facts--layout-default) .facts__row {
			grid-template-columns: 9rem minmax(0, 1fr);
			column-gap: var(--so-space-md);
			align-items: baseline;
		}
	}
	/* A wide column: the heading in a rail of twelve columns (four, unless its share is set), the list in the rest, as
	   a FAQ, a form and a contact list beside it. */
	@container (min-width: 48rem) {
		.facts__inner {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter, var(--so-space-lg));
			align-items: start;
		}
		.facts__rail {
			grid-column: 1 / span var(--facts-heading-split);
			min-inline-size: 0;
		}
		:where(.facts__inner) .facts__heading {
			margin-block-end: 0;
			overflow-wrap: anywhere;
		}
		:where(.facts__inner) .facts__list {
			grid-column: calc(var(--facts-heading-split) + 1) / -1;
		}
		/* A heading or a list alone takes the whole width. */
		:where(.facts__inner:not(:has(> .facts__list))) .facts__rail {
			grid-column: 1 / -1;
		}
		:where(.facts__inner:not(:has(> .facts__rail))) .facts__list {
			grid-column: 1 / -1;
		}
	}
	/* A grid of pairs: each fact its own small cell, label over value. */
	:where(.facts--layout-grid) .facts__list {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr));
		column-gap: var(--so-space-lg);
	}
	:where(.facts--layout-grid) .facts__row:where(:last-child) {
		border-block-end: 1px dotted var(--facts-rule);
	}
	/* A portion and a price can fit side by side even in a narrow card.
	   A longer amount may take the whole next line, still aligned with the prices above. */
	:where(.facts--layout-prices) .facts__row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-md);
	}
	:where(.facts--layout-prices) .facts__label {
		flex: 1 1 min(8rem, 100%);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: none;
		color: inherit;
	}
	:where(.facts--layout-prices) .facts__value {
		font-weight: var(--so-text-eyebrow-weight);
		margin-inline-start: auto;
		text-align: end;
	}
	.facts__label,
	.facts__value,
	.facts__heading {
		overflow-wrap: anywhere;
	}
</style>
