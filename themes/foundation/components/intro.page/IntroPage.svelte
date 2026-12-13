<script>
	/**
	 * Page introduction: the title of an inner page with an eyebrow and a line of copy, set against the start edge on a
	 * soft band, shorter than a hero, with an optional breadcrumb above it that leads back up to Home.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'About us',
		heading = 'Meet the people who plan your rooms',
		headingLevel = 'h1',
		lead = 'The designer who measures your kitchen also draws the plans and meets the joiner on site.',
		variant_tone = 'muted',
		showBreadcrumbs = false,
		so_text,
		so_editing = false,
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

<section
	class={['intro', 'so-section', `intro--tone-${variant_tone}`, so_o?.root, className]}
	hidden={!so_editing && !steps.length && !has(eyebrow) && !has(heading) && !has(lead)}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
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
		padding-block: clamp(2.5rem, 1.9rem + 2.6vw, 4.25rem);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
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

	.intro__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: min(100%, 49rem);
	}

	/* The breadcrumb: small and quiet above the eyebrow, each step a link back up, wrapping between steps on a phone. */
	.intro__breadcrumb {
		margin-block-end: var(--so-space-2xs);
		font-size: var(--so-text-small-size);
		line-height: 1.5;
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
		min-width: 44px;
		min-height: 44px;
		align-content: center;
		color: var(--so-color-muted);
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.2em;
	}
	.intro__crumb-sep {
		color: var(--so-color-muted);
	}
	:where(.intro--tone-inverse) .intro__crumb-link,
	:where(.intro--tone-inverse) .intro__crumb-sep {
		color: var(--so-color-on-inverse);
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			color: inherit;
			text-decoration-color: currentColor;
		}
	}

	.intro__eyebrow {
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
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.intro__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.intro__lead {
		max-width: 36em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}
	:where(.intro--tone-inverse) .intro__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 1024px) {
		.intro__lead:where(:not(:first-child)) {
			margin-block-start: var(--so-space-md);
		}
	}
</style>
