<script>
	/**
	 * Worked problem: one question worked down a page of squared paper. Each step is a line of the working, written as
	 * large as the page allows, with what the teacher and the learner do at that point beside it. The working carries
	 * the section: a visitor sees how a lesson goes by following it.
	 *
	 * The working is words typed by the author. A fraction typed 3/4 is set as one, [5] is drawn as a box with 5 in it
	 * ([ ] an empty one, for the learner to fill), and *15* is on a stroke of the highlighter, boxes included. ~8~ is a slip: the
	 * teacher’s pen has gone round it. Boxes next to each other join into one bar.
	 * A star with a space inside it stays a star, so 3 * 4 is a sum. A phone stacks each line over its explanation.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'How a lesson goes',
		heading = 'One question, worked through together',
		headingLevel = 'h2',
		lead = 'We start with a familiar idea, draw it together, then try a new question with different numbers.',
		steps,
		numbered = true,
		solutionLabel = 'Check your answer',
		openSolutions = false,
		slipLabel = 'Incorrect',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasAction = $derived(has(actionLabel) && has(actionLink));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || hasAction);
	const lines = $derived((Array.isArray(steps) ? steps : []).filter((step) => has(step?.working) || has(step?.title) || has(step?.description) || so_editing));
	/** One level under the section's heading, or in its place when there is none. */
	const stepHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	/** The working in pieces: words, fractions and bars of boxes, on the highlighter or not. Boxes that meet are one bar. */
	const pieces = (text) => {
		const run = [];
		String(text ?? '')
			.split(/\*(\S(?:[^*]*\S)?)\*/)
			.forEach((part, at) => {
				const marked = at % 2 === 1;
				for (const piece of part.split(/(~\S(?:[^~]*\S)?~|\d+\/\d+|\[[^\]]*\])/)) {
					const words = piece.trim();
					if (!words) continue;
					if (/^\[.*\]$/.test(words)) {
						const box = { text: words.slice(1, -1).trim(), marked };
						if (run.at(-1)?.boxes) run.at(-1).boxes.push(box);
						else run.push({ boxes: [box] });
					} else if (/^~.+~$/.test(words)) run.push({ text: words.slice(1, -1), slip: true });
					else run.push({ text: words, marked, fraction: /^\d+\/\d+$/.test(words) });
				}
			});
		return run;
	};
	/** A line of writing too long for the largest size is set a step smaller. */
	const long = (text) => String(text ?? '').replace(/[[\]*~]/g, '').length > 14;
	/** A sum reads left to right in every language; a line with words in it reads as its words do. */
	const direction = (text) => (/\p{L}/u.test(String(text)) ? 'auto' : 'ltr');
	const shown = $derived(hasIntro || has(lines) || !!so_editing);
</script>

