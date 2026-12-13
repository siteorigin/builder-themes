<script>
	/**
	 * Handover: two grounds meet down the middle of the page and one picture lies across the join, as a thing passed from
	 * one side to the other. The heading is shared between them as well: it starts on the one and ends on the other. On a
	 * phone the grounds meet behind the picture, one above the other.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Neighbours',
		headingEnd = 'helping neighbours',
		headingLevel = 'h1',
		image = { src: null, alt: '' },
		lead = '',
		actionLabel = '',
		actionLink = null,
		showFacts = true,
		facts,
		variant_tone = 'brand',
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

	const action = $derived(has(actionLabel) && has(actionLink));
	const titled = $derived(has(heading) || has(headingEnd));
	/** A long word sets the whole heading smaller, so it keeps in its half. */
	const long = $derived(/\S{12,}/.test(`${heading ?? ''} ${headingEnd ?? ''}`) || `${heading ?? ''}${headingEnd ?? ''}`.length > 48);
	const pictured = $derived(!!image?.src);
	const rows = $derived((showFacts && Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.value) || so_editing));
	const start = $derived(has(lead) || action);
	const shown = $derived(has(eyebrow) || titled || pictured || start || rows.length > 0 || !!so_editing);
</script>

{#if shown}
<section
	class={['hero', 'handover', 'so-section', `handover--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['handover__inner', so_o?.container]}>
		{#if titled || has(eyebrow)}
			<div class="handover__top">
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['handover__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if titled}
					<svelte:element this={headingLevel} class={['handover__heading', long && 'handover__heading--long', so_o?.heading]}>
						{#if has(heading)}<span data-so-text={so_text?.('heading')} class="handover__from">{heading}</span>{/if}
						{#if has(headingEnd)}<span data-so-text={so_text?.('headingEnd')} class={['handover__to', so_o?.headingEnd]}>{headingEnd}</span>{/if}
					</svelte:element>
				{/if}
			</div>
		{/if}
		{#if pictured}
			<div class="handover__bridge">
				<div class={['handover__figure', so_o?.figure]}>
					<SoImage {image} eager={so_eager} sizes="(min-width: 1280px) 1240px, 100vw" frame={so_px?.media} class={['handover__picture', so_o?.media]} />
				</div>
			</div>
		{/if}
		{#if start || rows.length}
			<div class="handover__foot">
				{#if start}
					<div class={['handover__start', so_o?.startColumn]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['handover__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if action}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="light" class={['handover__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
					</div>
				{/if}
				{#if rows.length}
					<div class={['handover__end', so_o?.endColumn]}>
						<ul role="list" class={['handover__facts', so_o?.facts]}>
							{#each facts as fact (fact.id)}
								{#if rows.includes(fact)}
									<li class={['handover__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
										{#if has(fact.label)}<span data-so-text={so_text?.('facts.label', fact.id)} class={['handover__label', so_o?.factLabel, so_oi?.[fact.id]?.factLabel]}>{fact.label}</span>{/if}
										<span data-so-text={so_text?.('facts.value', fact.id)} class={['handover__value', so_o?.factValue, so_oi?.[fact.id]?.factValue]}>{fact.value}</span>
									</li>
								{/if}
							{/each}
						</ul>
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.handover {
		--handover-first: var(--so-color-brand);
		--handover-first-ink: var(--so-color-on-brand);
		--handover-second: var(--so-color-accent);
		--handover-second-ink: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		align-content: center;
		overflow-wrap: anywhere;
		overflow: clip;
		padding-block: var(--so-space-xl) 0;
		padding-inline: var(--so-container-gutter);
		background: var(--handover-first);
		color: var(--handover-first-ink);
	}
	.handover:where(.handover--tone-inverse) {
		--handover-first: var(--so-color-inverse);
		--handover-first-ink: var(--so-color-on-inverse);
	}
	.handover:where(.handover--tone-muted) {
		--handover-second: var(--so-color-surface-alt);
		--handover-second-ink: var(--so-color-text);
	}
	/* --handover-join-share: how many of twelve columns lie on the first ground. */
	.handover__inner {
		--handover-join-share: 6;
		container-type: inline-size;
		position: relative;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.handover__top {
		position: relative;
	}
	.handover__eyebrow {
		margin-block-end: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.handover__heading {
		font-family: var(--so-text-display-family);
		font-size: min(13.5cqi, 1.35 * var(--so-text-display-size));
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.handover__heading:where(:dir(rtl)) {
		line-height: 1.24;
	}
	.handover__bridge {
		min-width: 0;
		position: relative;
	}
	.handover__bridge:where(:not(:first-child)) {
		margin-block-start: var(--so-space-lg);
	}
	.handover__bridge:where(:last-child),
	.handover__top:where(:last-child) {
		padding-block-end: var(--so-space-xl);
	}
	.handover__figure {
		position: relative;
		z-index: 1;
		width: 100%;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
	}
	:where(.handover__figure) :global(.handover__picture) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 42%;
	}
	.handover__foot {
		position: relative;
		padding-block: var(--so-space-lg) var(--so-space-xl);
		color: var(--handover-second-ink);
	}
	/* The second ground, out to the page's edges. Behind a picture it rises to the middle of it. */
	.handover__bridge::before,
	.handover__foot::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline: -100vw;
		background: var(--handover-second);
	}
	.handover__bridge::before {
		inset-block-start: 50%;
	}
	.handover__start,
	.handover__end {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.handover__end:where(:not(:first-child)) {
		margin-block-start: var(--so-space-lg);
	}
	.handover__top:where(:has(+ .handover__foot)) {
		padding-block-end: var(--so-space-lg);
	}
	.handover__lead {
		max-width: min(100%, 30em);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.handover__facts {
		max-width: 100%;
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-md) var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.handover__fact {
		flex: 1 1 12rem;
		min-width: 0;
	}
	.handover__label {
		display: block;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.handover__value {
		display: block;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	:where(.handover__start) :global(.handover__action:where(:focus-visible)) {
		outline-color: var(--handover-second-ink);
	}

	@media (max-width: 767px) {
		:where(.handover__start) :global(.handover__action) {
			--so-btn-bg: var(--so-color-brand);
			--so-btn-fg: var(--so-color-on-brand);
			--so-btn-bg-hover: var(--so-color-brand-strong);
		}
	}
	@media (min-width: 768px) {
		.handover {
			background: var(--handover-second);
		}
		/* The first ground runs from the page's edge to the join, the section's full height. */
		.handover__inner::before {
			content: '';
			position: absolute;
			inset-block: -100vh;
			inset-inline: -100vw calc(100% * (12 - var(--handover-join-share)) / 12);
			background: var(--handover-first);
		}
		.handover__inner,
		.handover__heading {
			display: grid;
			grid-template-columns: calc(100% * var(--handover-join-share) / 12) minmax(0, 1fr);
		}
		.handover__top,
		.handover__bridge {
			grid-column: 1 / -1;
		}
		.handover__eyebrow {
			max-width: calc(100% * var(--handover-join-share) / 12 - var(--so-space-lg));
		}
		.handover__top:where(:has(+ .handover__foot)) {
			padding-block-end: 0;
		}
		/* The two sides stand on the same columns as the grounds behind them. */
		.handover__foot {
			display: contents;
		}
		.handover__heading {
			align-items: start;
			font-size: min(8cqi, 1.6 * var(--so-text-display-size));
		}
		.handover__heading:where(.handover__heading--long) {
			font-size: min(5.1cqi, var(--so-text-display-size));
		}
		.handover__from {
			min-width: 0;
			padding-inline-end: var(--so-space-lg);
		}
		.handover__to {
			grid-column: 2;
			min-width: 0;
			padding-inline-start: var(--so-space-lg);
			color: var(--handover-second-ink);
		}
		.handover__figure {
			aspect-ratio: 5 / 2;
			min-height: 18rem;
		}
		.handover__bridge::before,
		.handover__foot::before {
			content: none;
		}
		.handover__start {
			grid-column: 1;
			padding-block: var(--so-space-lg) var(--so-space-xl);
			padding-inline-end: var(--so-space-lg);
			color: var(--handover-first-ink);
		}
		:where(.handover__start) :global(.handover__action:where(:focus-visible)) {
			outline-color: var(--handover-first-ink);
		}
		.handover__end {
			grid-column: 2;
			padding-block: var(--so-space-lg) var(--so-space-xl);
			padding-inline-start: var(--so-space-lg);
			color: var(--handover-second-ink);
		}
		.handover__end:where(:not(:first-child)) {
			margin-block-start: 0;
		}
	}
	@media (forced-colors: active) {
		.handover__foot {
			border-block-start: 1px solid CanvasText;
		}
	}
</style>
