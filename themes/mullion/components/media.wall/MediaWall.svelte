<script>
	/**
	 * Work on a wall: one picture hung at its true size over a piece of furniture of a known width. Everything on the wall
	 * is measured in one unit, --cm, which the section's own width sets: a desktop shows about 165 cm of wall, a phone
	 * about 110, and a work too large for that brings more of the wall into view, the furniture with it. A work without
	 * its sizes hangs at a middling one and the note on the size stays away. Under the wall, the label on its own paper: the name at the
	 * start, what a gallery label says, a line each, and the link at the end of the row, one above the other on a phone.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Wading Birds, Low Tide',
		headingLevel = 'h2',
		facts = [],
		year = '',
		yearLabel = 'Year',
		availability = '',
		availabilityLabel = 'Availability',
		showTerms = false,
		showSize = true,
		sizeLabel = 'Size',
		unit = 'cm',
		image = undefined,
		matColor = 'var(--so-color-surface)',
		width = 0,
		height = 0,
		furniture = undefined,
		furnitureWidth = 140,
		scaleNote = '',
		showFurnitureWidth = false,
		linkLabel = '',
		link = { type: 'none', target: '' },
		variant_tone = 'default',
		variant_frame = 'default',
		so_text,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_eager,
		so_editing,
		so_appear,
		so_stagger,
		class: className = ''
	} = $props();

	const measured = $derived(has(width) && has(height) && Number(width) > 0 && Number(height) > 0);
	// A print fits inside its measurements. If they include the frame, keep the print whole and the
	// mat even. Without measurements the longer side is 48 cm and the scale note stays off the wall.
	const shape = $derived(Number(image?.width) > 0 && Number(image?.height) > 0
		? Number(image.width) / Number(image.height)
		: measured ? Number(width) / Number(height) : 1);
	const high = $derived(measured ? Math.min(Number(height), Number(width) / shape) : 48 / Math.max(1, shape));
	const wide = $derived(high * shape);
	const lines = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.value)));
	const hung = $derived(has(image) || so_editing === true);
	const showScale = $derived(has(scaleNote) && has(image) && has(furniture) && measured);
	const dimensions = $derived(measured && has(showSize));
	const labelled = $derived(has(lines) || dimensions || has(year) || has(availability));
	const details = $derived(labelled || has(linkLabel) || showScale);
	const tableWidth = $derived(Math.max(10, Math.min(400, Number(furnitureWidth) || 140)));
	// Leave room for the top of the furniture. A tall cutout continues below the edge of the wall.
	const tableHeight = $derived(tableWidth * (Number(furniture?.width) > 0 && Number(furniture?.height) > 0 ? Number(furniture.height) / Number(furniture.width) : 0.3));
</script>

<section class={['wall', 'so-section', `wall--tone-${variant_tone}`, `wall--frame-${variant_frame}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if hung}
		<div
			class={['wall__room', !has(furniture) && 'wall__room--alone', so_o?.wall]}
			style:--wall-work-width={wide}
			style:--wall-work-height={high}
			style:--wall-furniture={tableWidth}
			style:--wall-table-height={tableHeight}
			style:--wall-mat={variant_frame === 'custom' ? matColor : undefined}
		>
			<div class={['wall__work', so_o?.work]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 768px) {Math.min(70, Math.ceil(wide / 1.6))}vw, {Math.min(90, Math.ceil(wide))}vw" class="wall__picture" />
			</div>
			{#if has(furniture)}<div class="wall__furniture"><SoImage image={furniture} eager={so_eager} sizes="(min-width: 768px) 85vw, 130vw" class="wall__piece" /></div>{/if}
		</div>
	{/if}
	{#if has(heading) || details}
		<div class={['wall__paper', so_o?.labelBand]}>
			<div class={['wall__label', so_o?.container]}>
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['wall__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if details}
					<div class={['wall__details', so_o?.details]}>
						{#if labelled}
							<div class="wall__description">
								{#if has(lines)}
									<ul class="wall__facts" role="list">
										{#each facts as fact (fact.id)}
											{#if has(fact.value)}
												<li class={['wall__caption', so_o?.caption, so_oi?.[fact.id]?.caption]}>
													{#if has(fact.label)}
														<span data-so-text={so_text?.('facts.label', fact.id)} class={showTerms ? 'wall__term' : 'so-visually-hidden'}>{fact.label}</span>
													{/if}
													<span data-so-text={so_text?.('facts.value', fact.id)}>{fact.value}</span>
												</li>
											{/if}
										{/each}
									</ul>
								{/if}
								{#if dimensions}
									<p class={['wall__caption', so_o?.size]}>
										{#if has(sizeLabel)}
											<span data-so-text={so_text?.('sizeLabel')} class={showTerms ? 'wall__term' : 'so-visually-hidden'}>{sizeLabel}</span>
										{/if}
										<span><bdi dir="ltr">{width} × {height}</bdi>{#if has(unit)}{' '}{unit}{/if}</span>
									</p>
								{/if}
								{#if has(year)}
									<p class={['wall__caption', so_o?.year]}>
										{#if has(yearLabel)}
											<span data-so-text={so_text?.('yearLabel')} class={showTerms ? 'wall__term' : 'so-visually-hidden'}>{yearLabel}</span>
										{/if}
										<span data-so-text={so_text?.('year')}>{year}</span>
									</p>
								{/if}
								{#if has(availability)}
									<p class={['wall__caption', so_o?.availability]}>
										{#if has(availabilityLabel)}
											<span data-so-text={so_text?.('availabilityLabel')} class={showTerms ? 'wall__term' : 'so-visually-hidden'}>{availabilityLabel}</span>
										{/if}
										<span data-so-text={so_text?.('availability')}>{availability}</span>
									</p>
								{/if}
							</div>
						{/if}
						{#if has(linkLabel)}<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="text" class={['wall__action', so_o?.action]}>{linkLabel}</SoLink>{/if}
						{#if showScale}
							<p class={['wall__note', so_o?.note]}>
								<span data-so-text={so_text?.('scaleNote')}>{scaleNote}</span>{#if showFurnitureWidth}{' '}<bdi>({tableWidth}{#if has(unit)}{' '}{unit}{/if})</bdi>{/if}
							</p>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	{/if}
</section>

<style>
	.wall {
		container-type: inline-size;
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.wall:where(:not(:has(> :global(*)))),
	.wall__details:where(:not(:has(> :global(*)))),
	.wall__paper:where(:not(:has(.wall__heading, .wall__caption, :global(.wall__action), .wall__note))) {
		display: none;
	}
	.wall:where(.wall--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.wall:where(.wall--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The wall. --wall-across and --wall-up are how many centimetres of it are in view. */
	.wall__room {
		--wall-scale: 100;
		--wall-across: max(112, var(--wall-work-width) + 16);
		--wall-mat-width: 2;
		--wall-edge: var(--wall-mat-width);
		--wall-above: max(5, 33 - var(--wall-work-height) / 2);
		--wall-below: min(60, var(--wall-table-height)) + 4;
		--wall-up: max(88, var(--wall-above) + var(--wall-work-height) + 2 * var(--wall-edge) + var(--wall-below));
		/* Step back from tall work as well as wide work. Both objects use the smaller scale. */
		--cm: calc(min(min(100cqi, 100rem) / var(--wall-across), 92svh / var(--wall-up)) * var(--wall-scale) / 100);
		/* The look's own mount would change a measured work's size, so it goes: the paper round the print is drawn here. */
		--so-space-mount: 0px;
		position: relative;
		display: grid;
		justify-items: center;
		height: calc(var(--wall-up) * var(--cm));
		overflow: clip;
	}
	.wall__room:where(.wall--frame-bare *) {
		--wall-edge: 0;
	}
	.wall__room:where(.wall__room--alone) {
		--wall-up: max(68, var(--wall-work-height) + 20);
		--wall-above: 0;
		align-items: center;
	}
	.wall__work {
		position: relative;
		z-index: 1;
		box-sizing: content-box;
		width: calc(var(--wall-work-width) * var(--cm));
		height: calc(var(--wall-work-height) * var(--cm));
		margin-block-start: calc(var(--wall-above) * var(--cm));
		padding: calc(var(--wall-edge) * var(--cm));
		background: var(--wall-mat, var(--so-color-mat, var(--so-color-surface)));
		box-shadow: var(--so-shadow-md);
	}
	.wall__work:where(.wall--frame-bare *) {
		background: none;
		box-shadow: none;
	}
	:where(.wall__work) :global(.wall__picture) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	/* The furniture stands on the lower edge of what is in view, its middle under the work's. */
	.wall__furniture {
		position: absolute;
		inset-block-end: 0;
		inset-inline-start: 50%;
		width: calc(var(--wall-furniture) * var(--cm));
		max-height: calc(60 * var(--cm));
		overflow: clip;
		margin-inline-start: calc(var(--wall-furniture) * var(--cm) / -2);
	}
	:where(.wall__furniture) :global(.wall__piece) {
		display: block;
		width: 100%;
		height: auto;
		background: none;
	}

	/* The wall ends where the label's paper begins, and the line between them is where the furniture is cut. */
	.wall__paper {
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		border-block-start: 1px solid var(--so-color-border);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.wall--tone-inverse) .wall__paper {
		border-color: color-mix(in srgb, currentColor 24%, transparent);
		background: none;
		color: inherit;
	}
	.wall__label {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-md);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.wall__heading {
		min-width: 0;
		max-width: 14em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.wall__details {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		row-gap: var(--so-space-xs);
		max-width: 100%;
	}
	.wall__description {
		width: 100%;
	}
	.wall__facts {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.wall__caption:where(:has(.wall__term)) {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
		gap: var(--so-space-md);
		padding-block: var(--so-space-xs);
		border-block-end: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	.wall__term {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	.wall__caption {
		max-width: 28em;
		margin: 0;
		white-space: pre-line;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.wall__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	@container (min-width: 44rem) {
		.wall__room {
			--wall-across: max(164, var(--wall-work-width) + 24);
		}
		.wall__label {
			flex-direction: row;
			justify-content: space-between;
			column-gap: var(--so-space-2xl);
		}
		.wall__heading {
			flex: 1 1 0;
		}
		.wall__details {
			flex: 0 1 auto;
			width: 24em;
			padding-block-start: 0.5em;
		}
	}
</style>
