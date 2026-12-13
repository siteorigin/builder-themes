<script>
	/**
	 * Broadsheet's section front: with Breadcrumbs on, the trail from Home in the label face; then the kicker naming the
	 * section in red, the page title and an italic standfirst, centred on the page's axis at every width (REVIEW.md D29),
	 * closed by space rather than a rule. The standfirst takes the reading measure whole and the
	 * title is no wider than 1.2 times it (REVIEW.md D4, D5); on its own ground the front is a band with the section's
	 * room below its words as above them (D3). Brief sets the description as plain reading text, for a page that goes
	 * straight to its tables or names.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'About',
		heading = 'A quarterly for readers with an afternoon',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Who we are, how we choose what we publish and how a reader becomes a writer here.',
		dateline = '',
		links = [],
		showBreadcrumbs = false,
		variant_tone = 'muted',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_editing,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const index = $derived((links ?? []).some((item) => has(item.label) && has(item.link)));
	const empty = $derived(!steps.length && !has(eyebrow) && !has(heading) && !has(lead) && !has(dateline) && !index);
	const nameId = `so-crumbs:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--layout-${variant_layout}`, empty && !so_editing && 'intro--empty', so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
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
		<svelte:element this={headingLevel} data-appear={headingEntrance === 'words' ? 'words' : undefined} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
	{/if}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
	{#if has(dateline)}<p data-so-text={so_text?.('dateline')} class={['intro__dateline', so_o?.dateline]}>{dateline}</p>{/if}
	{#if index}
		<ul class={['intro__links', so_o?.links]} role="list">
			{#each links as item (item.id)}
				{#if has(item.label) && has(item.link)}
					<li class="intro__item">
						<SoLink data-so-text={so_text?.('links.label', item.id)} link={item.link} appearance="link" class={['intro__link', so_o?.link, so_oi?.[item.id]?.link]}>{item.label}</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
</section>

<style>
	/* A section front, closed by space rather than a rule: an inner page's lead, a section's room above and below, so
	 * the next section on its ground follows at the ordinary section gap (REVIEW.md D1). On its own ground it is a band
	 * with the same section room inside each edge (D3). The trail, kicker, title and standfirst are centred as one stack
	 * at every width (D29). */
	.intro {
		justify-content: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.intro:where(.intro--empty) {
		display: none;
	}
	.intro:where(.intro--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.intro:where(.intro--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The trail: the label face, small and quiet, each step parted by a slash. */
	.intro__breadcrumb {
		max-inline-size: 100%;
		margin-block-end: var(--so-space-lg);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.intro--tone-inverse) .intro__crumbs {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.intro__crumb {
		min-inline-size: 0;
		max-inline-size: 100%;
		display: inline-flex;
		align-items: center;
	}
	/* The page itself, in the section's full ink, apart from the quiet trail above it. */
	.intro__crumb:where(:last-child) {
		color: var(--so-color-text);
	}
	.intro__crumb:where(.intro--tone-inverse *):where(:last-child) {
		color: var(--so-color-on-inverse);
	}
	.intro__crumb:where(:not(:last-child))::after {
		content: '/' / '';
		margin-inline: var(--so-space-xs);
		opacity: 0.6;
	}
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		justify-content: center;
		color: inherit;
		text-decoration: none;
		text-underline-offset: 0.2em;
	}
	.intro__crumb-link:where(:focus-visible) {
		text-decoration: underline;
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: var(--so-surface-ink, var(--so-color-brand));
			text-decoration: underline;
		}
	}

	/* The kicker names the section, in the masthead red, `space.lg` over the title and the title `space.md` over the
	 * standfirst, so the gaps open up going down and the kicker is not stuck to the title (REVIEW.md D19). */
	.intro__eyebrow {
		margin-block-end: var(--so-space-lg);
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

	/* No wider than 1.2 times the standfirst's measure, so the eye drops from the title straight into the text under it
	 * (REVIEW.md D5). */
	.intro__heading {
		max-width: calc(1.2 * var(--so-container-reading));
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}

	/* The standfirst, italic on the reading measure, taken whole (REVIEW.md D4), in the ground's own ink: `color.text`
	 * on paper and the soft ground, `color.on-inverse` on the dark one (D8). */
	.intro__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		font-style: italic;
		text-wrap: balance;
	}

	/* Brief: the description is a note before the matter, not a standfirst, so it is the page's own reading text. */
	.intro__lead:where(.intro--layout-brief *) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-style: normal;
	}

	/* A dateline in the same tracked face and even figures as the front page. */
	.intro__dateline {
		max-inline-size: var(--so-container-reading);
		margin-block-start: var(--so-space-lg);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
		text-wrap: balance;
		color: var(--so-color-muted);
	}
	.intro__dateline:where(.intro--tone-inverse *) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* A small index of pages or places on this one. Its links can wrap and each has a full touch target. */
	.intro__links {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		max-inline-size: 100%;
		list-style: none;
		margin: var(--so-space-lg) 0 0;
		padding: 0;
	}
	.intro__item {
		min-inline-size: 0;
	}
	:where(.intro__links) :global(.intro__link) {
		display: inline-block;
		align-content: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		max-inline-size: 100%;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-label-size, var(--so-text-small-size));
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}
	.intro__links:where(.intro--layout-across *) {
		justify-content: start;
	}
	.intro__dateline:where(:first-child),
	.intro__links:where(:first-child) {
		margin-block-start: 0;
	}

	/* On its own ground the band's last line gives up its half-leading, so the words sit as far inside the lower edge as
	 * inside the upper one, by glyphs (REVIEW.md D3: above over below 0.9 to 1.1). */
	.intro__lead:where(.intro--tone-muted *, .intro--tone-inverse *):where(:last-child) {
		margin-block-end: calc((1em - 1lh) / 2);
	}

	.intro__crumb-link:where(:active) {
		text-decoration: underline;
		background: color-mix(in srgb, currentColor 12%, transparent);
	}

	/* Across the page: the title on the page's start edge, as long as its line needs, the description under it at the
	 * start of the page's end column, so what follows runs the width of the page under one headline. */
	.intro:where(.intro--layout-across) {
		align-items: stretch;
		text-align: start;
	}
	.intro__crumbs:where(.intro--layout-across *) {
		justify-content: start;
	}
	.intro__heading:where(.intro--layout-across *) {
		max-width: none;
	}
	.intro__lead:where(.intro--layout-across *) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		font-style: normal;
		text-wrap: balance;
	}
	@media (min-width: 1024px) {
		.intro__heading:where(.intro--layout-across *) {
			font-size: var(--so-text-display-size);
			line-height: var(--so-text-display-line-height);
			letter-spacing: var(--so-text-display-tracking);
		}
		.intro__lead:where(.intro--layout-across *) {
			margin-block-start: var(--so-space-xl);
		}
		.intro__lead:where(.intro--layout-across *),
		.intro__dateline:where(.intro--layout-across *),
		.intro__links:where(.intro--layout-across *) {
			margin-inline-start: calc((100% + min(15%, var(--so-grid-gutter))) / 3);
		}
	}
	.intro__lead:where(:first-child) {
		margin-block-start: 0;
	}
</style>
