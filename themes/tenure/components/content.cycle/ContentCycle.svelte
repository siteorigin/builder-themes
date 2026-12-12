<script>
	/**
	 * The cycle: stages that come round again, such as plan, put in place and review. It is the steps' ledger (an ink
	 * rule over each stage, a serif numeral, the title, when it happens, a sentence) with one more line at its foot that
	 * says the sequence returns: a flat arrow pointing back to the start and the words "Then we begin again…", in the
	 * serif, on the ledger's own start edge. The return is said in words and drawn with one hairline, never a loop or a
	 * box. On wide screens the stages stand side by side (three across for six); on phones and tablets they are ruled
	 * rows, and the arrow stands in the numeral column pointing up the page. It is an ordered list either way, so it
	 * reads in order without the drawing. A sequence that ends is `content.steps`; leave the return words empty and this
	 * is the same ledger.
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
	/** A stage's number as the ledger shows it: two figures. The list itself tells a screen reader the order. */
	const numeral = (index) => String(index + 1).padStart(2, '0');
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
			<div class="cycle__loop">
				<ol role="list" class={['cycle__stages', `cycle__stages--n${Math.min(list.length, 7)}`, timed && 'cycle__stages--timed', so_o?.stages]}>
					{#each list as stage, index (stage.id)}
						<li class={['cycle__stage', so_o?.stage]}>
							<span class={['cycle__marker', so_o?.marker]} aria-hidden="true">{numeral(index)}</span>
							<div class="cycle__words">
								{#if has(stage.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('stages.title', stage.id)} class={['cycle__title', so_o?.stageTitle]}>{stage.title}</svelte:element>{/if}
								{#if has(stage.timing)}<p data-so-text={so_text?.('stages.timing', stage.id)} class={['cycle__timing', so_o?.stageTiming]}>{stage.timing}</p>{/if}
								{#if has(stage.description)}<p data-so-text={so_text?.('stages.description', stage.id)} class={['cycle__text', so_o?.stageText]}>{stage.description}</p>{/if}
							</div>
						</li>
					{/each}
				</ol>
				{#if has(returnLabel)}
					<p class={['cycle__return', so_o?.returnLabel]}>
						<svg class="cycle__arrow" viewBox="0 0 24 16" width="24" height="16" aria-hidden="true"><path d="M22 8H2m5-5L2 8l5 5" /></svg>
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
		--cycle-marker: 2.25rem;
		padding-block: var(--so-space-section);
		background-color: var(--cycle-ground);
		color: var(--so-color-text);
	}
	/* The paper hairline all but vanishes on sand: here it is mixed from the ink, as across the theme. */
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
		max-width: var(--so-container-reading);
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

	/* The ledger: an ink rule at its head, then ruled rows, each numeral in a column of its own (the steps' own grammar). */
	.cycle__stages {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid currentColor;
	}
	.cycle__stage {
		display: grid;
		grid-template-columns: var(--cycle-marker) minmax(0, 1fr);
		align-items: baseline;
		gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--cycle-rule);
	}
	:where(.cycle--tone-inverse) .cycle__stage {
		border-block-end-color: color-mix(in srgb, currentColor 18%, transparent);
	}
	.cycle__marker {
		color: var(--cycle-mark);
		font-family: var(--so-text-h2-family);
		font-size: calc(var(--so-text-h3-size) * 1.1);
		font-variant-numeric: lining-nums tabular-nums;
		font-weight: var(--so-text-h2-weight);
		line-height: 1;
		letter-spacing: var(--so-text-h2-tracking);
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
	/* When it happens: under the title, in the small style, in the quiet ink. */
	.cycle__timing {
		color: var(--cycle-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.cycle__text {
		margin-block-start: calc(var(--so-space-xs) / 2);
		max-width: 32em;
		color: inherit;
	}

	/* The return: the arrow stands in the numeral column, pointing up the page, and the words run on from the stages. */
	.cycle__return {
		display: grid;
		grid-template-columns: var(--cycle-marker) minmax(0, 1fr);
		align-items: center;
		gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		color: var(--cycle-mark);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		font-style: normal;
		line-height: var(--so-text-h3-line-height);
	}
	.cycle__arrow {
		flex: none;
		width: 1.5rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.25;
		stroke-linecap: round;
		stroke-linejoin: round;
		transform: rotate(90deg);
	}
	.cycle__arrow:where(:dir(rtl)) {
		transform: rotate(-90deg) scaleX(-1);
	}
	/* A button straight after the return stands close under it. */
	:where(.cycle__loop:has(+ .cycle__actions)) .cycle__return {
		padding-block-end: 0;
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

	/* Tablets: the stages in two columns, each hung from an ink rule of its own, the numeral above its title. */
	@media (min-width: 768px) {
		.cycle__intro {
			margin-block-end: var(--so-space-2xl);
		}
		.cycle__marker {
			font-size: calc(var(--so-text-h3-size) * 1.25);
		}
		.cycle__stages {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-space-2xl) var(--so-grid-gutter);
			border-block-start: 0;
		}
		.cycle__stages:where(.cycle__stages--n3, .cycle__stages--n5) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.cycle__stage {
			grid-template-columns: minmax(0, 1fr);
			align-content: start;
			row-gap: var(--so-space-xs);
			padding-block: var(--so-space-lg) 0;
			border-block-start: 1px solid currentColor;
			border-block-end: 0;
		}
		/* The return sits under the columns, on the start edge: the arrow points back along the page and a hairline runs on
		   from the words to the end edge, so it reads as the way from the last stage round to the first. */
		.cycle__return {
			display: flex;
			align-items: center;
			gap: var(--so-space-sm);
			margin-block-start: var(--so-space-xl);
			padding-block: 0;
		}
		.cycle__return::after {
			content: '';
			flex: 1 1 2rem;
			border-block-start: 1px solid var(--cycle-rule);
		}
		.cycle__arrow {
			transform: none;
		}
		.cycle__arrow:where(:dir(rtl)) {
			transform: scaleX(-1);
		}
	}

	/* Wide screens: the same count rules as the steps. No stage is left alone on a row: three and five stand three across,
	   six three over three, four stand four across (two by two below), and five stand five across from 1240px. */
	@media (min-width: 1024px) {
		.cycle__stages {
			grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		}
		.cycle__stages:where(.cycle__stages--n3, .cycle__stages--n5, .cycle__stages--n6) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.cycle__stages:where(.cycle__stages--n4) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	@media (min-width: 1240px) {
		.cycle__stages:where(.cycle__stages--n5) {
			grid-template-columns: repeat(5, minmax(0, 1fr));
		}
	}
	@media (min-width: 768px) {
		/* One stage keeps a stage's width, its rule no longer than what it heads, as the steps' one stage does. */
		.cycle__stages:where(.cycle__stages--n1) {
			grid-template-columns: minmax(0, 32rem);
		}
		/* Side by side, the stages of a row share their tracks (numeral, title, when it happens, sentence), so a title
		   that wraps moves its whole row's timings and sentences down with it, level across the row. */
		.cycle__stage {
			grid-row: span 4;
			grid-template-rows: subgrid;
		}
		.cycle__words {
			display: contents;
		}
		.cycle__marker {
			grid-row: 1;
		}
		.cycle__title {
			grid-row: 2;
		}
		.cycle__timing {
			grid-row: 3;
		}
		.cycle__text {
			grid-row: 4;
		}
		/* No stage says when: no row is kept for it. */
		.cycle__stage:where(.cycle__stages:not(.cycle__stages--timed) .cycle__stage) {
			grid-row: span 3;
		}
		.cycle__text:where(.cycle__stages:not(.cycle__stages--timed) .cycle__text) {
			grid-row: 3;
		}
	}
</style>
