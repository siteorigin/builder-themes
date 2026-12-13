<script>
	/**
	 * Words from the people who really said them: for an owner with guest-book entries, reviews or letters, used with
	 * permission. The heading hangs in a rail at the start; the quotes sit beside it as hairline-ruled passages, no cards,
	 * in two columns from tablet up. A quote set large takes both columns and the display face. Each is signed with a
	 * name, a role, where it was given and, if there is one, a square portrait.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'In their own words',
		headingLevel = 'h2',
		lead = 'Sample quotes, not from real guests.',
		items,
		showPortraits = true,
		variant_layout = 'rail',
		variant_tone = 'muted',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const quotes = $derived((items ?? []).filter((item) => has(item.quote)));
	const rail = $derived(variant_layout === 'rail' && hasIntro && quotes.length);
</script>

{#if hasIntro || quotes.length || so_editing}
	<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, rail && 'testimonials--rail', variant_layout === 'letters' && 'testimonials--letters', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<div class={['testimonials__wrap', so_o?.wrap]}>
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
				{#if quotes.length > 0}
					<ul class={['testimonials__grid', quotes.length === 1 && 'testimonials__grid--one', so_o?.grid]} role="list">
						{#each items ?? [] as item (item.id)}
							{#if has(item.quote)}
								{@const portrait = showPortraits && has(item.portrait)}
								{@const signature = has(item.name) || has(item.role) || has(item.source)}
								<li
									class={[
										'testimonials__card',
										item.featured && 'testimonials__card--featured',
										item.featured ? so_o?.featuredCard : so_o?.card,
										item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
									]}
								>
									<figure class="testimonials__passage">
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
										{#if portrait || signature}
											<figcaption class={['testimonials__person', so_o?.person, so_oi?.[item.id]?.person]}>
												{#if portrait}
													<div class={['testimonials__frame', so_o?.portraitFrame, so_oi?.[item.id]?.portraitFrame]}>
														<SoImage image={item.portrait} sizes="auto, 80px" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
													</div>
												{/if}
												{#if signature}
													<div class="testimonials__who">
														{#if has(item.name)}<span data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</span>{/if}
														{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class="testimonials__role">{item.role}</span>{/if}
														{#if has(item.source)}
															{#if has(item.sourceLink)}
																<SoLink data-so-text={so_text?.('items.source', item.id)} link={item.sourceLink} appearance="link" class={['testimonials__link', so_o?.source, so_oi?.[item.id]?.source]}>{item.source}</SoLink>
															{:else}
																<span data-so-text={so_text?.('items.source', item.id)} class={['testimonials__source', so_o?.source, so_oi?.[item.id]?.source]}>{item.source}</span>
															{/if}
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
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.testimonials {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
	}
	:where(.testimonials--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--tm-rule: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--tm-hair: var(--so-color-border);
		--tm-accent: var(--so-color-brand);
		--tm-muted: var(--so-color-muted);
		--tm-ground: var(--so-color-surface-alt);
	}
	:where(.testimonials--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--tm-rule: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--tm-hair: color-mix(in srgb, var(--so-color-text) 24%, transparent);
		--tm-accent: var(--so-color-brand);
		--tm-muted: var(--so-color-muted);
		--tm-ground: var(--so-color-background);
	}
	:where(.testimonials--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tm-rule: color-mix(in srgb, var(--so-color-on-inverse) 55%, transparent);
		--tm-hair: color-mix(in srgb, var(--so-color-on-inverse) 26%, transparent);
		--tm-accent: var(--so-color-accent);
		--tm-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		--tm-ground: color-mix(in srgb, var(--so-color-on-inverse) 9%, var(--so-color-inverse));
	}

	.testimonials__wrap {
		container-type: inline-size;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.testimonials--letters) .testimonials__wrap {
		max-width: var(--so-container-reading);
	}
	.testimonials__inner {
		--tm-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
	}
	.testimonials__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--tm-rule);
	}
	.testimonials__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--tm-accent);
	}
	.testimonials__heading {
		max-width: 14em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.testimonials__lead {
		max-width: 26em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--tm-muted);
	}

	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-2xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.testimonials__card {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block: var(--so-space-lg) var(--so-space-xl);
		border-block-start: 1px solid var(--tm-hair);
	}
	.testimonials__passage {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: inherit;
		justify-content: space-between;
		margin: 0;
	}
	.testimonials__blockquote {
		margin: 0;
	}
	.testimonials__quote {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		overflow-wrap: anywhere;
		white-space: pre-line;
	}
	/* The large quote: the display face, between the card heading's size and the section heading's, across both columns. */
	:where(.testimonials__card--featured) .testimonials__quote {
		max-width: 26em;
		font-family: var(--so-text-h3-family);
		font-size: calc((var(--so-text-h3-size) + var(--so-text-h2-size)) / 2);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: pretty;
	}
	:where(.testimonials__card--featured) {
		border-block-start-color: var(--tm-rule);
	}

	.testimonials__person {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
	}
	.testimonials__frame {
		flex: none;
		width: 3.5rem;
		max-width: 34%;
		overflow: clip;
		border-radius: var(--so-radius-sm);
	}
	:where(.testimonials__frame) :global(.testimonials__portrait) {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		height: auto;
		object-fit: cover;
	}
	.testimonials__who {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	.testimonials__name {
		font-style: normal;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.testimonials__role,
	.testimonials__source {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--tm-muted);
	}

	:where(.testimonials__who) :global(.testimonials__link) {
		display: flex;
		align-items: center;
		min-block-size: 44px;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	@container (min-width: 38rem) {
		.testimonials__grid:where(:not(.testimonials__grid--one, .testimonials--letters *)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.testimonials__card--featured) {
			grid-column: 1 / -1;
		}
	}
	/* The heading rail at the start, the quotes beside it on the site grid. */
	@container (min-width: 58rem) {
		:where(.testimonials--rail) .testimonials__inner {
			--tm-columns: max(2, var(--so-grid-columns));
			--tm-rail: round(max(1, min(var(--tm-columns) - 1, var(--tm-columns) * var(--tm-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--tm-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.testimonials--rail) .testimonials__intro {
			grid-column: 1 / span var(--tm-rail);
			padding-inline-end: var(--so-space-lg);
		}
		:where(.testimonials--rail) .testimonials__grid {
			grid-column: calc(var(--tm-rail) + 1) / -1;
		}
	}
</style>
