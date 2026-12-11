<script>
	/**
	 * Page introduction, Solway's quiet opening for an inner page: a modest title, one orienting sentence and, when the
	 * page leads somewhere (the fees, the booking page), one contextual next action as a text link. From desktop the
	 * title keeps the start of the band and the sentence stands beside it, so a long title never pushes the sentence
	 * down the page. Breadcrumbs are off unless asked for, and then they are small and muted.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'A title for this page',
		headingLevel = 'h1',
		lead = 'A sentence that says what this page covers.',
		actionLabel = '',
		actionLink = null,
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
	const hasContent = $derived(steps.length > 0 || has(eyebrow) || has(heading) || has(lead) || has(actionLabel));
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
				{#if has(eyebrow) || has(heading)}
					<div class={['intro__title', so_o?.title]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead) || has(actionLabel)}
					<div class={['intro__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if has(actionLabel)}
							<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['intro__action', so_o?.action]}>{actionLabel}</SoLink>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.intro {
		/* A page introduction is a compact band: the page's own content follows it directly. */
		padding-block: clamp(2.5rem, 1.6rem + 3.4vw, 4.5rem);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.intro:where(.intro--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.intro:where(.intro--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.intro__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The Copy part is one column on a phone and a tablet, and from desktop two on the site's grid: the title across
	   seven of twelve columns, the sentence and its action across the last four, level with the title's last line. */
	.intro__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}

	.intro__breadcrumb {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.intro--tone-inverse) .intro__breadcrumb {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-xs);
	}
	.intro__crumb:where(.intro__crumb + .intro__crumb)::before {
		content: '/';
		margin-inline-end: var(--so-space-xs);
		opacity: 0.6;
	}
	.intro__crumb-link {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	.intro__title {
		min-width: 0;
	}
	.intro__eyebrow {
		margin-block-end: var(--so-space-xs);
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
	.intro__heading {
		max-width: 20em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.intro__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.intro__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.intro--tone-inverse) .intro__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 86%, transparent);
	}
	/* A link-sized action still gives a finger 44px to land on. */
	:where(.intro__copy) :global(.intro__action) {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
	}

	@media (min-width: 1024px) {
		.intro__content {
			display: grid;
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			/* The sentence starts level with the title's first line, so a two-line title does not leave it hanging low. */
			align-items: start;
			row-gap: var(--so-space-md);
		}
		.intro__breadcrumb {
			grid-column: 1 / -1;
		}
		.intro__title {
			grid-column: 1 / span round(max(1, min(var(--so-grid-columns) - 1, var(--so-grid-columns) * 7 / 12)), 1);
		}
		.intro__copy {
			grid-column: span round(max(1, min(var(--so-grid-columns) - 1, var(--so-grid-columns) * 4 / 12)), 1) / -1;
			padding-block-start: 0.5em;
		}
		/* With no sentence beside it, the title keeps the whole band. */
		.intro__title:where(:last-child) {
			grid-column: 1 / -1;
		}
	}
</style>
