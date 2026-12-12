<script>
	/**
	 * Testimonials, as Cruet's guest book: an introduction over one paper panel of notes. The notes are
	 * set at an ordinary reading size (never a pull-quote), each under a short olive tick, and are divided from one
	 * another by dotted hairlines, so the whole reads as one ruled page rather than a row of cards. A note set large
	 * takes two columns and the next size of type. Name, role and where the note was given follow it, with a small
	 * square portrait only when there is one; every optional part collapses when empty.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'Notes from our guest book',
		headingLevel = 'h2',
		lead = 'Sample notes: replace them with your guests’ own words, used with their permission.',
		items,
		variant_tone = 'muted',
		so_text,
		so_editing = false,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** The notes a visitor sees: one is a quote only with words of the guest's own (the editor keeps every one). */
	const shown = $derived((Array.isArray(items) ? items : []).filter((item) => so_editing || has(item?.quote)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<!-- With no quote filled in, a visitor sees no band at all; the editor keeps it to fill in. -->
{#if shown.length || so_editing}
<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['testimonials__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['testimonials__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="testimonials__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['testimonials__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<ul class={['testimonials__grid', so_o?.grid]}>
				{#each items ?? [] as item (item.id)}
					{#if shown.includes(item)}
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
							{#if has(item.portrait) || has(item.name) || has(item.role) || has(item.source)}
								<div class={['testimonials__person', has(item.portrait) && 'testimonials__person--pictured', so_o?.attribution, so_oi?.[item.id]?.attribution]}>
									{#if has(item.portrait)}
										<div class="testimonials__figure">
											<SoImage image={item.portrait} sizes="auto, 100vw" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
										</div>
									{/if}
									{#if has(item.name)}<cite data-so-text={so_text?.('items.name', item.id)} class="testimonials__name">{item.name}</cite>{/if}
									{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class="testimonials__role">{item.role}</span>{/if}
									{#if has(item.source)}<span data-so-text={so_text?.('items.source', item.id)} class="testimonials__source">{item.source}</span>{/if}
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
	/* Each tone paints its ground from the core tokens, at no specificity. */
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
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.testimonials__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction, unruled: the masthead rule is kept for a page's key heads. */
	.testimonials__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin-block-end: var(--so-space-2xl);
	}
	.testimonials__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.testimonials__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.testimonials__lead {
		max-inline-size: 34em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--so-color-muted);
		text-wrap: balance;
	}
	:where(.testimonials--tone-inverse) .testimonials__lead {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}

	/* One paper panel; its dotted dividers are the cards' own edges, and whatever pokes past the panel is clipped. */
	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow: hidden;
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.testimonials--tone-inverse) .testimonials__grid {
		border-color: color-mix(in srgb, currentColor 22%, transparent);
		background: color-mix(in srgb, currentColor 5%, transparent);
		color: inherit;
	}
	.testimonials__card {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--so-space-lg);
		min-width: 0;
		margin-inline-end: -1px;
		margin-block-end: -1px;
		padding: var(--so-space-lg);
		border-inline-end: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
		border-block-end: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
	}
	@media (min-width: 720px) {
		.testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.testimonials__card {
			padding: var(--so-space-xl);
		}
		.testimonials__card--featured {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.testimonials__grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.testimonials__card--featured {
			grid-column: span 2;
		}
	}

	/* A note: an ordinary reading size in the display face, under a short olive tick. */
	.testimonials__blockquote::before {
		content: '';
		display: block;
		inline-size: var(--so-space-xl);
		margin-block-end: var(--so-space-md);
		border-block-start: 2px solid var(--so-color-olive, var(--so-color-muted));
	}
	:where(.testimonials--tone-inverse) .testimonials__blockquote::before {
		border-block-start-color: var(--so-color-accent);
	}
	.testimonials__quote {
		font-family: var(--so-font-display);
		font-style: italic;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		font-size: var(--so-text-h3-size);
		line-height: 1.4;
	}

	/* Who said it: name, then role and source, beside a small square portrait when there is one. */
	.testimonials__person {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.testimonials__figure {
		grid-column: 1;
		grid-row: 1 / span 3;
	}
	:where(.testimonials) :global(.testimonials__portrait) {
		display: block;
		inline-size: 3rem;
		block-size: auto;
		aspect-ratio: 1;
		object-fit: cover;
		border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
		border-radius: var(--so-radius-sm);
	}
	.testimonials__name,
	.testimonials__role,
	.testimonials__source {
		grid-column: 2;
	}
	.testimonials__name {
		font-style: normal;
		font-weight: var(--so-text-h3-weight);
	}
	.testimonials__role,
	.testimonials__source {
		color: var(--so-color-muted);
	}
	:where(.testimonials--tone-inverse) :is(.testimonials__role, .testimonials__source) {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}
	:where(.testimonials__person:not(.testimonials__person--pictured)) .testimonials__name,
	:where(.testimonials__person:not(.testimonials__person--pictured)) .testimonials__role,
	:where(.testimonials__person:not(.testimonials__person--pictured)) .testimonials__source {
		grid-column: 1 / -1;
	}
</style>
