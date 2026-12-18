<script>
	/** Title and description, kept in a reading column or paired along one line on the site grid. */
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
		variant_layout = 'default',
		titleSize = 'regular',
		headingEntrance = 'none',
		showRule = false,
		ruleColor = 'var(--so-color-accent)',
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
	class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--layout-${variant_layout}`, `intro--size-${titleSize}`, so_o?.root, className]}
	hidden={!so_editing && !steps.length && !has(eyebrow) && !has(heading) && !has(lead)}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['intro__inner', so_o?.container]}>
		<div class={['intro__content', so_o?.content]}>
			{#if steps.length || has(eyebrow) || has(heading)}
				<div class={['intro__title', so_o?.title]}>
					{#if steps.length}
						<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
						<nav class={['intro__breadcrumb', so_o?.breadcrumb]} aria-labelledby={nameId}>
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
						<svelte:element
							this={headingLevel}
							class={['intro__heading', so_o?.heading]}
							data-so-text={so_text?.('heading')}
							data-appear={headingEntrance === 'words' ? 'words' : undefined}
						>{heading}</svelte:element>
					{/if}
				</div>
			{/if}
			{#if has(lead)}
				<div class={['intro__description', so_o?.description]}>
					<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>
				</div>
			{/if}
		</div>
		{#if showRule && (steps.length || has(eyebrow) || has(heading) || has(lead))}
			<hr class="intro__rule" aria-hidden="true" style:border-color={ruleColor} />
		{/if}
	</div>
</section>

<style>
	.intro {
		padding-block: var(--so-space-hero, clamp(2rem, 1rem + 3.9vw, 4.25rem)) clamp(2.5rem, 1.9rem + 2.6vw, 4.25rem);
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
		--intro-share: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: min(100%, 49rem);
	}

	.intro__title {
		container: page-title / inline-size;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.intro__rule {
		border: 0;
		border-block-start: 1px solid;
		opacity: 0.75;
		width: 100%;
		margin: 0;
		margin-block-start: var(--so-space-xl);
	}

	/* The breadcrumb: small and quiet above the eyebrow, each step a link back up, wrapping between steps on a phone. */
	.intro__breadcrumb {
		color: var(--so-color-muted);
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
		color: inherit;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.2em;
	}
	:where(.intro--tone-inverse) .intro__breadcrumb {
		color: var(--so-color-on-inverse);
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			text-decoration-color: currentColor;
			text-decoration-thickness: 0.14em;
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

	:where(.intro--size-compact) .intro__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}

	:where(.intro--size-large) .intro__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}

	/* A large text setting can leave the title less than a phone's usual width. */
	@container page-title (max-width: 18rem) {
		.intro__heading {
			font-size: min(var(--so-text-h1-size), calc(var(--so-text-h3-size) * 1.25));
		}
		:where(.intro--size-compact) .intro__heading {
			font-size: min(var(--so-text-h2-size), var(--so-text-h3-size));
		}
	}

	.intro__description:where(:not(:first-child)) {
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
		.intro__description:where(:not(:first-child)) {
			margin-block-start: var(--so-space-md);
		}
	}

	:where(.intro--layout-centered) .intro__content,
	:where(.intro--layout-reading) .intro__content {
		margin-inline: auto;
	}
	:where(.intro--layout-centered) .intro__content,
	:where(.intro--layout-centered) .intro__title {
		align-items: center;
		text-align: center;
		text-wrap: balance;
	}
	:where(.intro--layout-centered) .intro__crumbs {
		justify-content: center;
	}
	:where(.intro--layout-reading) .intro__content,
	:where(.intro--layout-reading) .intro__rule {
		max-width: var(--so-container-reading);
		margin-inline: auto;
	}
	:where(.intro--layout-split) .intro__content {
		max-width: 100%;
	}
	/* Measure the space the copy actually has, including a width set on the Copy
	   part. Only make more tracks when the title and the description both fit. */
	:where(.intro--layout-split) .intro__content:where(:has(.intro__heading):has(.intro__lead)) {
		--intro-columns: max(2, var(--so-grid-columns));
		--intro-span: round(max(1, min(var(--intro-columns) - 1, var(--intro-columns) * var(--intro-share) / 12)), 1);
		container: intro / inline-size;
		display: grid;
		grid-auto-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		align-items: end;
	}
	@container intro (min-width: 44rem) {
		.intro__title {
			grid-column: 1 / span var(--intro-span);
		}
		.intro__description {
			grid-column: calc(var(--intro-span) + 1) / span calc(var(--intro-columns) - var(--intro-span));
			margin-block-start: 0;
		}
	}
</style>
