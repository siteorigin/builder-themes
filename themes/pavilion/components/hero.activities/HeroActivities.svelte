<script>
	/** A programme told through the work people do together. The photograph takes the space of four activities. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		backLabel = '',
		backLink = null,
		eyebrow = 'Eating together',
		heading = 'Shared table',
		headingLevel = 'h1',
		lead = 'Pull up a chair at Millbrook Community Hall every Wednesday from noon to 2 pm. Join the kitchen team from 10 am if you like.',
		image = { src: null, alt: '' },
		showDrawings = true,
		activities,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'inverse',
		so_text,
		so_editing,
		so_oi = undefined,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const back = $derived(has(backLabel) && has(backLink));
	const action = $derived(has(actionLabel) && has(actionLink));
	const pictured = $derived(!!image?.src);
	const intro = $derived(back || has(eyebrow) || has(heading) || has(lead));
	const items = $derived((activities ?? []).filter((item) => has(item?.text) || so_editing));
	const count = $derived(items.length + Number(action));
	const long = $derived(String(heading ?? '').length > 14 || /\S{11,}/.test(heading ?? ''));
</script>

{#snippet drawing(subject)}
	<svg class="activities__lines" aria-hidden="true" viewBox="0 0 72 64">
		{#if subject === 'pot'}
			<path d="M13 31q0 13 4 21c8 5 30 5 38 0q4-12 4-23c-11-2-35-2-46 2Zm1 5-9-1q-1 9 10 9m43-8 9-2q1 9-10 9M10 24q21-8 48-7m-31 2q-2-9 10-8 5 0 5 6M50 11l2-6m6 8 6-4"/>
		{:else if subject === 'plate'}
			<path d="M5 12 4 23q0 6 5 6t5-6V12M9 12v11m0 6L8 53m58-42q-7 7-7 23l7 1v18m0-42v26"/>
			<circle cx="36" cy="32" r="18"/>
			<path d="M26 34c-1-14 19-19 21-3 1 15-20 15-21 3Z"/>
		{:else if subject === 'bread'}
			<path d="M5 42C3 26 31 7 51 13c14 4 21 26 12 32-10 7-51 12-58-3Zm13-18q8 0 11 9m0-16q9 1 12 11m0-15q8 0 12 10M6 43q32 3 60-8"/>
		{:else if subject === 'bubbles'}
			<circle cx="25" cy="37" r="18"/><circle cx="51" cy="17" r="11"/><circle cx="57" cy="48" r="6"/>
			<path d="M15 36q1-6 7-8m25-12 2-2M19 6v6m-3-3h6"/>
		{:else if subject === 'seedling'}
			<path d="M7 55q25-8 58-2M35 50q2-24 14-33M36 36C29 18 18 19 6 20q5 20 30 16Zm4-8Q36 6 64 6 61 32 40 28ZM24 31l12 5"/>
		{:else if subject === 'water'}
			<path d="M25 6C21 17 7 29 8 41c1 22 36 20 34-3C41 28 30 17 25 6ZM16 40q0 6 6 8M54 12c-3 9-10 13-8 21 3 11 21 9 19-3-1-6-7-11-11-18Z"/>
		{:else if subject === 'leaves'}
			<path d="M8 55Q24 39 35 22m-16 21Q5 23 47 6q8 46-28 37Zm20 11 15-12M38 54q-2-20 26-23-4 29-26 23Z"/>
		{:else if subject === 'carrot'}
			<path d="M8 56q7-24 22-37c10-8 28 11 18 20Q34 51 8 56Zm19-34 5 5m-14 8 5 4m18 5-4-4M39 17q0-14 6-13 4 1 1 14Q59 2 62 9q3 5-12 14 16-6 16 0-1 6-16 6"/>
		{:else if subject === 'lens'}
			<circle cx="30" cy="26" r="20"/><path d="M19 25q1-8 9-10m20 22 15 14q1 6-6 6L42 42"/>
		{:else if subject === 'plug'}
			<path d="m17 19 32-2 1 12q0 12-15 13T18 31Zm7 0-1-13m18 11V5M35 42q-1 17 13 15t16-16M18 27l31-2"/>
		{:else if subject === 'bicycle'}
			<circle cx="16" cy="40" r="13"/><circle cx="56" cy="40" r="13"/>
			<path d="m16 40 12-18h21L35 40H16Zm19 0-10-25m-6 0 12-1m25 26L45 9h11"/>
		{:else if subject === 'speech'}
			<path d="M16 38C-6 25 9 5 30 7c27 1 30 34-1 33l-14 9Zm19 10q7 4 16 3l10 6-1-11q15-14-3-22M19 20l20-1m-20 9 12-1"/>
		{/if}
	</svg>
{/snippet}

{#if intro || pictured || count || so_editing}
<section
	class={['hero', 'activities', 'so-section', `activities--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['activities__inner', so_o?.container]}>
		{#if intro}
			<div class={['activities__intro', so_o?.intro]}>
				{#if back || has(eyebrow)}
					<div class="activities__line">
						{#if back}
							<SoLink link={backLink} appearance="plain" class={['activities__back', so_o?.back]}>
								<SoIcon name="arrow-left" />
								<span data-so-text={so_text?.('backLabel')}>{backLabel}</span>
							</SoLink>
						{/if}
						{#if has(eyebrow)}
							<p class={['activities__category', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>
						{/if}
					</div>
				{/if}
				{#if has(heading)}
					<div class={['activities__title', so_o?.headingColumn]}>
						<svelte:element this={headingLevel} class={['activities__heading', long && 'activities__heading--long', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
					</div>
				{/if}
				{#if has(lead)}
					<div class={['activities__purpose', so_o?.leadColumn]}>
						<p class={['activities__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>
					</div>
				{/if}
			</div>
		{/if}
		{#if pictured || count}
			<div class={[
				'activities__board',
				pictured && 'activities__board--pictured',
				count <= 1 && 'activities__board--single',
				count > 2 && count % 3 === 0 && 'activities__board--one-left',
				count > 2 && count % 3 === 1 && 'activities__board--two-left',
				count % 2 === 1 && 'activities__board--odd',
				action && 'activities__board--invitation',
				so_o?.board
			]}>
				{#if pictured}
					<figure class={['activities__figure', so_o?.figure]}>
						<SoImage {image} eager={so_eager} sizes={count ? '(min-width: 1280px) 800px, (min-width: 1024px) 63vw, 100vw' : '100vw'} frame={so_px?.media} class={['activities__image', so_o?.media]} />
					</figure>
				{/if}
				{#if has(items)}
					<ul class="activities__list" role="list">
						{#each activities as item (item.id)}
							{#if has(item.text) || so_editing}
								<li class={['activities__cell', so_o?.cell, so_oi?.[item.id]?.cell]}>
									{#if showDrawings && has(item.drawing) && item.drawing !== 'none'}<div class={['activities__drawing', so_o?.drawing, so_oi?.[item.id]?.drawing]}>{@render drawing(item.drawing)}</div>{/if}
									<p class={['activities__text', so_o?.activity, so_oi?.[item.id]?.activity]} data-so-text={so_text?.('activities.text', item.id)}>{item.text}</p>
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if action}
					<SoLink link={actionLink} appearance="plain" class={['activities__action', so_o?.action]}>
						<span data-so-text={so_text?.('actionLabel')}>{actionLabel}</span>
						<SoIcon name="arrow-right" class="activities__arrow" />
					</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.activities {
		--activities-edge: var(--so-container-gutter);
		--activities-pad: var(--so-space-board, var(--so-space-xl));
		align-content: center;
		overflow: clip;
		overflow-wrap: anywhere;
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
	}
	.activities:where(.activities--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.activities:where(.activities--tone-page, .activities--tone-muted) {
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.activities:where(.activities--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.activities__inner {
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.activities__intro {
		--activities-heading-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		padding-block: var(--so-space-md) var(--so-space-xl);
		padding-inline: var(--activities-edge);
	}
	.activities__line {
		grid-column: 1 / -1;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	:where(.activities__line) :global(.activities__back) {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-inline-size: min(100%, 44px);
		max-inline-size: 100%;
		min-block-size: 44px;
		color: inherit;
	}
	.activities__category {
		color: var(--so-color-accent);
	}
	:where(.activities--tone-brand) .activities__category {
		color: var(--so-color-on-brand);
	}
	:where(.activities--tone-page, .activities--tone-muted) .activities__category {
		color: var(--so-color-brand);
	}
	.activities__category:where(:not(:first-child)) {
		padding-inline-start: var(--so-space-xs);
		border-inline-start: 1px solid color-mix(in srgb, currentColor 35%, transparent);
	}
	.activities__title,
	.activities__purpose {
		min-inline-size: 0;
	}
	.activities__title {
		container-type: inline-size;
	}
	.activities__heading {
		font-family: var(--so-text-display-family);
		font-weight: var(--so-text-display-weight);
		font-size: calc(1.4 * var(--so-text-display-size));
		letter-spacing: var(--so-text-display-tracking);
		line-height: var(--so-text-display-line-height);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
	}
	.activities__heading:where(.activities__heading--long) {
		font-size: calc(1.2 * var(--so-text-display-size));
	}
	.activities__lead {
		max-inline-size: 28em;
		font-family: var(--so-text-lead-family);
		font-size: calc(1.1 * var(--so-text-lead-size));
		font-weight: var(--so-text-lead-weight);
		line-height: 1.32;
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}

	/* The invitation, picture and activities share one edge. On a phone each row runs to the edges of the screen. */
	.activities__board {
		--activities-picture-share: 8;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: hidden;
		font-family: var(--so-text-h2-family);
		font-size: calc(0.94 * var(--so-text-h2-size));
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	/* The frame's own shape, and at least as tall as the cells beside it. */
	.activities__figure {
		grid-column: 1 / -1;
		place-self: stretch;
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		aspect-ratio: 12 / 7;
		overflow: hidden;
	}
	:where(.activities__figure) :global(.activities__image) {
		/* The frame controls the crop even if the original photograph is very tall. */
		contain: size;
		min-inline-size: 0;
		min-block-size: 0;
		inline-size: 100%;
		block-size: 100%;
		object-fit: cover;
		object-position: inherit;
	}
	.activities__list {
		display: contents;
		list-style: none;
	}
	.activities__cell,
	:where(.activities__board) :global(.activities__action) {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
		min-inline-size: 0;
		padding-inline: var(--activities-edge);
		padding-block: var(--so-space-lg);
		text-wrap: balance;
	}
	.activities__cell {
		background: var(--so-color-surface);
		color: var(--so-color-text);
		--activities-line: var(--so-color-brand);
	}
	.activities__cell:where(:nth-child(odd)) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		--activities-line: var(--so-color-accent);
	}
	.activities__text {
		min-inline-size: 0;
		max-inline-size: 24em;
		text-wrap: balance;
	}
	.activities__drawing {
		flex: none;
		inline-size: 2em;
	}
	.activities__lines {
		display: block;
		inline-size: 100%;
		fill: none;
		stroke: var(--activities-line);
		stroke-width: 3.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	:where(.activities__board) :global(.activities__action) {
		order: -1;
		justify-content: space-between;
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		min-block-size: 44px;
		padding-block: var(--so-space-md);
		font-size: var(--so-text-h3-size);
	}
	:where(.activities__board) :global(.activities__arrow) {
		flex: none;
		inline-size: 1.6em;
		block-size: 1.6em;
		stroke-width: 2.2;
	}
	:where(.activities:dir(rtl)) :global(.so-icon) {
		scale: -1 1;
	}
	:where(.activities__line) :global(.activities__back:where(:focus-visible)),
	:where(.activities__board) :global(.activities__action:where(:focus-visible)) {
		outline-color: currentColor;
	}
	:where(.activities__board) :global(.activities__action:where(:focus-visible)) {
		outline-offset: -6px;
	}
	@media (hover: hover) {
		:where(.activities__board) :global(.activities__action:where(:hover)) {
			background: var(--so-color-inverse);
			color: var(--so-color-accent);
		}
	}
	:where(.activities__board) :global(.activities__action:where(:active)) {
		background: var(--so-color-brand-strong);
		color: var(--so-color-on-brand);
	}

	@media (min-width: 768px) {
		.activities {
			padding-inline: var(--activities-edge);
		}
		/* Change ground halfway down the board, even if the title above it grows to several lines. */
		.activities__inner {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			isolation: isolate;
		}
		.activities__inner:where(:has(.activities__board))::before {
			content: '';
			grid-area: 2 / 1;
			z-index: -1;
			margin-inline: calc(50% - 50vw);
			background: linear-gradient(transparent 50%, var(--so-color-background) 50%);
		}
		.activities__intro {
			grid-area: 1 / 1;
			padding-inline: 0;
			padding-block: var(--so-space-lg) var(--so-space-xl);
		}
		.activities__line {
			column-gap: var(--so-space-md);
		}
		.activities__category:where(:not(:first-child)) {
			padding-inline-start: var(--so-space-md);
		}
		.activities__board {
			grid-area: 2 / 1;
			--activities-tail: 1;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			border-radius: var(--so-radius-board, var(--so-radius-md));
			font-size: calc(0.82 * var(--so-text-h2-size));
		}
		.activities__cell,
		:where(.activities__board) :global(.activities__action) {
			padding: var(--activities-pad);
			min-block-size: 6.6em;
			flex-direction: column;
			align-items: start;
			justify-content: space-between;
			gap: var(--so-space-lg);
		}
		.activities__cell:where(:nth-child(4n + 3)) {
			background: var(--so-color-surface);
			color: var(--so-color-text);
			--activities-line: var(--so-color-brand);
		}
		.activities__cell:where(:nth-child(4n)) {
			background: var(--so-color-brand);
			color: var(--so-color-on-brand);
			--activities-line: var(--so-color-accent);
		}
		.activities__drawing {
			inline-size: 1.9em;
		}
		.activities__text:where(:only-child) {
			margin-block: auto;
		}
		:where(.activities__board) :global(.activities__action) {
			order: 0;
			flex-direction: column-reverse;
			font-size: inherit;
			grid-column: span var(--activities-tail);
		}
		:where(.activities__board:not(.activities__board--invitation)) .activities__cell:where(:last-child) {
			grid-column: span var(--activities-tail);
		}
		/* An unpaired last activity takes the row. With an invitation, extend its neighbour down beside it. */
		.activities__board:where(.activities__board--odd:not(.activities__board--invitation), .activities__board--single) {
			--activities-tail: 2;
		}
		:where(.activities__board--odd.activities__board--invitation) .activities__cell:where(:nth-last-child(2)) {
			grid-row: span 2;
			justify-content: center;
		}
		:where(.activities__board) :global(.activities__arrow) {
			inline-size: 2em;
			block-size: 1.7em;
		}
	}
	@media (min-width: 1024px) {
		.activities__intro:where(:has(.activities__heading):has(.activities__lead)) {
			grid-template-columns: calc((100% - var(--so-space-xl)) * var(--activities-heading-share) / 12) minmax(0, 1fr);
		}
		.activities__intro {
			align-items: end;
			column-gap: var(--so-space-xl);
			padding-block-end: var(--so-space-2xl);
		}
		.activities__heading {
			/* A long word stays whole in a narrow column, so it is held to the column's width */
			font-size: min(calc(1.56 * var(--so-text-display-size)), 16cqi);
		}
		.activities__heading:where(.activities__heading--long) {
			/* A long word stays whole in a narrow column, so it is held to the column's width */
			font-size: min(calc(1.23 * var(--so-text-display-size)), 12.6cqi);
		}
		.activities__lead {
			font-size: calc(1.27 * var(--so-text-lead-size));
		}

		/* At three across the picture leaves two cells beside it. Complete any short final row without a blank cell. */
		.activities__board:where(.activities__board--pictured) {
			grid-template-columns: repeat(2, minmax(calc(100% * var(--activities-picture-share) / 24), 1fr)) minmax(calc(100% * (12 - var(--activities-picture-share)) / 12), 1fr);
			--activities-tail: 1;
		}
		.activities__board:where(.activities__board--pictured.activities__board--one-left) {
			--activities-tail: 3;
		}
		.activities__board:where(.activities__board--pictured.activities__board--two-left) {
			--activities-tail: 2;
		}
		:where(.activities__board--pictured.activities__board--one-left) :global(.activities__action) {
			flex-direction: row;
			align-items: center;
			min-block-size: 0;
		}
		:where(.activities__board--pictured) .activities__figure:where(:not(:only-child)) {
			grid-column: span 2;
			grid-row: span 2;
		}
		:where(.activities__board--pictured.activities__board--single) .activities__figure {
			grid-row: auto;
		}
		:where(.activities__board--pictured) .activities__cell {
			grid-row: auto;
			justify-content: space-between;
			background: var(--so-color-surface);
			color: var(--so-color-text);
			--activities-line: var(--so-color-brand);
		}
		:where(.activities__board--pictured) .activities__cell:where(:nth-child(odd)) {
			background: var(--so-color-brand);
			color: var(--so-color-on-brand);
			--activities-line: var(--so-color-accent);
		}
	}
	@media (forced-colors: active) {
		.activities__cell,
		:where(.activities__board) :global(.activities__action) {
			outline: 1px solid CanvasText;
			outline-offset: -1px;
		}
		:where(.activities__board) :global(.activities__action:where(:focus-visible)) {
			outline: 3px solid Highlight;
			outline-offset: -6px;
		}
		.activities__lines {
			stroke: currentColor;
		}
	}
</style>
