<script>
	/**
	 * Page introduction, Cruet's printed title: an inner page's title set like the head of a printed menu (an eyebrow, the
	 * title, then a double rule: a heavy ink line over a hairline) with the page's one-line description under the rule as
	 * its standfirst, and with Breadcrumbs on, the trail from Home to the page above them. Under the standfirst an
	 * optional row of links leads to the page's own parts further down (a Menus page's Dinner and Weekend lunch), set as
	 * a menu's course links are: a dotted hairline above and below, an olive diamond before each.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'The menu',
		heading = 'What we are cooking this week',
		headingLevel = 'h1',
		lead = 'A short menu that changes with the market, written out the way we write it in the kitchen. Tell us about anything you cannot eat and we will plan around it.',
		showBreadcrumbs = false,
		links = [],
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
	// The links to the page's parts that have both a label and somewhere to go.
	const jumps = $derived(Array.isArray(links) ? links.filter((item) => has(item?.label) && has(item?.link)) : []);
	const hasContent = $derived(steps.length > 0 || has(eyebrow) || has(heading) || has(lead) || jumps.length > 0);
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
	const headingId = `so-intro:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, variant_tone === 'default' && 'intro--spacing-none', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
					<svelte:element this={headingLevel} id={headingId} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if jumps.length}
					<!-- Named by the page's title, in its own language. -->
					<nav class={['intro__contents', so_o?.links]} aria-labelledby={has(heading) ? headingId : undefined}>
						<ul class="intro__jumps" role="list">
							{#each jumps as item (item.id)}
								<li class="intro__jump-item"><SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="plain" class="intro__jump">{item.label}</SoLink></li>
							{/each}
						</ul>
					</nav>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground and its inks. The default is the opening ground the header stands on, so an inner page
	   begins as its home page does. The title rule is the ground's text colour, its
	   hairline the same ink at 40% (the share the other masthead rules take), so it holds on the tan band too. */
	:where(.intro--tone-default) {
		--intro-ink: var(--so-color-on-opening, var(--so-color-text));
		--intro-quiet: var(--so-color-opening-muted, var(--so-color-muted));
		--intro-label: var(--so-color-opening-accent, var(--so-color-brand));
		--intro-mark: var(--so-color-opening-accent, var(--so-color-olive, var(--so-color-muted)));
		--intro-edge: color-mix(in srgb, var(--intro-ink) 40%, transparent);
		background-color: var(--so-color-opening, var(--so-color-background));
		color: var(--intro-ink);
	}
	:where(.intro--tone-muted) {
		--intro-ink: var(--so-color-text);
		--intro-quiet: var(--so-color-muted);
		--intro-label: var(--so-color-brand);
		--intro-mark: var(--so-color-olive, var(--so-color-muted));
		--intro-edge: color-mix(in srgb, var(--so-color-text) 40%, transparent);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.intro--tone-brand) {
		--intro-ink: var(--so-color-on-service, var(--so-color-on-brand));
		--intro-quiet: var(--intro-ink);
		--intro-label: var(--intro-ink);
		--intro-mark: var(--intro-ink);
		--intro-edge: color-mix(in srgb, var(--intro-ink) 55%, transparent);
		background-color: var(--so-color-service, var(--so-color-brand));
		color: var(--intro-ink);
	}
	:where(.intro--tone-inverse) {
		--intro-ink: var(--so-color-on-inverse);
		--intro-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		--intro-label: var(--so-color-accent);
		--intro-mark: var(--so-color-accent);
		--intro-edge: color-mix(in srgb, var(--so-color-on-inverse) 40%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* A compact band: a page introduction is the one section that sets less room than the standard (DESIGN 3.3). */
	.intro {
		align-content: center;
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
		color: var(--intro-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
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
		min-width: 44px;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	:where(.intro__crumb) [aria-current='page'] {
		color: var(--intro-ink);
	}

	.intro__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--intro-label);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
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
		block-size: 6px;
		margin-block-start: var(--so-space-lg);
		border-block-start: 2px solid var(--intro-ink);
		border-block-end: 1px solid var(--intro-edge);
	}

	.intro__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		color: var(--intro-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}

	/* The links to the page's parts: a row between dotted hairlines, an olive diamond before each, as a menu sets its
	   course links. */
	.intro__contents {
		align-self: stretch;
		margin-block-start: var(--so-space-lg);
		border-block: 1px dotted var(--intro-edge);
	}
	.intro__jumps {
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.intro__jump-item) :global(.intro__jump) {
		display: inline-flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		padding-block: var(--so-space-2xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: 1.3;
		font-weight: var(--so-text-button-weight);
		color: inherit;
		text-decoration-line: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: color-mix(in srgb, currentColor 60%, transparent);
		text-underline-offset: 0.3em;
	}
	:where(.intro__jump-item) :global(.intro__jump)::before {
		content: '';
		flex: none;
		inline-size: 5px;
		block-size: 5px;
		rotate: 45deg;
		background-color: var(--intro-mark);
	}

	@media (hover: hover) {
		:where(.intro__jump-item) :global(.intro__jump:where(:hover)) {
			text-decoration-color: currentColor;
		}
		.intro__crumb-link:where(:hover) {
			color: var(--intro-ink);
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.intro__crumb-link {
			transition: color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}
</style>
