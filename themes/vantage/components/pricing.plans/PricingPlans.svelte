<script>
	/**
	 * Vantage's plans: offers as rows of a directory, not tall cards. Each plan's name, badge and description sit on a
	 * continuous mist column; its price sits in an ink disc on the edge between that column and the page, the word before
	 * it and the period it covers small above and below; what it includes and its action follow on the page's ground. The
	 * recommended plan (the one with a badge) takes an action-blue disc, a rule down its column and the primary button.
	 *
	 * A price too long for the disc ("Quote on request") is set in figures under the plan's name instead, and the
	 * disc's space closes. On a phone the name is a band of mist, the disc on its lower edge at the end.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		carryTitle = false,
		heading = 'Book printing',
		headingLevel = 'h2',
		lead = 'For a plain 120-page paperback, A5, on cream paper. Colour, cloth and special papers are quoted.',
		plans,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** Each plan's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** How a price fits the disc: by its length in characters, three sizes, or none (it is set as text instead). */
	const fit = (price) => {
		const length = Array.from(String(price ?? '').trim()).length;
		return length <= 4 ? 'short' : length <= 6 ? 'medium' : length <= 8 ? 'long' : 'text';
	};

	// Only a local enquiry link receives a suggested subject. Keep the destination’s fragment.
	function enquiry(link, title) {
		if (!carryTitle || !has(title) || !link?.href?.startsWith('/') || link.href.startsWith('//')) return link;
		const [path, hash] = link.href.split('#');
		const separator = path.includes('?') ? '&' : '?';
		return { ...link, href: path + separator + 'enquiry=' + encodeURIComponent(title) + (hash ? '#' + hash : '') };
	}
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['pricing', 'so-section', `pricing--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['pricing__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['pricing__intro', so_o?.intro]}>
				{#if has(eyebrow) || has(heading)}
					<div class="pricing__intro-title">
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="pricing__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pricing__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pricing__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(plans)}
			<ul class={['pricing__plans', so_o?.grid]}>
				{#each plans as plan (plan.id)}
					{@const featured = has(plan.badge)}
					{@const size = has(plan.price) ? fit(plan.price) : 'none'}
					<li class={['pricing__plan', featured && 'pricing__plan--featured', size !== 'text' && size !== 'none' && 'pricing__plan--disc', so_o?.plan, so_oi?.[plan.id]?.plan]}>
						<div class="pricing__name">
							<svelte:element this={itemHeading} data-so-text={so_text?.('plans.name', plan.id)} class="pricing__title">{plan.name}</svelte:element>
							{#if featured}<p data-so-text={so_text?.('plans.badge', plan.id)} class="pricing__badge">{plan.badge}</p>{/if}
							{#if has(plan.description)}<p data-so-text={so_text?.('plans.description', plan.id)} class="pricing__description">{@render prose(plan.description)}</p>{/if}
							{#if size !== 'none'}
								<p class={['pricing__price-row', `pricing__price-row--${size}`]}>
									{#if has(plan.pricePrefix)}<span data-so-text={so_text?.('plans.pricePrefix', plan.id)} class="pricing__prefix">{plan.pricePrefix}</span>{/if}
									<span data-so-text={so_text?.('plans.price', plan.id)} class={['pricing__price', so_o?.price, so_oi?.[plan.id]?.price]}><bdi>{plan.price}</bdi></span>
									{#if has(plan.period)}<span data-so-text={so_text?.('plans.period', plan.id)} class="pricing__period">{plan.period}</span>{/if}
								</p>
							{/if}
						</div>
						{#if has(plan.priceNote) || has(plan.features) || has(plan.actionLabel)}
							<div class="pricing__body">
								{#if has(plan.priceNote) || has(plan.features)}
									<div class="pricing__includes">
										{#if has(plan.priceNote)}<p data-so-text={so_text?.('plans.priceNote', plan.id)} class="pricing__price-note">{plan.priceNote}</p>{/if}
										{#if has(plan.features)}<SoRichText data-so-text={so_text?.('plans.features', plan.id)} value={plan.features} class="pricing__features" />{/if}
									</div>
								{/if}
								{#if has(plan.actionLabel)}
									<SoLink data-so-text={so_text?.('plans.actionLabel', plan.id)} link={enquiry(plan.actionLink, plan.name)} appearance={featured ? 'primary' : 'secondary'} class={['pricing__action', so_o?.action, so_oi?.[plan.id]?.action]}>{plan.actionLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.pricing {
		--pricing-ground: var(--so-color-background);
		--pricing-column: var(--so-color-surface-alt);
		--pricing-disc: calc(var(--so-space-detail-sm, clamp(4.5rem, 3.7rem + 3.4vw, 5.5rem)) * 1.4);
		--pricing-ring: var(--so-space-detail-ring, 6px);
		--pricing-rule: var(--so-color-border);
		--pricing-disc-fill: var(--so-color-disc, var(--so-color-inverse));
		--pricing-disc-text: var(--so-color-on-disc, var(--so-color-on-inverse));
		--pricing-mark: var(--so-color-brand);
		--pricing-mark-text: var(--so-color-on-brand);
		background-color: var(--pricing-ground);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
	}
	.pricing:where(.pricing--tone-muted) { --pricing-ground: var(--so-color-surface-alt); --pricing-column: var(--so-color-background); }
	.pricing:where(.pricing--tone-inverse) {
		--pricing-ground: var(--so-color-inverse);
		--pricing-column: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--pricing-rule: color-mix(in srgb, var(--so-color-on-inverse) 18%, transparent);
		--pricing-disc-fill: var(--so-color-on-inverse);
		--pricing-disc-text: var(--so-color-inverse);
		--pricing-mark: var(--so-color-accent);
		--pricing-mark-text: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.pricing__inner {
		--pricing-split: 4;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The opening: the heading at the start, a sentence beside it at the end of the row. */
	.pricing__intro { display: grid; gap: var(--so-space-md) var(--so-grid-gutter); align-items: end; margin-block-end: var(--so-space-2xl); }
	.pricing__eyebrow { margin: 0 0 var(--so-space-xs); color: var(--so-surface-ink, var(--so-color-brand)); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	.pricing__heading { margin: 0; max-width: 18em; font-family: var(--so-text-h2-family); font-size: var(--so-text-h2-size); font-weight: var(--so-text-h2-weight); line-height: var(--so-text-h2-line-height); letter-spacing: var(--so-text-h2-tracking); text-wrap: balance; }
	.pricing__lead { margin: 0; max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); text-wrap: pretty; }
	@media (min-width: 768px) {
		.pricing__intro { grid-template-columns: repeat(12, minmax(0, 1fr)); }
		.pricing__intro-title { grid-column: span 7; }
		.pricing__lead { grid-column: span 5; }
		:where(.pricing__intro) > .pricing__lead:where(:only-child) { grid-column: 1 / -1; }
	}

	/* The directory: a row per plan, the name's column of mist, the price disc on its edge, what it includes after. */
	.pricing__plans { margin: 0; padding: 0; list-style: none; }
	.pricing__plan { position: relative; display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); min-width: 0; }
	.pricing__name {
		position: relative;
		grid-column: 1 / span var(--pricing-split);
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--so-space-2xs);
		min-height: calc(var(--pricing-disc) + 2 * var(--so-space-lg));
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		background: var(--pricing-column);
	}
	:where(.pricing__plan--disc) > .pricing__name { padding-inline-end: calc(var(--pricing-disc) / 2 + var(--so-space-lg)); }
	:where(.pricing__plan--featured) > .pricing__name { border-inline-start: 3px solid var(--pricing-mark); }
	.pricing__title { margin: 0; font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); font-weight: var(--so-text-h3-weight); line-height: var(--so-text-h3-line-height); letter-spacing: var(--so-text-h3-tracking); text-wrap: balance; }
	.pricing__badge { order: -1; margin: 0; color: var(--so-surface-ink, var(--so-color-brand)); font-size: var(--so-text-eyebrow-size); font-weight: var(--so-text-eyebrow-weight); line-height: var(--so-text-eyebrow-line-height); letter-spacing: var(--so-text-eyebrow-tracking); text-transform: var(--so-text-eyebrow-transform); }
	.pricing__description { margin: var(--so-space-2xs) 0 0; color: var(--so-color-muted); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); text-wrap: pretty; }
	:where(.pricing--tone-inverse) .pricing__description { color: color-mix(in srgb, currentColor 78%, transparent); }

	/* The price: in a disc on the column's edge, the word before it and its period small above and below. */
	.pricing__price-row {
		margin: var(--so-space-xs) 0 0;
		font-family: var(--so-font-figures, var(--so-font-body));
		font-variant-numeric: tabular-nums lining-nums;
	}
	.pricing__price { font-size: var(--so-text-h3-size); font-weight: var(--so-text-turn-weight, 750); line-height: 1.1; }
	.pricing__prefix, .pricing__period { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	:where(.pricing__price-row--text) > :is(.pricing__prefix, .pricing__period) { margin-inline: 0 var(--so-space-2xs); color: var(--so-color-muted); }
	:where(.pricing--tone-inverse .pricing__price-row--text) > :is(.pricing__prefix, .pricing__period) { color: color-mix(in srgb, currentColor 78%, transparent); }
	:where(.pricing__price-row--text) > .pricing__period { margin-inline: var(--so-space-2xs) 0; }
	.pricing__price-row:where(:not(.pricing__price-row--text)) {
		position: absolute;
		z-index: 1;
		inset-block-start: 50%;
		inset-inline-end: calc(var(--pricing-disc) / -2);
		translate: 0 -50%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: var(--pricing-disc);
		aspect-ratio: 1;
		margin: 0;
		padding: calc(var(--pricing-disc) * 0.1);
		border-radius: 50%;
		background: var(--pricing-disc-fill);
		color: var(--pricing-disc-text);
		box-shadow: 0 0 0 var(--pricing-ring) var(--pricing-ground);
		text-align: center;
	}
	.pricing__price-row:where(.pricing__plan--featured *) { --pricing-disc-fill: var(--pricing-mark); --pricing-disc-text: var(--pricing-mark-text); }
	:where(.pricing__price-row:not(.pricing__price-row--text)) > .pricing__price { font-size: calc(var(--pricing-disc) * 0.26); line-height: 1.05; letter-spacing: 0; }
	:where(.pricing__price-row--medium) > .pricing__price { font-size: calc(var(--pricing-disc) * 0.21); }
	:where(.pricing__price-row--long) > .pricing__price { font-size: calc(var(--pricing-disc) * 0.165); }
	:where(.pricing__price-row:not(.pricing__price-row--text)) > :is(.pricing__prefix, .pricing__period) {
		max-width: 100%;
		font-family: var(--so-font-body);
		font-size: max(calc(var(--pricing-disc) * 0.105), calc(var(--so-text-small-size) * 0.86));
		line-height: 1.2;
		overflow-wrap: anywhere;
	}

	/* What the plan includes and its action, on the page's ground. */
	.pricing__body {
		grid-column: calc(var(--pricing-split) + 1) / -1;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md) var(--so-space-xl);
		min-width: 0;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-xl) 0;
		border-block-end: 1px solid var(--pricing-rule);
	}
	:where(.pricing__plan--disc) > .pricing__body { padding-inline-start: calc(var(--pricing-disc) / 2 + var(--so-space-xl)); }
	:where(.pricing__plan:last-child) > .pricing__body { border-block-end-color: transparent; }
	.pricing__includes { display: flex; flex-direction: column; gap: var(--so-space-sm); min-width: 0; max-width: 36em; }
	.pricing__price-note { margin: 0; color: var(--so-color-muted); font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); }
	:where(.pricing--tone-inverse) .pricing__price-note { color: color-mix(in srgb, currentColor 78%, transparent); }
	:global(.pricing__features) { min-width: 0; }
	:global(.pricing__action) { flex: none; }

	@media (min-width: 1024px) {
		/* A long list of inclusions runs in two columns, so the row stays a row. */
		.pricing__includes :global(:where(ul:has(> li:nth-child(5)))) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-xl); }
		.pricing__includes { max-width: none; flex: 1 1 auto; }
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.pricing__inner { --pricing-split: 5; }
		.pricing__body { flex-direction: column; align-items: flex-start; }
	}

	@media (max-width: 767.98px) {
		/* On a phone the name is a band of mist, the disc on its lower edge at the end, what it includes under it. */
		.pricing__plan { grid-template-columns: minmax(0, 1fr); }
		:where(.pricing__plan) + .pricing__plan { margin-block-start: var(--so-space-lg); }
		.pricing__name { grid-column: 1; min-height: 0; padding-block: var(--so-space-md); padding-inline: var(--so-space-md); }
		:where(.pricing__plan--disc) > .pricing__name { min-height: calc(var(--pricing-disc) * 0.8); padding-inline-end: calc(var(--pricing-disc) + var(--so-space-lg)); }
		:where(.pricing__plan--featured) > .pricing__name { border-inline-start: 0; border-block-start: 3px solid var(--pricing-mark); }
		.pricing__price-row:where(:not(.pricing__price-row--text)) { inset-block-start: 100%; inset-inline-end: var(--so-space-md); }
		.pricing__body { grid-column: 1; flex-direction: column; align-items: stretch; padding: var(--so-space-lg) var(--so-space-md) var(--so-space-xl); }
		:where(.pricing__plan--disc) > .pricing__body { padding-block-start: calc(var(--pricing-disc) / 2 + var(--so-space-sm)); padding-inline-start: var(--so-space-md); }
		:global(.pricing__action) { align-self: flex-start; }
	}
</style>
