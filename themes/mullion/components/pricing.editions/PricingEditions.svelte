<script>
	/**
	 * A printer's sizes, set out on one line and drawn to one scale. The sheet
	 * is the measured object. A picture keeps its own proportions inside it.
	 * Without a complete set of measurements, show ordinary proofs and leave
	 * their relative size unstated. A price or a way to order is optional.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Paper sizes',
		headingLevel = 'h2',
		lead = 'Choose a sheet for a single print or a pair to hang together.',
		editions,
		unit = 'cm',
		preview = 'prints',
		together = true,
		margin = 'narrow',
		paperColor = 'var(--so-color-surface)',
		scaleNote = 'Paper sizes shown at the same scale.',
		note = '',
		variant_layout = 'compare',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o,
		so_id,
		so_eager,
		so_editing,
		so_appear,
		so_stagger,
		class: className = ''
	} = $props();

	// One level below the section, as the Builder writes it in the page outline.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const size = (n) => Number.isFinite(Number(n)) && Number(n) > 0;
	const measured = (item) => size(item.width) && size(item.height);
	const picture = (item) => preview === 'prints' && has(item.image);
	const filled = (item) => measured(item) || picture(item) || has(item.title) || has(item.price) || has(item.detail) || (has(item.actionLabel) && (has(item.actionLink) || so_editing));
	const works = $derived((editions ?? []).filter(filled));
	const opening = $derived(so_eager && works.find(picture));
	const scaled = $derived(preview !== 'none' && works.length > 0 && works.every(measured));
	const empty = $derived(!intro && !works.length && !has(note));
	const rows = $derived(variant_layout === 'rows' || works.length < 2 || (!scaled && !works.every(picture)));
	const columns = $derived(works.length > 4 ? 3 : Math.max(1, works.length));
	const strip = $derived(together && !rows && works.length <= 4);
	const number = (item) => String(works.indexOf(item) + 1).padStart(2, '0');
	const widest = $derived(scaled ? Math.max(...works.map((item) => Number(item.width))) : 1);
	const tallest = $derived(scaled ? Math.max(...works.map((item) => Number(item.height))) : 1);
	// In the small comparison leave a little space even for the narrowest
	// proof, and give a wide print the room another one doesn't need.
	const share = (item) => (scaled ? Math.max(0.42, Number(item.width) / widest) : 1);
	const tracks = $derived(strip ? works.map((item) => 'minmax(0, ' + share(item) + 'fr)').join(' ') : undefined);
	const border = $derived(margin === 'wide' ? 0.1 : margin === 'narrow' ? 0.05 : 0);
</script>

<section
	class={['editions', 'so-section', `editions--tone-${variant_tone}`, `editions--layout-${variant_layout}`, !rows && 'editions--line', strip && 'editions--strip', scaled && 'editions--scaled', so_o?.root, className]}
	id={so_id} hidden={empty && !so_editing} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['editions__inner', so_o?.container]}>
		{#if intro}
			<div class={['editions__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['editions__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['editions__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['editions__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(editions)}
			<ul
				hidden={!works.length}
				role="list"
				class={['editions__list', so_o?.list]}
				style:--editions-columns={columns}
				style:--editions-tracks={tracks}
				style:--editions-widest={widest}
				style:--editions-tallest={tallest}
				style:--editions-paper={paperColor}
			>
				{#each editions as item (item.id)}
					<li role="listitem" hidden={!filled(item)} class={['editions__item', so_o?.item, so_oi?.[item.id]?.item]}>
						{#if scaled || picture(item)}
							<div class="editions__stand" style:--sheet-share={strip ? share(item) : undefined}>
								<div
									class="editions__sheet"
									style:--sheet-width={scaled ? Number(item.width) : undefined}
									style:--sheet-height={scaled ? Number(item.height) : undefined}
									style:--sheet-border={scaled && picture(item) ? Math.min(item.width, item.height) * border : 0}
								>
									{#if picture(item)}
										<SoImage
											image={item.image}
											sizes={rows ? '(min-width: 768px) 20vw, 30vw' : '(min-width: 768px) 42vw, 32vw'}
											eager={item === opening}
											class={['editions__print', so_o?.picture, so_oi?.[item.id]?.picture]}
										/>
									{/if}
								</div>
								{#if strip}<span class="editions__index" aria-hidden="true">{number(item)}</span>{/if}
							</div>
						{/if}
						<div class={['editions__label', so_o?.label, so_oi?.[item.id]?.label]}>
							{#if strip}<span class="editions__index" aria-hidden="true">{number(item)}</span>{/if}
							{#if has(item.title)}
								<svelte:element this={itemHeading} class={['editions__title', so_o?.title, so_oi?.[item.id]?.title]} data-so-text={so_text?.('editions.title', item.id)}>{item.title}</svelte:element>
							{/if}
							{#if measured(item)}
								<p class={['editions__size', so_o?.size, so_oi?.[item.id]?.size]}><bdi dir="ltr">{item.width} × {item.height} {unit}</bdi></p>
							{/if}
							{#if has(item.detail)}
								<p class={['editions__detail', so_o?.detail, so_oi?.[item.id]?.detail]} data-so-text={so_text?.('editions.detail', item.id)}>{item.detail}</p>
							{/if}
							{#if has(item.price)}
								<p class={['editions__price', so_o?.price, so_oi?.[item.id]?.price]} data-so-text={so_text?.('editions.price', item.id)}>{item.price}</p>
							{/if}
							{#if has(item.actionLabel)}
								<SoLink
									link={item.actionLink}
									appearance="text"
									data-so-text={so_text?.('editions.actionLabel', item.id)}
									class={['editions__action', so_o?.action, so_oi?.[item.id]?.action]}
								>{item.actionLabel}</SoLink>
							{/if}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
		{#if (scaled && works.length > 1 && has(scaleNote)) || has(note)}
			<div class={['editions__foot', so_o?.foot]}>
				{#if scaled && works.length > 1 && has(scaleNote)}
					<p class={['editions__scale', so_o?.scale]} data-so-text={so_text?.('scaleNote')}>{scaleNote}</p>
				{/if}
				{#if has(note)}<p class={['editions__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.editions {
		--editions-muted: var(--so-color-muted);
		--editions-rule: var(--so-color-border);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--nested-ground, var(--so-color-background));
		color: var(--so-color-text);
		align-content: center;
		overflow-wrap: anywhere;
	}
	.editions:where(.editions--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.editions:where(.editions--tone-inverse) {
		--editions-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--editions-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.editions__inner {
		container: editions / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.editions__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.editions__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--editions-muted);
	}
	.editions__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.editions__lead {
		max-width: 38em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--editions-muted);
	}

	/* One row per offer at phone width. The cells holding the sheets all
	   have the same width, even when a title runs to several lines. */
	.editions__index {
		display: none;
	}
	.editions__list {
		--editions-fill: 90;
		--editions-limit: 12rem;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.editions__item {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--editions-rule);
		min-width: 0;
	}
	.editions__item:where(:first-child) {
		border-color: currentColor;
	}
	.editions__item:where(:has(.editions__stand)) {
		grid-template-columns: min(28%, 14rem) minmax(0, 1fr);
	}

	/* One unit on the page is the space available to the widest sheet or
	   the tallest, whichever is tighter. Change the scale for the set as a
	   whole. The print and its margin stay inside the measured rectangle. */
	.editions__stand {
		container-type: inline-size;
		display: grid;
		align-items: start;
		justify-items: start;
		min-width: 0;
		grid-template-columns: minmax(0, 1fr);
		--so-space-mount: 0px;
		--so-color-mount: transparent;
	}
	.editions__sheet {
		width: 100%;
	}
	:where(.editions--scaled) .editions__sheet {
		--unit: calc(min(100cqi / var(--editions-widest) / var(--editions-share, 1), var(--editions-limit) / var(--editions-tallest)) * var(--editions-fill) / 100);
		box-sizing: border-box;
		width: calc(var(--sheet-width) * var(--unit));
		height: calc(var(--sheet-height) * var(--unit));
		padding: calc(var(--sheet-border) * var(--unit));
		background: var(--editions-paper);
		outline: 1px solid color-mix(in srgb, currentColor 44%, transparent);
		outline-offset: -1px;
	}
	:where(.editions__sheet) :global(.editions__print) {
		display: block;
		width: 100%;
		height: auto;
		max-height: var(--editions-limit);
		object-fit: contain;
	}
	:where(.editions--scaled) :global(.editions__print) {
		height: 100%;
	}

	.editions__label {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.editions__title,
	.editions__price {
		max-width: 100%;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.editions__size,
	.editions__detail {
		max-width: min(100%, 38em);
		color: var(--editions-muted);
	}
	.editions__price {
		margin-block-start: auto;
		padding-block-start: var(--so-space-sm);
		font-variant-numeric: tabular-nums;
	}
	.editions__size {
		font-variant-numeric: tabular-nums;
	}
	:where(.editions__label) :global(.editions__action) {
		min-width: 44px;
		min-height: 44px;
		max-width: 100%;
		text-align: start;
	}
	.editions__foot {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--so-space-sm) var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--editions-rule);
		color: var(--editions-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.editions__note {
		max-width: 48em;
	}

	/* On a phone up to four sheets can stay in one line above the list.
	   The two numbers come from the same item. Keep the picture next to
	   its own caption in the reading order. */
	@container editions (width < 42rem) {
		:where(.editions--strip) .editions__list {
			grid-template-columns: var(--editions-tracks);
			column-gap: var(--so-space-sm);
		}
		:where(.editions--strip) .editions__item:where(:not([hidden])) {
			display: contents;
		}
		:where(.editions--strip) .editions__stand {
			--editions-share: var(--sheet-share);
			grid-row: 1;
			justify-items: center;
			align-content: end;
			gap: var(--so-space-xs);
			padding-block-end: var(--so-space-lg);
		}
		.editions__index {
			display: block;
			color: var(--editions-muted);
			font-family: var(--so-text-small-family);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
			font-weight: var(--so-text-small-weight);
			letter-spacing: var(--so-text-small-tracking);
			font-variant-numeric: tabular-nums;
		}
		:where(.editions--strip) .editions__label {
			position: relative;
			grid-column: 1 / -1;
			padding-inline-start: min(3rem, 18%);
			padding-block: var(--so-space-md);
			border-block-start: 1px solid var(--editions-rule);
		}
		:where(.editions__label) > .editions__index {
			position: absolute;
			inset-inline-start: 0;
			line-height: var(--so-text-h3-size);
		}
	}

	/* Where all the captions fit beneath the prints, subgrid lines their
	   feet up across the row. Five or six works hang in two ranks of three. */
	@container editions (min-width: 42rem) {
		:where(.editions--line) .editions__list {
			--editions-limit: 24rem;
			grid-template-columns: repeat(var(--editions-columns), minmax(0, 1fr));
			row-gap: var(--so-space-lg);
		}
		:where(.editions--line) .editions__item {
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			grid-row: span 2;
			padding-block: 0;
			border: 0;
		}
		:where(.editions--line) .editions__stand {
			align-items: end;
			justify-items: center;
		}
		:where(.editions--line) .editions__label {
			border-block-start: 1px solid currentColor;
			padding-block-start: var(--so-space-md);
		}
	}
	.editions__list:where([hidden]),
	.editions__item:where([hidden]) {
		display: none;
	}
	@media print {
		/* Keep the paper sizes and their names on one sheet. A long price
		   list can span sheets, with each item's label beside its proof. */
		.editions__inner,
		.editions__item,
		.editions__label,
		.editions__foot {
			break-inside: avoid;
		}
		.editions__inner {
			gap: var(--so-space-md);
		}
		.editions__list {
			row-gap: var(--so-space-sm);
			--editions-limit: 8rem;
		}
		.editions__label,
		.editions__foot {
			padding-block-start: var(--so-space-xs);
		}
	}
</style>