{#if shown}
<section
	class={['worked', 'so-section', `worked--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['worked__page', so_o?.container]}>
		{#if hasIntro}
			<div class="worked__head">
				<div class={['worked__intro', so_o?.intro]}>
					<div class={['worked__opening', so_o?.opening]}>
						{#if has(eyebrow) || has(heading)}
							<div class={['worked__headline', so_o?.headline]}>
								{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['worked__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
								{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['worked__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
							</div>
						{/if}
						{#if has(lead) || hasAction}
							<div class={['worked__aside', so_o?.aside]}>
								{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['worked__lead', so_o?.lead]}>{lead}</p>{/if}
								{#if hasAction}<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['worked__action', so_o?.action]}>{actionLabel}</SoLink>{/if}
							</div>
						{/if}
					</div>
				</div>
			</div>
		{/if}
		{#if has(lines)}
			<svelte:element this={numbered ? 'ol' : 'ul'} role="list" class="worked__steps">
				{#each steps as step (step.id)}
					{#if lines.includes(step)}
						{@const prompt = `${uid}-prompt-${step.id}`}
						<li class={['worked__step', so_o?.step, so_oi?.[step.id]?.step]}>
							{#if has(step.working)}
								<p id={has(step.solution) ? prompt : undefined} dir={direction(step.working)} class={['worked__working', long(step.working) && 'worked__working--long', so_o?.working, so_oi?.[step.id]?.working]} data-so-text={so_text?.('steps.working', step.id)}>
									{#if so_editing}
										{step.working}
									{:else}
										{#each pieces(step.working) as piece}
											{#if piece.boxes}
												<span class="worked__bar">
													{#each piece.boxes as box}
														<svelte:element this={box.marked ? 'mark' : 'span'} class={['worked__box', box.marked && 'worked__box--marked']}>
															{#if box.text}{box.text}{' '}{:else}<span class="so-visually-hidden">?</span>{/if}
														</svelte:element>
													{/each}
												</span>
											{:else if piece.slip}
												<span class="worked__slip">
													{piece.text}
													<svg class="worked__ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M66 7C34-3 4 18 4 50c0 30 20 47 48 46 29-1 45-22 44-49C95 20 73 3 44 6 34 7 25 11 18 17" /></svg>
													<span class="so-visually-hidden" lang={!has(slipLabel) || slipLabel === 'Incorrect' ? 'en' : undefined}> ({has(slipLabel) ? slipLabel : 'Incorrect'})</span>
												</span>
											{:else}
												<svelte:element this={piece.marked ? 'mark' : 'span'} class={[piece.fraction && 'worked__fraction', piece.marked && 'worked__mark']}>{piece.text}</svelte:element>
											{/if}{' '}
										{/each}
									{/if}
								</p>
							{/if}
							{#if has(step.title) || has(step.description) || has(step.solution) || so_editing}
								<div class={['worked__words', numbered && 'worked__words--numbered']}>
									{#if numbered}<span class="worked__number" aria-hidden="true">{lines.indexOf(step) + 1}</span>{/if}
									{#if has(step.title)}<svelte:element this={stepHeading} id={has(step.solution) && !has(step.working) ? prompt : undefined} data-so-text={so_text?.('steps.title', step.id)} class={['worked__title', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</svelte:element>{/if}
									{#if has(step.description)}<div class="worked__about"><p id={has(step.solution) && !has(step.working) && !has(step.title) ? prompt : undefined} data-so-text={so_text?.('steps.description', step.id)} class={['worked__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{step.description}</p></div>{/if}
									{#if has(step.solution)}
										<details class="worked__check" open={openSolutions || so_editing}>
											<summary class="worked__reveal" aria-describedby={prompt}>
												<span data-so-text={so_text?.('solutionLabel')} lang={has(solutionLabel) ? undefined : 'en'}>{has(solutionLabel) ? solutionLabel : 'Answer'}</span>
											</summary>
											<p data-so-text={so_text?.('steps.solution', step.id)} class={['worked__solution', so_o?.solution, so_oi?.[step.id]?.solution]}>{step.solution}</p>
										</details>
									{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</svelte:element>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The paper: squares ruled in the border colour, and a margin rule in the highlight just outside the writing. */
	.worked {
		--worked-paper: var(--so-color-surface);
		--worked-ink: var(--so-color-text);
		--worked-pen: var(--so-color-brand);
		--worked-quiet: var(--so-color-muted);
		--worked-line: color-mix(in srgb, var(--so-color-border) 62%, var(--worked-paper));
		--worked-edge: max(var(--so-container-gutter), (100% - var(--so-container-content)) / 2);
		position: relative;
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background-color: var(--worked-paper);
		background-image:
			linear-gradient(var(--worked-line) 1px, transparent 1px),
			linear-gradient(90deg, var(--worked-line) 1px, transparent 1px);
		background-size: 2rem 2rem;
		background-position: 50% 0;
		color: var(--worked-ink);
	}
	.worked::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: calc(var(--worked-edge) - 0.625rem);
		width: 2px;
		background: var(--so-color-accent);
	}
	.worked:where(.worked--tone-muted) {
		--worked-paper: var(--so-color-surface-alt);
		--worked-line: var(--so-color-border);
	}
	.worked__page {
		--worked-working-share: 60;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.worked__intro,
	.worked__headline,
	.worked__aside {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.worked__aside {
		align-items: start;
	}
	/* The heading and the text, the intro's gap between them. */
	.worked__opening {
		--worked-heading-share: 7;
		display: flex;
		flex-direction: column;
		gap: inherit;
		min-width: 0;
	}
	.worked__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--worked-pen);
	}
	.worked__heading {
		max-width: 14em;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
	}
	.worked__lead {
		max-width: min(100%, 28em);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.worked__steps {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.worked__step {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		padding-block: var(--so-space-xl);
		border-block-start: 2px solid var(--worked-ink);
	}
	/* The line of working, as large as the page takes. */
	.worked__working {
		--worked-mark-space: 0.12em;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--worked-mark-space) calc(2 * var(--worked-mark-space));
		justify-self: start;
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-display-family);
		font-size: calc(1.25 * var(--so-text-display-size));
		line-height: 1.1;
		font-weight: var(--so-text-display-weight);
		font-variant-numeric: lining-nums;
		letter-spacing: 0;
		overflow-wrap: anywhere;
	}
	.worked__working:where(.worked__working--long) {
		font-size: var(--so-text-display-size);
	}
	/* Keep the operands in their typed order even between two Arabic-Indic numerals. */
	:where(.worked__working[dir="ltr"]) > :is(span, mark),
	:where(.worked__working[dir="ltr"]) .worked__box {
		unicode-bidi: isolate-override;
	}
	.worked__fraction {
		font-variant-numeric: diagonal-fractions;
		max-width: 100%;
		overflow-wrap: anywhere;
	}
	.worked__mark {
		padding-inline: var(--worked-mark-space);
		border-radius: 0.2em 0.12em 0.24em 0.14em / 0.14em 0.26em 0.12em 0.22em;
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}
	/* A slip, with the teacher's pen round it: it reads as someone's working before a word beside it is read. */
	.worked__slip {
		position: relative;
		display: inline-block;
		max-width: calc(100% - 0.6em);
		margin-inline: calc(2 * var(--worked-mark-space));
	}
	.worked__ring {
		position: absolute;
		inset: -0.06em -0.3em -0.04em;
		width: calc(100% + 0.6em);
		max-width: none;
		height: calc(100% + 0.1em);
		overflow: visible;
		fill: none;
		stroke: var(--so-color-brand);
		stroke-width: 0.07em;
		stroke-linecap: round;
		transform: skewY(-6deg);
	}
	.worked__ring path {
		vector-effect: non-scaling-stroke;
	}
	.worked__bar {
		display: inline-flex;
		flex-wrap: wrap;
		flex: none;
		min-width: 0;
		max-width: 100%;
		/* Room for the first box of each row to overhang the bar, so a bar's rules are never doubled. */
		--worked-rule: 3px;
		padding-inline-start: var(--worked-rule);
	}
	.worked__box {
		display: grid;
		place-items: center;
		box-sizing: border-box;
		min-width: 1.42em;
		max-width: 100%;
		min-height: 1.42em;
		padding-inline: var(--worked-mark-space);
		border: var(--worked-rule) solid var(--worked-ink);
		margin-inline-start: calc(-1 * var(--worked-rule));
		background: var(--worked-paper);
		color: inherit;
		line-height: 1;
	}
	.worked__box:where(.worked__box--marked) {
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
	}

	.worked__words {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		align-items: baseline;
	}
	.worked__words:where(.worked__words--numbered) {
		grid-template-columns: auto minmax(0, 1fr);
	}
	.worked__number {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h1-weight);
		font-variant-numeric: tabular-nums;
		color: var(--worked-pen);
	}
	:where(.worked__words--numbered) :is(.worked__title, .worked__about, .worked__check) {
		grid-column: 2;
	}
	.worked__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.worked__text {
		max-width: 32em;
	}
	/* The answer stays beside the question. The learner can check one line and leave the next covered. */
	.worked__check {
		min-width: 0;
	}
	.worked__reveal {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		width: fit-content;
		max-width: 100%;
		min-height: 44px;
		color: var(--worked-pen);
		font-weight: var(--so-text-button-weight);
		list-style: none;
		cursor: pointer;
	}
	.worked__reveal::-webkit-details-marker {
		display: none;
	}
	.worked__reveal::before {
		content: '';
		flex: none;
		width: 0.55em;
		height: 0.55em;
		margin-inline-start: var(--so-space-xs);
		border-inline-end: 2px solid;
		border-block-end: 2px solid;
		transform: rotate(45deg);
	}
	.worked__reveal:where(:dir(rtl))::before {
		transform: rotate(-45deg);
	}
	:where(.worked__check[open]) .worked__reveal::before {
		scale: 1 -1;
	}
	@media (hover: hover) {
		.worked__reveal:where(:hover) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.worked__solution {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		padding-inline-start: var(--so-space-md);
		border-inline-start: 3px solid var(--worked-pen);
		white-space: pre-line;
		text-wrap: pretty;
	}

	@media (min-width: 768px) {
		.worked__intro {
			gap: var(--so-space-2xl);
		}
		.worked__opening {
			flex-direction: row;
			align-items: end;
		}
		.worked__headline {
			flex: var(--worked-heading-share) 1 0;
		}
		.worked__aside {
			flex: calc(12 - var(--worked-heading-share)) 1 0;
		}
		.worked__step {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--worked-working-share) / 100) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: center;
		}
		.worked__working:where(:only-child),
		.worked__words:where(:only-child) {
			grid-column: 1 / -1;
		}
		.worked__working {
			font-size: calc(1.1 * var(--so-text-display-size));
		}
		.worked__working:where(.worked__working--long) {
			font-size: calc(0.85 * var(--so-text-display-size));
		}
	}
	@media (min-width: 1024px) {
		.worked__working:where(:not(.worked__working--long)) {
			font-size: calc(1.3 * var(--so-text-display-size));
		}
		.worked {
			padding-block-start: var(--so-space-2xl);
		}
		.worked__heading {
			font-size: calc(1.25 * var(--so-text-h1-size));
			line-height: 1.04;
		}
	}
	@media (min-width: 1200px) {
		.worked__working:where(:not(.worked__working--long)) {
			font-size: calc(1.45 * var(--so-text-display-size));
		}
		.worked__working:where(.worked__working--long) {
			font-size: calc(1.05 * var(--so-text-display-size));
		}
	}
	@media (forced-colors: active) {
		.worked__mark,
		.worked__box:where(.worked__box--marked) {
			forced-color-adjust: none;
			background: Highlight;
			color: HighlightText;
		}
	}
</style>
