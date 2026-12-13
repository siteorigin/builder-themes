<script>
	/**
	 * Every job in a piece of work, in the order it happens, as one solid block each. The visitor's stand on the line
	 * in the light colour and the firm's drop below it in the bright one, so how little is asked of the visitor is seen
	 * before a word is read. Each block also says whose it is, for anyone who cannot tell the colours apart or hears the
	 * list read out. On phones the row turns on its side: the visitor's blocks at the start edge, the firm's at the end,
	 * and the action comes before it, so somebody who needs to call never scrolls past the whole list first.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Who does what in a claim?',
		headingLevel = 'h1',
		lead = 'Here is how a claim moves from the first call to a decision, and when we need something from you.',
		showBreadcrumbs = true,
		items = [],
		arrangement = 'auto',
		theirLabel = 'You',
		ourLabel = 'We',
		note = 'The insurer decides every claim, and we cannot promise the outcome.',
		primaryLabel = '',
		primaryLink = null,
		variant_tone = 'inverse',
		so_text,
		so_editing = false,
		so_oi = undefined,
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
	const jobs = $derived((Array.isArray(items) ? items : []).filter((item) => has(item?.text)));
	/** With every job on one side there is nothing to set apart, so the row stays level. */
	const shared = $derived(jobs.some((item) => item.yours === true) && jobs.some((item) => item.yours !== true));
	const primary = $derived(has(primaryLabel) && (so_editing || has(primaryLink)));
	const present = $derived(steps.length || has(heading) || jobs.length || has(lead) || has(note) || primary);
	const inRows = $derived(arrangement === 'list' || jobs.length > 12 || jobs.length === 1);
</script>

