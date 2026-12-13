<script>
	/**
	 * The cycle: stages that come round again, such as plan, put in place and review. Each is a ruled row led by when it
	 * happens, set in the display face, then the stage's name and a sentence; it closes on the words that say the sequence
	 * returns. The return is said in words, never drawn as a loop or a box. It is an ordered list, so it reads in order
	 * without the drawing. A sequence that ends is `content.steps`.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'After that',
		heading = 'A review every year, and when life changes',
		headingLevel = 'h2',
		lead = 'Once the plan is in place we come back to it, so it keeps fitting the life it is for.',
		stages = [
			{ id: 'item-1', title: 'Review', timing: 'At least once a year', description: 'We meet to see what has changed in your life, your finances and the world.' },
			{ id: 'item-2', title: 'Adjust', timing: 'Where something has changed', description: 'We change the plan where it needs changing, in writing, with the reasons.' },
			{ id: 'item-3', title: 'Put in place', timing: 'Once you agree', description: 'We arrange any change and tell you as each part is done.' }
		],
		returnLabel = 'Then we meet again at the next review',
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
	/** Whether any stage says when it happens, so stages side by side keep a row for it. */
	const timed = $derived(list.some((stage) => has(stage?.timing)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Each stage's title sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	/** One level below the section's heading, or its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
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
					<div class={['cycle__heading-side', so_o?.headingColumn]}>
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cycle__heading', so_o?.heading]}>{heading}</svelte:element>
					</div>
				{/if}
				{#if has(lead)}<div class={['cycle__lead-side', so_o?.leadColumn]}><p data-so-text={so_text?.('lead')} class={['cycle__lead', so_o?.lead]}>{lead}</p></div>{/if}
			</div>
		{/if}
		{#if list.length}
			<div class="cycle__loop">
				<ol role="list" class={['cycle__stages', `cycle__stages--n${Math.min(list.length, 7)}`, timed && 'cycle__stages--timed', so_o?.stages]}>
					{#each list as stage (stage.id)}
						<li class={['cycle__stage', so_o?.stage]}>
							<div class={['cycle__words', so_o?.words]}>
								{#if has(stage.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('stages.title', stage.id)} class={['cycle__title', so_o?.stageTitle]}>{stage.title}</svelte:element>{/if}
								{#if has(stage.timing)}<p data-so-text={so_text?.('stages.timing', stage.id)} class={['cycle__timing', so_o?.stageTiming]}>{stage.timing}</p>{/if}
								{#if has(stage.description)}<p data-so-text={so_text?.('stages.description', stage.id)} class={['cycle__text', so_o?.stageText]}>{stage.description}</p>{/if}
							</div>
						</li>
					{/each}
				</ol>
				{#if has(returnLabel)}
					<p class={['cycle__return', so_o?.returnLabel]}>
						<span data-so-text={so_text?.('returnLabel')} class="cycle__return-words">{returnLabel}</span>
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
		align-content: center;
		--cycle-ground: var(--so-color-background);
		--cycle-mark: var(--so-color-brand);
		--cycle-quiet: var(--so-color-muted);
		--cycle-rule: var(--so-color-border);
		padding-block: var(--so-space-section);
		background-color: var(--cycle-ground);
		color: var(--so-color-text);
	}
	/* The paper hairline all but vanishes on linen: here it is mixed from the ink, as across the theme. */
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.cycle--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cycle--tone-muted {
		--cycle-ground: var(--so-color-surface-alt);
		--cycle-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	.cycle--tone-inverse {
		--cycle-ground: var(--so-color-inverse);
		--cycle-mark: var(--so-color-accent);
		--cycle-quiet: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		--cycle-rule: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
		color: var(--so-color-on-inverse);
	}
	.cycle__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.cycle__intro {
		--cycle-heading-share: 7;
		max-width: 48rem;
		margin-block-end: var(--so-space-xl);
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

	/* The year: a ruled row for each stage, led by when it happens in the display face, since that is what a client plans
	   round. */
	.cycle__stages {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.cycle__stage {
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--cycle-rule);
	}
	.cycle__words {
		display: grid;
		gap: var(--so-space-xs);
	}
	.cycle__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.cycle__timing {
		order: -1;
		color: var(--cycle-mark);
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h2-size) * 0.72);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.cycle__text {
		margin-block-start: calc(var(--so-space-xs) / 2);
		max-width: 32em;
		color: inherit;
	}

	/* The return: a sentence that closes the ledger, in the ink. */
	.cycle__return {
		padding-block-start: var(--so-space-lg);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	/* The cycle's qualification: in the ink under a hairline, close under the ledger, at the reading measure. */
	.cycle__note {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.cycle__actions {
		margin-block-start: var(--so-space-xl);
	}
	/* Straight after the ledger's closing sentence, the link is the next line of it. */
	.cycle__actions:where(.cycle__loop:has(.cycle__return) + .cycle__actions) {
		margin-block-start: var(--so-space-xs);
	}

	/* Until there are columns, when it happens and what it is called share a line, its name at the end. */
	@media (max-width: 1023.98px) {
		.cycle__words:where(.cycle__stages--timed .cycle__words) {
			display: flex;
			flex-wrap: wrap;
			align-items: baseline;
			justify-content: space-between;
			column-gap: var(--so-space-md);
		}
		.cycle__title:where(.cycle__stages--timed .cycle__title) {
			color: var(--cycle-quiet);
			font-size: var(--so-text-body-size);
		}
		.cycle__text:where(.cycle__stages--timed .cycle__text) {
			flex-basis: 100%;
		}
		.cycle__stage:where(.cycle__stages--timed .cycle__stage) {
			padding-block: var(--so-space-md);
		}
	}

	@media (min-width: 768px) {
		.cycle__intro {
			margin-block-end: var(--so-space-2xl);
		}
	}
	@media (min-width: 1024px) {
		.cycle__words {
			grid-template-columns: minmax(0, 5fr) minmax(0, 3fr) minmax(0, 4fr);
			column-gap: var(--so-grid-gutter);
			align-items: baseline;
		}
		.cycle__words:where(.cycle__stages:not(.cycle__stages--timed) .cycle__words) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
		}
	}

	/* Wide screens: the heading leads from the start edge and the paragraph answers it from the end, level with its first line. */
	@media (min-width: 1024px) {
		.cycle__intro:where(:has(.cycle__heading):has(.cycle__lead)) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--cycle-heading-share) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
			max-width: none;
		}
		.cycle__eyebrow:where(.cycle__intro:has(.cycle__heading):has(.cycle__lead) .cycle__eyebrow) {
			grid-column: 1 / -1;
		}
		.cycle__lead:where(.cycle__intro:has(.cycle__heading) .cycle__lead) {
			margin-block-start: 0.5em;
		}
	}
</style>
