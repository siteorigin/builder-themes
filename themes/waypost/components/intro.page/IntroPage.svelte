<script>
	/**
	 * Page introduction: a large title at the start with its location as the eyebrow, and the page's one-line summary
	 * set in a rail beside it from desktop, on a band of the site's own introduction colour, so an inner page opens as
	 * plainly in the site's character as Home does. With Breadcrumbs on, the trail from Home to the page sits small above
	 * the title. Compact on purpose: the page moves on to its content, with no repeated scenery.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'Alder House, River Valley',
		heading = 'Rooms at Alder House',
		headingLevel = 'h1',
		lead = 'Fourteen rooms in a country house above the river, each with a view of the garden or the valley.',
		showBreadcrumbs = false,
		variant_tone = 'panel',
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
	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasContent = $derived(steps.length > 0 || hasTitle || has(lead));
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['intro__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['intro__content', hasTitle && has(lead) && 'intro__content--rail', so_o?.content]}>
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
										<span class="intro__crumb-here" aria-current="page">{step.name}</span>
									{/if}
								</li>
							{/each}
						</ol>
					</nav>
				{/if}
				{#if hasTitle}
					<div class="intro__title">
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* The grounds: each tone paints its own, from the core tokens. */
	.intro {
		--intro-rule: var(--so-color-border);
		padding-block: var(--so-space-2xl) var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.intro:where(.intro--tone-panel) {
		background-color: var(--so-color-intro, var(--so-color-surface-alt));
		color: var(--so-color-intro-text, var(--so-color-text));
		--intro-label: currentColor;
		--intro-crumb: currentColor;
		--intro-lead: currentColor;
	}
	.intro:where(.intro--tone-muted) {
		background-color: var(--so-color-surface-alt);
		--intro-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.intro:where(.intro--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--intro-rule: color-mix(in srgb, var(--so-color-on-inverse) 26%, transparent);
	}

	.intro__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The content is one block: breadcrumb, then the title, then (from desktop) the summary in a rail
	   beside it. */
	.intro__content {
		display: grid;
		gap: var(--so-space-md);
	}
	/* On the page's own grounds it is ruled off below; a band of its own colour ends by itself. */
	.intro__content:where(.intro:not(.intro--tone-panel) *) {
		padding-block-end: var(--so-space-lg);
		border-block-end: 1px solid var(--intro-rule);
	}

	.intro__breadcrumb {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.intro__crumb {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
	}
	/* A slash between the steps, drawn as a hairline stroke so it reads in every face and mirrors on right-to-left pages. */
	:where(.intro__crumb + .intro__crumb)::before {
		content: '';
		width: 1px;
		height: 0.9em;
		background: color-mix(in srgb, currentColor 45%, transparent);
		rotate: 25deg;
	}
	.intro__crumb-link,
	.intro__crumb-here {
		display: inline-flex;
		align-items: center;
		color: var(--intro-crumb, var(--so-color-muted));
	}
	.intro:where(.intro--tone-inverse) {
		--intro-crumb: var(--so-color-on-inverse);
	}
	.intro__crumb-link {
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.2em;
	}
	.intro__crumb-here {
		color: inherit;
		font-weight: var(--so-text-button-weight);
	}
	@media (pointer: coarse) {
		.intro__crumb-link {
			min-height: 44px;
			min-width: 44px;
		}
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			text-decoration-color: currentColor;
		}
	}

	.intro__title {
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.intro__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--intro-label, var(--so-color-brand));
	}
	:where(.intro--tone-inverse) .intro__eyebrow {
		color: var(--so-color-accent);
	}
	.intro__heading {
		font-family: var(--so-text-h1-family);
		font-size: calc(var(--so-text-h1-size) * 1.12);
		text-wrap: balance;
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.intro__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--intro-lead, var(--so-color-muted));
	}
	:where(.intro--tone-inverse) .intro__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	@media (min-width: 1024px) {
		.intro {
			padding-block: var(--so-space-3xl) var(--so-space-2xl);
		}
		.intro__content--rail {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			column-gap: var(--so-space-3xl);
			align-items: end;
		}
		/* The breadcrumb takes the row above both. */
		.intro__breadcrumb {
			grid-column: 1 / -1;
		}
	}
</style>
