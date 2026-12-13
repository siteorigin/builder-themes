<script>
	/**
	 * Words from clients, set calmly: each a quote in the display face, with who said it and where it came from as
	 * separate lines (a name, a role, the source, the date, and a link to the original when there is one) and an
	 * optional portrait. A quote set large is a featured card spanning the row. There is no default proof: with no
	 * quotes the section renders nothing at all, heading included, and an entry with no words is skipped.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'In their own words',
		headingLevel = 'h2',
		lead = '',
		items,
		showPortraits = true,
		variant_tone = 'muted',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasQuote = $derived(items?.some((item) => has(item.quote)));
</script>

{#if hasQuote || so_editing || (headingLevel === 'h1' && has(heading))}
	<section
		class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, `testimonials--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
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
			{#if hasQuote || so_editing}
				<ul class={['testimonials__grid', so_o?.grid]}>
					{#each items ?? [] as item (item.id)}
						{#if has(item.quote) || so_editing}
							<li
								class={[
									'testimonials__card',
									item.featured && 'testimonials__card--featured',
									item.featured ? so_o?.featuredCard : so_o?.card,
									item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
								]}
							>
								<figure class={['testimonials__figure', so_o?.quoteBody]}>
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
									{#if has(item.name) || has(item.role) || has(item.source) || has(item.date) || (showPortraits && has(item.portrait))}
										<figcaption class={['testimonials__caption', so_o?.caption, so_oi?.[item.id]?.caption]}>
											{#if showPortraits && has(item.portrait)}<SoImage image={item.portrait} sizes="auto, 96px" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />{/if}
											<span class="testimonials__who">
												{#if has(item.name)}<span data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</span>{/if}
												{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class={['testimonials__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</span>{/if}
												{#if has(item.source) || has(item.date)}
													<span class="testimonials__provenance">
														{#if has(item.source)}
															<SoLink
																data-so-text={so_text?.('items.source', item.id)}
																link={item.sourceLink}
																appearance="link"
																class={['testimonials__source', so_o?.source, so_oi?.[item.id]?.source]}
															>{item.source}</SoLink>
														{/if}
														{#if has(item.date)}<span data-so-text={so_text?.('items.date', item.id)} class={['testimonials__date', so_o?.date, so_oi?.[item.id]?.date]}>{item.date}</span>{/if}
													</span>
												{/if}
											</span>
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
	.testimonials {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.testimonials:where(.testimonials--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.testimonials:where(.testimonials--tone-inverse) {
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
		max-width: var(--so-container-reading);
	}
	.testimonials__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.testimonials--tone-inverse) .testimonials__eyebrow {
		color: var(--so-color-accent);
	}
	.testimonials__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.testimonials__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.testimonials--tone-inverse) .testimonials__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* A row shares the available width. The last pair fill it, even after a featured quote.
	   Four equal cards make two pairs. A single quotation keeps the site's reading width. */
	.testimonials__grid {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-lg);
	}
	.testimonials__grid:where(:has(> :only-child)) {
		max-width: var(--so-container-reading);
	}
	.testimonials__card {
		flex: 1 1 max(min(100%, 18rem), 26%);
	}
	:where(.testimonials__grid:has(> :nth-child(4):last-child):not(:has(> .testimonials__card--featured))) .testimonials__card {
		flex-basis: max(min(100%, 18rem), 38%);
	}
	.testimonials__card:where(.testimonials__card--featured, .testimonials--layout-list *, .testimonials--layout-beside *) {
		flex-basis: 100%;
	}

	/* A card is a quiet framed surface: the quote first, who said it below. */
	.testimonials__card {
		display: flex;
		min-width: 0;
		padding: var(--so-space-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
	}
	:where(.testimonials--tone-default) .testimonials__card {
		background: var(--so-color-surface-alt);
		border-color: transparent;
	}
	:where(.testimonials--tone-inverse) .testimonials__card {
		background: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		color: var(--so-color-on-inverse);
		border-color: transparent;
	}
	.testimonials__figure {
		display: flex;
		flex: 1;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--so-space-lg);
		margin: 0;
		min-width: 0;
	}
	.testimonials__blockquote {
		margin: 0;
		padding: 0;
		border: 0;
	}
	.testimonials__quote {
		--quote-size: 110;
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 0.8);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.5;
		letter-spacing: var(--so-text-h3-tracking);
		white-space: pre-line;
		text-wrap: pretty;
		max-width: 27em;
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		font-size: calc(var(--so-text-h3-size) * var(--quote-size) / 100);
		line-height: 1.4;
	}

	/* Who said it: a name, then a quieter line for the role and a quieter one for the source and date. */
	.testimonials__caption {
		display: flex;
		flex-wrap: wrap;
		min-width: 0;
		align-items: start;
		gap: var(--so-space-md);
	}
	:where(.testimonials__caption) :global(.testimonials__portrait) {
		flex: none;
		width: 3.5rem;
		max-width: min(100%, 9rem);
		height: auto;
		min-height: 0;
		aspect-ratio: 1;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	.testimonials__who {
		display: flex;
		flex: 1 1 min(100%, 8rem);
		flex-direction: column;
		min-width: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.testimonials__who:where(:empty) {
		display: none;
	}
	.testimonials__name {
		font-weight: var(--so-text-eyebrow-weight);
	}
	.testimonials__role,
	.testimonials__provenance {
		color: var(--so-color-muted);
	}
	:where(.testimonials--tone-inverse) :is(.testimonials__role, .testimonials__provenance) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.testimonials__provenance {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-sm);
	}
	.testimonials__provenance :global(:is(a, button):where(.testimonials__source)) {
		display: inline-block;
		align-content: center;
		min-height: max(44px, 2.75rem);
		min-width: min(100%, 44px);
		max-width: 100%;
		padding-block: var(--so-space-xs);
	}

	/* Both open layouts separate the quotes with a hairline. */
	:where(.testimonials--layout-list) .testimonials__grid {
		max-width: var(--so-container-reading);
	}
	:where(.testimonials--layout-list, .testimonials--layout-beside) .testimonials__grid {
		gap: 0;
	}
	:where(.testimonials--layout-list, .testimonials--layout-beside) .testimonials__card {
		padding: var(--so-space-lg) 0;
		background: none;
		border: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 18%, transparent);
		border-radius: 0;
	}
	:where(.testimonials--layout-list, .testimonials--layout-beside) .testimonials__card:where(:last-child) {
		border-block-end: 1px solid color-mix(in srgb, currentColor 18%, transparent);
	}
	/* The attribution follows the words when the two no longer fit side by side. */
	:where(.testimonials--layout-beside) .testimonials__figure {
		flex-flow: row wrap;
		align-items: start;
	}
	:where(.testimonials--layout-beside) .testimonials__blockquote {
		flex: 3 1 min(100%, 24rem);
		min-width: 0;
	}
	:where(.testimonials--layout-beside) .testimonials__caption {
		flex: 1 1 min(100%, 14rem);
	}
	:where(.testimonials--layout-beside .testimonials__card:not(.testimonials__card--featured)) .testimonials__quote {
		font-size: var(--so-text-h3-size);
	}
	.testimonials:where(.testimonials--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.testimonials--tone-opening) .testimonials__card {
		color: inherit;
		background: transparent;
		border-color: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.testimonials--tone-opening) .testimonials__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.testimonials--tone-opening) :is(.testimonials__lead, .testimonials__role, .testimonials__provenance) {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	@media print {
		.testimonials__card {
			break-inside: avoid;
		}
	}
</style>
