<script>
	/** Advice or quotations. A source stays readable as a credit without a link. */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How to measure a shirt',
		headingLevel = 'h2',
		lead = 'Take all three measurements with the shirt lying flat.',
		items = [],
		variant_tone = 'muted',
		variant_layout = 'grid',
		variant_voice = 'note',
		so_eager = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const entries = $derived(items.filter((item) => has(item.quote)));
	const count = $derived(entries.length);
	const triplet = $derived(count === 3 && entries[0].featured && !entries[1].featured && !entries[2].featured);
	const signature = (item) => has(item.name) || has(item.role) || has(item.portrait) || has(item.source);
</script>

<section
	class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, `testimonials--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['testimonials__inner', so_o?.container]}>
		{#if has(heading) || has(eyebrow) || has(lead)}
			<div class={['testimonials__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p class={['testimonials__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} class={['testimonials__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p class={['testimonials__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
			</div>
		{/if}
		{#if count}
			<ul class={['testimonials__grid', count === 1 && 'testimonials__grid--single', count === 2 && 'testimonials__grid--pair', triplet && 'testimonials__grid--triplet', so_o?.grid]}>
				{#each items as item (item.id)}
					{#if has(item.quote)}
						<li
							class={[
								'testimonials__card',
								item.featured && 'testimonials__card--featured',
								item.featured ? so_o?.featuredCard : so_o?.card,
								item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
							]}
						>
							<svelte:element this={variant_voice === 'quote' ? 'blockquote' : 'div'} class={['testimonials__quote-block', so_o?.quoteBlock, so_oi?.[item.id]?.quoteBlock]}>
								{#if variant_voice === 'quote'}<SoIcon name="quote" class="testimonials__mark" />{/if}
								<p
									data-so-text={so_text?.('items.quote', item.id)}
									class={['testimonials__quote', item.featured ? so_o?.featuredQuote : so_o?.quote, item.featured ? so_oi?.[item.id]?.featuredQuote : so_oi?.[item.id]?.quote]}
								>{item.quote}</p>
							</svelte:element>
							{#if signature(item)}
								<div class={['testimonials__person', so_o?.person, so_oi?.[item.id]?.person]}>
									{#if has(item.portrait)}
										<SoImage image={item.portrait} eager={so_eager} sizes="80px" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
									{/if}
									{#if has(item.name) || has(item.role) || has(item.source)}
										<div class="testimonials__signature">
											{#if has(item.name)}
												<span data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</span>
											{/if}
											{#if has(item.role)}
												<span data-so-text={so_text?.('items.role', item.id)} class={['testimonials__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</span>
											{/if}
											{#if has(item.source)}
												<span class={['testimonials__source', so_o?.source, so_oi?.[item.id]?.source]}>
													{#if has(item.sourceLink)}
														<SoLink appearance="plain" link={item.sourceLink} data-so-text={so_text?.('items.source', item.id)} class="testimonials__link">{item.source}</SoLink>
													{:else}
														<span data-so-text={so_text?.('items.source', item.id)}>{item.source}</span>
													{/if}
												</span>
											{/if}
										</div>
									{/if}
								</div>
							{/if}
							{#if has(item.disclosure)}
								<p data-so-text={so_text?.('items.disclosure', item.id)} class={['testimonials__disclosure', so_o?.disclosure, so_oi?.[item.id]?.disclosure]}>{item.disclosure}</p>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.testimonials {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		color: var(--so-color-text);
		background: var(--so-color-background);
	}
	.testimonials:where(.testimonials--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.testimonials:where(.testimonials--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:global(:where(html:not([data-so-editing]))) .testimonials:where(:not(:has(.testimonials__inner > *))) {
		display: none;
	}
	.testimonials__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: shop-notes / inline-size;
	}
	.testimonials__intro {
		display: grid;
		gap: var(--so-space-xs);
		max-width: 48rem;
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
		color: var(--so-color-muted);
	}
	:where(.testimonials--tone-inverse) .testimonials__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
	}
	.testimonials__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 26%, transparent);
		padding-block: var(--so-space-lg);
	}
	.testimonials__quote-block {
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-md);
	}
	:where(.testimonials__quote-block) :global(.testimonials__mark) {
		width: var(--so-space-lg);
		height: var(--so-space-lg);
		rotate: 180deg;
		color: var(--so-color-brand);
	}
	:where(.testimonials--tone-inverse) :global(.testimonials__mark) {
		color: var(--so-color-accent);
	}
	.testimonials__quote {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 38em;
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: 26em;
		text-wrap: balance;
	}
	.testimonials__person {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
		margin-block-start: auto;
	}
	:where(.testimonials__person) :global(.testimonials__portrait) {
		flex-shrink: 0;
		width: calc(4 * var(--so-text-body-size));
		max-width: 32%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: 50% 32%;
	}
	.testimonials__signature {
		display: grid;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	.testimonials__name {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.testimonials__role, .testimonials__disclosure, .testimonials__source {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	.testimonials__source {
		color: var(--so-color-brand);
	}
	:where(.testimonials--tone-inverse) .testimonials__source {
		color: var(--so-color-on-inverse);
	}
	:where(.testimonials--tone-inverse) .testimonials__role,
	:where(.testimonials--tone-inverse) .testimonials__disclosure {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	:where(.testimonials__source) :global(.testimonials__link) {
		display: inline-block;
		align-content: center;
		min-height: 44px;
		min-width: 44px;
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.testimonials__source) :global(a:where(.testimonials__link:hover)) {
			text-decoration-thickness: 2px;
		}
	}

	@container shop-notes (min-width: 36rem) {
		:where(.testimonials:not(.testimonials--layout-rows)) .testimonials__grid:where(:not(.testimonials__grid--single)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.testimonials--layout-rows) .testimonials__card:where(:has(.testimonials__person)) {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
			align-items: start;
			column-gap: var(--so-space-xl);
		}
		:where(.testimonials--layout-rows) .testimonials__person {
			margin-block-start: 0;
		}
	}
	@container shop-notes (36rem <= width < 54rem) {
		:where(.testimonials--layout-grid .testimonials__grid--triplet) .testimonials__card--featured {
			grid-column: 1 / -1;
		}
	}
	@container shop-notes (min-width: 54rem) {
		:where(.testimonials--layout-grid) .testimonials__grid:where(:not(.testimonials__grid--single, .testimonials__grid--pair)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.testimonials--layout-grid .testimonials__grid:not(.testimonials__grid--single, .testimonials__grid--pair)) .testimonials__card--featured {
			grid-column: span 2;
		}
		/* A lead quote and two short ones fill one rectangle in reading order. */
		:where(.testimonials--layout-grid .testimonials__grid--triplet) .testimonials__card--featured {
			grid-row: span 2;
			justify-content: center;
		}
		:where(.testimonials--layout-grid .testimonials__grid--triplet .testimonials__card--featured) .testimonials__person {
			margin-block-start: 0;
		}
	}
</style>
