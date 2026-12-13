<script>
	/**
	 * A quote takes the place of a picture, its credit the label beneath or beside it.
	 * The samples leave the words and attribution to the owner.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Kind words',
		headingLevel = 'h2',
		lead = 'Replace these samples with your clients’ own words, with their permission.',
		items,
		showPortraits = true,
		variant_tone = 'default',
		variant_layout = 'grid',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const present = (item) => so_editing || has(item.quote);
	const written = $derived((items ?? []).filter(present));
	const portrait = (item) => showPortraits && has(item.portrait);
	const credited = (item) => portrait(item) || has(item.name) || has(item.role) || has(item.source);
	// Between full-width quotations, set as many threes as will fit without leaving a lone card.
	// Four at the end make two pairs. A tablet sets pairs, giving a final odd quote the line.
	const groups = $derived.by(() => {
		const result = new Map();
		let at = 0;
		while (at < written.length) {
			const start = at;
			while (at < written.length && !written[at].featured) at++;
			const n = at - start;
			const pairs = n === 1 ? 0 : n % 3 === 1 ? 4 : n % 3;
			for (let i = start; i < at; i++) {
				result.set(written[i].id, { single: n === 1, pair: i >= at - pairs, odd: n % 2 === 1 && i === at - 1 });
			}
			at++;
		}
		return result;
	});
</script>

{#if so_editing || has(eyebrow) || has(heading) || has(lead) || has(written)}
	<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, `testimonials--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<div class={['testimonials__inner', so_o?.container]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['testimonials__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['testimonials__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['testimonials__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if has(written)}
				<ul role="list" class={['testimonials__grid', so_o?.grid]}>
					{#each items as item (item.id)}
						{#if present(item)}
							<li
								class={[
									'testimonials__card',
									item.featured && 'testimonials__card--featured',
									(item.featured || variant_layout === 'rows' || groups.get(item.id)?.single) && 'testimonials__card--full',
									groups.get(item.id)?.odd && 'testimonials__card--odd',
									groups.get(item.id)?.pair && 'testimonials__card--half',
									item.featured ? so_o?.featuredCard : so_o?.card,
									item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
								]}
							>
								<blockquote class="testimonials__blockquote">
									<p
										data-so-text={so_text?.('items.quote', item.id)}
										class={[
											'testimonials__quote',
											item.featured ? so_o?.featuredQuote : so_o?.quote,
											item.featured ? so_oi?.[item.id]?.featuredQuote : so_oi?.[item.id]?.quote
										]}
									>{item.quote}</p>
								</blockquote>
								{#if credited(item)}
									<div class="testimonials__credit">
										{#if portrait(item)}
											<SoImage image={item.portrait} sizes="auto, 3rem" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
										{/if}
										{#if has(item.name) || has(item.role) || has(item.source)}
											<div class="testimonials__details">
												{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</p>{/if}
												{#if has(item.role)}<p data-so-text={so_text?.('items.role', item.id)} class={['testimonials__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</p>{/if}
												{#if has(item.source)}
													<SoLink data-so-text={so_text?.('items.source', item.id)} link={item.sourceLink} appearance="plain" class={['testimonials__source', so_o?.source, so_oi?.[item.id]?.source]}>{item.source}</SoLink>
												{/if}
											</div>
										{/if}
									</div>
								{/if}
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{/if}

<style>
	.testimonials {
		/* Its small pictures are never mounted, whatever the look does with photographs. */
		--so-space-mount: 0px;
		--so-color-mount: transparent;
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--testimonials-quiet: var(--so-color-muted);
		--testimonials-rule: var(--so-color-text);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.testimonials:where(.testimonials--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.testimonials:where(.testimonials--tone-inverse) {
		--testimonials-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--testimonials-rule: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.testimonials__inner {
		container: quotations / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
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
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--testimonials-quiet);
	}
	.testimonials__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.testimonials__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--testimonials-quiet);
	}

	.testimonials__grid {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
	}
	/* A quote is plain words with who said it beneath, hanging from a rule: no card, no marks, no stars. */
	.testimonials__card {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--testimonials-rule);
		min-width: 0;
	}
	.testimonials__blockquote {
		min-width: 0;
		margin: 0;
	}
	.testimonials__quote {
		text-wrap: pretty;
		max-width: 28em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.testimonials__credit {
		display: flex;
		align-items: start;
		column-gap: inherit;
		min-width: 0;
	}
	.testimonials__details {
		min-width: 0;
	}
	:where(.testimonials__credit) :global(.testimonials__portrait) {
		max-width: 30%;
		flex: none;
		width: 3rem;
		aspect-ratio: 1;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		object-fit: cover;
		object-position: 50% 30%;
	}
	.testimonials__name {
		font-weight: var(--so-text-eyebrow-weight);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.testimonials__role,
	:where(.testimonials__details) :global(.testimonials__source) {
		color: var(--testimonials-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.testimonials__details) :global(.testimonials__source:where(a)) {
		display: inline-block;
		min-width: min(44px, 100%);
		min-height: 44px;
		align-content: center;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.testimonials__details) :global(.testimonials__source:where(a:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	@container quotations (38rem <= width < 56rem) {
		:where(.testimonials--layout-grid) .testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.testimonials__card:where(.testimonials__card--full, .testimonials__card--odd) {
			grid-column: 1 / -1;
		}
	}
	@container quotations (width >= 56rem) {
		:where(.testimonials--layout-grid) .testimonials__grid {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
		:where(.testimonials--layout-grid) .testimonials__card {
			grid-column: span 2;
		}
		:where(.testimonials--layout-grid) .testimonials__card--half {
			grid-column: span 3;
		}
		.testimonials__card--full {
			grid-column: 1 / -1;
		}
		/* The quotation stands in the picture's nine columns, its credit in the three before it. */
		.testimonials__card--full:where(:has(.testimonials__credit)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 3fr);
		}
		:where(.testimonials__card--full) .testimonials__credit {
			grid-area: 1 / 1;
		}
		:where(.testimonials__card--featured) .testimonials__quote {
			max-width: 18em;
			font-family: var(--so-text-display-family);
			font-size: var(--so-text-display-size);
			line-height: var(--so-text-display-line-height);
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
		}
	}
</style>
