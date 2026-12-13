<script>
	/**
	 * A plan drawn as its own shape: one column a week, stepping up as the work builds, each stage's words under its own
	 * weeks. The early weeks are low, so the heading stands in the space over them; a plan that starts high gives the
	 * heading a row to itself. On a phone and a tablet the weeks run down the page instead, growing across it. The
	 * numbers, effort levels and lighter weeks are also read out as one description for each stage.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How the weeks build',
		headingLevel = 'h2',
		lead = 'Each bar represents a week. Longer bars show when the work gets harder.',
		stages,
		weekLabel = 'Week',
		weeksLabel = 'Weeks',
		effortLabel = 'Effort',
		easierLabel = 'Easier week',
		variant_view = 'auto',
		note = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const clamp = (value, low, high, other) => Math.min(high, Math.max(low, Number(value) || other));
	/** Each stage's weeks: their number in the whole plan and their height, 0 to 1, stepping up from the stage before. */
	const plan = $derived.by(() => {
		let week = 0;
		let from = 1;
		return (Array.isArray(stages) ? stages : []).map((stage) => {
			const count = Math.round(clamp(stage.weeks, 1, 12, 1));
			const to = clamp(stage.level, 1, 10, 5);
			const weeks = Array.from({ length: count }, (_, i) => {
				const easier = !!stage.easier && count > 2 && i === Math.floor(count / 2);
				const level = from + ((to - from) * (i + 1)) / count;
				return { number: ++week, easier, height: (easier ? level * 0.68 : level) / 10 };
			});
			from = to;
			return weeks;
		});
	});
	const total = $derived(plan.flat().length);
	// Each column needs room for a two-digit week. Each stage also needs a readable measure under its bars.
	const columns = $derived(variant_view !== 'rows' && total <= 16 && plan.every((weeks) => weeks.length * 6 >= total));
	// With no section heading, keep its level for the items. Reserve Heading 1 for the page title.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) || headingLevel === 'h1' ? 1 : 0), 6)}`);
	const single = $derived(has(weekLabel) ? weekLabel : 'Week');
	const describe = (weeks) => weeks.map((week) => {
		const effort = Number((week.height * 10).toFixed(1));
		const label = week.easier ? (has(easierLabel) ? easierLabel : 'Easier week') : (has(effortLabel) ? effortLabel : 'Effort');
		return [single, week.number, label, effort + '/10'].join(' ');
	}).join('. ');
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Whether the first half of the plan is low enough for the heading to stand over it. */
	const over = $derived(columns && total > 5 && plan.flat().every((w) => w.number > Math.ceil(total / 2) || w.height <= 0.6));
	const acts = $derived(has(actionLabel) && has(actionLink));
</script>

