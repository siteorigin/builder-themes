<script>
	/**
	 * A letter in a larger hand and two excerpts beside it. The reading order stays the order of the list,
	 * including when several voices are set large. In Letters the signature sits in the outer margin.
	 * On the published page the quotations and their disclosure always appear together.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = 'Client letters',
		heading = 'In their own words',
		headingLevel = 'h2',
		lead = 'Share only the words and details each client has agreed you may publish.',
		items,
		disclosure = '[Add the disclosure your practice uses alongside client comments.]',
		showPortraits = true,
		showMarks = true,
		variant_tone = 'muted',
		variant_layout = 'default',
		so_editing,
		so_eager = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const entries = $derived((items ?? []).filter((item) => has(item.quote)));
	const triptych = $derived(entries.length === 3 && entries[0].featured && !entries[1].featured && !entries[2].featured);
	const empty = $derived(!so_editing && (!entries.length || !has(disclosure)));
</script>

<section
	class={[
		'testimonials',
		!empty && 'so-section',
		!empty && `testimonials--tone-${variant_tone}`,
		`testimonials--layout-${variant_layout}`,
		showMarks && 'testimonials--marks',
		so_o?.root,
		className
	]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if !empty}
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
			{#if entries.length}
				<div class={['testimonials__set', so_o?.set]}>
					<ul class={['testimonials__grid', triptych && 'testimonials__grid--featured', so_o?.grid]}>
						{#each items as item (item.id)}
							{#if has(item.quote)}
								<li class={['testimonials__card', item.featured && 'testimonials__card--featured', so_o?.card, so_oi?.[item.id]?.card]}>
									<figure class={['testimonials__figure', so_o?.figure, so_oi?.[item.id]?.figure]}>
										<blockquote class="testimonials__blockquote">
											<p data-so-text={so_text?.('items.quote', item.id)} class={['testimonials__quote', so_o?.quote, so_oi?.[item.id]?.quote]}>{item.quote}</p>
										</blockquote>
										{#if has(item.name) || has(item.role) || has(item.source)}
											<figcaption class={['testimonials__by', so_o?.attribution, so_oi?.[item.id]?.attribution]}>
												{#if showPortraits && has(item.portrait) && (has(item.name) || has(item.role))}
													<SoImage image={item.portrait} eager={so_eager} sizes="auto, 48px" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
												{/if}
												<span class="testimonials__who">
													{#if has(item.name)}
														<span data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</span>
													{/if}
													{#if has(item.role)}
														<span data-so-text={so_text?.('items.role', item.id)} class={['testimonials__role', so_o?.role, so_oi?.[item.id]?.role]}>{item.role}</span>
													{/if}
													{#if has(item.source)}
														<SoLink data-so-text={so_text?.('items.source', item.id)} link={item.sourceLink} appearance="plain" class={['testimonials__source', so_o?.source, so_oi?.[item.id]?.source]}>{item.source}</SoLink>
													{/if}
												</span>
											</figcaption>
										{/if}
									</figure>
								</li>
							{/if}
						{/each}
					</ul>
					{#if has(disclosure)}<p data-so-text={so_text?.('disclosure')} class={['testimonials__disclosure', so_o?.disclosure]}>{disclosure}</p>{/if}
				</div>
			{/if}
		</div>
	{/if}
</section>

<style>
	.testimonials {
		display: grid;
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.testimonials:where([hidden]) {
		display: none;
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.testimonials) {
		--testimonials-rule: var(--so-color-border);
		--testimonials-mark: var(--so-color-brand);
		--testimonials-quiet: var(--so-color-muted);
	}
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
		--testimonials-rule: color-mix(in srgb, currentColor 22%, transparent);
		--testimonials-mark: var(--so-color-accent);
		--testimonials-quiet: var(--so-color-on-inverse);
	}

	.testimonials__inner {
		display: grid;
		container: letters / inline-size;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.testimonials__intro {
		max-width: 42em;
	}
	.testimonials__eyebrow {
		color: var(--testimonials-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.testimonials__eyebrow) + .testimonials__heading {
		margin-block-start: var(--so-space-xs);
	}
	.testimonials__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.testimonials__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.testimonials__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-lg);
	}
	.testimonials__set {
		display: grid;
		gap: var(--so-space-lg);
		min-width: 0;
	}

	/* The quotations hang from an ink rule; the smaller ones are parted by hairlines. */
	.testimonials__grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		border-block-start: 1px solid currentColor;
	}
	.testimonials__card {
		min-width: 0;
		padding-block: var(--so-space-2xl);
		border-block-end: 1px solid var(--testimonials-rule);
	}
	.testimonials__figure {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		margin: 0;
	}
	.testimonials__blockquote {
		margin: 0;
	}
	/* A person speaking: the serif's italic, with its opening mark hung in the margin where there is room. */
	.testimonials__quote {
		max-width: 30em;
		text-wrap: pretty;
		font-family: var(--so-text-h3-family);
		font-style: italic;
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.testimonials--marks) .testimonials__quote::before {
		content: open-quote;
		color: var(--testimonials-mark);
	}
	:where(.testimonials--marks) .testimonials__quote::after {
		content: close-quote;
	}
	:where(.testimonials__card--featured) .testimonials__quote {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}

	.testimonials__by {
		display: flex;
		align-items: center;
		gap: var(--so-space-lg);
	}
	:where(.testimonials__by) :global(.testimonials__portrait) {
		flex: none;
		width: 3rem;
		max-width: 30%;
		aspect-ratio: 1;
		height: auto;
		object-fit: cover;
		object-position: 50% 20%;
		border-radius: var(--so-radius-pill);
	}
	.testimonials__who {
		display: grid;
		min-width: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.testimonials__name {
		font-weight: var(--so-text-eyebrow-weight);
	}
	.testimonials__role {
		color: var(--testimonials-quiet);
	}

	:where(.testimonials__who) :global(.testimonials__source) {
		min-width: 0;
		max-width: 100%;
		justify-self: start;
		color: var(--testimonials-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.testimonials__who) :global(a.testimonials__source) {
		display: flex;
		align-items: center;
		min-height: 2.75rem;
		text-decoration: underline;
		text-underline-offset: 0.18em;
	}
	@media (hover: hover) {
		:where(.testimonials__who) :global(a.testimonials__source:where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	:where(.testimonials__who) :global(.testimonials__source:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: var(--so-space-xs);
	}

	/* The disclosure: plain words at the small size under the set's last hairline, never small print. */
	.testimonials__disclosure {
		max-width: 48em;
		color: var(--testimonials-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	@container letters (min-width: 40rem) {
		/* At the measure of a column the marks can hang. Keep extra space for longer guillemets. */
		:where(.testimonials--marks) .testimonials__quote {
			text-indent: -0.32em;
		}
		:where(.testimonials--layout-default) .testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.testimonials--layout-default) .testimonials__card:where(:only-child, :last-child:nth-child(odd)),
		:where(.testimonials__grid--featured) .testimonials__card--featured {
			grid-column: 1 / -1;
		}
		:where(.testimonials__grid--featured) .testimonials__card:where(:last-child) {
			grid-column: auto;
		}

		:where(.testimonials--layout-letters) .testimonials__figure:where(:has(.testimonials__by)) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 4fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
	}
	@container letters (min-width: 60rem) {
		:where(.testimonials--layout-default) .testimonials__grid:where(:has(> :nth-child(3n):last-child)) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		:where(.testimonials--layout-default) .testimonials__grid--featured {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		:where(.testimonials__grid:has(> :nth-child(3n):last-child)) .testimonials__card {
			grid-column: auto;
		}
		:where(.testimonials--layout-default .testimonials__grid--featured) .testimonials__card--featured {
			grid-column: 1;
			grid-row: span 2;
		}
	}
</style>
