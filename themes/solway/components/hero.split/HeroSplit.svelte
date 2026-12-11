<script>
	/**
	 * Split hero, Solway's opening for a service: the heading names the service and who it is for, a lead says what
	 * happens next, one primary action and one quiet secondary one follow, and beneath them the practical strip, the
	 * short list of facts (where, how long, how) a visitor needs before they will get in touch. Beside it sits a
	 * portrait of the practitioner (4:5) or a picture of the space (3:2), with the copy about 58% of the width.
	 * Stacked on a phone the words come first. With no picture the section is one tinted panel of copy, so it never
	 * shows an empty box: a photograph is the owner's to add. Facts that are left empty vanish, and so does the strip.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Individual counselling',
		heading = 'Counselling for adults who want space to think things through',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Unhurried one-to-one sessions in a quiet room, or online if that suits you better. Start with a short introductory call.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		facts = [],
		image = { src: null, alt: '' },
		variant_tone = 'default',
		variant_layout = 'default',
		variant_frame = 'portrait',
		variant_facts = 'inline',
		so_text,
		so_oi,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		so_editing,
		class: className = ''
	} = $props();

	// A fact needs its words: an icon alone says nothing, so a fact without a label is left out.
	const shownFacts = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.label)));
	const pictured = $derived(has(image));
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead) || has(primaryLabel) || has(secondaryLabel) || shownFacts.length > 0);
</script>

<section
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		`hero--facts-${variant_facts}`,
		!pictured && 'hero--bare',
		!pictured && !shownFacts.length && 'hero--plain',
		!so_editing && 'hero--rise',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['hero__container', so_o?.container]}>
		{#if hasCopy}
			<div class={['hero__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						this={headingLevel}
						data-so-text={so_text?.('heading')}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
						class={['hero__heading', so_o?.heading]}
					>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(primaryLabel) || has(secondaryLabel)}
					<div class={['hero__actions', so_o?.actions]}>
						{#if has(primaryLabel)}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if has(secondaryLabel)}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if shownFacts.length}
					<ul class={['hero__facts', so_o?.facts]}>
						{#each shownFacts as fact (fact.id)}
							<li class={['hero__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
								{#if has(fact.icon)}<SoIcon name={fact.icon} class={['hero__fact-icon', so_o?.factIcon, so_oi?.[fact.id]?.factIcon]} />{/if}
								<span data-so-text={so_text?.('facts.label', fact.id)} class="hero__fact-label">{fact.label}</span>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
		{#if pictured}
			<figure class={['hero__figure', so_o?.figure]}>
				<!-- The picture takes about 42% of the content width from desktop up, and the whole width below. -->
				<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 480px, 100vw" frame={so_px?.media} class={['hero__media', so_o?.media]} />
			</figure>
		{/if}
	</div>
</section>

<style>
	.hero {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the copy and the picture, a column on a phone and a tablet. From desktop its split is how many
	   of twelve columns the copy takes beside the picture; the owner drags it between the two. */
	.hero__container {
		--hero-split: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The Copy part. Its parts are spaced by what belongs together: the eyebrow sits on its heading, the heading on its
	   lead, and the actions and the facts each stand a step apart. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.hero__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	.hero__heading {
		max-width: 17em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.hero__lead {
		max-width: 31em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) .hero__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 86%, transparent);
	}

	/* The Actions part: stacked full width on a phone so a long label never overflows, side by side from tablet up. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
		margin-block-start: var(--so-space-xl);
	}
	:where(.hero__actions) :global(.hero__action) {
		width: 100%;
	}

	/* The practical strip. Beneath the actions, a hairline apart: an icon and its words for each fact, laid out in a
	   row that wraps. Tabular figures keep a duration or a price steady beside the next. */
	.hero__facts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm) var(--so-space-lg);
		width: 100%;
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		font-variant-numeric: tabular-nums;
	}
	.hero__fact {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		min-width: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	/* Solway's mark: each fact's icon on a small softly squared tile washed with the accent, the one place the warm
	   accent meets a light ground. The tile is the same on every kit, so the strip reads as facts, not a caption. */
	:where(.hero__fact) :global(.hero__fact-icon) {
		flex: none;
		box-sizing: content-box;
		width: 1.15em;
		height: 1.15em;
		padding: 0.45em;
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-accent) 45%, var(--so-color-surface));
		color: var(--so-color-brand-strong);
	}
	:where(.hero--tone-inverse) :global(.hero__fact-icon) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 12%, transparent);
		color: var(--so-color-accent);
	}

	/* The inline strip is one object with the actions above it: a softly squared group washed with the accent, the
	   facts inside it on white tiles, so the terms of a visit read as part of the call to act, not a caption after it. */
	:where(.hero--facts-inline) .hero__facts {
		margin-block-start: var(--so-space-lg);
		padding: var(--so-space-md);
		border-block-start: 0;
		border-radius: var(--so-radius-md);
		background: color-mix(in srgb, var(--so-color-accent) 26%, transparent);
	}
	:where(.hero--facts-inline) :global(.hero__fact-icon) {
		background: var(--so-color-surface);
	}
	:where(.hero--facts-inline.hero--tone-inverse) .hero__facts {
		background: color-mix(in srgb, var(--so-color-on-inverse) 7%, transparent);
	}
	:where(.hero--facts-inline.hero--tone-inverse) :global(.hero__fact-icon) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 12%, transparent);
	}

	/* From a tablet up the strip is a row of equal columns, a fact's words wrapping inside its own column, so three
	   facts always sit three across rather than two and a stranded third. */
	@media (min-width: 768px) {
		:where(.hero:not(.hero--facts-row)) .hero__facts {
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 9.5rem), 1fr));
			column-gap: var(--so-space-md);
		}
	}

	/* The bordered row: the facts as one object of equal cells, a hairline between them. Stacked as rows on a phone. */
	:where(.hero--facts-row) .hero__facts {
		display: flex;
		flex-direction: column;
		flex-wrap: nowrap;
		gap: 0;
		padding: 0;
		border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		border-radius: var(--so-radius-md);
		overflow: hidden;
	}
	:where(.hero--facts-row) .hero__fact {
		align-items: center;
		min-height: 52px;
		padding: var(--so-space-sm) var(--so-space-md);
	}
	.hero__fact:where(.hero--facts-row .hero__fact + .hero__fact) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.hero--facts-row.hero--tone-default) .hero__facts,
	:where(.hero--facts-row.hero--tone-muted) .hero__facts {
		background: var(--so-color-surface);
	}
	:where(.hero--facts-row) :global(.hero__fact-icon) {
		height: 1.35em;
	}

	/* The picture container: a portrait on a phone is square and shows the whole face, then the frame the variant sets. */
	.hero__figure {
		width: 100%;
		aspect-ratio: 1 / 1;
		overflow: hidden;
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, var(--so-color-brand) 10%, var(--so-color-surface-alt));
	}
	:where(.hero--frame-space) .hero__figure {
		aspect-ratio: 3 / 2;
	}
	:where(.hero__figure) :global(.hero__media) {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: inherit;
		object-fit: cover;
		object-position: 50% 28%;
		border-radius: inherit;
	}
	:where(.hero--frame-space) :global(.hero__media) {
		object-position: 50% 50%;
	}

	/* Without a picture the whole container is the quiet tinted panel, the copy at a comfortable measure and the facts at
	   its foot, so the section reads as an introduction rather than as something missing. */
	:where(.hero--bare:not(.hero--plain)) .hero__container {
		padding: var(--so-space-lg) var(--so-space-lg) var(--so-space-xl);
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, var(--so-color-brand) 7%, var(--so-color-surface-alt));
	}
	:where(.hero--bare.hero--tone-muted:not(.hero--plain)) .hero__container {
		background: color-mix(in srgb, var(--so-color-brand) 8%, var(--so-color-background));
	}
	:where(.hero--bare.hero--tone-inverse:not(.hero--plain)) .hero__container {
		background: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
	}

	@media (min-width: 768px) {
		/* On a tablet the picture runs under the copy at 3:2, whatever frame it has, so it never grows taller than the page. */
		.hero__figure {
			aspect-ratio: 3 / 2;
		}
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			width: auto;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: fit-content;
		}
		:where(.hero--facts-row) .hero__facts {
			flex-direction: row;
		}
		:where(.hero--facts-row) .hero__fact {
			flex: 1 1 auto;
		}
		.hero__fact:where(.hero--facts-row .hero__fact + .hero__fact) {
			border-block-start: 0;
			border-inline-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		}
		:where(.hero--bare:not(.hero--plain)) .hero__container {
			padding: var(--so-space-2xl);
		}
	}

	/* From desktop the copy and the picture sit side by side on the site's grid: the copy's share of twelve scaled to
	   the site's columns and rounded once, so the edges meet the grid's lines. A portrait is 4:5. */
	@media (min-width: 1024px) {
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			align-items: center;
			column-gap: var(--so-grid-gutter);
		}
		:where(.hero--layout-media-start) .hero__container {
			--hero-line: calc(var(--hero-columns) - var(--hero-span) + 1);
		}
		.hero__content {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		.hero__figure {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
			aspect-ratio: 4 / 5;
		}
		/* A space (a room, a session) is 5:4 beside the copy: tall enough to hold its own against the words and the
		   facts, and still wide enough that a 3:2 scene of two people keeps them both in the frame. */
		:where(.hero--frame-space) .hero__figure {
			aspect-ratio: 5 / 4;
		}
		:where(.hero--layout-media-start) .hero__content {
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-media-start) .hero__figure {
			grid-column: 1 / var(--hero-line);
		}
		/* No picture: the copy fills the panel, and the facts, which would leave the right half empty, stand in it as one
		   white list beside the copy. Only CSS moves them, so the markup and its order stay the same. */
		:where(.hero--bare) .hero__content {
			grid-column: 1 / -1;
		}
		:where(.hero--bare:not(.hero--plain)) .hero__container {
			padding: var(--so-space-3xl) var(--so-space-2xl);
		}
		:where(.hero--bare:not(.hero--facts-row, .hero--plain)) .hero__content {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 21rem);
			column-gap: var(--so-space-3xl);
			align-items: start;
		}
		:where(.hero--bare:not(.hero--facts-row, .hero--plain)) .hero__content > * {
			grid-column: 1;
		}
		:where(.hero--bare:not(.hero--facts-row, .hero--plain)) .hero__facts {
			grid-column: 2;
			grid-row: 1 / span 4;
			align-self: center;
			flex-direction: column;
			flex-wrap: nowrap;
			gap: 0;
			margin-block-start: 0;
			padding: var(--so-space-xs) var(--so-space-lg);
			border: 0;
			border-radius: var(--so-radius-md);
			background: var(--so-color-surface);
			color: var(--so-color-text);
		}
		:where(.hero--bare:not(.hero--facts-row, .hero--plain)) .hero__fact {
			align-items: center;
			padding-block: var(--so-space-md);
			font-size: var(--so-text-body-size);
			line-height: var(--so-text-body-line-height);
		}
		.hero__fact:where(.hero--bare:not(.hero--facts-row, .hero--plain) .hero__fact + .hero__fact) {
			border-block-start: 1px solid var(--so-color-border);
		}
		:where(.hero--bare:not(.hero--facts-row, .hero--plain)) :global(.hero__fact-icon) {
			height: 1.35em;
			color: var(--so-color-brand);
		}
	}

	/* A short lift-in as the page opens, about 200ms, never in the editor's Edit view or for those who ask for less motion. */
	@media (prefers-reduced-motion: no-preference) {
		:where(.hero--rise) .hero__content {
			animation: hero-rise 240ms cubic-bezier(0.16, 1, 0.3, 1) both;
		}
		@keyframes hero-rise {
			from {
				opacity: 0;
				translate: 0 6px;
			}
		}
	}
</style>