{#if plan.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['progress', 'so-section', `progress--tone-${variant_tone}`, columns ? 'progress--columns' : 'progress--rows', over && 'progress--over', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if hasIntro}
		<div class={['progress__intro', so_o?.intro]}>
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="progress__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['progress__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['progress__lead', so_o?.lead]}>{lead}</p>{/if}
		</div>
	{/if}
	{#if plan.length}
		<ol class="progress__plan" role="list">
			{#each stages as stage, n (stage.id)}
				{@const weeks = plan[n]}
				<li class={['progress__stage', so_o?.stage, so_oi?.[stage.id]?.stage]} style:--progress-weeks={weeks.length}>
					<div class="progress__weeks" role="img" aria-label={describe(weeks)}>
						{#each weeks as week (week.number)}
							<span class={['progress__week', week.easier && 'progress__week--easier']} style:--progress-height={week.height.toFixed(3)}>{week.number}</span>
						{/each}
					</div>
					<div class="progress__words">
						<p data-so-text={so_text?.('stages.when', stage.id)} class={['progress__when', so_o?.stageWhen, so_oi?.[stage.id]?.stageWhen]}>
							{#if has(stage.when)}
								{stage.when}
							{:else if weeks.length === 1}
								{single} {weeks[0].number}
							{:else}
								{has(weeksLabel) ? weeksLabel : 'Weeks'} <bdo dir="ltr">{weeks[0].number}–{weeks[weeks.length - 1].number}</bdo>
							{/if}
						</p>
						{#if has(stage.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('stages.title', stage.id)} class={['progress__title', so_o?.stageTitle, so_oi?.[stage.id]?.stageTitle]}>{stage.title}</svelte:element>{/if}
						{#if has(stage.description)}<p data-so-text={so_text?.('stages.description', stage.id)} class={['progress__text', so_o?.stageText, so_oi?.[stage.id]?.stageText]}>{stage.description}</p>{/if}
					</div>
				</li>
			{/each}
		</ol>
	{/if}
	{#if (plan.length && has(note)) || acts}
		<div class={['progress__foot', so_o?.foot]}>
			<div class={['progress__closing', so_o?.closing]}>
				{#if plan.length && has(note)}<p data-so-text={so_text?.('note')} class={['progress__note', so_o?.note]}>{note}</p>{/if}
				{#if acts}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="secondary" class={so_o?.action}>{actionLabel}</SoLink>{/if}
			</div>
		</div>
	{/if}
</section>
{/if}

<style>
	.progress {
		--progress-chart-height: 34;
		container: progress / inline-size;
		align-content: center;
		--progress-bar: var(--so-color-brand);
		--progress-ink: var(--so-color-on-brand);
		--progress-quiet: var(--so-color-muted);
		/* In line with the header's words on a wide page, and no further in: the weeks run to the edge. */
		--progress-edge: max(var(--so-container-gutter), min((100cqi - var(--so-container-content)) / 2, 3.75rem));
		padding-block: var(--so-space-section);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.progress:where(.progress--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.progress:where(.progress--tone-opening) {
		--progress-bar: var(--so-color-opening-figure, var(--so-color-brand));
		--progress-ink: var(--so-color-on-opening-figure, var(--so-color-on-brand));
		--progress-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.progress:where(.progress--tone-inverse) {
		--progress-bar: var(--so-color-accent);
		--progress-ink: var(--so-color-inverse);
		--progress-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.progress__intro {
		display: grid;
		gap: var(--so-space-sm);
		max-width: 46rem;
		padding-inline: var(--progress-edge);
		margin-block-end: var(--so-space-2xl);
	}
	.progress__eyebrow {
		color: var(--progress-bar);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.progress__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	.progress__lead {
		max-width: 27em;
		color: var(--progress-quiet);
		text-wrap: pretty;
	}

	.progress__plan {
		display: grid;
		gap: var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.progress__stage {
		display: grid;
		gap: var(--so-space-md);
	}
	.progress__words {
		order: -1;
		display: grid;
		align-content: start;
		gap: var(--so-space-2xs);
		padding-inline: var(--progress-edge);
	}
	.progress__when {
		color: var(--progress-bar);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	.progress__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.progress__text {
		max-width: 27em;
		color: var(--progress-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-wrap: pretty;
	}

	/* The weeks, down the page: each a bar from the start edge, as long as its week is hard. */
	.progress__weeks {
		display: grid;
		gap: 2px;
	}
	.progress__week {
		display: flex;
		align-items: center;
		justify-content: end;
		width: calc(var(--progress-height) * 100%);
		min-width: 4rem;
		min-height: 2rem;
		padding-inline: var(--so-space-sm);
		background: var(--progress-bar);
		color: var(--progress-ink);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-button-weight);
		font-variant-numeric: tabular-nums;
	}
	/* The easier week is an outline: lighter work, and lighter to look at. */
	.progress__week:where(.progress__week--easier) {
		background: transparent;
		color: var(--progress-bar);
		box-shadow: inset 0 0 0 2px var(--progress-bar);
	}

	.progress__foot {
		display: grid;
		/* Keep a button-sized measure centred even if the desktop inset is large. */
		grid-template-columns: minmax(min(18rem, 100cqi - 2 * var(--so-container-gutter)), 1fr);
		justify-content: center;
		padding-inline: var(--progress-edge);
		margin-block-start: var(--so-space-xl);
	}
	.progress__closing {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md) var(--so-space-xl);
	}
	.progress__note {
		max-width: 27em;
		color: var(--progress-quiet);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* Dense and very uneven plans keep full-size numbers and labels. */
	@container progress (min-width: 48rem) {
		:where(.progress--rows) .progress__stage {
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
			align-items: center;
		}
		:where(.progress--rows) .progress__words {
			padding-inline-end: 0;
		}
	}
	@media (forced-colors: active) {
		.progress__week {
			border: 1px solid CanvasText;
		}
		.progress__week:where(.progress__week--easier) {
			border: 2px dashed CanvasText;
		}
	}

	/* On a wide page the weeks stand up, edge to edge, and share one floor. */
	@container progress (min-width: 64rem) {
		:where(.progress--columns) .progress__plan {
			display: flex;
			gap: 2px;
		}
		:where(.progress--columns) .progress__stage {
			flex: var(--progress-weeks) 1 0;
			grid-template-rows: auto 1fr;
			min-width: 0;
		}
		:where(.progress--columns) .progress__words {
			order: 0;
			padding-inline: var(--so-space-md);
		}
		:where(.progress--columns) .progress__words:where(.progress__stage:first-child > .progress__words) {
			padding-inline-start: min(16%, var(--progress-edge));
		}
		:where(.progress--columns) .progress__weeks {
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			align-items: end;
			height: calc(var(--progress-chart-height) * 1rem);
		}
		:where(.progress--columns) .progress__week {
			align-items: start;
			justify-content: start;
			width: auto;
			min-width: 0;
			height: calc(var(--progress-height) * 100%);
			padding: var(--so-space-sm);
			min-height: calc(1lh + 2 * var(--so-space-sm));
			line-height: var(--so-text-h3-line-height);
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-h3-size);
		}
		/* The heading over the low weeks: the plan comes up behind it, and never as far as its last line. */
		:where(.progress--columns) .progress__intro:where(.progress--over > .progress__intro) {
			max-width: calc(50% - var(--so-space-md));
			margin-block-end: calc(var(--so-space-xl) - var(--progress-chart-height) * 13rem / 34);
			position: relative;
		}
	}
</style>
