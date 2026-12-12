<script>
	/**
	 * Page introduction: an inner page's title with a mono eyebrow and a line of copy, and with Breadcrumbs on, the
	 * trail from Home to the page above them. A compact title on the shared start edge, closed by a hairline.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'Product',
		heading = 'Plans, tasks and reviews in one place',
		markedWords = '',
		headingLevel = 'h1',
		lead = 'Taskline keeps a small team on the same page: plan the week, assign the work, review what ships.',
		showBreadcrumbs = false,
		variant_tone = 'muted',
		variant_layout = 'default',
		so_text,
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
	const hasContent = $derived(steps.length > 0 || has(eyebrow) || has(heading) || has(lead));
	const markAt = $derived(has(heading) && has(markedWords) ? heading.indexOf(markedWords) : -1);
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					{#if variant_layout === 'marked' && markAt >= 0}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>
							{heading.slice(0, markAt)}<span class="intro__phrase"><span class="intro__mark">{markedWords}</span></span>{heading.slice(markAt + markedWords.length)}
						</svelte:element>
					{:else if variant_layout === 'marked' && !has(markedWords)}
						<svelte:element this={headingLevel} class={['intro__heading', so_o?.heading]}><span data-so-text={so_text?.('heading')} class="intro__mark">{heading}</span></svelte:element>
					{:else}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* design-lint-allow-component spacing-budget: breadcrumb, eyebrow, heading and lead are four groups with their own gaps */
	/*
	 * A compact title block, start-aligned on the page's shared edge: the breadcrumb and the mono eyebrow above a
	 * heading and a lead held to reading width, closed by a hairline. The padding is a step under a section's, so
	 * the page's content comes up close.
	 */
	:where(.intro--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.intro--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.intro--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Product stage: an inner page opens on the colour its Home does, in the display size. */
	:where(.intro--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 84% 135%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.intro {
		align-content: center;
		--intro-muted: color-mix(in srgb, currentColor 68%, transparent);
		padding-block: var(--so-space-2xl);
		border-block-end: 1px solid color-mix(in srgb, currentColor 14%, transparent);
	}
	.intro__inner {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.intro__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		max-width: var(--so-container-reading);
	}
	.intro__content:where(.intro--tone-stage *) {
		max-width: 56rem;
	}

	/* The trail: mono, small, slash-separated, the page itself plain. */
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--intro-muted);
	}
	.intro__breadcrumb {
		margin-block-end: var(--so-space-md);
	}
	.intro__crumb:where(.intro__crumb + *)::before {
		content: '/';
		margin-inline: var(--so-space-xs);
		opacity: 0.6;
	}
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-width: 2.75rem;
		min-height: 2.75rem;
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: inherit;
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	:where(.intro__crumb) [aria-current='page'] {
		color: inherit;
		font-weight: var(--so-text-button-weight);
	}

	.intro__eyebrow {
		color: var(--intro-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	/* On the dark ground the eyebrow gets the mint marker the theme keeps for dark grounds. */
	:where(.intro--tone-inverse) .intro__eyebrow::before {
		content: '';
		display: inline-block;
		width: 0.5em;
		height: 0.5em;
		margin-inline-end: 0.75em;
		border-radius: calc(var(--so-radius-sm) / 6);
		background: var(--so-color-accent);
		vertical-align: 0.05em;
	}
	.intro__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.intro:where(.intro--tone-stage) {
		--intro-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		border-block-end: 0;
	}
	.intro__heading:where(.intro--tone-stage *) {
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.intro__lead {
		max-width: 36em;
		margin-block-start: var(--so-space-xs);
		color: var(--intro-muted);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@media (min-width: 1024px) {
		.intro {
			padding-block: var(--so-space-3xl);
		}
	}

	/* Marked: the title runs large across the page with the highlighter drawn behind each of its lines, as a
	   highlighter would leave it. The inline span keeps the mark behind the words. */
	.intro:where(.intro--layout-marked) {
		--intro-mark: var(--so-color-highlight, var(--so-color-surface-alt));
		border-block-end: 0;
		padding-block: var(--so-space-3xl) var(--so-space-xl);
	}
	/* The highlighter's colour is made for the page's own ink. On a dark ground or the stage the mark is a tint of the
	   words' colour instead, so it always shows and the title always reads on it. */
	.intro:where(.intro--layout-marked.intro--tone-inverse, .intro--layout-marked.intro--tone-stage) {
		--intro-mark: color-mix(in srgb, currentColor 20%, transparent);
	}
	.intro__content:where(.intro--layout-marked *) {
		align-items: stretch;
		gap: 0;
		max-width: 62rem;
		text-wrap: balance;
	}
	.intro__eyebrow:where(.intro--layout-marked *) {
		margin-block-end: var(--so-space-md);
	}
	.intro__heading:where(.intro--layout-marked *) {
		font-size: var(--so-text-display-size);
		line-height: 1.12;
		letter-spacing: var(--so-text-display-tracking);
	}
	/* Keep a short phrase together. A selection longer than the line can still wrap inside it. */
	.intro__phrase {
		display: inline-block;
		max-inline-size: 100%;
		vertical-align: top;
	}
	.intro__mark {
		padding-inline: 0.06em;
		margin-inline-start: -0.06em;
		background-image: linear-gradient(transparent 46%, var(--intro-mark) 46% 88%, transparent 88%);
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	.intro__lead:where(.intro--layout-marked *) {
		margin-block-start: var(--so-space-lg);
		text-wrap: pretty;
	}
	.intro__lead:where(.intro--layout-marked :is(.intro__eyebrow, .intro__breadcrumb) + *) {
		margin-block-start: max(0px, calc(var(--so-space-lg) - var(--so-space-md)));
	}
</style>
