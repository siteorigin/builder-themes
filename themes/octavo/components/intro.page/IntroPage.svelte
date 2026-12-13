<script>
	/**
	 * Page introduction: a publication's page header, not a banner. A small breadcrumb trail when Breadcrumbs are on,
	 * a kicker, a plain sans title and a serif deck, everything start-aligned.
	 *
	 * The strong move: a compact header with no decoration of its own. The title sits on the page's own ground (no band,
	 * no centring, no rule) and the page's first band below it opens on its own ruled rail, so the page carries one
	 * separator. A deck can also sit beside the title, meeting its last line like the two columns of a contents page.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'What the bus shelter taught the town',
		headingLevel = 'h1',
		lead = 'The drawing called for a roof and two panes of glass. A pencilled note in the margin made room for a bench.',
		showBreadcrumbs = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing,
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

{#if hasContent || so_editing}
	<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<div class={['intro__inner', so_o?.container]}>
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
				{#if hasTitle || has(lead)}
					<div class={['intro__columns', so_o?.columns]}>
						{#if hasTitle}
							<div class={['intro__title', so_o?.titleColumn]}>
								{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
								{#if has(heading)}
									<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
								{/if}
							</div>
						{/if}
						{#if has(lead)}
							<div class={['intro__deck', so_o?.deckColumn]}>
								<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground from the core tokens; the section sits on the page by default, never in a band. */
	.intro {
		align-content: center;
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--intro-quiet: var(--so-color-muted);
	}
	.intro:where(.intro--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.intro:where(.intro--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--intro-quiet: var(--so-color-accent);
	}

	/* A cover ink: the page opens on a printed field, its title set large and low in it, as a section opener is. */
	.intro:where(.intro--tone-cover) {
		--intro-field: var(--so-color-cover, var(--so-color-brand));
		--intro-on-field: var(--so-color-on-cover, var(--so-color-on-brand));
	}
	.intro:where(.intro--tone-cover-2) {
		--intro-field: var(--so-color-cover-2, var(--so-color-inverse));
		--intro-on-field: var(--so-color-on-cover-2, var(--so-color-on-inverse));
	}
	.intro:where(.intro--tone-cover-3) {
		--intro-field: var(--so-color-cover-3, var(--so-color-accent));
		--intro-on-field: var(--so-color-on-cover-3, var(--so-color-inverse));
	}
	.intro:where(.intro--tone-cover, .intro--tone-cover-2, .intro--tone-cover-3) {
		background-color: var(--intro-field);
		color: var(--intro-on-field);
		--so-surface-ink: var(--intro-on-field);
		--so-surface-ink-text: var(--intro-field);
		--so-surface-ink-hover: color-mix(in srgb, var(--intro-on-field) 86%, var(--intro-field));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
		--intro-quiet: currentColor;
		padding-block: var(--so-space-section) var(--so-space-xl);
	}

	.intro__inner {
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.intro__content {
		container: intro / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: calc(var(--so-container-reading) + 12rem);
		min-width: 0;
	}
	.intro__columns {
		--intro-split: 7;
		display: flex;
		flex-direction: column;
		row-gap: inherit;
		min-inline-size: 0;
	}
	.intro__title {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: inherit;
		min-inline-size: 0;
	}
	.intro__deck {
		min-inline-size: 0;
	}
	/* Keep a narrow placement stacked. A missing deck or title never reserves an empty column. */
	:where(.intro--layout-beside) .intro__content {
		max-width: none;
	}
	@container intro (min-width: 45rem) {
		:where(.intro--layout-beside) .intro__columns:where(:has(> :nth-child(2))) {
			flex-direction: row;
			column-gap: var(--so-grid-gutter);
			align-items: flex-end;
		}
		:where(.intro--layout-beside) .intro__title:where(:not(:only-child)) {
			flex: var(--intro-split) 1 0;
		}
		:where(.intro--layout-beside) .intro__deck:where(:not(:only-child)) {
			flex: calc(12 - var(--intro-split)) 1 0;
		}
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
		max-inline-size: 100%;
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
		overflow-wrap: anywhere;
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

	:where(.intro--tone-cover, .intro--tone-cover-2, .intro--tone-cover-3) :is(.intro__eyebrow, .intro__current) {
		color: inherit;
	}
	:where(.intro--tone-cover, .intro--tone-cover-2, .intro--tone-cover-3) .intro__heading {
		max-width: 14em;
		font-size: calc(var(--so-text-h1-size) * 1.3);
		line-height: var(--so-text-display-line-height);
	}
	:where(.intro--tone-cover, .intro--tone-cover-2, .intro--tone-cover-3) .intro__content {
		max-width: none;
	}

	/* The deck: serif, a size above reading text, held to a reading measure. */
	.intro__lead {
		max-width: min(32em, var(--so-container-reading));
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
		overflow-wrap: anywhere;
	}
</style>
