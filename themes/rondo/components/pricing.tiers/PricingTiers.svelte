<script>
	/**
	 * Tiered cake: the packages as the tiers of one flat cake on its stand, each wider than the one above, the smallest on
	 * top. A tier carries its name and its price, so every package can be compared at a glance on any screen, and opens on
	 * what is in it and the way to ask about it. A row of piped icing runs along the top of each.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		heading = 'How much shall we take on?',
		headingLevel = 'h2',
		lead = '',
		tiers = [],
		showStand = true,
		variant_display = 'closed',
		variant_finish = 'piped',
		so_editing = false,
		note = 'Sample fees for one identity project.',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasSummary = (tier) => has(tier.name) || has(tier.price);
	const hasInside = (tier) => has(tier.description) || has(tier.features) || (has(tier.actionLabel) && (has(tier.actionLink) || so_editing === true));
	const rows = $derived(tiers.filter((tier) => hasSummary(tier) || hasInside(tier) || so_editing === true));
	const first = $derived(rows.find((tier) => hasSummary(tier) && hasInside(tier)));
	/** How far down the cake a tier stands: 0 at the top, 1 at the foot. A single tier is the foot. */
	const depth = (i) => (rows.length > 1 ? i / (rows.length - 1) : 1);
</script>

<section class={['tiers', 'so-section', `tiers--tone-${variant_tone}`, `tiers--finish-${variant_finish}`, so_o?.root, className]}
	hidden={!has(heading) && !has(lead) && !has(note) && !rows.length && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['tiers__inner', so_o?.container]}>
		{#if has(heading) || has(lead)}
			<div class={['tiers__intro', so_o?.intro]}>
				{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tiers__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tiers__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(tiers)}
			<div hidden={!rows.length} class={['tiers__cake', so_o?.cake]}>
				{#each tiers as tier (tier.id)}
					{@const i = rows.indexOf(tier)}
					{@const toggle = variant_display !== 'list' && hasInside(tier) && hasSummary(tier)}
					{@const expanded = variant_display === 'all' || (variant_display === 'first' && tier === first)}
					<svelte:element
						this={toggle ? 'details' : 'div'}
						hidden={i < 0}
						open={toggle && expanded ? true : undefined}
						class={['tiers__tier', !toggle && 'tiers__tier--still', `tiers__tier--${tier.colour || 'field'}`, so_o?.tier, so_oi?.[tier.id]?.tier]} style:--tiers-depth={depth(i)}
					>
						{#if hasSummary(tier) || so_editing === true}
							<svelte:element this={toggle ? 'summary' : 'div'} class={['tiers__summary', so_o?.summary, so_oi?.[tier.id]?.summary]}>
								{#if has(tier.name)}<span data-so-text={so_text?.('tiers.name', tier.id)} class={['tiers__name', so_o?.name, so_oi?.[tier.id]?.name]}>{tier.name}</span>{/if}
								{#if has(tier.price)}
									<span class="tiers__cost">
										{#if has(tier.pricePrefix)}<span data-so-text={so_text?.('tiers.pricePrefix', tier.id)} class="tiers__prefix">{tier.pricePrefix}</span>{/if}
										<span data-so-text={so_text?.('tiers.price', tier.id)} class={['tiers__price', so_o?.price, so_oi?.[tier.id]?.price]}>{tier.price}</span>
									</span>
								{/if}
								{#if toggle}<span class="tiers__mark" aria-hidden="true"></span>{/if}
							</svelte:element>
						{/if}
						<div class="tiers__inside" hidden={!hasInside(tier)}>
							{#if has(tier.description)}<p data-so-text={so_text?.('tiers.description', tier.id)} class={['tiers__description', so_o?.description, so_oi?.[tier.id]?.description]}>{tier.description}</p>{/if}
							{#if has(tier.features)}<SoRichText data-so-text={so_text?.('tiers.features', tier.id)} value={tier.features} class="tiers__features" />{/if}
							{#if has(tier.actionLabel)}
								<SoLink data-so-text={so_text?.('tiers.actionLabel', tier.id)} link={tier.actionLink} appearance="primary" class={['tiers__action', so_o?.action, so_oi?.[tier.id]?.action]}>{tier.actionLabel}</SoLink>
							{/if}
						</div>
					</svelte:element>
				{/each}
				{#if showStand}<div class="tiers__stand" aria-hidden="true"></div>{/if}
			</div>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['tiers__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	.tiers {
		overflow-wrap: anywhere;
		--tiers-ground: var(--so-color-background);
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background: var(--tiers-ground);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.tiers:where(.tiers--tone-muted) {
		--tiers-ground: var(--so-color-surface-alt);
	}
	.tiers__inner {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-lg);
		inline-size: 100%;
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
		text-align: center;
	}
	.tiers__intro {
		display: flex;
		flex-direction: column;
		align-items: center;
		row-gap: var(--so-space-xs);
	}
	.tiers__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.tiers__lead {
		max-inline-size: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: balance;
	}

	.tiers__cake {
		--tiers-top: 62;
		--tiers-icing: 100;
		--tiers-scallop: calc(clamp(1.1rem, 2.4vw, 1.75rem) * var(--tiers-icing) / 100);
		--tiers-solid: var(--so-color-field, var(--so-color-brand));
		display: flex;
		flex-direction: column;
		align-items: center;
		inline-size: 100%;
		max-inline-size: 62.5rem;
		margin-inline: auto;
	}
	/* Each tier steps evenly from the top one's width to the whole, under its own row of piped icing. */
	.tiers__tier {
		--tiers-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink: var(--tiers-ink);
		--so-surface-ink-text: var(--tiers-solid);
		--so-surface-ink-hover: color-mix(in srgb, var(--tiers-ink) 88%, var(--tiers-solid));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		--tiers-share: calc(var(--tiers-top) + (100 - var(--tiers-top)) * var(--tiers-depth, 1));
		box-sizing: border-box;
		container-type: inline-size;
		inline-size: calc(var(--tiers-share) * 1%);
		background:
			radial-gradient(circle at 50% 100%, var(--tiers-solid) calc(var(--tiers-scallop) * 0.48), transparent calc(var(--tiers-scallop) * 0.5)) 0 0 / var(--tiers-scallop) calc(var(--tiers-scallop) / 2) round no-repeat,
			linear-gradient(var(--tiers-solid) 0 0) 0 calc(var(--tiers-scallop) / 2 - 1px) / 100% 100% no-repeat;
		color: var(--tiers-ink);
	}
	.tiers__tier:where(.tiers__tier--ink) {
		--tiers-solid: var(--so-color-inverse);
		--tiers-ink: var(--so-color-on-inverse);
	}
	.tiers__tier:where(.tiers__tier--accent) {
		--tiers-solid: var(--so-color-accent);
		--tiers-ink: var(--so-color-inverse);
	}
	:where(.tiers--finish-straight) .tiers__tier {
		background: var(--tiers-solid);
	}
	:where(.tiers--finish-straight) .tiers__tier:where(:not(:first-child)) {
		border-block-start: 1px solid var(--tiers-ground);
	}
	.tiers__summary {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		row-gap: var(--so-space-xs);
		box-sizing: border-box;
		min-block-size: 8.25rem;
		padding-block: calc(var(--tiers-scallop) * 0.5 + var(--so-space-sm)) var(--so-space-md);
		padding-inline: min(var(--so-space-md), 4cqi);
		cursor: pointer;
		list-style: none;
	}
	.tiers__summary::-webkit-details-marker {
		display: none;
	}
	.tiers__name {
		font-family: var(--so-text-h2-family);
		/* A narrow tier's name shrinks before a word of it would break. */
		font-size: min(var(--so-text-h2-size), 14.5cqi);
		line-height: 1.1;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.tiers__cost {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: center;
		column-gap: var(--so-space-xs);
		max-inline-size: 100%;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.tiers__price {
		font-variant-numeric: lining-nums;
	}
	/* A small chevron at the foot of the tier: there is more inside. */
	.tiers__mark {
		inline-size: 0.6rem;
		block-size: 0.6rem;
		border-block-end: var(--so-space-rule, 2px) solid currentColor;
		border-inline-end: var(--so-space-rule, 2px) solid currentColor;
		transform: translateY(-0.15rem) rotate(var(--tiers-turn, 45deg));
	}
	.tiers__mark:where(:global([dir='rtl'] *)) {
		--tiers-turn: -45deg;
	}
	.tiers__mark:where([open] > * > *) {
		transform: translateY(0.15rem) scaleY(-1) rotate(var(--tiers-turn, 45deg));
	}
	.tiers__summary:where(:focus-visible) {
		outline: 3px solid currentColor;
		outline-offset: calc(-1 * var(--so-space-xs));
	}
	@media (hover: hover) {
		.tiers__name:where(summary:hover > *) {
			text-decoration: underline;
			text-decoration-thickness: 0.05em;
			text-underline-offset: 0.16em;
		}
	}
	.tiers__inside {
		display: flex;
		flex-direction: column;
		align-items: center;
		row-gap: var(--so-space-md);
		padding-block: var(--so-space-xs) var(--so-space-lg);
		padding-inline: var(--so-space-md);
		text-align: start;
	}
	.tiers__description {
		max-inline-size: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-align: center;
		text-wrap: balance;
	}
	:where(.tiers__inside) :global(.tiers__features) {
		max-inline-size: min(100%, var(--so-container-reading));
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	/* The stand: a plate a little wider than the cake, its stem and its foot. */
	.tiers__stand {
		inline-size: calc(100% + min(var(--so-container-gutter), 2rem));
		block-size: clamp(3rem, 7vw, 4.75rem);
		background:
			linear-gradient(var(--tiers-solid) 0 0) 50% 0 / 100% 0.5rem no-repeat,
			linear-gradient(var(--tiers-solid) 0 0) 50% 50% / 1.5rem 100% no-repeat,
			linear-gradient(var(--tiers-solid) 0 0) 50% 100% / 34% 0.5rem no-repeat;
		border-block-start: var(--so-space-rule, 2px) solid var(--tiers-ground);
	}
	.tiers__note {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	@media (max-width: 767.98px) {
		.tiers__cake {
			--tiers-narrow: calc(var(--tiers-top) + (100 - var(--tiers-top)) * 0.4);
		}
		.tiers__tier {
			--tiers-share: calc(var(--tiers-narrow) + (100 - var(--tiers-narrow)) * var(--tiers-depth, 1));
		}
		/* Open, a tier takes the cake's whole width, so its list has room to be read. */
		.tiers__tier:where([open]),
		.tiers__tier:where(.tiers__tier--still:has(> .tiers__inside:not([hidden]))) {
			--tiers-share: 100;
		}
	}
	@media (min-width: 768px) {
		.tiers__inside {
			padding-inline: var(--so-space-xl);
		}
	}
	.tiers:where([hidden]),
	.tiers__cake:where([hidden]),
	.tiers__tier:where([hidden]),
	.tiers__inside:where([hidden]) {
		display: none;
	}
	:where(.tiers__tier--still) .tiers__summary {
		cursor: auto;
	}
	.tiers__inside:where(:only-child) {
		padding-block-start: var(--so-space-lg);
	}
	@media print {
		.tiers__tier::details-content {
			display: block;
			content-visibility: visible;
		}
		.tiers__tier {
			break-inside: avoid;
			inline-size: 100%;
		}
		.tiers__mark,
		.tiers__stand {
			display: none;
		}
	}
</style>
