<script>
	/**
	 * Testimonials: a plain quote set on the ruled rail. Each quote hangs from an ink rule with its provenance beneath:
	 * a name, a role, where and when it was said, and a small portrait if there is one. No stars, no ornaments; a quote
	 * set large spans the row, and a single quote reads as the large one.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Client feedback',
		headingLevel = 'h2',
		lead = 'Use your clients’ own words here, with their permission.',
		items = [],
		quotationMarks = true,
		variant_layout = 'default',
		so_editing = false,
		variant_tone = 'muted',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const count = $derived(items.filter(item => so_editing || has(item.quote)).length);
	const needsMarks = (quote) => quotationMarks && !/^\s*["'“‘«‹「『„]/.test(quote);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

{#if count || so_editing}
<section class={['testimonials', 'so-section', `testimonials--layout-${variant_layout}`, `testimonials--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['testimonials__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['testimonials__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['testimonials__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['testimonials__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<ul class={['testimonials__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if so_editing || has(item.quote)}
						{@const large = item.featured || count === 1}
						<li
							class={[
								'testimonials__card',
								large && 'testimonials__card--featured',
								large && item.quote?.length > 240 && 'testimonials__card--long',
								item.featured ? so_o?.featuredCard : so_o?.card,
								item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
							]}
						>
							<figure class="testimonials__entry">
								<blockquote class="testimonials__blockquote">
									<p
										data-so-text={so_text?.('items.quote', item.id)}
										class={[
											'testimonials__quote',
											needsMarks(item.quote) && 'testimonials__quote--marked',
											item.featured ? so_o?.featuredQuote : so_o?.quote,
											item.featured ? so_oi?.[item.id]?.featuredQuote : so_oi?.[item.id]?.quote
										]}
									>{item.quote}</p>
								</blockquote>
								{#if has(item.portrait) || has(item.name) || has(item.role) || has(item.source)}
									<figcaption class={['testimonials__who', so_o?.attribution, so_oi?.[item.id]?.attribution]}>
										{#if has(item.portrait)}
											<div class={['testimonials__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
												<SoImage image={item.portrait} sizes="auto, 64px" fallbackAlt="" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
											</div>
										{/if}
										{#if has(item.name) || has(item.role) || has(item.source)}
											<div class="testimonials__person">
												{#if has(item.name)}<span data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</span>{/if}
												{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class={['testimonials__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</span>{/if}
												{#if has(item.source)}
													<span class={['testimonials__source', so_o?.source, so_oi?.[item.id]?.source]}>
														{#if has(item.sourceLink)}
															<SoLink link={item.sourceLink} data-so-text={so_text?.('items.source', item.id)} appearance="plain" class="testimonials__link">{item.source}</SoLink>
														{:else}
															<span data-so-text={so_text?.('items.source', item.id)}>{item.source}</span>
														{/if}
													</span>
												{/if}
											</div>
										{/if}
									</figcaption>
								{/if}
							</figure>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	/* Each tone option paints its ground, from the core tokens and at no specificity, so a placement's own colours win. */
	:where(.testimonials--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.testimonials--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.testimonials--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.testimonials {
		--testimonials-quiet: var(--so-color-muted);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.testimonials:where(.testimonials--tone-inverse) {
		--testimonials-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* The Container's split: how many of twelve columns the heading rail takes beside the quotes, from desktop up. */
	.testimonials__inner {
		--testimonials-split: 4;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.testimonials__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.testimonials__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.testimonials--tone-inverse) .testimonials__eyebrow {
		/* On a dark ground the words take the ground's own ink. */
		color: inherit;
	}
	.testimonials__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.testimonials__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--testimonials-quiet);
	}

	/* The quotes: each a plain set of words under its own ink rule. */
	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-xl);
		row-gap: var(--so-space-xl);
		min-width: 0;
	}
	.testimonials__card {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.testimonials__entry {
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		gap: inherit;
		margin: 0;
	}
	.testimonials__blockquote {
		margin: 0;
		min-width: 0;
		quotes: auto;
	}
	.testimonials__quote {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		text-wrap: pretty;
		white-space: pre-line;
	}
	.testimonials__quote:where(.testimonials__quote--marked)::before {
		content: open-quote;
	}
	.testimonials__quote:where(.testimonials__quote--marked)::after {
		content: close-quote;
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		max-width: 24em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.testimonials__who {
		display: flex;
		margin-block-start: auto;
		min-width: 0;
		align-items: center;
		gap: var(--so-space-md);
	}
	.testimonials__frame {
		flex: none;
		width: 3.5rem;
		max-width: 35%;
		aspect-ratio: 4 / 5;
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	:where(.testimonials__frame) :global(.testimonials__portrait) {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 24%;
	}
	.testimonials__person {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.testimonials__name {
		font-weight: var(--so-text-h3-weight);
	}
	.testimonials__role,
	.testimonials__source {
		color: var(--testimonials-quiet);
	}
	.testimonials__source {
		font-variant-numeric: tabular-nums;
	}
	:where(.testimonials__source) :global(.testimonials__link) {
		display: block;
		width: fit-content;
		max-width: 100%;
		min-width: min(44px, 100%);
		min-height: 44px;
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block-end: min(0px, (1lh - 44px) / 2);
		color: inherit;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 60%, transparent);
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.testimonials__source) :global(.testimonials__link:where(:hover)) {
			text-decoration-color: currentColor;
		}
	}

	@media (min-width: 768px) {
		.testimonials__grid {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, max(17rem, 45%)), 1fr));
		}
		:where(.testimonials--layout-rows) .testimonials__grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.testimonials__card:where(.testimonials__card--featured) {
			grid-column: 1 / -1;
		}
		:where(.testimonials__card--featured:not(.testimonials__card--long)) .testimonials__quote {
			font-size: clamp(var(--so-text-h3-size), 6cqi, var(--so-text-h2-size));
			line-height: var(--so-text-h2-line-height);
			letter-spacing: var(--so-text-h2-tracking);
		}
	}

	/* The source beside the words makes the long, unbroken accounts easy to scan. */
	@container (min-width: 38rem) {
		:where(.testimonials--layout-rows) .testimonials__entry:where(:has(.testimonials__who)) {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
			align-items: start;
		}
		:where(.testimonials--layout-rows) .testimonials__who {
			flex-direction: column;
			align-items: start;
			margin-block-start: 0;
		}
		:where(.testimonials--layout-rows) .testimonials__person {
			max-width: 100%;
		}
	}

	@media (min-width: 1024px) {
		.testimonials__inner {
			flex-direction: row;
			align-items: flex-start;
			column-gap: var(--so-space-2xl);
		}
		.testimonials__intro {
			flex: var(--testimonials-split) 1 0;
		}
		.testimonials__grid {
			flex: calc(12 - var(--testimonials-split)) 1 0;
		}
	}
</style>
