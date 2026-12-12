<script>
	/**
	 * Everything somebody has to keep track of, one thing after another across the whole screen in a quiet tone, and
	 * then the sentence that gathers it, in the bright one. Type alone: there is no picture, and nothing stands beside
	 * anything else until the last line, where the supporting text and the actions share the foot. The things are a
	 * list, read out as one. With none given, the sentence stands by itself.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Private wealth management',
		items,
		heading = 'One office for all of it.',
		headingLevel = 'h1',
		lead = 'One principal looks after your investments, pensions and family plans together.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'inverse',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
</script>

<section class={['whole', 'so-section', `whole--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['whole__inner', so_o?.container]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['whole__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(items)}
			<ul role="list" class={['whole__things', so_o?.list]}>
				{#each items as item (item.id)}<li class="whole__thing"><span data-so-text={so_text?.('items.text', item.id)}>{item.text}</span>{' '}</li>{/each}
			</ul>
		{/if}
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['whole__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if has(lead) || hasActions}
			<div class={['whole__foot', so_o?.foot]}>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['whole__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasActions}
					<div class={['whole__actions', so_o?.actions]}>
						{#if has(primaryLabel)}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['whole__action', so_o?.action]}>{primaryLabel}</SoLink>{/if}
						{#if has(secondaryLabel)}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['whole__more', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.whole {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		overflow-wrap: anywhere;
	}
	/* Two tones of one colour: the things, and the sentence that gathers them. */
	:where(.whole) {
		--whole-bright: var(--so-color-brand);
		--whole-quiet: color-mix(in srgb, var(--so-color-brand) 68%, var(--so-color-background));
	}
	:where(.whole--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.whole--tone-inverse) {
		--whole-bright: var(--so-color-accent);
		--whole-quiet: color-mix(in srgb, var(--so-color-accent) 62%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.whole__inner {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.whole__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.whole__things {
		margin: 0;
		padding: 0;
		color: var(--whole-quiet);
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-h2-size) * 1.02);
		font-weight: var(--so-text-display-weight);
		line-height: 1.16;
		letter-spacing: var(--so-text-display-tracking);
		list-style: none;
	}
	.whole__thing {
		display: inline;
	}
	.whole__heading {
		color: var(--whole-bright);
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 1.28);
		font-weight: var(--so-text-display-weight);
		line-height: 0.98;
		letter-spacing: var(--so-text-display-tracking);
	}
	.whole__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md) var(--so-space-xl);
	}
	.whole__lead {
		max-width: 28em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.whole__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-lg);
	}
	@media (max-width: 559.98px) {
		:where(.whole__actions) :global(.whole__action) {
			width: 100%;
		}
		.whole__actions {
			flex: 1 1 100%;
		}
	}
	@media (min-width: 768px) {
		.whole {
			min-height: min(76svh, 43rem);
		}
		.whole__things {
			font-size: calc(var(--so-text-display-size) * 0.86);
			line-height: 1.1;
		}
		.whole__heading {
			/* Measured on the column, so a short sentence runs its width in one line on every screen. */
			font-size: min(calc(var(--so-text-display-size) * 2.3), 10.9cqi);
			padding-block-end: 0.08em;
		}
	}
</style>
