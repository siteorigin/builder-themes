<script>
	/**
	 * Page introduction, Solway's opening for an inner page, the home page's opening at a quieter scale. The title and
	 * one orienting sentence sit in a soft, rounded panel inset from the page's edges (the panel the home page's hero
	 * becomes when it has no picture), the sentence directly under the title as one reading block. A page with
	 * practical facts of its own (what a first appointment costs, how long it lasts, how to pay) gathers them with its
	 * next step into a small visit card, the white card the home page opens on and every page closes on, which hangs
	 * from the foot of the panel. A single fact with no next step is a quiet note under the sentence instead, and with
	 * no facts the next step is a text link there. Breadcrumbs are off unless asked for, and then small and muted. An
	 * introduction with nothing to show is left out of the page, panel and all; the editor's Edit (so_editing) keeps it,
	 * to be filled.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'What to expect at your first appointment',
		headingLevel = 'h1',
		lead = 'A short guide to the first visit: how long it lasts, what to bring with you and what happens at the end.',
		facts = [],
		actionLabel = '',
		actionLink = null,
		showBreadcrumbs = false,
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

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	// A fact needs its words: an icon alone says nothing, so a fact without text is left out.
	const shownFacts = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.label)));
	// The next step needs both its words and somewhere to go: a label whose link is not set yet is not a next step.
	const acts = $derived(has(actionLabel) && has(actionLink));
	// The card gathers facts with somewhere to go: two or more facts, or one with the next step. A lone fact with no
	// next step is a note under the sentence; a card around it would be a box for one line.
	const carded = $derived(shownFacts.length > 1 || (shownFacts.length === 1 && acts));
	const noted = $derived(shownFacts.length === 1 && !acts);
	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasCopy = $derived(has(lead) || noted || (!carded && acts));
	const hasContent = $derived(steps.length > 0 || hasTitle || hasCopy || carded);
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

<!-- An introduction with nothing to show is left out of the page; in Edit it stays to be filled. -->
{#if hasContent || so_editing}
<section
	class={['intro', 'so-section', `intro--tone-${variant_tone}`, carded && 'intro--carded', !has(lead) && !carded && !noted && 'intro--title-only', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['intro__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['intro__content', so_o?.content]}>
				{#if steps.length}
					<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
					<nav class="intro__breadcrumb" aria-labelledby={nameId}>
						<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
						<ol class="intro__crumbs">
							{#each steps as step, i (i)}
								<li class="intro__crumb">
									{#if i > 0}<span class="intro__crumb-mark" aria-hidden="true">/</span>{/if}
									{#if i < steps.length - 1}
										<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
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
				{#if hasCopy}
					<div class={['intro__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if noted}
							<ul role="list" class={['intro__facts', 'intro__facts--note', so_o?.facts]}>
								{#each facts ?? [] as item (item.id)}
									{#if shownFacts.includes(item)}
										<li class={['intro__fact', so_o?.fact, so_oi?.[item.id]?.fact]}>
											{#if has(item.icon)}<SoIcon name={item.icon} class={['intro__fact-icon', so_o?.factIcon]} />{/if}
											<span data-so-text={so_text?.('facts.label', item.id)} class="intro__fact-label">{item.label}</span>
										</li>
									{/if}
								{/each}
							</ul>
						{/if}
						{#if !carded && acts}
							<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['intro__action', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if carded}
					<!-- The visit card: a light surface of its own (so-surface), whatever the panel's tone. -->
					<div class={['intro__card', 'so-surface', acts && 'intro__card--acts', so_o?.card]}>
						<ul role="list" class={['intro__facts', so_o?.facts]}>
							{#each facts ?? [] as item (item.id)}
								{#if shownFacts.includes(item)}
									<li class={['intro__fact', so_o?.fact, so_oi?.[item.id]?.fact]}>
										{#if has(item.icon)}<SoIcon name={item.icon} class={['intro__fact-icon', so_o?.factIcon]} />{/if}
										<span data-so-text={so_text?.('facts.label', item.id)} class="intro__fact-label">{item.label}</span>
									</li>
								{/if}
							{/each}
						</ul>
						{#if acts}
							<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['intro__action', 'intro__action--card', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section is the page's own ground; its tone paints the panel inside it (the Container part), as the closing
	   appointment panel's does, so the opening sits a short step under the header rather than as a band across it. */
	.intro {
		align-content: center;
		--intro-panel: transparent;
		--intro-pad: var(--so-space-lg) var(--so-space-md);
		--intro-pad-end: var(--so-space-lg);
		--intro-hang: 0px;
		/* A short step under the header and a shorter one after the panel: the next section's own padding does the rest. */
		padding-block: var(--so-space-md) var(--so-space-xs);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.intro:where(.intro--tone-muted) {
		--intro-panel: color-mix(in srgb, var(--so-color-brand) 7%, var(--so-color-surface-alt));
	}
	.intro:where(.intro--tone-inverse) {
		--intro-panel: var(--so-color-inverse);
	}
	.intro:where(.intro--carded) {
		--intro-hang: var(--so-space-md);
	}

	/* The Container part: the soft panel, rounded like the home page's, its padding the panel's own. With the default
	   tone there is no panel, only the words on the page. A visit card hangs the hang's depth below its foot, so the
	   panel keeps that much free beneath it. */
	.intro__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding: var(--intro-pad);
		padding-block-end: var(--intro-pad-end);
		margin-block-end: var(--intro-hang);
		border-radius: var(--so-radius-lg);
		background: var(--intro-panel);
		/* The card stands beside the title by the panel's own width, so a panel an owner narrows keeps the stack. */
		container-type: inline-size;
	}
	:where(.intro--tone-inverse) .intro__inner {
		color: var(--so-color-on-inverse);
	}
	:where(.intro--tone-default) .intro__inner {
		padding-inline: 0;
	}
	/* The Copy part: one column on a phone and a tablet, the sentence under the title. From desktop the title and the
	   sentence keep the first seven of twelve columns and the visit card stands in the last four. */
	.intro__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}

	.intro__breadcrumb {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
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
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.intro__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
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

	/* The Card part: the page's facts as rows a hairline apart, then its next step under a hairline of its own. A white
	   surface with a hairline; it rests flat unless it carries the next step, when it takes the theme's one resting
	   shadow, as the home page's card does. It hangs below the panel by the hang. */
	.intro__card {
		display: flex;
		flex-direction: column;
		min-width: 0;
		margin-block-end: calc(-1 * var(--intro-pad-end) - var(--intro-hang));
		padding: var(--so-space-xs) var(--so-space-md);
		border: 1px solid color-mix(in srgb, var(--so-color-border) 70%, transparent);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	.intro__card:where(.intro__card--acts) {
		box-shadow: var(--so-shadow-md);
	}
	.intro__facts {
		display: flex;
		flex-direction: column;
		font-variant-numeric: tabular-nums;
	}
	.intro__fact {
		display: flex;
		align-items: start;
		gap: var(--so-space-sm);
		min-width: 0;
		padding-block: var(--so-space-xs);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.intro__fact:where(.intro__card .intro__fact + .intro__fact) {
		border-block-start: 1px solid var(--so-color-border);
	}
	/* A lone fact under the sentence is a note: no rows, no hairlines. */
	:where(.intro__facts--note) .intro__fact {
		padding-block: 0;
	}
	/* The words' first line sits on the middle of the icon's tile (2.05em tall), however many lines they run to. */
	.intro__fact-label {
		min-width: 0;
		padding-block-start: max(0px, calc((2.05em - 1lh) / 2));
	}
	/* Solway's mark: each fact's icon on a small softly squared tile washed with the warm accent. */
	:where(.intro__fact) :global(.intro__fact-icon) {
		flex: none;
		box-sizing: content-box;
		width: 1.15em;
		height: 1.15em;
		padding: 0.45em;
		border-radius: var(--so-radius-sm);
		background: color-mix(in srgb, var(--so-color-accent) 45%, var(--so-color-surface));
		box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--so-color-brand-strong) 12%, transparent);
		color: var(--so-color-brand-strong);
	}
	:where(.intro--tone-inverse .intro__facts--note) :global(.intro__fact-icon) {
		background: color-mix(in srgb, var(--so-color-on-inverse) 12%, transparent);
		color: var(--so-color-accent);
	}
	/* The next step closes the card, a full-width row under its own hairline, still 44px tall. */
	:where(.intro__card) :global(.intro__action--card) {
		width: 100%;
		padding-block: max(0.2em, calc((44px - 1lh) / 2));
		border-block-start: 1px solid var(--so-color-border);
	}

	/* A title on its own (the page layouts, an imported page) keeps a compact panel. */
	.intro:where(.intro--title-only) {
		--intro-pad: var(--so-space-lg) var(--so-space-md);
		--intro-pad-end: var(--so-space-lg);
	}

	@media (min-width: 768px) {
		.intro {
			--intro-pad: var(--so-space-xl);
			--intro-pad-end: var(--so-space-xl);
			padding-block: var(--so-space-xl) var(--so-space-md);
		}
		.intro:where(.intro--carded) {
			--intro-hang: var(--so-space-xl);
		}
		.intro__card {
			max-width: 32rem;
			padding-inline: var(--so-space-lg);
		}
	}

	@media (min-width: 1024px) {
		.intro {
			--intro-pad: var(--so-space-2xl);
			--intro-pad-end: var(--so-space-2xl);
		}
		.intro:where(.intro--title-only) {
			--intro-pad: var(--so-space-lg) var(--so-space-2xl);
			--intro-pad-end: var(--so-space-lg);
		}
	}

	@container (min-width: 48rem) {
		.intro__content {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-md);
			align-items: start;
		}
		.intro__breadcrumb {
			grid-column: 1 / -1;
		}
		/* Without a card the title and its sentence take eight of twelve columns, one reading block. */
		:is(.intro__title, .intro__copy) {
			grid-column: 1 / span round(max(1, min(var(--so-grid-columns) - 1, var(--so-grid-columns) * 8 / 12)), 1);
		}
		/* With a card they keep seven, and the card takes the last four, its foot below the panel's. */
		:where(.intro--carded) .intro__content {
			grid-template-rows: auto auto 1fr;
		}
		:where(.intro--carded) :is(.intro__title, .intro__copy) {
			grid-column: 1 / span round(max(1, min(var(--so-grid-columns) - 1, var(--so-grid-columns) * 7 / 12)), 1);
		}
		.intro__card {
			grid-row: 1 / span 3;
			grid-column: span round(max(1, min(var(--so-grid-columns) - 1, var(--so-grid-columns) * 4 / 12)), 1) / -1;
			align-self: end;
			max-width: none;
		}
		:where(.intro__content:has(> .intro__breadcrumb)) .intro__card {
			grid-row: 2 / span 2;
		}
	}
</style>
