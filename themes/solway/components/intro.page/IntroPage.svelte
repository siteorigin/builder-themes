<script>
	/**
	 * Page introduction, Solway's opening for an inner page, the home page's opening at a quieter scale: the same
	 * coloured ground under the header, holding the title and one orienting sentence as one reading block. A page with
	 * practical facts of its own (what a first appointment costs, how long it lasts, how to pay) gathers them with its
	 * next step into a small visit card, the paper the home page opens on and every page closes on, which hangs from the
	 * foot of the ground. A single fact with no next step is a quiet note under the sentence instead, and with no facts
	 * the next step is a text link there.
	 *
	 * The layouts are the home page's, so an inner page can open as its site does, with a picture or without one. Words
	 * first: the picture hangs from the header at the far side. Picture first: the mirror of it, the card taking the
	 * picture's place when there is none. Split: the words on the page's own ground, a panel of the opening colour beside
	 * them. Centred: the card lies across the foot. Headline: the title at the home page's size across the full width.
	 * Words on the card: the title moves onto the card, over a picture from edge to edge. On a phone each is one column.
	 *
	 * Breadcrumbs are off unless asked for, and then small and quiet. An introduction with nothing to show is left out
	 * of the page; the editor's Edit (so_editing) keeps it, to be filled.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'What to expect at your first appointment',
		headingLevel = 'h1',
		lead = 'A short guide to the first visit: how long it lasts, what to bring with you and what happens at the end.',
		showIcons = true,
		facts = [],
		actionLabel = '',
		actionLink = null,
		actionOn = 'always',
		image = { src: null, alt: '' },
		plateSide = 'start',
		showBreadcrumbs = false,
		variant_tone = 'opening',
		variant_layout = 'default',
		variant_facts = 'card',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	// A fact needs its words: an icon alone says nothing, so a fact without text is left out.
	const shownFacts = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.label)));
	// The next step needs both its words and somewhere to go: a label whose link is not set yet is not a next step.
	const acts = $derived(has(actionLabel) && has(actionLink) && actionOn !== 'phone');
	const phones = $derived(has(actionLabel) && has(actionLink) && actionOn === 'phone');
	// The card gathers facts with somewhere to go: two or more facts, or one with the next step. A lone fact with no
	// next step is a note under the sentence; a card around it would be a box for one line. Set plainly, the facts are always notes.
	const carded = $derived(variant_facts === 'card' && (shownFacts.length > 1 || (shownFacts.length === 1 && acts)));
	const noted = $derived(shownFacts.length > 0 && !carded);
	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasCopy = $derived(has(lead) || noted || (!carded && acts) || phones);
	const pictured = $derived(has(image));
	// Words on the card needs a picture to lie over; without one the title keeps the ground.
	const hasWords = $derived(steps.length > 0 || hasTitle || hasCopy || carded);
	const plated = $derived(pictured && (variant_layout === 'plate' || !hasWords));
	const hasContent = $derived(hasWords || pictured);
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

{#snippet title()}
	{#if steps.length}
		<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
		<nav class="intro__breadcrumb" aria-labelledby={nameId}>
			<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
			<ol class="intro__crumbs">
				{#each steps as step, i (i)}
					<li class="intro__crumb">
						{#if i < steps.length - 1}
							<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
							<!-- After its step, so a trail that wraps never starts a line with the mark. -->
							<span class="intro__crumb-mark" aria-hidden="true">/</span>
						{:else}
							<span aria-current="page">{step.name}</span>
						{/if}
					</li>
				{/each}
			</ol>
		</nav>
	{/if}
	{#if hasTitle}
		<div class={['intro__title', so_o?.title]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
		</div>
	{/if}
{/snippet}
{#snippet sentence()}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
{/snippet}
{#snippet step()}
	{#if phones}<div class="intro__phone"><SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={so_o?.action}>{actionLabel}</SoLink></div>{/if}
	{#if !carded && acts}
		<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['intro__action', so_o?.action]}>{actionLabel}</SoLink>
	{/if}
{/snippet}

<!-- An introduction with nothing to show is left out of the page; in Edit it stays to be filled. -->
{#if hasContent || so_editing}
<section
	class={[
		'intro',
		'so-section',
		`intro--tone-${variant_tone}`,
		`intro--layout-${plated ? 'plate' : variant_layout}`,
		carded && 'intro--carded',
		pictured && 'intro--pictured',
		pictured && hasWords && image.width < image.height && 'intro--portrait',
		plated && 'intro--plated',
		plated && plateSide === 'end' && 'intro--plate-end',
		!pictured && !has(lead) && !carded && !noted && 'intro--title-only',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['intro__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['intro__content', so_o?.content]}>
				{#if !plated}
					<div class={['intro__words', variant_layout === 'split' && variant_tone === 'opening' && 'so-surface', pictured && variant_layout === 'default' && so_o?.words, pictured && variant_layout === 'media-start' && so_o?.mirroredWords]}>
						{@render title()}
						{#if hasCopy}
							<div class={['intro__copy', so_o?.copy]}>
								{@render sentence()}
								{#if noted}
									<ul role="list" class={['intro__facts', 'intro__facts--note', so_o?.facts]}>
										{#each facts ?? [] as item (item.id)}
											{#if shownFacts.includes(item)}
												<li class={['intro__fact', so_o?.fact, so_oi?.[item.id]?.fact]}>
													{#if showIcons && has(item.icon)}<SoIcon name={item.icon} class={['intro__fact-icon', so_o?.factIcon]} />{/if}
													<span data-so-text={so_text?.('facts.label', item.id)} class="intro__fact-label"><bdi>{item.label}</bdi></span>
												</li>
											{/if}
										{/each}
									</ul>
								{/if}
								{@render step()}
							</div>
						{/if}
					</div>
				{/if}
				{#if pictured}
					<figure class={['intro__figure', so_o?.figure]}>
						<SoImage {image} eager={so_eager} sizes={plated || variant_layout === 'centered' ? '100vw' : '(min-width: 1024px) 50vw, 100vw'} frame={so_px?.media} class={['intro__media', so_o?.media]} />
					</figure>
				{/if}
				{#if carded || (plated && hasWords)}
					<!-- The visit card: a light surface of its own (so-surface), whatever the panel's tone. -->
					<div class={['intro__card', 'so-surface', so_o?.card]}>
						{#if plated}
							<div class="intro__words">
								{@render title()}
								{#if hasCopy}
									<div class={['intro__copy', so_o?.copy]}>
										{@render sentence()}
										{@render step()}
									</div>
								{/if}
							</div>
						{/if}
						{#if carded || noted}
							<ul role="list" class={['intro__facts', noted && 'intro__facts--note', so_o?.facts]}>
								{#each facts ?? [] as item (item.id)}
									{#if shownFacts.includes(item)}
										<li class={['intro__fact', so_o?.fact, so_oi?.[item.id]?.fact]}>
											{#if showIcons && has(item.icon)}<SoIcon name={item.icon} class={['intro__fact-icon', so_o?.factIcon]} />{/if}
											<span data-so-text={so_text?.('facts.label', item.id)} class="intro__fact-label"><bdi>{item.label}</bdi></span>
										</li>
									{/if}
								{/each}
							</ul>
							{#if carded && acts}
								<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['intro__action', 'intro__action--card', so_o?.action]}>{actionLabel}</SoLink>
							{/if}
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The tone paints the whole band, from the header down to a step above a visit card's foot. */
	.intro {
		--intro-ground: var(--so-color-background);
		--intro-hang: 0px;
		--intro-hang-scale: 1;
		--intro-pad: var(--so-space-2xl);
		container: intro / inline-size;
		overflow-x: clip;
		align-content: center;
		padding-inline: var(--so-container-gutter);
		background: linear-gradient(var(--intro-ground), var(--intro-ground)) top / 100% calc(100% - var(--intro-hang)) no-repeat var(--so-color-background);
		color: var(--so-color-text);
	}
	.intro:where(.intro--tone-opening) {
		--intro-ground: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.intro:where(.intro--tone-muted) {
		--intro-ground: var(--so-color-surface-alt);
	}
	.intro:where(.intro--tone-inverse) {
		--intro-ground: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.intro:where(.intro--carded) {
		--intro-hang: calc(var(--so-space-2xl) * var(--intro-hang-scale));
	}

	.intro:where(.intro--pictured) {
		--intro-hang: calc(var(--so-space-3xl) * var(--intro-hang-scale));
	}

	/* Picture first with no card, on a phone and a tablet: the words come last, so the ground runs on to hold them all. */
	@media (max-width: 1023.98px) {
		.intro:where(.intro--layout-media-start.intro--pictured:not(.intro--carded)) {
			--intro-hang: 0px;
		}
	}

	/* The Container part. A card or a picture hangs the hang's depth below the ground. */
	.intro__inner {
		/* What lies between the content's edge and the screen's, for a picture that runs off the page. */
		--intro-edge: calc(var(--so-container-gutter) + max(0px, (100cqw - var(--so-container-content)) / 2));
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block: var(--intro-pad);
	}
	.intro__inner:where(:is(.intro--carded, .intro--pictured) .intro__inner) {
		padding-block-end: 0;
	}
	.intro__inner:where(.intro--plated .intro__inner, .intro--pictured.intro--layout-media-start .intro__inner) {
		padding-block-start: 0;
	}
	@media (max-width: 1023.98px) {
		.intro__inner:where(.intro--layout-media-start.intro--pictured:not(.intro--carded) .intro__inner) {
			padding-block-end: var(--so-space-lg);
		}
	}
	/* The Copy part: the words, the picture and the card, a column on a phone and a tablet. */
	.intro__content {
		--intro-split: 6;
		--intro-mirrored-split: 5;
		--intro-panel-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.intro__words {
		display: flex;
		flex-direction: column;
		row-gap: inherit;
		min-width: 0;
	}

	/* The picture: from edge to edge on a phone and a tablet, the card crossing its foot. */
	.intro__figure {
		margin-block-start: var(--so-space-md);
		margin-inline: calc(-1 * var(--intro-edge));
		aspect-ratio: 3 / 2;
		overflow: hidden;
		background: color-mix(in srgb, currentColor 10%, var(--intro-ground));
	}
	:where(.intro__figure) :global(.intro__media) {
		display: block;
		width: 100%;
		height: 100%;
		min-height: 0;
		aspect-ratio: auto;
		object-fit: cover;
		object-position: 50% 30%;
	}
	.intro__breadcrumb {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.intro--tone-opening) .intro__breadcrumb {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.intro--tone-inverse) .intro__breadcrumb {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-xs);
	}
	.intro__crumb {
		display: inline-flex;
		min-width: 0;
		overflow-wrap: anywhere;
		align-items: center;
		gap: var(--so-space-xs);
	}
	.intro__crumb-mark {
		opacity: 0.6;
	}
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	.intro__title {
		min-width: 0;
	}
	.intro__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.intro--tone-opening) .intro__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.intro--tone-inverse) .intro__eyebrow {
		color: var(--so-color-accent);
	}
	.intro__heading {
		max-width: 18em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	.intro__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.intro__lead {
		max-width: 27em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.intro--tone-opening) .intro__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.intro--tone-inverse) .intro__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 86%, transparent);
	}
	/* A link-sized action still gives a finger 44px each way to land on. */
	:where(.intro__content) :global(.intro__action) {
		display: inline-flex;
		align-items: center;
		min-width: 44px;
		min-height: 44px;
	}

	/* The Card part: the page's facts as rows a hairline apart, then its next step. The theme's paper, edge and shadow, as
	   on the home page. */
	.intro__card {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
		margin-block-start: var(--so-space-xs);
		padding: var(--so-space-card-inset, var(--so-space-lg));
		border: var(--so-border-card, var(--so-border-default));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-card, var(--so-color-surface));
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-card, var(--so-shadow-md));
	}
	.intro__card:where(.intro__figure + .intro__card) {
		position: relative;
		z-index: 1;
		margin-block-start: calc(-1 * var(--so-space-md) - var(--so-space-2xl));
	}
	@media (max-width: 1023.98px) {
		.intro__card:where(.intro--layout-media-start .intro__figure + .intro__card) {
			margin-block-start: var(--so-space-xs);
		}
	}

	.intro__facts:where(.intro__words + .intro__facts) {
		margin-block-start: var(--so-space-xs);
	}
	.intro__facts {
		display: flex;
		flex-direction: column;
		font-variant-numeric: tabular-nums;
	}
	.intro__fact {
		display: flex;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block: var(--so-space-xs);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
	}
	.intro__fact:where(.intro__card .intro__fact:first-child) {
		padding-block-start: 0;
	}
	.intro__fact:where(.intro__card .intro__fact + .intro__fact) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	/* A fact under the sentence is a note: no card, no hairlines, several of them in a line that wraps. */
	.intro__facts:where(.intro__facts--note) {
		flex-flow: row wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	/* Under centred words they are centred too, and the next step with them. */
	.intro__facts:where(.intro--layout-centered .intro__facts--note) {
		justify-content: center;
	}
	.intro__copy:where(.intro--layout-centered .intro__copy) {
		align-items: center;
		justify-items: center;
	}
	:where(.intro__facts--note) .intro__fact {
		padding-block: 0;
	}
	.intro__fact-label {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	:where(.intro__fact) :global(.intro__fact-icon) {
		flex: none;
		width: 1.35em;
		height: 1lh;
		color: var(--so-color-brand);
	}
	:where(.intro--tone-inverse .intro__facts--note, .intro--tone-opening .intro__facts--note) :global(.intro__fact-icon) {
		color: inherit;
	}
	/* A full-width headline over a picture with no card: the ground and the picture end together. */
	@media (min-width: 1024px) {
		.intro:where(.intro--layout-headline.intro--pictured:not(.intro--carded)) {
			--intro-hang: 0px;
		}
	}

	/* The next step closes the card, a full-width row still 44px tall. */
	:where(.intro__card) :global(.intro__action--card) {
		width: 100%;
		padding-block: max(0.2em, calc((44px - 1lh) / 2));
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}

	/* The title moved onto the card, over the picture: the card's own colours. */
	.intro__eyebrow:where(.intro--plated .intro__eyebrow) {
		color: var(--so-color-brand);
	}
	:is(.intro__lead, .intro__breadcrumb):where(.intro--plated *) {
		color: var(--so-color-muted);
	}
	/* Headline: the title at the home page's size. */
	.intro__heading:where(.intro--layout-headline .intro__heading) {
		max-width: none;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	/* Split: the words stand on the page's own ground. On a phone the colour begins behind the picture, which is framed
	   by it, and runs to the card's foot. */
	.intro:where(.intro--layout-split) {
		--intro-panel: var(--so-color-opening, var(--so-color-surface-alt));
	}
	.intro:where(.intro--layout-split.intro--tone-opening) {
		--intro-ground: var(--so-color-background);
		color: var(--so-color-text);
	}
	.intro__eyebrow:where(.intro--layout-split.intro--tone-opening .intro__eyebrow) {
		color: var(--so-color-brand);
	}
	:is(.intro__lead, .intro__breadcrumb):where(.intro--layout-split.intro--tone-opening *) {
		color: var(--so-color-muted);
	}
	@media (max-width: 1023.98px) {
		/* With no picture and no card, the coloured half becomes a band under the words, for what follows to stand on. */
		.intro__inner:where(.intro--layout-split:not(.intro--carded, .intro--pictured) .intro__inner) {
			padding-block-end: 0;
		}
		:where(.intro--layout-split:not(.intro--carded, .intro--pictured) .intro__content)::after {
			content: '';
			height: var(--so-space-3xl);
			margin-block-start: var(--so-space-md);
			margin-inline: calc(-1 * var(--intro-edge));
			background: var(--intro-panel);
		}
		.intro__figure:where(.intro--layout-split .intro__figure) {
			aspect-ratio: auto;
			padding-block: var(--so-space-lg);
			padding-inline: var(--so-container-gutter);
			background: var(--intro-panel);
		}
		:where(.intro--layout-split .intro__figure) :global(.intro__media) {
			height: auto;
			aspect-ratio: 3 / 2;
			border-radius: var(--so-radius-lg);
		}
		.intro__words:where(.intro--layout-centered .intro__words) {
			align-items: center;
			text-align: center;
		}
		:where(.intro--layout-media-start.intro--pictured, .intro--plated) .intro__figure {
			order: -1;
			margin-block-start: 0;
		}
		.intro__words:where(.intro--layout-media-start.intro--pictured .intro__words) {
			margin-block-start: var(--so-space-xs);
		}
	}

	/* A title on its own (the page layouts, an imported page) keeps a compact band. */
	.intro:where(.intro--title-only) {
		--intro-pad: var(--so-space-lg);
	}

	@media (min-width: 768px) {
		.intro {
			--intro-pad: var(--so-space-3xl);
		}
		.intro:where(.intro--title-only) {
			--intro-pad: var(--so-space-2xl);
		}
		.intro__card {
			max-width: 32rem;
		}
	}

	/* A card with the room sets its facts side by side, a hairline between them, and its next step under them. */
	@container intro-card (min-width: 34rem) {
		.intro__facts:where(.intro__card .intro__facts) {
			display: grid;
			grid-auto-columns: minmax(min-content, auto);
			grid-auto-flow: column;
		}
		.intro__fact:where(.intro__card .intro__fact) {
			padding-block: 0;
			padding-inline: var(--so-space-lg);
		}
		.intro__fact:where(.intro__card .intro__fact:first-child) {
			padding-inline-start: 0;
		}
		.intro__fact:where(.intro__card .intro__fact:last-child) {
			padding-inline-end: 0;
		}
		.intro__fact:where(.intro__card .intro__fact + .intro__fact) {
			border-block-start: 0;
			border-inline-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		}
	}

	/* From desktop the words, the picture and the card share the site's grid. Each layout says only where the three
	   stand; a share of twelve is scaled to the site's columns and rounded once, so edges meet the grid's lines. */
	@media (min-width: 1024px) {
		.intro__content {
			--c: max(4, var(--so-grid-columns));
			--c3: round(max(1, var(--c) / 4), 1);
			--c4: round(max(1, var(--c) / 3), 1);
			--c5: round(max(1, var(--c) * 5 / 12), 1);
			--c6: round(max(1, var(--c) / 2), 1);
			--c7: round(max(1, var(--c) * 7 / 12), 1);
			--c8: round(max(1, var(--c) * 8 / 12), 1);
			/* The three pictured layouts that share a line: the copy’s columns, and one more for the card over it. */
			--copy: round(max(1, var(--c) * var(--intro-split) / 12), 1);
			--copy-card: round(max(1, var(--c) * (var(--intro-split) + 1) / 12), 1);
			--mirrored: round(max(1, var(--c) * var(--intro-mirrored-split) / 12), 1);
			--mirrored-card: round(max(1, var(--c) * (var(--intro-mirrored-split) + 1) / 12), 1);
			--beside: round(max(1, var(--c) * var(--intro-panel-split) / 12), 1);
			display: grid;
			grid-template-columns: repeat(var(--c), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: 0;
			align-items: start;
		}
		.intro__words {
			grid-row: 1;
			grid-column: 1 / span var(--c8);
			row-gap: var(--so-space-md);
		}
		.intro__card {
			max-width: none;
			margin-block-start: 0;
		}

		/* Words first, no picture: the words keep seven columns and the card stands in the last four, its foot below the
		   ground's. Picture first mirrors it. */
		.intro__words:where(.intro--carded .intro__words) {
			grid-column: 1 / span var(--c7);
			padding-block-end: calc(var(--intro-hang) + var(--intro-pad));
		}
		.intro__card {
			grid-row: 1;
			grid-column: span var(--c4) / -1;
			align-self: end;
		}
		.intro__words:where(.intro--layout-media-start .intro__words) {
			grid-column: span var(--c7) / -1;
		}
		.intro__card:where(.intro--layout-media-start .intro__card) {
			grid-column: 1 / span var(--c4);
		}

		/* With a picture it hangs from the header, and the card crosses a column onto it. */
		.intro__inner:where(.intro--pictured .intro__inner) {
			padding-block: 0;
		}
		:where(.intro--pictured) .intro__content {
			grid-template-rows: minmax(0, 1fr) auto;
		}
		.intro__words:where(.intro--pictured .intro__words) {
			grid-column: 1 / span var(--copy);
			align-self: center;
			padding-block: var(--so-space-2xl) var(--so-space-lg);
		}
		/* With no card the words centre on the ground they stand on, which ends above the picture's foot. */
		.intro__words:where(.intro--pictured:not(.intro--carded) .intro__words) {
			padding-block: var(--so-space-2xl) calc(2 * var(--so-space-2xl) + var(--so-space-xs));
		}
		.intro__figure {
			grid-row: 1 / -1;
			grid-column: calc(var(--copy) + 1) / -1;
			align-self: start;
			width: 100%;
			aspect-ratio: auto;
			height: 0;
			min-height: max(27rem, 100% - var(--so-space-lg));
			margin-block: 0 var(--so-space-lg);
			margin-inline: 0;
			border-end-start-radius: var(--so-radius-lg);
			border-end-end-radius: var(--so-radius-lg);
		}
		.intro__card:where(.intro__figure + .intro__card) {
			grid-row: 2;
			grid-column: 1 / span var(--copy-card);
			margin-block-start: 0;
			margin-inline-start: calc(-1 * var(--so-space-card-inset, var(--so-space-lg)));
			container: intro-card / inline-size;
		}
		.intro__words:where(.intro--layout-media-start.intro--pictured .intro__words) {
			grid-column: span var(--mirrored) / -1;
		}
		.intro__card:where(.intro--layout-media-start .intro__figure + .intro__card) {
			grid-column: span var(--mirrored-card) / -1;
			margin-inline-start: 0;
		}
		.intro__figure:where(.intro--layout-media-start .intro__figure) {
			grid-column: 1 / span calc(var(--c) - var(--mirrored));
			width: calc(100% + var(--intro-edge) - var(--so-space-lg));
			margin-inline: calc(-1 * var(--intro-edge)) 0;
			border-end-start-radius: 0;
		}

		/* Split: a panel of the opening colour from the last five columns to the page's edge; the picture is framed by it
		   and the card stands over its side. */
		:where(.intro--layout-split .intro__content)::before {
			content: '';
			grid-row: 1 / -1;
			grid-column: span var(--intro-panel-span, var(--c5)) / -1;
			align-self: stretch;
			margin-inline-end: calc(-1 * var(--intro-edge));
			margin-block: calc(-1 * var(--intro-pad)) var(--intro-hang);
			background: var(--intro-panel);
		}
		.intro:where(.intro--layout-split.intro--pictured) {
			--intro-hang: calc(var(--so-space-2xl) * var(--intro-hang-scale));
		}
		:where(.intro--layout-split.intro--pictured .intro__content)::before {
			--intro-panel-span: calc(var(--c) - var(--beside));
			margin-block-start: 0;
		}
		.intro__words:where(.intro--layout-split .intro__words) {
			grid-column: 1 / span var(--beside);
			align-self: center;
			padding-inline-end: var(--so-space-lg);
		}
		.intro__figure:where(.intro--layout-split .intro__figure) {
			position: relative;
			grid-column: calc(var(--beside) + 1) / -2;
			width: auto;
			min-height: 26rem;
			margin-block: var(--so-space-lg);
			margin-inline: var(--so-space-lg) 0;
			border-radius: var(--so-radius-lg);
		}
		.intro__card:where(.intro--layout-split .intro__card) {
			position: relative;
			grid-row: 1 / -1;
			grid-column: span var(--c3) / -1;
			margin-inline-start: 0;
		}
		.intro__card:where(.intro--layout-split:not(.intro--pictured) .intro__card) {
			grid-column: span var(--c4) / -1;
		}

		/* Centred: the words over the card, which lies across the foot of the ground or of a wide picture. */
		.intro__words:where(.intro--layout-centered .intro__words) {
			grid-column: 1 / -1;
			align-items: center;
			text-align: center;
			padding-block-end: var(--so-space-lg);
		}
		.intro__words:where(.intro--layout-centered:not(.intro--carded, .intro--pictured) .intro__words) {
			padding-block-end: 0;
		}
		.intro__card:where(.intro--layout-centered .intro__card) {
			grid-row: 3;
			grid-column: 1 / -1;
			justify-self: center;
			flex-flow: row wrap;
			align-items: center;
			justify-content: space-between;
			column-gap: var(--so-space-2xl);
			width: fit-content;
			max-width: 100%;
			margin-inline: 0;
			container: none;
		}
		:is(.intro__facts):where(.intro--layout-centered .intro__card .intro__facts) {
			flex-flow: row wrap;
			column-gap: var(--so-space-2xl);
		}
		.intro__fact:where(.intro--layout-centered .intro__card .intro__fact) {
			padding-block: 0;
			border-block-start: 0;
		}
		:where(.intro--layout-centered .intro__card) :global(.intro__action--card) {
			width: auto;
			border-block-start: 0;
		}
		:where(.intro--layout-centered.intro--pictured) .intro__content {
			grid-template-rows: auto auto auto;
		}
		/* A wide crop of people sitting keeps their faces whole. */
		:where(.intro--layout-centered .intro__figure) :global(.intro__media) {
			object-position: 50% 18%;
		}
		.intro__figure:where(.intro--layout-centered .intro__figure) {
			grid-row: 2 / -1;
			grid-column: 1 / -1;
			width: calc(100% + 2 * var(--intro-edge));
			height: clamp(22rem, 35cqw, 38rem);
			min-height: 0;
			margin-inline: calc(-1 * var(--intro-edge));
			border-radius: 0;
		}
		.intro:where(.intro--layout-centered.intro--pictured) {
			--intro-hang: calc(12rem * var(--intro-hang-scale));
		}

		/* Headline: the title across the page; its sentence at the start beneath it, the facts or the picture beside. */
		:where(.intro--layout-headline) .intro__words {
			display: contents;
		}
		:is(.intro__breadcrumb, .intro__title):where(.intro--layout-headline *) {
			grid-column: 1 / -1;
		}
		.intro__copy:where(.intro--layout-headline .intro__copy) {
			grid-row: 3;
			grid-column: 1 / span var(--c4);
			padding-block: var(--so-space-lg) 0;
		}
		.intro__copy:where(.intro--layout-headline:not(.intro--carded, .intro--pictured) .intro__copy) {
			grid-column: 1 / span var(--c7);
		}
		.intro__copy:where(.intro--layout-headline.intro--carded:not(.intro--pictured) .intro__copy) {
			padding-block-end: calc(var(--intro-hang) + var(--so-space-lg));
		}
		:where(.intro--layout-headline) .intro__content {
			grid-template-rows: auto auto minmax(0, 1fr) auto;
		}
		.intro__title:where(.intro--layout-headline.intro--pictured .intro__title) {
			padding-block: var(--so-space-2xl) 0;
		}
		.intro__card:where(.intro--layout-headline .intro__card) {
			grid-row: 3;
			grid-column: span var(--c7) / -1;
			margin-block-start: var(--so-space-lg);
			container: intro-card / inline-size;
		}
		.intro__figure:where(.intro--layout-headline .intro__figure) {
			grid-row: 3 / -1;
			grid-column: span var(--c8) / -1;
			width: calc(100% + var(--intro-edge) - var(--so-space-lg));
			min-height: max(24rem, 100% - var(--so-space-lg));
			margin-block-start: var(--so-space-lg);
			margin-inline: var(--so-space-lg) calc(-1 * var(--intro-edge));
			border-radius: 0;
			border-start-start-radius: var(--so-radius-lg);
			border-end-start-radius: var(--so-radius-lg);
			clip-path: polygon(var(--so-space-picture-slant, 0px) 0, 100% 0, 100% 100%, 0 100%);
		}
		.intro__figure:where(.intro--layout-headline:not(.intro--carded) .intro__figure) {
			min-height: max(24rem, 100% - var(--so-space-lg));
			margin-block-end: 0;
			border-radius: 0;
		}
		/* A wide crop of people keeps the tops of their heads. */
		:where(.intro--layout-headline .intro__figure) :global(.intro__media) {
			object-position: 50% 4%;
		}
		.intro__figure:where(.intro--layout-headline .intro__figure:dir(rtl)) {
			clip-path: polygon(0 0, calc(100% - var(--so-space-picture-slant, 0px)) 0, 100% 100%, 0 100%);
		}
		.intro__card:where(.intro--layout-headline .intro__figure + .intro__card) {
			grid-row: 4;
			grid-column: 1 / span var(--c5);
			margin-inline-start: 0;
		}

		/* Words on the card: the picture from edge to edge, the card low at its start and hanging from its foot. */
		.intro__figure:where(.intro--plated .intro__figure) {
			grid-column: 1 / -1;
			width: calc(100% + 2 * var(--intro-edge));
			min-height: max(27rem, 100% - var(--so-space-2xl));
			margin-inline: calc(-1 * var(--intro-edge));
			border-radius: 0;
		}
		/* Let a portrait sit clear of the card. A wide scene still runs from edge to edge. */
		.intro__figure:where(.intro--plated.intro--portrait .intro__figure) {
			grid-column: span var(--c8) / -1;
			width: calc(100% + var(--intro-edge));
			margin-inline-start: 0;
			border-end-start-radius: var(--so-radius-lg);
		}
		:where(.intro--portrait.intro--layout-centered) .intro__figure {
			height: clamp(28rem, 44cqw, 46rem);
		}
		:where(.intro--portrait .intro__figure) :global(.intro__media) {
			object-position: 50% 9%;
		}
		.intro__card:where(.intro--plated .intro__card) {
			grid-row: 1 / -1;
			grid-column: 1 / span var(--c6);
			margin-block-start: var(--intro-pad);
			margin-inline-start: 0;
			gap: var(--so-space-md);
		}
		.intro__card:where(.intro--plate-end .intro__card) {
			grid-column: span var(--c6) / -1;
		}
		.intro__figure:where(.intro--plate-end.intro--portrait .intro__figure) {
			grid-column: 1 / span var(--c8);
			margin-inline: calc(-1 * var(--intro-edge)) 0;
			border-end-start-radius: 0;
			border-end-end-radius: var(--so-radius-lg);
		}
		.intro__words:where(.intro--plated .intro__words) {
			padding: 0;
		}
	}
	/* A button only a phone shows: its form is further down there than on a wide page. */
	@media (min-width: 768px) {
		.intro__phone {
			display: none;
		}
	}
</style>
