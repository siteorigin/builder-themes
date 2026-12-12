<script>
	/**
	 * Facts band: a ruled row of labelled facts about a place, label over value, such as the number of rooms, the check-in
	 * time, the setting and how people arrive. The facts are separated by hairlines, in one row from desktop up and in
	 * two columns on a tablet and a phone. A fact with no label or no value is left out, and with none left the band
	 * is not drawn. The overlap layout lifts the band onto the lower edge of the section above it, as a white panel.
	 * The icon is optional and decorative; the label and the value carry the meaning.
	 */
	import { has } from '../runtime/util.js';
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
		variant_tone = 'default',
		variant_layout = 'ruled',
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => has(item?.label) && has(item?.value)));
</script>

{#if shown.length}
	<section
		class={['facts', 'so-section', `facts--tone-${variant_tone}`, `facts--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id}
		aria-label={has(label) ? label : undefined}
	>
		<div class={['facts__inner', so_o?.inner]}>
			<dl class={['facts__list', so_o?.list]}>
				{#each items ?? [] as item (item.id)}
					{#if shown.includes(item)}
						<div class={['facts__item', so_o?.item, so_oi?.[item.id]?.item]}>
							{#if has(item.icon)}<SoIcon name={item.icon} class={['facts__icon', so_o?.icon]} />{/if}
							<dt data-so-text={so_text?.('items.label', item.id)} class={['facts__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</dt>
							<dd data-so-text={so_text?.('items.value', item.id)} class={['facts__value', so_o?.value, so_oi?.[item.id]?.value]}>{item.value}</dd>
						</div>
					{/if}
				{/each}
			</dl>
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['facts__note', so_o?.note]}>{note}</p>{/if}
		</div>
	</section>
{/if}

<style>
	/* The tone paints the band's ground; the hairlines are the text colour at a low strength, so they suit every ground. */
	.facts {
		align-content: center;
		--facts-ground: var(--so-color-background);
		--facts-ink: var(--so-color-text);
		--facts-muted: var(--so-color-muted);
		--facts-line: var(--so-color-border);
		padding-block: var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		background: var(--facts-ground);
		color: var(--facts-ink);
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
		max-width: var(--so-container-content);
		margin-inline: auto;
		display: grid;
		gap: var(--so-space-md);
	}

	/* Two columns on a phone and a tablet. Each fact is ruled from the one above, and every second one from the one beside it. */
	.facts__list {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		border-block-end: 1px solid var(--facts-line);
	}
	.facts__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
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
	:where(.facts__item) :global(.facts__icon) {
		width: 1.5rem;
		height: 1.5rem;
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-brand);
	}
	:where(.facts--tone-inverse) :global(.facts__icon) {
		color: var(--so-color-accent);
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
		font-size: calc(var(--so-text-h3-size) * 0.85);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: lining-nums tabular-nums;
		overflow-wrap: break-word;
		hyphens: auto;
		text-wrap: balance;
	}

	.facts__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--facts-muted);
	}

	/* Overlap: the band is a white panel that rises onto the lower edge of the section above, ruled the same way inside.
	   It continues the panorama's lifted title panel, so the two read as one panel with one shadow: the band's shadow
	   falls to its sides and foot only, never up across the panel it meets. */
	.facts:where(.facts--layout-overlap) {
		position: relative;
		z-index: 1;
		margin-block-start: calc(-1 * var(--so-space-section));
		padding-block: 0;
		background: transparent;
	}
	:where(.facts--layout-overlap) .facts__inner {
		padding: var(--so-space-lg) var(--so-space-xl) var(--so-space-md);
		background: var(--facts-ground);
		border-block-start: 1px solid var(--facts-line);
		box-shadow: var(--so-shadow-md);
		clip-path: inset(0 -4rem -4rem -4rem);
	}
	:where(.facts--layout-overlap.facts--tone-default) .facts__inner {
		--facts-ground: var(--so-color-surface);
	}
	:where(.facts--layout-overlap) .facts__list {
		border-block-end: 0;
	}
	:where(.facts--layout-overlap) .facts__item:where(:nth-child(-n + 2)) {
		border-block-start: 0;
	}

	/* On a phone the facts are read in a scroll, close under the place they describe: the band and its rows tighten so
	   the price and the action after them arrive sooner, while the type keeps its size. */
	@media (max-width: 767px) {
		.facts:where(.facts--layout-ruled) {
			padding-block: var(--so-space-md) var(--so-space-sm);
		}
		.facts__item {
			padding-block: var(--so-space-sm);
		}
		:where(.facts--layout-overlap) .facts__inner {
			padding: var(--so-space-md) var(--so-space-lg) var(--so-space-sm);
		}
	}

	/* From a tablet up the lifted band keeps the column of the panorama's lifted title panel: from the start of the
	   content width to the panel's end, which stops short of the picture's end (the picture breaks out 120px each way
	   past the content width), so the panel and the band share both edges and their text starts on one line. */
	@media (min-width: 768px) {
		.facts__value {
			font-size: var(--so-text-h3-size);
		}
		.facts:where(.facts--layout-overlap) {
			--facts-frame: min(100%, calc(var(--so-container-content) + 240px));
		}
		:where(.facts--layout-overlap) .facts__inner {
			width: min(calc(var(--facts-frame) - 4rem), 60rem);
			max-width: none;
			margin-inline: max(0px, calc((100% - var(--so-container-content)) / 2)) 0;
		}
	}

	@media (min-width: 1024px) {
		.facts {
			padding-block: var(--so-space-2xl);
		}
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
		/* The lifted band keeps no padding of its own at any width, so it always meets the title panel's lower edge and
		   the next section keeps its own full padding below it (the base styles never join a section to it). */
		.facts:where(.facts--layout-overlap) {
			padding-block: 0;
		}
		/* From a desktop up the lifted band and the panel above it span the content width, so they end where the
		   sections below them do. */
		:where(.facts--layout-overlap) .facts__inner {
			width: min(100%, var(--so-container-content));
			padding-inline: var(--so-space-2xl);
		}
		:where(.facts--layout-overlap) .facts__list {
			border-block-start: 0;
		}
		:where(.facts--layout-overlap) .facts__item:where(:nth-child(-n + 2)) {
			border-block-start: 0;
		}
	}
</style>
