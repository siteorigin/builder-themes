<script>
	/**
	 * Testimonials: quotes set in display-size type under a heavy rule, each signed in the label face with a name, a
	 * role, where it was given and an optional portrait. Any quote can be set large across the whole width;
	 * from tablet up the rest sit two across with the second column stepped down. Never stars or scores.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = 'Client notes',
		heading = 'What clients say once the work is done',
		headingLevel = 'h2',
		lead = 'Sample feedback on the brief, the process and the finished work.',
		showMarks = true,
		variant_layout = 'stepped',
		so_editing = false,
		items = [],
		variant_tone = 'muted',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const rows = $derived(items.filter((item) => has(item.quote) || so_editing === true));
	// Pair ordinary quotes in reading order. A feature starts a fresh row and a lone neighbour gets its own full rule.
	const places = $derived.by(() => {
		const layout = new Map();
		let waiting = null;
		for (const item of rows) {
			if (item.featured || variant_layout === 'signed') {
				waiting = null;
				layout.set(item.id, 'full');
			} else if (waiting) {
				layout.set(waiting.id, 'first');
				layout.set(item.id, 'second');
				waiting = null;
			} else {
				layout.set(item.id, 'full');
				waiting = item;
			}
		}
		return layout;
	});
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section class={['testimonials', 'so-section', `testimonials--tone-${variant_tone}`, `testimonials--layout-${variant_layout}`, so_o?.root, className]}
	hidden={!hasIntro && !rows.length && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['testimonials__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['testimonials__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="testimonials__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['testimonials__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['testimonials__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if rows.length}
			<ul role="list" class={['testimonials__grid', so_o?.grid]}>
				{#each items as item (item.id)}
					<li
						hidden={!places.has(item.id)}
						data-place={places.get(item.id)}
						class={[
							'testimonials__card',
							item.featured && 'testimonials__card--featured',
							item.featured && [...String(item.quote ?? '')].length > 160 && 'testimonials__card--long',
							item.featured ? so_o?.featuredCard : so_o?.card,
							item.featured ? so_oi?.[item.id]?.featuredCard : so_oi?.[item.id]?.card
						]}
					>
						<blockquote class="testimonials__quote-block">
							{#if showMarks}<SoIcon name="quote" class="testimonials__mark" />{/if}
							<p data-so-text={so_text?.('items.quote', item.id)} class={['testimonials__quote', item.featured ? so_o?.featuredQuote : so_o?.quote, item.featured ? so_oi?.[item.id]?.featuredQuote : so_oi?.[item.id]?.quote]}>{item.quote}</p>
						</blockquote>
						{#if has(item.portrait) || has(item.name) || has(item.role) || has(item.source)}
							<div class="testimonials__person">
								{#if has(item.portrait)}
									<SoImage image={item.portrait} sizes="56px" class={['testimonials__portrait', so_o?.portrait, so_oi?.[item.id]?.portrait]} />
								{/if}
								<div class="testimonials__signature">
									{#if has(item.name)}
										<span data-so-text={so_text?.('items.name', item.id)} class={['testimonials__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</span>
									{/if}
									{#if has(item.role)}<span data-so-text={so_text?.('items.role', item.id)} class="testimonials__role">{item.role}</span>{/if}
									{#if has(item.source)}
										<SoLink link={item.sourceLink} appearance="plain" class="testimonials__reference">
											<cite data-so-text={so_text?.('items.source', item.id)} class={['testimonials__source', so_o?.source, so_oi?.[item.id]?.source]}>{item.source}</cite>
										</SoLink>
									{/if}
								</div>
							</div>
						{/if}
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
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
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
	}
	.testimonials__eyebrow {
		display: inline-flex;
		align-items: start;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.testimonials__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.testimonials__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 34rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.testimonials--tone-inverse) .testimonials__lead {
		color: var(--so-color-on-inverse);
	}

	.testimonials__grid {
		--quotes-drop: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-2xl);
		align-items: start;
	}

	/* Quotes under a heavy ink rule rather than in boxes. */
	.testimonials__card {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--so-space-md);
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
	}
	.testimonials__quote-block {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	/* design-lint-allow literal-font-size: the quotation mark is drawn at an optical size of its own, set against the quote rather than any text role */
	:where(.testimonials__quote-block) :global(.testimonials__mark) {
		font-size: 2rem;
		color: var(--so-color-brand);
	}
	:where(.testimonials--tone-inverse .testimonials__quote-block) :global(.testimonials__mark) {
		color: var(--so-color-accent);
	}
	/* design-lint-allow literal-font-size: the featured quote's larger mark, at an optical size of its own */
	:where(.testimonials__card--featured .testimonials__quote-block) :global(.testimonials__mark) {
		font-size: 3rem;
	}
	/* The quote in the heading face, display-sized. */
	.testimonials__quote {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.75);
		line-height: 1.15;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}
	/* The large quote runs the width of the section at close to the size of a statement. */
	:where(.testimonials__card--featured) .testimonials__quote {
		max-width: 18em;
		font-size: calc(var(--so-text-h1-size) * 0.8);
		line-height: 1.04;
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* A long featured quote (past about 160 characters) steps down to the second heading's size and a reading leading,
	   on a wider measure, so the person it came from stays close to it instead of several display lines below. */
	:where(.testimonials__card--long) .testimonials__quote {
		max-width: 28em;
		font-size: var(--so-text-h2-size);
		line-height: 1.15;
		letter-spacing: var(--so-text-h2-tracking);
	}

	.testimonials__person {
		display: flex;
		align-items: center;
		align-self: start;
		max-width: 100%;
		overflow-wrap: anywhere;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	:where(.testimonials__person) :global(.testimonials__portrait) {
		/* Its own width, which a narrow signature never squeezes. */
		flex: none;
		width: 3.5rem;
		min-height: 0;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		border-radius: 0;
	}
	.testimonials__signature {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.testimonials__source {
		font-style: normal;
	}
	:where(.testimonials__signature) :global(.testimonials__reference:where(a)) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
	}
	:where(:global(a.testimonials__reference)) .testimonials__source {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.testimonials__name {
		font-style: normal;
		font-weight: var(--so-text-button-weight);
	}
	.testimonials__role,
	.testimonials__source {
		color: var(--so-color-muted);
	}
	:where(.testimonials--tone-inverse) .testimonials__role,
	:where(.testimonials--tone-inverse) .testimonials__source {
		color: var(--so-color-on-inverse);
	}

	@media (min-width: 768px) {
		/* Two across, each quote six columns of twelve, the second column stepped down. A featured quote takes the whole row. */
		.testimonials__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.testimonials__card:where([data-place='full']) {
			grid-column: 1 / -1;
		}
		.testimonials__card:where([data-place='second']) {
			margin-block-start: calc(var(--so-space-3xl) * var(--quotes-drop) / 100);
		}
		/* In the signed layout the attribution takes a third of the page, at the foot of the quotation. */
		:where(.testimonials--layout-signed) .testimonials__card:where(:has(.testimonials__person)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.testimonials--layout-signed .testimonials__card:has(.testimonials__person)) .testimonials__quote-block {
			grid-column: 2;
			grid-row: 1;
		}
		:where(.testimonials--layout-signed) .testimonials__person {
			grid-column: 1;
			grid-row: 1;
			align-self: end;
		}
	}

	@media (min-width: 1024px) {
		.testimonials__lead {
			margin-block-start: var(--so-space-md);
		}
	}
	/* The opening (BRIEF.md, stepping). From a tablet the eyebrow, heading and standfirst sit on the site's columns and
	   share two lines with every other Rondo section: the start edge, and a step line (column 5 of twelve on a tablet,
	   the half-way column 7 from a desktop). The heading runs across the top and the standfirst drops below it from
	   the step line. */
	@media (min-width: 768px) {
		.testimonials__intro {
			--testimonials-tracks: max(2, var(--so-grid-columns));
			--testimonials-step: calc(round(down, var(--testimonials-tracks) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--testimonials-tracks), minmax(0, 1fr));
			align-items: end;
			column-gap: min(var(--so-grid-gutter), 85% / var(--testimonials-tracks));
			row-gap: var(--so-space-xs);
			max-width: none;
		}
		.testimonials__eyebrow:where(.testimonials__intro > *),
		.testimonials__heading:where(.testimonials__intro > *) {
			grid-column: 1 / -1;
			min-width: 0;
		}
		.testimonials__lead:where(.testimonials__intro > *) {
			grid-column: var(--testimonials-step) / -1;
			max-width: 36rem;
			margin-block-start: var(--so-space-xs);
		}
	}
	@media (min-width: 1024px) {
		.testimonials__intro {
			--testimonials-step: calc(round(down, var(--testimonials-tracks) / 2, 1) + 1);
		}
		.testimonials__heading:where(.testimonials__intro > *) {
			grid-column: 1 / min(calc(var(--testimonials-step) + 2), calc(var(--testimonials-tracks) + 1));
		}
	}
	.testimonials:where([hidden]),
	.testimonials__card:where([hidden]),
	.testimonials__signature:where(:empty) {
		display: none;
	}
</style>