<section
	class={['jobs', 'so-section', !present && 'jobs--empty', `jobs--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['jobs__inner', so_o?.container]}>
		{#if steps.length}
			<nav class="jobs__breadcrumb" aria-labelledby={nameId}>
				<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
				<ol class="jobs__crumbs">
					{#each steps as step, i (i)}
						<li class="jobs__crumb">
							{#if i < steps.length - 1}
								<a class="jobs__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
							{:else}
								<span aria-current="page">{step.name}</span>
							{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['jobs__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if jobs.length}
			<ol role="list" class={['jobs__row', !shared && 'jobs__row--level', inRows && 'jobs__row--stack', jobs.length > 6 && 'jobs__row--long', so_o?.list]} style:--jobs-count={jobs.length} style:--jobs-rows={Math.ceil(jobs.length / 2)}>
				{#each items ?? [] as item (item.id)}
					{#if has(item.text)}
						<li class={['jobs__job', item.yours === true && 'jobs__job--yours']}>
							{#if has(item.yours === true ? theirLabel : ourLabel)}<span class="jobs__who">{item.yours === true ? theirLabel : ourLabel}</span>{' '}{/if}
							<span data-so-text={so_text?.('items.text', item.id)} class={['jobs__text', so_o?.job, so_oi?.[item.id]?.job]}>{item.text}</span>
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
		{#if has(lead) || has(note) || primary}
			<div class={['jobs__foot', so_o?.foot]}>
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['jobs__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['jobs__note', so_o?.note]}>{note}</p>{/if}
				{#if primary}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['jobs__action', so_o?.action]}>{primaryLabel}</SoLink>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.jobs {
		padding-block: var(--so-space-md) var(--so-space-xl);
		overflow-wrap: anywhere;
	}
	/* The two sides, at no specificity, so each tone below sets its own. */
	:where(.jobs) {
		--jobs-theirs: color-mix(in srgb, var(--so-color-text) 24%, var(--so-color-background));
		--jobs-on-theirs: var(--so-color-text);
		--jobs-ours: var(--so-color-brand);
		--jobs-on-ours: var(--so-color-on-brand);
	}
	:where(.jobs--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.jobs--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.jobs--tone-inverse) {
		--jobs-theirs: var(--so-color-on-inverse);
		--jobs-on-theirs: var(--so-color-inverse);
		--jobs-ours: var(--so-color-accent);
		--jobs-on-ours: var(--so-color-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.jobs__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.jobs__crumbs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		margin: 0;
		padding: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		list-style: none;
	}
	.jobs__crumb {
		display: inline-flex;
		align-items: center;
	}
	:where(.jobs__crumb + .jobs__crumb)::before {
		content: '/';
		content: '/' / '';
		margin-inline: var(--so-space-xs);
	}
	.jobs__crumb-link {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		min-width: 2.75rem;
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.jobs__crumb-link:where(:hover) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}
	.jobs__heading {
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 1.14);
		font-weight: var(--so-text-display-weight);
		line-height: 1;
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}

	/* On its side: each job a bar, the two sides held apart by the drop. */
	.jobs__row {
		--jobs-height: 1;
		--jobs-drop: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.jobs__job {
		--jobs-apart: calc(22% * var(--jobs-drop));
		display: grid;
		grid-template-columns: fit-content(40%) minmax(0, 1fr);
		align-items: baseline;
		align-content: center;
		column-gap: var(--so-space-xs);
		min-height: calc(2.5rem * var(--jobs-height));
		margin-inline-start: var(--jobs-apart);
		padding: var(--so-space-2xs) var(--so-space-sm);
		background-color: var(--jobs-ours);
		color: var(--jobs-on-ours);
	}
	.jobs__job:where(.jobs__job--yours) {
		margin-inline: 0 var(--jobs-apart);
		background-color: var(--jobs-theirs);
		color: var(--jobs-on-theirs);
	}
	.jobs__job:where(.jobs__row--level .jobs__job) {
		margin-inline: 0;
	}
	.jobs__who {
		min-width: 2.25rem;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: 1.2;
	}
	.jobs__text {
		grid-column: -2 / -1;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.15;
	}

	.jobs__text:where(:only-child) {
		grid-column: 1 / -1;
	}
	.jobs__foot {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-md) var(--so-grid-gutter);
	}
	.jobs__lead {
		max-width: 30em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.jobs__note {
		max-width: 34em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	@media (max-width: 767.98px) {
		/* The words that introduce the list and the action stand over it; the note stays under it. */
		.jobs__foot {
			display: contents;
		}
		.jobs__row {
			order: 1;
			margin-block-start: var(--so-space-xs);
		}
		.jobs__note {
			order: 2;
		}
	}
	@media (max-width: 559.98px) {
		:where(.jobs__foot) :global(.jobs__action) {
			width: 100%;
		}
	}
	@media (min-width: 768px) {
		.jobs {
			padding-block: var(--so-space-lg) var(--so-space-2xl);
		}
		.jobs__inner {
			row-gap: var(--so-space-lg);
		}
		.jobs__heading {
			font-size: calc(var(--so-text-display-size) * 1.5);
		}
		.jobs__foot {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr));
		}
		:where(.jobs__foot) :global(.jobs__action) {
			justify-self: start;
		}
	}
	@media (min-width: 1024px) {
		.jobs__heading {
			font-size: calc(var(--so-text-display-size) * 1.64);
		}
		/* Three rows, as the year on Home: the visitor's blocks take the first two, the firm's the last two. */
		.jobs__row:where(:not(.jobs__row--stack)) {
			grid-template-columns: repeat(var(--jobs-count), minmax(0, 1fr));
			grid-template-rows: calc(4.5rem * var(--jobs-drop)) minmax(calc(9.5rem * var(--jobs-height)), auto) calc(4.5rem * var(--jobs-drop));
			column-gap: var(--so-space-2xs);
		}
		.jobs__row:where(.jobs__row--level:not(.jobs__row--stack)) {
			grid-template-rows: minmax(calc(14rem * var(--jobs-height)), auto);
		}
		:where(.jobs__row:not(.jobs__row--stack)) .jobs__job {
			grid-row: 2 / span 2;
			row-gap: var(--so-space-xs);
			grid-template-columns: minmax(0, 1fr);
			align-content: space-between;
			margin-inline: 0;
			padding: var(--so-space-xs);
		}
		:where(.jobs__row:not(.jobs__row--stack)) .jobs__job:where(.jobs__job--yours) {
			grid-row: 1 / span 2;
			margin-inline: 0;
		}
		:where(.jobs__row:not(.jobs__row--stack)) .jobs__job:where(.jobs__row--level .jobs__job) {
			grid-row: 1;
		}
		.jobs__text {
			hyphens: auto;
		}
		.jobs__row:where(.jobs__row--stack.jobs__row--long) {
			grid-auto-flow: column;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: repeat(var(--jobs-rows), auto);
			column-gap: var(--so-grid-gutter);
		}
		.jobs__foot:where(:has(> :global(:nth-child(3)))) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 4fr) minmax(0, 3fr);
		}
	}
	.jobs:where(.jobs--empty) {
		padding-block: 0;
	}
</style>
