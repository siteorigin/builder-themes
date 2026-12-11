<script>
	/**
	 * Page introduction: a publication's page header, not a banner. A small breadcrumb trail when Breadcrumbs are on,
	 * a kicker, a plain sans title, a serif deck, and a hairline under it all, everything start-aligned.
	 *
	 * The strong move: a compact, ruled header. The title sits on the page's own ground (no band, no centring) and the
	 * hairline foot is the only decoration, so a very long title or no deck at all still reads as the top of a page.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'A title for this page',
		headingLevel = 'h1',
		lead = 'A sentence that says what this page covers.',
		showBreadcrumbs = false,
		variant_tone = 'default',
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
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
									{#if i > 0}<span class="intro__sep" aria-hidden="true">/</span>{/if}
									{#if i < steps.length - 1}
										<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
									{:else}
										<span class="intro__current" aria-current="page">{step.name}</span>
									{/if}
								</li>
							{/each}
						</ol>
					</nav>
				{/if}
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens; the section sits on the page by default, never in a band. */
	.intro {
		padding-block: var(--so-space-xl) 0;
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--intro-rule: var(--so-color-border);
		--intro-quiet: var(--so-color-muted);
	}
	.intro:where(.intro--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.intro:where(.intro--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--intro-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--intro-quiet: var(--so-color-accent);
	}

	.intro__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block-end: var(--so-space-lg);
		border-block-end: 1px solid var(--intro-rule);
	}

	.intro__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		max-width: calc(var(--so-container-reading) + 12rem);
		min-width: 0;
	}

	/* The breadcrumb: a small muted line of links, a slash between them, the page itself last and set apart by weight. */
	.intro__breadcrumb {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--intro-quiet);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-xs);
	}
	.intro__crumb {
		display: inline-flex;
		align-items: center;
		column-gap: var(--so-space-xs);
		min-block-size: 44px;
		min-inline-size: 0;
		overflow-wrap: anywhere;
	}
	.intro__sep {
		opacity: 0.6;
	}
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-block-size: inherit;
		min-inline-size: 44px;
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			text-decoration-color: currentColor;
			text-decoration-thickness: 2px;
		}
	}
	.intro__current {
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-text);
	}
	:where(.intro--tone-inverse) .intro__current {
		color: var(--so-color-on-inverse);
	}

	.intro__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-brand);
	}
	:where(.intro--tone-inverse) .intro__eyebrow {
		color: var(--so-color-accent);
	}

	.intro__heading {
		max-width: 22em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}

	/* The deck: serif, a size above reading text, held to a reading measure. */
	.intro__lead {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}
</style>
