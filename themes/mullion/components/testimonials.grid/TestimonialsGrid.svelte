<script>
	/**
	 * Testimonials: plain quotes, each hanging from a rule with who said it beneath (a small square portrait, the name
	 * in medium weight, their role and where it was given in the quiet ink). A quote set large takes two thirds of the
	 * width and two rows, the next two stand beside it, the rest run on three to a row. A quote exists only where the owner
	 * supplies one: the defaults are marked samples with no names, no figures and no praise that claims a real client.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'A heading for this section',
		headingLevel = 'h2',
		lead = 'Sample quotes: replace them with your clients’ own words, used with their permission.',
		items,
		variant_tone = 'muted',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['testimonials__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['testimonials__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="testimonials__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['testimonials__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(items)}
			<ul class={['testimonials__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					<li
						class={[
							'testimonials__card',
							item.featured && 'testimonials__card--featured',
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
						{#if has(item.portrait)}<SoImage image={item.portrait} sizes="auto, 100vw" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />{/if}
						{#if has(item.name)}<p data-so-text={so_text?.('items.name', item.id)} class="testimonials__name">{item.name}</p>{/if}
						{#if has(item.role)}<p data-so-text={so_text?.('items.role', item.id)} class="testimonials__role">{item.role}</p>{/if}
						{#if has(item.source)}<p data-so-text={so_text?.('items.source', item.id)} class="testimonials__source">{item.source}</p>{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.testimonials {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--testimonials-quiet: var(--so-color-muted);
		--testimonials-line: var(--so-color-border);
		--testimonials-rule: var(--so-color-text);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.testimonials:where(.testimonials--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.testimonials:where(.testimonials--tone-inverse) {
		--testimonials-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--testimonials-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--testimonials-rule: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.testimonials__inner {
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
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
	}
	/* A quote is plain words with who said it beneath, hanging from a rule: no card, no marks, no stars. */
	.testimonials__card {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-content: start;
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-lg);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--testimonials-rule);
		min-width: 0;
	}
	.testimonials__blockquote {
		grid-column: 1 / -1;
		margin: 0;
	}
	.testimonials__quote {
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
	:where(.testimonials__card) :global(.testimonials__portrait) {
		grid-row: span 2;
		width: 3rem;
		aspect-ratio: 1;
		border-radius: var(--so-radius-sm);
		object-fit: cover;
	}
	.testimonials__name {
		grid-column: 2;
		font-weight: var(--so-text-eyebrow-weight);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.testimonials__role,
	.testimonials__source {
		grid-column: 2;
		color: var(--testimonials-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* With no portrait the words take the full width. */
	.testimonials__card:where(:not(:has(.testimonials__portrait))) > :where(.testimonials__name, .testimonials__role, .testimonials__source) {
		grid-column: 1 / -1;
	}

	@media (min-width: 768px) {
		.testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.testimonials__card--featured {
			grid-column: 1 / -1;
		}
	}
	/* From desktop a featured quote takes two thirds of the width and the next two stand beside it; the rest run
	   on, three to a row. */
	@media (min-width: 1024px) {
		.testimonials__grid {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			align-items: start;
		}
		.testimonials__card {
			grid-column: span 4;
		}
		.testimonials__card--featured {
			grid-column: 1 / span 8;
			grid-row: 1 / span 2;
		}
		.testimonials__card:where(.testimonials__card--featured + *, .testimonials__card--featured + * + *) {
			grid-column: 9 / span 4;
		}
	}
</style>
