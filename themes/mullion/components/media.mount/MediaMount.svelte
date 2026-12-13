<script>
	/**
	 * One sheet, mounted with all its edges showing. The widest mount sets
	 * the scale for every drawing. Choosing a wider margin makes the mount
	 * grow around the sheet. The picture never shrinks to make room for it.
	 *
	 * The choices are native radios. Their checked state alone changes the
	 * picture in view, including before hydration and on a printed sheet.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Choosing a mount',
		headingLevel = 'h2',
		lead = '',
		image,
		width = 30,
		height = 40,
		unit = 'cm',
		mounts,
		start = 1,
		matColor = 'var(--so-color-surface)',
		framed = false,
		frameWidth = 2,
		frameColor = 'var(--so-color-text)',
		paperLabel = 'Paper',
		borderLabel = 'Border',
		outsideLabel = 'Outside size',
		frameLabel = 'Frame',
		choiceLabel = 'Mounts',
		note = '',
		variant_tone = 'default',
		variant_layout = 'choose',
		so_text,
		so_o,
		so_oi,
		so_id,
		so_editing,
		so_eager,
		so_appear,
		so_stagger,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const length = (n) => (Number.isFinite(Number(n)) && Number(n) > 0 ? Number(n) : 0);
	const measured = $derived(length(width) > 0 && length(height) > 0);
	const frame = $derived(framed ? length(frameWidth) : 0);
	const filled = (item) => has(item.title) || has(item.note) || length(item.border) > 0;
	const options = $derived((mounts ?? []).filter(filled));
	const compare = $derived(measured && options.length > 0);
	const choose = $derived(compare && options.length > 1 && variant_layout === 'choose');
	// If the chosen mount is removed in the editor, select a remaining one.
	let picked = $state(null);
	const selected = $derived(activeItem(options, picked, Math.max(0, Math.floor(start) - 1)));
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const empty = $derived(!intro && !has(image) && !options.length && !has(note));
	const radioId = (item) => uid + '-' + itemKey(item.id);
	const outside = (dimension, edge) => Number((length(dimension) + 2 * edge).toPrecision(12));
	const widest = $derived(Math.max(0, ...options.map((item) => length(item.border))) + frame);
	const across = $derived(outside(width, widest));
	const high = $derived(outside(height, widest));
</script>

<section
	class={['mount', 'so-section', `mount--tone-${variant_tone}`, choose && 'mount--choose', compare && !choose && 'mount--together', so_o?.root, className]}
	id={so_id} hidden={empty && !so_editing} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['mount__inner', so_o?.container]}>
		{#if intro}
			<div class={['mount__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['mount__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} id={uid + '-heading'} data-so-text={so_text?.('heading')} class={['mount__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['mount__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if !compare && has(image)}
			<SoImage {image} eager={so_eager} sizes="100vw" class="mount__original" />
		{/if}
		{#if compare}
			<div class={['mount__key', so_o?.key]}>
				<p>{#if has(paperLabel)}{paperLabel}{' '}{/if}<bdi dir="ltr">{width} × {height} {unit}</bdi></p>
				{#if frame}<p>{#if has(frameLabel)}{frameLabel}{' '}{/if}<bdi dir="ltr">{frame} {unit}</bdi></p>{/if}
			</div>
		{/if}
		{#if options.length}
			<div
				class={['mount__options', so_o?.options]}
				role={choose ? 'radiogroup' : undefined}
				aria-labelledby={choose && has(heading) ? uid + '-heading' : undefined}
				aria-label={choose && !has(heading) ? (has(choiceLabel) ? choiceLabel : 'Mounts') : undefined}
				style:--mount-count={options.length}
				style:--mount-mat={matColor}
				style:--mount-frame={frame ? frameColor : 'transparent'}
				style:--mount-across={across}
				style:--mount-high={high}
				style:--mount-frame-width={frame}
			>
				{#each mounts as item (item.id)}
					{#if filled(item)}
						{@const border = length(item.border)}
						{@const outer = border + frame}
						<div class="mount__option" style:--mount-row={options.indexOf(item) + 2}>
							{#if compare}
								<div class={['mount__stage', so_o?.stage]}>
									<div
										class="mount__frame"
										style:--mount-border={border}
										style:--mount-width={outside(width, outer)}
										style:--mount-height={outside(height, outer)}
									>
										<div class="mount__board">
											<div class="mount__sheet">
												{#if has(image)}
													<SoImage {image} eager={so_eager && (choose ? item.id === selected : item === options[0])} sizes={choose ? '(min-width: 768px) 62vw, 100vw' : '(min-width: 768px) 48vw, 100vw'} class="mount__image" />
												{/if}
											</div>
										</div>
									</div>
								</div>
							{/if}
							<svelte:element this={choose ? 'label' : 'div'} for={choose ? radioId(item) : undefined} class={['mount__label', so_o?.label, so_oi?.[item.id]?.label]}>
								{#if choose}
									<input
										class="mount__radio"
										type="radio"
										name={uid}
										id={radioId(item)}
										value={item.id}
										checked={item.id === selected}
										onchange={() => (picked = item.id)}
									/>
								{/if}
								{#if has(item.title)}
									<span data-so-text={so_text?.('mounts.title', item.id)} class={['mount__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</span>
								{/if}
								{#if compare || border}
									<span class={['mount__sizes', so_o?.sizes, so_oi?.[item.id]?.sizes]}>
										<span>{#if has(borderLabel)}{borderLabel}{' '}{/if}<bdi dir="ltr">{border} {unit}</bdi></span>
										{#if compare}
											<span>{#if has(outsideLabel)}{outsideLabel}{' '}{/if}<bdi dir="ltr">{outside(width, outer)} × {outside(height, outer)} {unit}</bdi></span>
										{/if}
									</span>
								{/if}
								{#if has(item.note)}
									<span data-so-text={so_text?.('mounts.note', item.id)} class={['mount__detail', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.note}</span>
								{/if}
							</svelte:element>
						</div>
					{/if}
				{/each}
			</div>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['mount__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	.mount {
		--mount-quiet: var(--so-color-muted);
		--mount-rule: var(--so-color-border);
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--nested-ground, var(--so-color-background));
		color: var(--so-color-text);
		align-content: center;
		overflow-wrap: anywhere;
	}
	.mount:where(.mount--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.mount:where(.mount--tone-inverse) {
		--mount-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--mount-rule: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.mount__inner {
		container: mount / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.mount__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.mount__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--mount-quiet);
	}
	.mount__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.mount__lead {
		max-width: 38em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--mount-quiet);
	}

	.mount__key,
	.mount__sizes,
	.mount__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
	}
	.mount__note {
		color: var(--mount-quiet);
		max-width: 54em;
		white-space: pre-line;
	}
	.mount__key,
	.mount__sizes {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-2xs);
	}
	.mount__key {
		padding-block-end: var(--so-space-sm);
		border-block-end: 1px solid currentColor;
	}
	:where(.mount) :global(.mount__original) {
		width: 100%;
		max-height: 68svh;
		object-fit: contain;
	}
	.mount__options {
		--mount-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		align-items: start;
	}
	.mount__option {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		break-inside: avoid;
	}
	:where(.mount--choose) .mount__option {
		display: contents;
	}
	.mount__stage {
		container-type: inline-size;
		display: grid;
		place-items: center;
		min-width: 0;
		padding-block: var(--so-space-md) var(--so-space-xl);
	}
	/* The spacer reserves the largest outside size. All the drawing,
	   including its frame and mount, uses this same unit. */
	.mount__stage::before,
	.mount__frame {
		--mount-unit: min(96cqi / var(--mount-across), 58svh / var(--mount-high));
		grid-area: 1 / 1;
	}
	.mount__stage::before {
		content: '';
		height: calc(var(--mount-high) * var(--mount-unit));
	}
	.mount__frame {
		width: calc(var(--mount-width) * var(--mount-unit));
		height: calc(var(--mount-height) * var(--mount-unit));
		box-sizing: border-box;
		padding: calc(var(--mount-frame-width) * var(--mount-unit));
		background: var(--mount-frame);
		box-shadow: var(--so-shadow-md);
	}
	.mount__board {
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		padding: calc(var(--mount-border) * var(--mount-unit));
		background: var(--mount-mat);
	}
	.mount__sheet {
		--so-space-mount: 0px;
		--so-color-mount: transparent;
		width: 100%;
		height: 100%;
		background: var(--so-color-surface);
		outline: 1px solid color-mix(in srgb, var(--so-color-text) 32%, transparent);
	}
	:where(.mount__sheet) :global(.mount__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.mount__label {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: start;
		row-gap: var(--so-space-xs);
		min-width: 0;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--mount-rule);
	}
	.mount__title {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	.mount__detail {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		max-width: 34em;
		white-space: pre-line;
		color: var(--mount-quiet);
	}
	/* The labels do not move when their preview changes. Their radios
	   stay in reading order and the browser handles arrow keys. */
	:where(.mount--choose) .mount__stage {
		grid-area: 1 / 1;
	}
	:where(.mount--choose .mount__option:not(:has(:checked))) .mount__stage {
		display: none;
	}
	:where(.mount--choose) .mount__label {
		grid-row: var(--mount-row);
		padding-inline-start: max(44px, var(--so-space-xl));
		min-height: 44px;
		cursor: pointer;
	}
	.mount__radio {
		position: absolute;
		inset-inline-start: 0;
		inset-block-start: max(0px, var(--so-space-md) - 0.55rem);
		display: grid;
		align-items: center;
		justify-items: start;
		appearance: none;
		margin: 0;
		padding: 0;
		width: 44px;
		height: 44px;
		border: none;
		background: none;
		color: inherit;
		cursor: pointer;
	}
	.mount__radio::before,
	.mount__radio::after {
		content: '';
		grid-area: 1 / 1;
		width: 1.125rem;
		aspect-ratio: 1;
		box-sizing: border-box;
		border-radius: var(--so-radius-pill);
	}
	.mount__radio::before {
		border: 1px solid currentColor;
	}
	.mount__radio:where(:checked)::after {
		transform: scale(0.56);
		background: currentColor;
	}
	.mount__label:where(:has(:checked)) {
		border-color: currentColor;
	}
	.mount__label:where(:has(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	@media (hover: hover) {
		:where(.mount--choose .mount__label:hover) .mount__title {
			text-decoration: underline;
			text-underline-offset: 0.18em;
		}
	}
	@media (forced-colors: active) {
		.mount__radio {
			appearance: auto;
			width: 1.25rem;
			height: 1.25rem;
			inset-block-start: var(--so-space-md);
		}
		.mount__radio::before,
		.mount__radio::after {
			content: none;
		}
	}
	@container mount (max-width: 45.999rem) {
		:where(.mount--choose) .mount__stage::before,
		:where(.mount--choose) .mount__frame {
			--mount-unit: min(96cqi / var(--mount-across), 38svh / var(--mount-high));
		}
	}
	@container mount (min-width: 46rem) {
		.mount__options:where(.mount--choose *) {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--mount-share) / 12) minmax(0, 1fr);
			grid-template-rows: 1fr repeat(var(--mount-count), auto) 1fr;
		}
		:where(.mount--choose) .mount__stage {
			grid-area: 1 / 1 / -1;
			align-self: center;
			padding-block: var(--so-space-sm);
		}
		:where(.mount--choose) .mount__label {
			grid-column: 2;
		}
		.mount__options:where(.mount--together *) {
			grid-template-columns: repeat(min(3, var(--mount-count)), minmax(0, 1fr));
		}
		.mount__options:where(.mount--together *):where(:has(> :nth-child(4))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media print {
		.mount__options {
			break-inside: avoid;
		}
		.mount__stage::before,
		.mount__frame {
			--mount-unit: min(96cqi / var(--mount-across), 30vh / var(--mount-high));
		}
		.mount__frame,
		.mount__board,
		.mount__sheet,
		.mount__radio {
			print-color-adjust: exact;
		}
	}
</style>
