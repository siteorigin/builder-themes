<script>
	/**
	 * A phrase struck out by a pen, and under it what it means in plain words. The plain words are the page's title;
	 * the phrase above them is marked as deleted, so a screen reader hears the same correction a reader sees.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		struck = 'Intergenerational wealth transfer',
		heading = 'Giving money to the children.',
		headingLevel = 'h1',
		lead = 'Advice ought to make sense to everyone it concerns.',
		showBreadcrumbs = true,
		primaryLabel = '',
		primaryLink = null,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself. Nothing on Home.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

<section
	class={['amended', 'so-section', `amended--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['amended__inner', so_o?.container]}>
		{#if steps.length}
			<nav class="amended__breadcrumb" aria-labelledby={nameId}>
				<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
				<ol class="amended__crumbs">
					{#each steps as step, i (i)}
						<li class="amended__crumb">
							{#if i < steps.length - 1}
								<a class="amended__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
							{:else}
								<span aria-current="page">{step.name}</span>
							{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}
		<div class="amended__words">
			{#if has(struck)}<p class={['amended__struck', so_o?.struck]}><del class="amended__stroke" data-so-text={so_text?.('struck')}>{struck}</del></p>{/if}
			{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['amended__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		</div>
		{#if has(lead) || has(primaryLabel)}
			<div class={['amended__foot', so_o?.foot]}>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['amended__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(primaryLabel)}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance={variant_tone === 'inverse' ? 'light' : 'primary'} class={['amended__action', so_o?.action]}>{primaryLabel}</SoLink>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.amended {
		padding-block: var(--so-space-md) var(--so-space-2xl);
		overflow-wrap: break-word;
	}
	:where(.amended) {
		--amended-pen: var(--so-color-brand);
		--amended-ring: var(--so-color-focus);
	}
	:where(.amended--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.amended--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.amended--tone-inverse) {
		--amended-pen: var(--so-color-accent);
		--amended-ring: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look opens on paper. */
	:where(.amended--tone-sheet) {
		--amended-pen: color-mix(in srgb, var(--so-color-accent) 82%, var(--so-color-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-focus: var(--so-color-inverse);
		--amended-ring: var(--so-color-inverse);
		background-color: var(--so-color-on-inverse);
		color: var(--so-color-inverse);
	}
	.amended__inner {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.amended__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		margin: 0;
		padding: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		list-style: none;
	}
	.amended__crumb {
		display: inline-flex;
		align-items: center;
	}
	:where(.amended__crumb + .amended__crumb)::before {
		content: '/';
		content: '/' / '';
		margin-inline: var(--so-space-xs);
	}
	.amended__crumb-link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: 2.75rem;
		color: inherit;
		text-decoration: none;
	}
	.amended__crumb-link:where(:focus-visible) {
		outline: 2px solid var(--amended-ring);
		outline-offset: 2px;
	}
	@media (hover: hover) {
		.amended__crumb-link:where(:hover) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
	.amended__words {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
	}
	/* Both as large as the longest word allows on a phone, and alike, so the correction weighs what it corrects. */
	.amended__struck,
	.amended__heading {
		font-family: var(--so-text-display-family);
		font-size: min(calc(var(--so-text-display-size) * 1.5), 11.4cqi);
		font-weight: var(--so-text-display-weight);
		line-height: 1.14;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	.amended__heading {
		font-style: italic;
	}
	/* The pen: one stroke to a line, rising a little as a hand's does. */
	.amended__stroke {
		padding-inline: 0.08em;
		margin-inline: -0.08em;
		background-image: linear-gradient(to bottom right, transparent calc(50% - 0.052em), var(--amended-pen) calc(50% - 0.04em), var(--amended-pen) calc(50% + 0.04em), transparent calc(50% + 0.052em));
		background-position: 0 56%;
		background-size: 100% 0.42em;
		background-repeat: no-repeat;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
		text-decoration: none;
	}
	:where(.amended__stroke:dir(rtl)) {
		background-image: linear-gradient(to bottom left, transparent calc(50% - 0.052em), var(--amended-pen) calc(50% - 0.04em), var(--amended-pen) calc(50% + 0.04em), transparent calc(50% + 0.052em));
	}
	@media (forced-colors: active) {
		.amended__stroke {
			text-decoration: line-through;
		}
	}
	.amended__foot {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
	}
	.amended__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	@media (max-width: 559.98px) {
		:where(.amended__foot) :global(.amended__action) {
			width: 100%;
		}
	}
	@media (min-width: 768px) {
		.amended {
			padding-block: var(--so-space-lg) var(--so-space-3xl);
		}
		:where(.amended__foot) :global(.amended__action) {
			justify-self: start;
		}
		/* The plain words begin further in, where a hand has room to write. */
		.amended__words {
			row-gap: var(--so-space-xl);
		}
		.amended__heading,
		.amended__foot {
			margin-inline-start: calc(100% * 3 / 12);
		}
	}
</style>
