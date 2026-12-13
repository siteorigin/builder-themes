<script>
	/**
	 * One large sentence with a picture as a part of it. Object: a thing cut out from its background stands against the
	 * last words, a little in front of them, on plain colour. Lying: someone seen from above, cut out too, lies across
	 * the page, with the first half of the sentence over them and the second under. On a phone they lie across it too, from
	 * edge to edge, and the sentence is set as wide as they are. With no picture the sentence stands alone.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		before = 'Train for the things',
		after = 'you carry home.',
		headingLevel = 'h1',
		title = '',
		lead = '',
		image,
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_layout = 'object',
		variant_tone = 'opening',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const pictured = $derived(has(image));
	const primary = $derived(has(primaryLabel) && has(primaryLink));
	const secondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const sizes = $derived(variant_layout === 'lying' ? '100vw' : '(min-width: 768px) 42vw, 75vw');
</script>

{#if has(before) || has(after) || has(title) || has(lead) || pictured || primary || secondary || so_editing}
<section class={['sentence', 'so-section', `sentence--layout-${variant_layout}`, `sentence--tone-${variant_tone}`, pictured && 'sentence--pictured', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['sentence__inner', 'so-container', so_o?.container]}>
		{#if has(before) || has(after) || pictured}
			<div class="sentence__lines">
				{#if has(before) || has(after)}
					<svelte:element this={headingLevel} class={['sentence__heading', so_o?.heading]}>
						{#if has(before)}<span data-so-text={so_text?.('before')} class="sentence__before">{before}</span>{/if}
						{#if has(after)}<span data-so-text={so_text?.('after')} class="sentence__after">{after}</span>{/if}
					</svelte:element>
				{/if}
				{#if pictured}
					<!-- Lying, its height is the picture's own to drag; the hook comes last, so a click there finds it. -->
					<div class={['sentence__figure', so_o?.figure, variant_layout === 'lying' && so_o?.lyingFigure]}>
						<SoImage {image} eager={so_eager} {sizes} class={['sentence__picture', so_o?.picture]} />
					</div>
				{/if}
			</div>
		{/if}
		{#if has(title) || has(lead) || primary || secondary}
			<div class={['sentence__foot', so_o?.foot]}>
				{#if has(title) || has(lead)}
					<div class="sentence__who">
						{#if has(title)}<p data-so-text={so_text?.('title')} class={['sentence__title', so_o?.title]}>{title}</p>{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['sentence__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if primary || secondary}
					<div class={['sentence__actions', so_o?.actions]}>
						{#if primary}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={so_o?.action}>{primaryLabel}</SoLink>{/if}
						{#if secondary}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={so_o?.secondaryAction}>{secondaryLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.sentence {
		container: opening / inline-size;
		align-content: center;
		padding-block: var(--so-space-lg);
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
		overflow: clip;
	}
	.sentence:where(.sentence--tone-default) {
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.sentence:where(.sentence--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.sentence__inner {
		position: relative;
		display: grid;
		row-gap: var(--so-space-md);
	}
	/* In the lying layout only the space above the footer belongs to the outer grid. Enlarging it should
	   keep the picture and the two lines of the sentence together. */
	.sentence__lines {
		display: contents;
	}
	.sentence__lines:where(.sentence--layout-lying *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
	}
	.sentence__heading {
		display: grid;
		font-family: var(--so-text-display-family);
		font-size: clamp(var(--so-text-h1-size), 13cqi, calc(var(--so-text-display-size) * 1.5));
		line-height: 0.98;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	.sentence__foot,
	.sentence__who {
		display: grid;
		gap: var(--so-space-md);
	}
	.sentence__foot {
		z-index: 1;
	}
	.sentence__who {
		gap: var(--so-space-2xs);
	}
	.sentence__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.sentence__lead {
		max-width: 27em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.sentence__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}

	/* Object: cut out, it overlaps the foot of the sentence on a phone and the ends of its lines on a wide screen. */
	.sentence__figure {
		--sentence-scale: 1;
	}
	.sentence__figure:where(.sentence--layout-object .sentence__figure) {
		justify-self: center;
		width: calc(60cqi * var(--sentence-scale));
		margin-block: -4cqi 0;
	}
	:where(.sentence__figure) :global(.sentence__picture) {
		display: block;
		width: 100%;
		height: auto;
	}

	/* Lying: they are flat across the page at every width. */
	.sentence__heading:where(.sentence--layout-lying *) {
		font-size: clamp(var(--so-text-h2-size), 12.8cqi, calc(var(--so-text-display-size) * 1.76));
		line-height: 1;
		text-align: center;
	}
	/* Keep one heading box, even with the picture running between the two lines. A cleared line
	   lets the picture follow the remaining words, without an empty track above or below it. */
	.sentence__heading:where(.sentence--layout-lying.sentence--pictured *):where(:has(.sentence__before + .sentence__after)) {
		grid-area: 1 / 1 / 4 / 2;
		grid-template-rows: subgrid;
	}
	.sentence__after:where(.sentence--layout-lying.sentence--pictured .sentence__before + *) {
		grid-row: 3;
	}
	:is(.sentence__before, .sentence__after):where(.sentence--layout-lying *) {
		z-index: 1;
	}
	.sentence__figure:where(.sentence--layout-lying .sentence__heading:has(.sentence__before + .sentence__after) + *) {
		grid-area: 2 / 1;
	}
	.sentence__figure:where(.sentence--layout-lying .sentence__figure) {
		container-type: size;
		position: relative;
		height: calc(54cqi * var(--sentence-scale));
		margin-block: 2cqi;
		margin-inline: calc(-1 * var(--so-container-gutter));
	}
	:where(.sentence--layout-lying) :global(.sentence__picture) {
		position: absolute;
		inset-block-start: 50%;
		inset-inline: 0;
		max-width: none;
		object-fit: contain;
		translate: 0 -50%;
	}
	@container opening (max-width: 767.98px) {
		:where(.sentence--layout-lying) :global(.sentence__picture) {
			width: 100cqw;
			height: 100cqh;
		}
		.sentence__foot:where(.sentence--layout-lying *),
		.sentence__who:where(.sentence--layout-lying *) {
			justify-items: center;
			text-align: center;
		}
		.sentence__actions:where(.sentence--layout-lying *) {
			justify-content: center;
		}
	}
	@container opening (min-width: 768px) {
		.sentence__inner:where(.sentence--layout-object.sentence--pictured .sentence__inner) {
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: center;
			align-content: center;
		}
		.sentence__heading:where(.sentence--layout-object .sentence__heading) {
			grid-area: 1 / 1;
			align-self: end;
			font-size: clamp(var(--so-text-h1-size), 8.8cqi, calc(var(--so-text-display-size) * 1.4));
		}
		.sentence__figure:where(.sentence--layout-object .sentence__figure) {
			grid-area: 1 / 2 / 3 / 3;
			width: calc(min(34cqi, 34rem) * var(--sentence-scale));
			margin-block: 0;
		}
		.sentence__foot:where(.sentence--layout-object .sentence__foot) {
			grid-area: 2 / 1;
			align-self: start;
			padding-block-start: var(--so-space-sm);
		}
		:is(.sentence__inner, .sentence__lines):where(.sentence--layout-lying *) {
			row-gap: 0;
		}
		.sentence__figure:where(.sentence--layout-lying .sentence__figure) {
			height: calc(min(31cqi, 30rem) * var(--sentence-scale));
			margin: 0;
		}
		:where(.sentence--layout-lying) :global(.sentence__picture) {
			width: 100cqw;
			height: 112cqh;
		}
		.sentence__foot:where(.sentence--layout-lying *) {
			align-items: end;
			padding-block-start: var(--so-space-sm);
		}
		.sentence__foot:where(.sentence--layout-lying *):where(:has(.sentence__who + .sentence__actions)) {
			grid-template-columns: minmax(0, 1fr) fit-content(54%);
		}
		.sentence__heading:where(.sentence--layout-lying *) {
			font-size: clamp(var(--so-text-h1-size), 7.2cqi, calc(var(--so-text-display-size) * 1.76));
		}
	}
</style>
