<script>
	/**
	 * The samples are part of the work, like the ink in a photograph. Only the caption takes the site's
	 * colours. Keep the printed reference selectable, even when its swatch is white or the code is unfinished.
	 */
	import { has } from '../runtime/util.js';

	let {
		eyebrow = 'Kettle & Fold',
		heading = 'The paper is one of the colours.',
		headingLevel = 'h2',
		lead = 'Leave a little of the bag showing. It’s the warm brown in the printed mark.',
		items,
		showRgb = false,
		variant_layout = 'stair',
		variant_tone = 'default',
		so_editing,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_text,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	function colour(value) {
		const hex = String(value ?? '').trim();
		if (!/^#?(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex)) return null;
		const digits = hex.replace('#', '');
		const full = digits.length === 3 ? digits.replace(/./g, '$&$&') : digits;
		const channels = [0, 2, 4].map((start) => parseInt(full.slice(start, start + 2), 16));
		return { sample: `#${full}`, rgb: `rgb(${channels.join(', ')})` };
	}

	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const present = (item) => has(item.name) || has(item.hex) || has(item.note);
	const visible = $derived((items ?? []).filter(present));
	const count = $derived(visible.length);
	// Balance strips of four or six. Each row climbs to the full sample height.
	const columns = (max) => Math.ceil(count / Math.max(1, Math.ceil(count / max)));
	const drop = (index, width) => Math.min(count - index, width - index % width) - 1;
</script>

<section
	class={[
		'palette', 'so-section', `palette--tone-${variant_tone}`, `palette--layout-${variant_layout}`,
		so_editing && 'palette--editing', so_o?.root, className
	]}
	id={so_id} hidden={!intro && !count} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['palette__container', so_o?.container]}>
		{#if intro}
			<div class={['palette__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['palette__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['palette__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['palette__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<ul
				class={['palette__list', so_o?.list]} role="list"
				style:--palette-medium={columns(4)} style:--palette-wide={columns(6)}
			>
				{#each items as item (item.id)}
					{#if present(item)}
						{@const ink = colour(item.hex)}
						{@const index = visible.indexOf(item)}
						<li class={['palette__item', so_o?.item, so_oi?.[item.id]?.item]}>
							<div
								class={['palette__chip', !ink && 'palette__chip--empty']}
								style:--palette-ink={ink?.sample} aria-hidden="true"
								style:--palette-rise={drop(index, columns(4))} style:--palette-rise-wide={drop(index, columns(6))}
							></div>
							<div class={['palette__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>
								{#if has(item.name)}
									<p data-so-text={so_text?.('items.name', item.id)} class={['palette__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</p>
								{/if}
								{#if has(item.hex)}
									<p dir="ltr" class={['palette__code', so_o?.code, so_oi?.[item.id]?.code]}>
										<span class="palette__hex" data-so-text={so_text?.('items.hex', item.id)}>{item.hex}</span>
										{#if ink && showRgb}<span class="palette__rgb">{ink.rgb}</span>{/if}
									</p>
								{/if}
								{#if has(item.note)}
									<p data-so-text={so_text?.('items.note', item.id)} class={['palette__note', so_o?.note, so_oi?.[item.id]?.note]}>{item.note}</p>
								{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.palette {
		padding-inline: var(--so-container-gutter);
		padding-block: var(--so-space-section);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.palette:where(.palette--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.palette:where(.palette--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.palette:where(.palette--tone-brand) {
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}
	.palette__container {
		container: palette / inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.palette__intro {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		max-width: var(--so-container-reading);
	}
	.palette__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.palette__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.palette__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		text-wrap: pretty;
	}
	.palette__list {
		--palette-depth: 12;
		--palette-height: calc(var(--palette-depth) * 1rem);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.palette__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		align-content: start;
		align-items: center;
		gap: var(--so-space-md);
		break-inside: avoid;
	}
	.palette__chip {
		block-size: min(var(--palette-height), 32cqi);
		background: var(--palette-ink, transparent);
		outline: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		outline-offset: -1px;
		forced-color-adjust: none;
		print-color-adjust: exact;
	}
	.palette__chip:where(.palette__chip--empty) {
		outline: 1px dashed currentColor;
	}
	.palette__caption {
		min-inline-size: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xs);
	}
	.palette__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-wrap: balance;
	}
	.palette__code,
	.palette__note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.palette__note {
		font-family: var(--so-text-small-family);
		text-transform: var(--so-text-small-transform, none);
		text-wrap: pretty;
	}
	.palette__code {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		justify-items: start;
		gap: var(--so-space-xs);
		font-family: var(--so-font-mono, monospace);
		font-variant-numeric: tabular-nums;
	}
	.palette__code:where(:global([dir='rtl'] *)) {
		justify-items: end;
		text-align: end;
	}
	:where(.palette:not(.palette--editing)) .palette__hex,
	:where(.palette:not(.palette--editing)) .palette__rgb {
		user-select: all;
		cursor: text;
	}

	@container palette (min-width: 42rem) {
		:where(.palette--layout-rows) .palette__item {
			grid-template-columns: minmax(0, 1fr) minmax(0, 4fr);
			gap: var(--so-space-lg);
			padding-block-start: var(--so-space-md);
			border-block-start: var(--so-space-rule, 1px) solid currentColor;
		}
		:where(.palette--layout-rows) .palette__chip {
			block-size: calc(var(--palette-height) / 2);
		}
		:where(.palette--layout-rows) .palette__caption {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr));
			gap: var(--so-space-md);
		}
		:where(.palette:not(.palette--layout-rows)) .palette__list {
			grid-template-columns: repeat(var(--palette-medium), minmax(0, 1fr));
			row-gap: var(--so-space-lg);
		}
		:where(.palette:not(.palette--layout-rows)) .palette__item {
			grid-template-columns: minmax(0, 1fr);
			align-items: start;
		}
		:where(.palette:not(.palette--layout-rows)) .palette__caption {
			padding-inline-end: var(--so-space-md);
		}
		:where(.palette:not(.palette--layout-rows)) .palette__chip {
			block-size: var(--palette-height);
		}
		:where(.palette--layout-stair) .palette__chip {
			--palette-cols: var(--palette-medium);
			--palette-step: min(var(--so-space-step, var(--so-space-xl)), calc(var(--palette-height) / (var(--palette-cols) * 1.5)));
			--palette-offset: calc(var(--palette-step) * var(--palette-rise));
			margin-block-start: var(--palette-offset);
			block-size: calc(var(--palette-height) - var(--palette-offset));
		}
	}
	@container palette (min-width: 68rem) {
		:where(.palette--layout-stair) .palette__chip {
			--palette-cols: var(--palette-wide);
			--palette-offset: calc(var(--palette-step) * var(--palette-rise-wide));
		}
		:where(.palette:not(.palette--layout-rows)) .palette__list {
			grid-template-columns: repeat(var(--palette-wide), minmax(0, 1fr));
		}
	}
	@media print {
		.palette__list { --palette-height: 6rem; }
	}
</style>
