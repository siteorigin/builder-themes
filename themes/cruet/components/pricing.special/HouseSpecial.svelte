<script>
	/**
	 * A single dish, bake or set lunch. The serving time is written by the kitchen. It makes no claim about
	 * today's availability. The figure and its unit sit on the stub of a printed slip, across the foot of a
	 * card or on the same line at the counter. Each piece gives up its space when it has nothing to show.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'From the kitchen',
		service = 'Friday lunch',
		heading = 'Hand-rolled tagliatelle',
		headingLevel = 'h2',
		lead = 'Wide ribbons of pasta in a slow tomato and fennel sauce.',
		price = '$18',
		unit = 'Per plate',
		note = '',
		image = { src: null, alt: '' },
		actionLabel = '',
		actionLink = { type: 'none', target: '' },
		variant_layout = 'slip',
		variant_tone = 'default',
		variant_shape = 'landscape',
		so_text,
		so_eager = false,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = $derived(has(actionLabel) && has(actionLink));
	const copy = $derived(has(heading) || has(lead) || has(note));
	const signed = $derived(has(eyebrow) || has(service));
</script>

<section
	class={['special', 'so-section', `special--tone-${variant_tone}`, `special--layout-${variant_layout}`, `special--shape-${variant_shape}`, so_o?.root, className]}
	hidden={!copy && !action && !has(image) && !so_editing}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['special__inner', so_o?.container]}>
		<div class={['special__paper', so_o?.paper]}>
			{#if has(image)}
				<div class={['special__mat', so_o?.frame]}>
					<div class="special__crop">
						<SoImage {image} class={['special__image', so_o?.media]} sizes="(min-width: 1024px) 43vw, 100vw" eager={so_eager} />
					</div>
				</div>
			{/if}
			<div class={['special__body', so_o?.body]} hidden={!copy && !action && !signed && !has(price)}>
				<div class={['special__copy', so_o?.copy]} hidden={!signed && !copy && !action}>
					{#if signed}
						<div class="special__line">
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['special__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(service)}<p data-so-text={so_text?.('service')} class={['special__service', so_o?.service]}>{service}</p>{/if}
						</div>
					{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['special__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['special__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['special__note', so_o?.note]}>{note}</p>{/if}
					{#if has(actionLabel) && has(actionLink)}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['special__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
				</div>
				{#if has(price)}
					<div class={['special__stub', so_o?.stub]}>
						<span class="special__seam" aria-hidden="true"></span>
						<p data-so-text={so_text?.('price')} class={['special__price', so_o?.price]}>{price}</p>
						{#if has(unit)}<p data-so-text={so_text?.('unit')} class={['special__unit', so_o?.unit]}>{unit}</p>{/if}
					</div>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	.special {
		align-content: center;
		padding-block: var(--so-space-section);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.special:where(.special--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.special__inner {
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-content));
		margin-inline: auto;
	}
	.special__paper {
		--special-inset: 1;
		--special-padding: calc(var(--so-space-lg) * var(--special-inset));
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		background-color: var(--so-color-surface);
		border: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		border-radius: var(--so-radius-sm);
		outline: 1px solid color-mix(in srgb, currentColor 30%, transparent);
		outline-offset: calc(-1 * var(--so-space-xs));
	}
	:where(.special--tone-inverse) .special__paper {
		color: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
	}
	:where(.special--tone-brand) .special__paper {
		color: var(--so-color-on-brand);
		background-color: var(--so-color-brand);
	}
	.special__mat {
		display: grid;
		flex: 1 1 19rem;
		min-inline-size: 0;
		padding: var(--so-space-mat, var(--so-space-xs));
	}
	.special__crop {
		min-inline-size: 0;
		overflow: clip;
	}
	:where(.special__mat) :global(.special__image) {
		display: block;
		inline-size: 100%;
		block-size: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	:where(.special--shape-square .special__mat) :global(.special__image) {
		aspect-ratio: 1;
	}
	:where(.special--shape-wide .special__mat) :global(.special__image) {
		aspect-ratio: 16 / 9;
	}
	:where(.special--shape-whole .special__mat) :global(.special__image) {
		object-fit: contain;
	}
	.special__body {
		min-inline-size: 0;
		flex: 2 1 32rem;
	}
	.special__body:where(:not([hidden])) {
		display: flex;
		flex-direction: column;
	}
	.special__copy {
		min-inline-size: 0;
		flex: auto;
		padding: var(--special-padding);
	}
	.special__copy:where(:not([hidden])) {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: var(--so-space-sm);
	}
	.special__line {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
		inline-size: 100%;
		padding-block-end: var(--so-space-xs);
		border-block-end: 1px dotted color-mix(in srgb, currentColor 60%, transparent);
	}
	.special__eyebrow,
	.special__service,
	.special__unit {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.special__service {
		font-variant-numeric: lining-nums tabular-nums;
	}
	.special__heading,
	.special__price {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.special__eyebrow,
	.special__price {
		color: var(--so-color-brand);
	}
	:where(.special--tone-inverse) .special__eyebrow,
	:where(.special--tone-inverse) .special__price {
		color: var(--so-color-on-inverse);
	}
	:where(.special--tone-brand) .special__eyebrow,
	:where(.special--tone-brand) .special__price {
		color: var(--so-color-on-brand);
	}
	.special__lead {
		margin: 0;
		max-inline-size: 38em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		white-space: pre-line;
		text-wrap: pretty;
	}
	.special__note {
		margin: 0;
		max-inline-size: 52ch;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		white-space: pre-line;
	}
	.special__action {
		max-inline-size: 100%;
		margin-block-start: var(--so-space-xs);
		overflow-wrap: anywhere;
	}
	.special__seam {
		display: none;
	}
	.special__stub {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-md);
		flex: none;
		padding: var(--special-padding);
		min-inline-size: 0;
		border-block-start: 2px dashed color-mix(in srgb, currentColor 38%, transparent);
		text-align: center;
	}
	.special__price {
		min-inline-size: 0;
		max-inline-size: 100%;
		font-variant-numeric: tabular-nums lining-nums;
		unicode-bidi: plaintext;
	}

	/* The slip folds across the bottom when the figure no longer fits beside the dish. */
	@media (min-width: 1024px) {
		:where(.special--layout-slip) .special__body {
			flex-direction: row;
			flex-wrap: wrap;
			overflow: clip;
		}
		:where(.special--layout-slip) .special__copy {
			flex: 3 1 18rem;
		}
		:where(.special--layout-slip) .special__stub {
			flex: 1 1 max-content;
			min-inline-size: min(100%, 11rem);
			max-inline-size: 100%;
			flex-direction: column;
			border-block-start: 0;
			position: relative;
		}
		/* Draw the two edges just outside the stub. The body clips the outer one and keeps the seam,
		   whether it runs across the bottom for a long price or down the side for a short one. */
		:where(.special--layout-slip) .special__seam {
			display: block;
			position: absolute;
			inset-block: -2px 0;
			inset-inline: -2px 0;
			border-block-start: 2px dashed color-mix(in srgb, currentColor 38%, transparent);
			border-inline-start: 2px dashed color-mix(in srgb, currentColor 38%, transparent);
			pointer-events: none;
		}
	}
	/* The counter card sits squarely in a reading column, with a centred heading and a price below. */
	:where(.special--layout-card) .special__inner {
		max-inline-size: var(--so-container-reading);
	}
	:where(.special--layout-card) .special__paper {
		flex-direction: column;
	}
	:where(.special--layout-card) .special__mat,
	:where(.special--layout-card) .special__body {
		flex: none;
	}
	:where(.special--layout-card) .special__copy {
		text-align: center;
		align-items: center;
	}
	/* In the window the print is on the other side and the figure closes the page like a menu line. */
	:where(.special--layout-window) .special__paper {
		flex-direction: row-reverse;
	}
	:where(.special--layout-window) .special__stub {
		justify-content: space-between;
		border-block-start: 1px solid currentColor;
	}
	:where(.special--layout-window) .special__price {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
</style>
