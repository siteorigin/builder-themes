<script>
	/**
	 * An inner page's opening: on paper, close under the header, the trail from Home in small type, then the eyebrow,
	 * the page's title large in the serif and a line on what the page covers. Start-aligned on the page's edge, with
	 * less air above than a section takes, so the title is the first thing read.
	 *
	 * Three layouts. Standard: the words on the section's own ground. Plaque: the theme's deep panel stands on the
	 * section's foot, under the trail, as it does on Home. Statement: the title at display size in the brand colour, with
	 * the line on what the page covers beside it.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'Our approach',
		heading = 'How we plan with you, from the first conversation onwards',
		headingLevel = 'h1',
		lead = 'What we do in the first months, what it costs, and how we stay in touch for the years after.',
		showBreadcrumbs = true,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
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
	const hasContent = $derived(steps.length > 0 || has(eyebrow) || has(heading) || has(lead) || has(actionLabel));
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
				<div class={['intro__words', variant_layout === 'plaque' && 'intro__words--tone-inverse']}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(actionLabel)}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['intro__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	/* Closer under the header than a section's air, and as much below: the title opens the page. */
	.intro {
		display: grid;
		align-content: center;
		/* A page's title needs less air on a phone, where 72px above it is a fifth of the first screen. */
		padding-block: clamp(var(--so-space-2xl), 1.5rem + 3vw, var(--so-space-3xl));
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.intro) {
		--intro-mark: var(--so-color-brand);
		--intro-quiet: var(--so-color-muted);
		--intro-rule: var(--so-color-border);
	}
	:where(.intro--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The paper hairline all but vanishes on linen: here it is mixed from the ink, as across the theme. */
	:where(.intro--tone-muted) {
		--intro-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.intro--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--intro-mark: var(--so-color-accent);
		--intro-quiet: var(--so-color-on-inverse);
		--intro-rule: color-mix(in srgb, currentColor 40%, transparent);
	}

	.intro__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.intro__content,
	.intro__words {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	/* The trail: small, quiet, each step parted by a thin slash; the page itself in the text's own colour. Each step
	   is a fingertip tall, its extra height taken back from the margins so the title doesn't move. */
	.intro__breadcrumb {
		margin-block: -0.5rem calc(var(--so-space-xl) - 0.5rem);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	/* Each link is a fingertip tall; the current page's name keeps its own line height, so a long name that wraps
	   reads as one name. */
	.intro__crumb {
		display: inline-flex;
		align-items: center;
	}
	:where(.intro__crumb + .intro__crumb)::before {
		content: '/';
		content: '/' / '';
		margin-inline: var(--so-space-xs);
		color: var(--intro-rule);
	}
	/* The pages above are quiet links; the page you are on stands in the section's ink. */
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: 2.75rem;
		color: var(--intro-quiet);
		text-decoration: none;
		transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: var(--intro-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}

	.intro__eyebrow {
		color: var(--intro-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.intro__eyebrow) + .intro__heading {
		margin-block-start: var(--so-space-xs);
	}
	.intro__heading {
		max-width: 16em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.intro__inner) :global(.intro__action) {
		margin-block-start: var(--so-space-xl);
	}
	@media (max-width: 767.98px) {
		:where(.intro__inner) :global(.intro__action) {
			width: 100%;
		}
	}
	.intro__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The plaque: the deep panel on linen, its foot on the section's, the trail above it on the linen. */
	.intro:where(.intro--layout-plaque) {
		padding-block: var(--so-space-lg) 0;
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--intro-quiet: var(--so-color-muted);
		--intro-rule: color-mix(in srgb, currentColor 40%, transparent);
	}
	.intro__breadcrumb:where(.intro--layout-plaque .intro__breadcrumb) {
		margin-block: 0 var(--so-space-sm);
	}
	.intro__words:where(.intro--layout-plaque .intro__words) {
		--intro-mark: var(--so-color-accent);
		align-self: stretch;
		margin-inline: calc(var(--so-space-sm) - var(--so-container-gutter));
		padding: var(--so-space-plaque, var(--so-space-2xl));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		outline: var(--so-border-plaque, 0 solid transparent);
		outline-offset: calc(-1 * var(--so-space-sm));
	}
	.intro__heading:where(.intro--layout-statement .intro__heading) {
		max-width: 20em;
		color: var(--intro-title, var(--so-color-brand));
		font-size: calc(var(--so-text-display-size) * 1.08);
		line-height: var(--so-text-display-line-height);
	}
	:where(.intro--layout-statement.intro--tone-inverse) {
		--intro-title: var(--so-color-on-inverse);
	}
	@media (min-width: 768px) {
		.intro__words:where(.intro--layout-plaque .intro__words) {
			margin-inline: 0;
			padding-block: var(--so-space-2xl);
		}
		.intro__heading:where(.intro--layout-plaque .intro__heading) {
			font-size: var(--so-text-display-size);
		}
	}
	/* Wide screens: the plaque's title at its start, what the page covers beside it on the title's last line. */
	@media (min-width: 1024px) {
		.intro__words:where(.intro--layout-plaque .intro__words:has(.intro__heading):has(.intro__lead)) {
			display: grid;
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: calc(2 * var(--so-grid-gutter));
			align-items: end;
			justify-items: start;
		}
		.intro__eyebrow:where(.intro--layout-plaque .intro__eyebrow) {
			grid-column: 1 / -1;
		}
		.intro__lead:where(.intro--layout-plaque .intro__lead) {
			margin-block: 0 0.5em;
		}
		:where(.intro--layout-plaque .intro__words) :global(.intro__action) {
			grid-column: 1 / -1;
		}
	}
</style>
