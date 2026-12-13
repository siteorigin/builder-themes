<script>
	/**
	 * Facts band: a ruled row of labelled facts about a place, label over value, such as the number of rooms, the check-in
	 * time, the setting and how people arrive. The facts are separated by hairlines, in one row from desktop up and in
	 * two columns on a tablet and a phone. A fact with no label or no value is left out, and with none left the band
	 * is not drawn. Join a panorama to continue its title panel, or give each fact its own row for longer values.
	 * Icons are optional and decorative. A link gives the value somewhere to lead, such as the full access guide.
	 */
	import { has, itemKey } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		label = 'At a glance',
		items = [
			{ id: 'item-1', label: 'Rooms', value: '14', icon: '' },
			{ id: 'item-2', label: 'Check-in', value: 'From 3pm', icon: '' },
			{ id: 'item-3', label: 'Setting', value: 'River valley', icon: '' },
			{ id: 'item-4', label: 'Arrival', value: 'By road or rail', icon: '' }
		],
		note = '',
		showIcons = true,
		variant_tone = 'default',
		variant_layout = 'ruled',
		so_text,
		so_editing,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => has(item?.label) && has(item?.value)));
	const icons = $derived(showIcons && shown.some((item) => has(item.icon)));
</script>

{#if shown.length || so_editing}
	<section
		class={['facts', 'so-section', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id}
		aria-label={has(label) ? label : undefined}
	>
		<div class={['facts__inner', so_o?.inner]}>
			<dl class={['facts__list', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if shown.includes(item)}
						{@const nameId = `${uid}-name-${itemKey(item.id)}`}
						<div class={['facts__item', so_o?.item, so_oi?.[item.id]?.item]}>
							<dt id={nameId} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>
								{#if icons}
									<span class={['facts__symbol', so_o?.icon, so_oi?.[item.id]?.icon]} aria-hidden="true">
										{#if has(item.icon)}<SoIcon name={item.icon} class="facts__icon" />{/if}
									</span>
								{/if}
								<span data-so-text={so_text?.('items.label', item.id)}>{item.label}</span>
							</dt>
							<dd class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>
								{#if has(item.link)}
									<SoLink link={item.link} appearance="plain" class="facts__link" aria-describedby={nameId} data-so-text={so_text?.('items.value', item.id)}>{item.value}</SoLink>
								{:else}
									<span data-so-text={so_text?.('items.value', item.id)}>{item.value}</span>
								{/if}
							</dd>
						</div>
					{/if}
				{/each}
			</dl>
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['facts__note', so_o?.note]}>{note}</p>{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* The tone paints the band's ground; the hairlines are the text colour at a low strength, so they suit every ground. */
	.facts {
		align-content: center;
		overflow-wrap: anywhere;
		--facts-ground: var(--so-color-background);
		--facts-ink: var(--so-color-text);
		--facts-muted: var(--so-color-muted);
		--facts-line: var(--so-color-border);
		padding-block: var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		background: var(--facts-ground);
		color: var(--facts-ink);
	}
	.facts:where(.facts--tone-muted) {
		--facts-ground: var(--so-color-surface-alt);
	}
	.facts:where(.facts--tone-panel) {
		--facts-ground: var(--so-color-panel, var(--so-color-surface));
		--facts-ink: var(--so-color-panel-text, var(--so-color-text));
		--facts-muted: var(--so-color-panel-muted, var(--so-color-muted));
		--facts-line: color-mix(in srgb, currentColor 24%, transparent);
	}
	.facts:where(.facts--tone-sand) {
		--facts-ground: var(--so-color-sand, var(--so-color-surface-alt));
		--facts-muted: var(--so-color-text);
		--facts-line: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.facts:where(.facts--tone-inverse) {
		--facts-ground: var(--so-color-inverse);
		--facts-ink: var(--so-color-on-inverse);
		--facts-muted: var(--so-color-on-inverse);
		--facts-line: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
	}

	.facts__inner {
		container-type: inline-size;
		max-width: var(--so-container-content);
		margin-inline: auto;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}

	/* Two columns on a phone and a tablet. Each fact is ruled from the one above, and every second one from the one beside it. */
	.facts__list {
		--fact-value: 100;
		display: grid;
		margin: 0;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		border-block-end: 1px solid var(--facts-line);
	}
	.facts__item {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
		padding: var(--so-space-md);
		padding-inline-start: 0;
		border-block-start: 1px solid var(--facts-line);
	}
	.facts__item:where(:nth-child(even)) {
		padding-inline-start: var(--so-space-md);
		border-inline-start: 1px solid var(--facts-line);
	}
	/* The last fact of an odd count has the row to itself, so it is ruled on all its width. */
	.facts__item:where(:last-child:nth-child(odd)) {
		grid-column: 1 / -1;
	}
	.facts__symbol {
		display: flex;
		align-items: start;
		inline-size: 1.5rem;
		max-inline-size: 100%;
		aspect-ratio: 1;
		flex: none;
		margin-block-end: var(--so-space-sm);
		color: var(--so-color-brand);
	}
	.facts__symbol:where(.facts--tone-panel *) {
		color: var(--so-color-panel-accent, var(--so-color-brand));
	}
	.facts__symbol:where(.facts--tone-sand *) {
		color: var(--so-color-text);
	}
	.facts__symbol:where(.facts--tone-inverse *) {
		color: var(--so-color-accent);
	}

	:where(.facts__symbol) :global(.facts__icon) {
		inline-size: 100%;
		block-size: auto;
	}
	.facts__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--facts-muted);
	}
	.facts__value {
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 0.85 * var(--fact-value) / 100);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: lining-nums tabular-nums;
		margin: 0;
		hyphens: auto;
		hyphenate-limit-chars: 11 4 4;
		text-wrap: balance;
	}

	:where(.facts__item) :global(.facts__link) {
		display: inline-block;
		min-block-size: 44px;
		min-inline-size: 44px;
		max-inline-size: 100%;
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.18em;
		text-decoration-thickness: 1px;
	}
	:where(.facts__item) :global(.facts__link:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	@media (hover: hover) {
		:where(.facts__item) :global(.facts__link:where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}

	.facts__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--facts-muted);
	}

	/* Overlap: the band continues the panorama's title panel: the same ground, from edge to edge on a phone and as wide
	   as the content from a tablet up, joined to the panel with no gap and ruled from it. */
	.facts:where(.facts--layout-overlap) {
		position: relative;
		z-index: 1;
		padding: 0;
		background: transparent;
	}
	/* Under a panorama whose panel runs from edge to edge, there is nothing to rise over: the band follows it at full width. */
	:where(:global(.hero--layout-panel-below, .hero--layout-sequence)) + .facts:where(.facts--layout-overlap) {
		background: var(--facts-ground);
	}
	:where(.facts--layout-overlap) .facts__inner {
		padding: 0 var(--so-container-gutter) var(--so-space-sm);
		background: var(--facts-ground);
	}
	:where(.facts--layout-overlap) .facts__list {
		border-block-end: 0;
	}

	/* On a phone the facts are read in a scroll, close under the place they describe: the band and its rows tighten so
	   the price and the action after them arrive sooner, while the type keeps its size. */
	@media (max-width: 767px) {
		.facts:where(.facts--layout-ruled, .facts--layout-ledger) {
			padding-block: var(--so-space-md) var(--so-space-sm);
		}
		.facts__item {
			padding-block: var(--so-space-sm);
		}
	}

	@media (min-width: 768px) {
		.facts__value {
			font-size: calc(var(--so-text-h3-size) * var(--fact-value) / 100);
		}
		.facts:where(.facts--layout-overlap) {
			padding-inline: var(--so-container-gutter);
		}
		:where(.facts--layout-overlap) .facts__inner {
			padding: 0 var(--so-space-panel-inset, var(--so-space-xl)) var(--so-space-md);
		}
		:where(:global(.hero--layout-panel-below, .hero--layout-sequence)) + :where(.facts--layout-overlap) .facts__inner {
			padding-inline: 0;
		}
	}

	@container (min-width: 52rem) {
		.facts__list {
			grid-template-columns: none;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			border-block-start: 1px solid var(--facts-line);
		}
		.facts__item,
		.facts__item:where(:nth-child(even)) {
			padding-block: var(--so-space-lg);
			padding-inline: var(--so-space-lg);
			border-block-start: 0;
			border-inline-start: 1px solid var(--facts-line);
		}
		.facts__item:where(:first-child) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		.facts__item:where(:last-child:nth-child(odd)) {
			grid-column: auto;
		}
	}

	/* A long value can use the whole width beside its label. Under high magnification they stack. */
	.facts__list:where(.facts--layout-ledger *) {
		grid-auto-flow: row;
		grid-template-columns: minmax(0, 1fr);
		border-block-start: 0;
	}
	.facts__item:where(.facts--layout-ledger *) {
		display: grid;
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		gap: var(--so-space-md);
		align-items: baseline;
		padding: var(--so-space-md) 0;
		border-block-start: 1px solid var(--facts-line);
		border-inline-start: 0;
	}
	.facts__label:where(.facts--layout-ledger *) {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
	}
	.facts__symbol:where(.facts--layout-ledger *) {
		margin-block-end: 0;
	}
	@container (width < 18rem) {
		.facts__list {
			grid-template-columns: minmax(0, 1fr);
		}
		.facts__item {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--so-space-2xs);
			padding-inline: 0;
			border-inline-start: 0;
		}
	}
</style>
