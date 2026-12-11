<script>
	/**
	 * The cycle: stages that come round again, such as plan, put in place and review. From wide screens up the stages
	 * stand along the top of a thin rounded track, left to right, and the track turns down and runs back beneath them to
	 * the start, carrying the words that say what happens next ("Then we begin again"). On phones and tablets the stages
	 * are a numbered column on a rail, and a return line runs back up beside it from the last to the first. It is an
	 * ordered list either way, so it reads in order without the drawing; the track is decoration.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How we work',
		heading = 'Planning is never finished',
		headingLevel = 'h2',
		lead = 'Each year we come back to the beginning with what has changed, in your life and in the world, so the plan keeps fitting the life it is for.',
		stages = [
			{ id: 'item-1', title: 'Understand', timing: 'First meeting', description: 'We listen first: what you have, what you want, and what keeps you up at night.' },
			{ id: 'item-2', title: 'Plan', timing: 'Within a few weeks', description: 'A written plan, with the reasoning behind every recommendation in plain language.' },
			{ id: 'item-3', title: 'Put in place', timing: 'When you are ready', description: 'We arrange the accounts, policies and transfers, and tell you as each is done.' },
			{ id: 'item-4', title: 'Review', timing: 'At least once a year', description: 'We meet to check the plan still fits, and sooner when something in your life changes.' }
		],
		returnLabel = 'Then we begin again, with whatever has changed',
		note = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const list = $derived(Array.isArray(stages) ? stages : []);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
</script>

<section
	class={['cycle', 'so-section', `cycle--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['cycle__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['cycle__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cycle__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cycle__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cycle__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if list.length}
			<div class={['cycle__loop', has(returnLabel) && 'cycle__loop--returns']} style:--cycle-count={list.length}>
				<ol class={['cycle__stages', so_o?.stages]}>
					{#each list as stage, index (stage.id)}
						<li class={['cycle__stage', so_o?.stage]}>
							<span class={['cycle__marker', so_o?.marker]} aria-hidden="true">{index + 1}</span>
							<div class="cycle__words">
								{#if has(stage.timing)}<p data-so-text={so_text?.('stages.timing', stage.id)} class={['cycle__timing', so_o?.stageTiming]}>{stage.timing}</p>{/if}
								{#if has(stage.title)}<h3 data-so-text={so_text?.('stages.title', stage.id)} class={['cycle__title', so_o?.stageTitle]}>{stage.title}</h3>{/if}
								{#if has(stage.description)}<p data-so-text={so_text?.('stages.description', stage.id)} class={['cycle__text', so_o?.stageText]}>{stage.description}</p>{/if}
							</div>
						</li>
					{/each}
				</ol>
				{#if has(returnLabel)}
					<p class={['cycle__return', so_o?.returnLabel]}>
						<svg class="cycle__arrow" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M13 8H3m4-4L3 8l4 4" /></svg>
						<span data-so-text={so_text?.('returnLabel')}>{returnLabel}</span>
					</p>
				{/if}
			</div>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['cycle__note', so_o?.note]}>{note}</p>{/if}
		{#if has(actionLabel)}
			<div class="cycle__actions">
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="text" class={['cycle__action', so_o?.action]}>{actionLabel}</SoLink>
			</div>
		{/if}
	</div>
</section>

<style>
	.cycle {
		--cycle-ground: var(--so-color-background);
		--cycle-mark: var(--so-color-brand);
		--cycle-quiet: var(--so-color-muted);
		--cycle-track: color-mix(in srgb, var(--so-color-brand) 38%, var(--so-color-border));
		--cycle-marker: 2.5rem;
		--cycle-bend: 1.75rem;
		padding-block: var(--so-space-section);
		background-color: var(--cycle-ground);
		color: var(--so-color-text);
	}
	.cycle--tone-muted {
		--cycle-ground: var(--so-color-surface-alt);
	}
	.cycle--tone-inverse {
		--cycle-ground: var(--so-color-inverse);
		--cycle-mark: var(--so-color-on-inverse);
		--cycle-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--cycle-track: color-mix(in srgb, var(--so-color-on-inverse) 42%, transparent);
		color: var(--so-color-on-inverse);
	}
	.cycle__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.cycle__intro {
		max-width: var(--so-container-reading);
		margin-block-end: var(--so-space-2xl);
	}
	.cycle__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--cycle-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.cycle__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.cycle__lead {
		margin-block-start: var(--so-space-md);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	/* The track: a rounded loop drawn behind the stages, from the first marker's centre to the return words. */
	.cycle__loop {
		position: relative;
	}
	.cycle__loop::before {
		content: '';
		position: absolute;
		pointer-events: none;
		border: 1px solid var(--cycle-track);
		border-radius: var(--cycle-bend);
	}
	.cycle__stages {
		position: relative;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.cycle__stage {
		position: relative;
	}
	.cycle__marker {
		position: relative;
		z-index: 1;
		display: inline-grid;
		place-items: center;
		width: var(--cycle-marker);
		height: var(--cycle-marker);
		border: 1px solid var(--cycle-mark);
		border-radius: 50%;
		background-color: var(--cycle-ground);
		color: var(--cycle-mark);
		font-family: var(--so-font-display);
		font-size: var(--so-text-h3-size);
		font-variant-numeric: lining-nums;
		line-height: 1;
	}
	.cycle__timing {
		color: var(--cycle-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: 600;
	}
	.cycle__title {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
	}
	.cycle__text {
		margin-block-start: var(--so-space-xs);
		max-width: 34em;
		color: inherit;
	}
	.cycle__return {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		min-height: 2.75rem;
		color: var(--cycle-mark);
		font-family: var(--so-font-display);
		font-size: var(--so-text-h3-size);
		font-style: normal;
		line-height: 1.3;
	}
	.cycle__arrow {
		flex: none;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.25;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.cycle__arrow:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	/* The cycle's qualification: in the ink under a hairline, close under the track, at the reading measure. */
	.cycle__note {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.cycle__actions {
		margin-block-start: var(--so-space-2xl);
	}

	/* Phones and tablets: a numbered column on a rail; the return line runs back up beside it. */
	@media (max-width: 1023.98px) {
		.cycle__loop {
			padding-inline-start: var(--so-space-lg);
		}
		.cycle__loop::before {
			inset-block: calc(var(--cycle-marker) / 2) 1.375rem;
			inset-inline-start: var(--so-space-xs);
			width: calc(var(--so-space-lg) - var(--so-space-xs) + var(--cycle-marker) / 2);
		}
		.cycle__loop:where(:not(.cycle__loop--returns))::before {
			inset-block-end: auto;
			height: calc(100% - var(--cycle-marker));
			width: 0;
			inset-inline-start: calc(var(--so-space-lg) + var(--cycle-marker) / 2);
			border-width: 0;
			border-inline-start-width: 1px;
			border-radius: 0;
		}
		.cycle__stage {
			display: grid;
			grid-template-columns: var(--cycle-marker) minmax(0, 1fr);
			gap: var(--so-space-md);
			padding-block-end: var(--so-space-xl);
		}
		.cycle__words {
			padding-block-start: var(--so-space-xs);
		}
		.cycle__return {
			padding-inline-start: calc(var(--cycle-marker) + var(--so-space-md));
		}
		.cycle__arrow {
			display: none;
		}
	}

	/* Wide screens: the stages stand along the top of the track; it turns down and runs back beneath them. */
	@media (min-width: 1024px) {
		.cycle__loop::before {
			inset-block: calc(var(--cycle-marker) / 2) 1.375rem;
			inset-inline: 0;
		}
		.cycle__loop:where(:not(.cycle__loop--returns))::before {
			inset-block-end: auto;
			height: 0;
			border-width: 1px 0 0;
			border-radius: 0;
		}
		.cycle__stages {
			display: grid;
			grid-template-columns: repeat(var(--cycle-count, 4), minmax(0, 1fr));
			gap: var(--so-space-xl);
			padding-inline: var(--so-space-xl);
		}
		.cycle__marker {
			box-shadow: 0 0 0 6px var(--cycle-ground);
		}
		.cycle__words {
			margin-block-start: var(--so-space-md);
		}
		.cycle__return {
			justify-content: center;
			width: fit-content;
			margin: var(--so-space-xl) auto 0;
			padding-inline: var(--so-space-md);
			background-color: var(--cycle-ground);
		}
		:where(.cycle__loop--returns) .cycle__stages {
			padding-block-end: 0;
		}
	}
</style>
