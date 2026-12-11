<script>
	/**
	 * Page introduction, Cruet's printed title: an inner page's title set like the head of a printed menu (an eyebrow, the
	 * title, then a double rule: a heavy ink line over a hairline) with the page's one-line description under the rule as
	 * its standfirst, and with Breadcrumbs on, the trail from Home to the page above them.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'The menu',
		heading = 'What we are cooking this week',
		headingLevel = 'h1',
		lead = 'A short menu that changes with the market, written out the way we write it in the kitchen. Tell us about anything you cannot eat and we will plan around it.',
		showBreadcrumbs = false,
		variant_tone = 'muted',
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
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground and the ink of the title rule: the text's own colour, or the ground's text on dark. */
	:where(.intro--tone-default) {
		--intro-ink: var(--so-color-text);
		--intro-edge: var(--so-color-border);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.intro--tone-muted) {
		--intro-ink: var(--so-color-text);
		--intro-edge: var(--so-color-border);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.intro--tone-inverse) {
		--intro-ink: var(--so-color-on-inverse);
		--intro-edge: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* A compact band: a page introduction is the one section that sets less room than the standard (DESIGN 3.3). */
	.intro {
		padding-block: var(--so-space-2xl);
	}
	.intro__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.intro__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}

	/* The breadcrumb: the trail in small muted type, parted by slashes, each link a 44 px target. */
	.intro__breadcrumb {
		margin-block-end: var(--so-space-xs);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.intro--tone-inverse) .intro__crumbs {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.intro__crumb {
		display: flex;
		align-items: center;
	}
	:where(.intro__crumb + .intro__crumb)::before {
		content: '/';
		margin-inline: var(--so-space-xs);
		color: color-mix(in srgb, currentColor 55%, transparent);
	}
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	:where(.intro__crumb) [aria-current='page'] {
		color: var(--so-color-text);
	}
	:where(.intro--tone-inverse .intro__crumb) [aria-current='page'] {
		color: var(--so-color-on-inverse);
	}

	.intro__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--so-color-brand);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.intro--tone-inverse) .intro__eyebrow {
		color: var(--so-color-accent);
	}

	.intro__heading {
		align-self: stretch;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform);
	}
	/* The double rule beneath the title: a heavy ink line over a hairline, as under a printed masthead. */
	.intro__heading::after {
		content: '';
		display: block;
		block-size: 4px;
		margin-block-start: var(--so-space-lg);
		border-block-start: 2px solid var(--intro-ink);
		border-block-end: 1px solid var(--intro-edge);
	}

	.intro__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		color: var(--so-color-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.intro--tone-inverse) .intro__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: var(--so-color-text);
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
		:where(.intro--tone-inverse) .intro__crumb-link:where(:hover) {
			color: var(--so-color-on-inverse);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.intro__crumb-link {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
</style>
