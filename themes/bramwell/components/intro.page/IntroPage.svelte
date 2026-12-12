<script>
	/**
	 * Page introduction. The strong move: a title set as a letterhead is, an eyebrow with its small gold square over a
	 * tight 600-weight heading, its description beside it from desktop up, and one hairline drawn under the whole
	 * block, the rule the page's content then hangs from, with an optional meta line (a date, a reference, a reading
	 * time) set tabular beneath it. With Breadcrumbs on, the trail from Home to the page stands above the eyebrow.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'Our approach',
		heading = 'How we work with owner-managed businesses',
		headingLevel = 'h1',
		lead = 'Four steps from a first conversation to a signed engagement, with a fixed fee agreed before any work starts.',
		meta = '',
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
	const hasContent = $derived(steps.length > 0 || has(eyebrow) || has(heading) || has(lead) || has(meta));
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['intro__inner', so_o?.container]}>
		{#if hasContent}
			<div class={['intro__content', has(lead) && 'intro__content--lead', so_o?.content]}>
				<div class="intro__head">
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
				</div>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
			{#if has(meta)}<p data-so-text={so_text?.('meta')} class={['intro__meta', so_o?.meta]}>{meta}</p>{/if}
		{/if}
	</div>
</section>

<style>
	.intro {
		padding-block: var(--so-space-2xl) var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--intro-hair: var(--so-color-border);
		--intro-quiet: var(--so-color-muted);
		--intro-label: var(--so-color-brand);
		--intro-mark: var(--so-color-accent);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The soft ground of a page's introduction is its own where the theme gives it one, with its own ink. */
	.intro:where(.intro--tone-muted) {
		--intro-mark: var(--so-color-intro-mark, var(--so-color-accent));
		--intro-hair: color-mix(in srgb, currentColor 30%, transparent);
		--intro-quiet: color-mix(in srgb, currentColor 82%, transparent);
		--intro-label: currentColor;
		background: var(--so-color-intro, var(--so-color-surface-alt));
		color: var(--so-color-on-intro, var(--so-color-text));
	}
	.intro:where(.intro--tone-inverse) {
		--intro-hair: color-mix(in srgb, currentColor 24%, transparent);
		--intro-quiet: color-mix(in srgb, currentColor 78%, transparent);
		/* On a dark ground the label takes the ground's own ink; gold stays the square's alone. */
		--intro-label: currentColor;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.intro__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The block: the title group, and beside it from desktop up the description, over one hairline. */
	.intro__content {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: end;
		gap: var(--so-space-lg);
		padding-block-end: var(--so-space-lg);
		border-block-end: 1px solid var(--intro-hair);
	}
	.intro__head {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}

	/* The trail: small and quiet above the eyebrow, each step a link back up, a slash between steps. */
	.intro__breadcrumb {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--intro-quiet);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.intro__crumb {
		display: inline-flex;
		align-items: baseline;
		gap: var(--so-space-xs);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.intro__crumb:where(:not(:first-child))::before {
		content: '/' / '';
		opacity: 0.6;
	}
	.intro__crumb-link {
		color: inherit;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.28em;
	}
	:where(.intro__crumb) > :where([aria-current='page']) {
		color: inherit;
	}
	:where(.intro--tone-inverse .intro__crumb) > :where([aria-current='page']) {
		color: var(--so-color-on-inverse);
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			text-decoration-thickness: 2px;
			text-decoration-color: currentColor;
		}
	}

	/* The eyebrow, with its small gold square: decoration beside a label that is readable without it. */
	.intro__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--intro-label);
	}
	.intro__eyebrow::before {
		content: '';
		flex: none;
		width: 8px;
		height: 8px;
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - 8px) / 2);
		background: var(--intro-mark);
	}

	.intro__heading {
		max-width: 22em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	.intro__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--intro-quiet);
	}
	/* The meta line under the hairline: small, tabular, in the quiet colour. */
	.intro__meta {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--intro-quiet);
	}

	/* From desktop the title takes seven of twelve columns on the site grid and the description the five at its end,
	   sitting on the title's last line, so the two read across the rule they share. */
	@media (min-width: 1024px) {
		.intro__content:where(.intro__content--lead) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.intro__content--lead) > .intro__head {
			grid-column: 1 / span 7;
		}
		:where(.intro__content--lead) > .intro__lead {
			grid-column: 8 / -1;
		}
	}
	/* A fingertip's target on a phone, and on any touch screen whatever its width. */
	@media (max-width: 767.98px), (pointer: coarse) {
		.intro__crumb-link {
			display: inline-flex;
			align-items: center;
			min-width: 44px;
			min-height: 44px;
		}
	}
</style>
