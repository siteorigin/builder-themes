<script>
	/**
	 * Page introduction: the title of an inner page at the opening's size across nine of the site grid's twelve columns
	 * and its lead stepped in to the far columns beneath, with mono breadcrumbs above that lead back up to Home. On a
	 * ground of its own the band's foot drops a step under the lead, the home page's stair again; on the page's ground a
	 * heavy rule closes the group instead. Shorter than a hero.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'About the studio',
		heading = 'Three designers, one table, no handoffs',
		headingLevel = 'h1',
		lead = 'Who we are, how a project runs and what we need from you, in plain words.',
		variant_tone = 'muted',
		showBreadcrumbs = false,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail from Home to the page, as the page hands it down ({ name, route } from Home to the page itself): the
	// same steps its structured data gives search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['intro__inner', so_o?.container]}>
		<div class={['intro__content', so_o?.content]}>
			{#if steps.length}
				<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
				<nav class="intro__breadcrumb" aria-labelledby={nameId}>
					<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
					<ol class="intro__crumbs">
						{#each steps as step, i (i)}
							<li class="intro__crumb">
								{#if i < steps.length - 1}
									<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a><span class="intro__crumb-sep" aria-hidden="true">/</span>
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
				<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
	</div>
</section>

<style>
	.intro {
		padding-block: clamp(3.5rem, 2.5rem + 4vw, 6rem);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* A band with a ground of its own ends in a step: its far half, under the lead, runs lower than the near one. The cut
	   corner shows the page. */
	.intro:where(:not(.intro--tone-default)) {
		--intro-drop: var(--so-space-xl);
		padding-block-end: calc(var(--so-space-2xl) + var(--intro-drop));
		clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 100%, 50% calc(100% - var(--intro-drop)), 0 calc(100% - var(--intro-drop)));
	}
	.intro:where(:dir(rtl)):where(:not(.intro--tone-default)) {
		clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--intro-drop)), 50% calc(100% - var(--intro-drop)), 50% 100%, 0 100%);
	}
	.intro:where(.intro--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	/* The solid field, as the home page's opening. */
	.intro:where(.intro--tone-brand) {
		--so-surface-ink: var(--so-color-on-field, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-field, var(--so-color-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-field, var(--so-color-on-brand)) 88%, var(--so-color-field, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		background: var(--so-color-field, var(--so-color-brand));
		color: var(--so-color-on-field, var(--so-color-on-brand));
	}
	.intro:where(.intro--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part: the introduction's group, closed on the page's own ground by a heavy rule as wide as it. */
	.intro__inner {
		position: relative;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.intro__inner:where(.intro--tone-default *) {
		padding-block-end: var(--so-space-xl);
		border-block-end: var(--so-space-rule, 2px) solid currentColor;
	}

	.intro__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
	}

	/* The breadcrumb: a mono line above the eyebrow, each step a link back up, wrapping between steps on a phone. */
	.intro__breadcrumb {
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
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
	.intro__crumb-link {
		color: var(--so-color-muted);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.3em;
	}
	.intro__crumb-sep {
		color: var(--so-color-muted);
	}
	:where(.intro--tone-inverse) .intro__crumb-link,
	:where(.intro--tone-inverse) .intro__crumb-sep {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}
	:where(.intro--tone-brand) .intro__crumb-link,
	:where(.intro--tone-brand) .intro__crumb-sep {
		color: inherit;
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: inherit;
			text-decoration-color: currentColor;
		}
	}

	/* The marker: a square in the brand colour (lime on a dark band) and a mono label. */
	.intro__eyebrow {
		display: inline-flex;
		align-items: start;
		gap: 0.75em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: inherit;
	}
	.intro__eyebrow::before {
		content: '';
		flex: none;
		width: 0.85em;
		height: 0.85em;
		margin-block-start: calc((1lh - 0.85em) / 2);
		background: var(--so-color-brand);
	}
	:where(.intro--tone-inverse) .intro__eyebrow::before {
		background: var(--so-color-accent);
	}

	:where(.intro--tone-brand) .intro__eyebrow::before {
		background: var(--so-color-field-accent, var(--so-color-accent));
	}

	.intro__heading {
		max-width: 100%;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}

	.intro__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.intro--tone-brand) .intro__lead {
		color: inherit;
	}
	:where(.intro--tone-inverse) .intro__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
	}

	/* At phone width, and on any touch screen, a step's link is a fingertip wide and tall however short its name (WCAG
	   2.5.5's 44 px). */
	@media (max-width: 767.98px), (any-pointer: coarse) {
		.intro__crumb-link {
			min-width: 44px;
			min-height: 44px;
			align-content: center;
		}
	}

	/* From tablet up the copy lies on the site's twelve columns: the title across the first nine (the whole width on a
	   tablet), the lead stepped in under it from the line every Rondo opening shares (column 5 on a tablet, 7 from a
	   desktop). */
	@media (min-width: 768px) {
		.intro:where(:not(.intro--tone-default)) {
			--intro-drop: var(--so-space-3xl);
		}
		.intro__content {
			--intro-tracks: max(2, var(--so-grid-columns));
			--intro-step: calc(round(down, var(--intro-tracks) / 3, 1) + 1);
			display: grid;
			grid-template-columns: repeat(var(--intro-tracks), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-xs);
		}
		.intro__breadcrumb,
		.intro__eyebrow,
		.intro__heading {
			grid-column: 1 / -1;
		}
		.intro__lead {
			grid-column: var(--intro-step) / -1;
			margin-block-start: var(--so-space-md);
		}
	}

	/* The lines come from the site's own column count: on twelve, the title across nine and the lead from column 7. */
	@media (min-width: 1024px) {
		.intro__content {
			--intro-step: calc(round(down, var(--intro-tracks) / 2, 1) + 1);
		}
		.intro__heading {
			grid-column: 1 / calc(round(down, var(--intro-tracks) * 3 / 4, 1) + 1);
		}
	}
</style>
