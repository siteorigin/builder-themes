<script>
	/**
	 * Vantage's summary: a list of short statements, each a sentence whose opening words are set bold. Hanging
	 * paragraphs reads them down the reading width; Two columns sets them side by side; Subject and detail makes the
	 * list a directory, each subject on one continuous mist column and its detail opposite on white, a hairline between
	 * the rows on the white side only. Numbered points carry their number in the margin, or in a small disc on the
	 * column's edge. The opening words and the rest are one sentence. Either can stand alone.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'What every job includes',
		headingLevel = 'h2',
		lead = '',
		points,
		showRules = false,
		ruleStyle = 'hairline',
		numbered = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={['points', 'so-section', `points--tone-${variant_tone}`, `points--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	hidden={!so_editing && !has(eyebrow) && !has(heading) && !has(lead) && !has(points)}
	data-numbered={numbered || undefined}
	data-rules={showRules ? ruleStyle : undefined}
>
	<div class={['points__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['points__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="points__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['points__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['points__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(points)}
			<ol class={['points__list', so_o?.list]}>
				{#each points as item, i (item.id)}
					{#if has(item.title) || has(item.text) || (has(item.linkLabel) && has(item.link)) || so_editing}
						<li class={['points__item', so_o?.point, so_oi?.[item.id]?.point]}>
							{#if numbered}<span class="points__number" aria-hidden="true">{i + 1}</span>{/if}
							{#if has(item.title) || has(item.text)}
								<p class={['points__paragraph', so_o?.paragraph, so_oi?.[item.id]?.paragraph]}>
									{#if has(item.title)}<strong data-so-text={so_text?.('points.title', item.id)} class={['points__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</strong>{/if}
									{#if has(item.text)}<span data-so-text={so_text?.('points.text', item.id)} class={['points__text', so_o?.detail, so_oi?.[item.id]?.detail]}>{item.text}</span>{/if}
								</p>
							{/if}
							{#if has(item.linkLabel) && (has(item.link) || so_editing)}
								<SoLink link={item.link} appearance="text" data-so-text={so_text?.('points.linkLabel', item.id)} class={['points__link', so_o?.action, so_oi?.[item.id]?.action]}>{item.linkLabel}</SoLink>
							{/if}
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
	</div>
</section>

<style>
	.points {
		--points-ground: var(--so-color-background);
		--points-column: var(--so-color-surface-alt);
		--points-rule: var(--so-color-border);
		--points-disc: var(--so-space-2xl);
		--points-name: 34%;
		padding-block: var(--so-space-section);
		background-color: var(--points-ground);
		color: var(--so-color-text);
	}
	.points:where(.points--tone-muted) { --points-ground: var(--so-color-surface-alt); --points-column: var(--so-color-background); }
	.points:where(.points--tone-inverse) {
		--points-ground: var(--so-color-inverse);
		--points-column: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--points-rule: color-mix(in srgb, var(--so-color-on-inverse) 18%, transparent);
		color: var(--so-color-on-inverse);
	}
	.points:where([data-rules='strong']) { --points-rule: currentColor; }

	.points__inner {
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.points__intro { max-width: var(--so-container-reading); margin-block-end: var(--so-space-2xl); }
	.points__eyebrow {
		margin: 0 0 var(--so-space-xs);
		color: var(--so-surface-ink, var(--so-color-brand));
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.points__heading {
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.points__lead {
		margin: var(--so-space-md) 0 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}

	/* Hanging paragraphs and two columns: each point a sentence, its opening words bold. */
	.points__list { display: grid; gap: var(--so-space-lg) var(--so-grid-gutter); margin: 0; padding: 0; list-style: none; max-width: var(--so-container-reading); }
	.points__item { display: flex; flex-direction: column; align-items: flex-start; gap: var(--so-space-xs); min-width: 0; }
	.points__paragraph { margin: 0; text-wrap: pretty; }
	.points__title { font-weight: 700; }
	:global(.points__link)::after { content: ' \2192'; }
	.points__number { color: var(--so-surface-ink, var(--so-color-brand)); font-family: var(--so-font-figures, var(--so-font-body)); font-variant-numeric: tabular-nums; font-weight: 650; }
	/* Numbered, the number hangs in the margin beside the sentence. */
	.points__item:where([data-numbered] *) { display: grid; grid-template-columns: 2.25em minmax(0, 1fr); column-gap: var(--so-space-xs); }
	.points__paragraph:where([data-numbered] *) { grid-column: 2; }
	:where([data-numbered]) :global(.points__link) { grid-column: 2; justify-self: start; }
	/* With lines, a rule over every point after the first. */
	.points__item:where([data-rules] .points__item + *) { padding-block-start: var(--so-space-lg); border-block-start: 1px solid var(--points-rule); }
	.points__item:where([data-rules='strong'] .points__item + *) { border-block-start-width: 2px; }
	@media (min-width: 768px) {
		.points__list:where(.points--layout-columns *) { grid-template-columns: repeat(2, minmax(0, 1fr)); max-width: none; row-gap: var(--so-space-xl); }
		/* In two columns every point stands on its own rule, so the two columns' rules line up. */
		.points__item:where(.points--layout-columns[data-rules] *) { padding-block-start: var(--so-space-lg); border-block-start: 1px solid var(--points-rule); }
		.points__item:where(.points--layout-columns[data-rules='strong'] *) { border-block-start-width: 2px; }
	}

	/*
	 * Subject and detail: a directory. The subject on one continuous mist column, its detail and link opposite on the
	 * page's ground, a rule under each row on that side only. A number sits in a small disc on the column's edge.
	 */
	.points__list:where(.points--layout-ledger *) { gap: 0; max-width: none; }
	.points__item:where(.points--layout-ledger *) {
		position: relative;
		display: grid;
		grid-template-columns: var(--points-name) minmax(0, 1fr);
		grid-template-rows: auto auto;
		gap: 0;
		align-items: start;
		padding: 0;
		border: 0;
	}
	.points__item:where(.points--layout-ledger *)::before { content: ''; grid-column: 1; grid-row: 1 / span 2; align-self: stretch; background: var(--points-column); }
	.points__item:where(.points--layout-ledger[data-rules] *)::after { content: ''; grid-column: 2; grid-row: 1 / span 2; align-self: stretch; border-block-end: 1px solid var(--points-rule); pointer-events: none; }
	.points__item:where(.points--layout-ledger[data-rules='strong'] *)::after { border-block-end-width: 2px; }
	.points__item:where(.points--layout-ledger[data-rules] *):where(:last-child)::after { border-block-end-color: transparent; }
	.points__paragraph:where(.points--layout-ledger *) { display: contents; }
	.points__title:where(.points--layout-ledger *) {
		grid-column: 1;
		grid-row: 1 / span 2;
		align-self: center;
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-space-lg);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	.points__text:where(.points--layout-ledger *) { grid-column: 2; grid-row: 1; padding-block: var(--so-space-lg); padding-inline: var(--so-space-xl) 0; max-width: calc(36em + var(--so-space-xl)); }
	:where(.points--layout-ledger) :global(.points__link) { grid-column: 2; grid-row: 2; justify-self: start; margin-block: calc(-1 * var(--so-space-sm)) var(--so-space-lg); margin-inline-start: var(--so-space-xl); }
	.points__number:where(.points--layout-ledger *) {
		position: absolute;
		z-index: 1;
		inset-block-start: 50%;
		inset-inline-start: calc(var(--points-name) - var(--points-disc) / 2);
		translate: 0 -50%;
		display: grid;
		place-items: center;
		width: var(--points-disc);
		aspect-ratio: 1;
		border-radius: 50%;
		box-shadow: 0 0 0 var(--so-space-2xs) var(--points-ground);
		background: var(--so-color-disc, var(--so-color-inverse));
		color: var(--so-color-on-disc, var(--so-color-on-inverse));
	}
	:where(.points--tone-inverse.points--layout-ledger) .points__number { background: var(--so-color-accent); color: var(--so-color-inverse); }
	:where(.points--layout-ledger[data-numbered]) .points__title { padding-inline-end: calc(var(--points-disc) / 2 + var(--so-space-md)); }
	:where(.points--layout-ledger[data-numbered]) :is(.points__text, .points__link) { margin-inline-start: 0; padding-inline-start: calc(var(--points-disc) / 2 + var(--so-space-lg)); }
	:where(.points--layout-ledger[data-numbered]) :global(.points__link) { margin-inline-start: calc(var(--points-disc) / 2 + var(--so-space-lg)); padding-inline-start: 0; }
	@media (max-width: 767.98px) {
		/* On a phone the subject is a mist band over its detail. */
		.points__item:where(.points--layout-ledger *) { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto auto; }
		.points__item:where(.points--layout-ledger *)::before { grid-column: 1; grid-row: 1; }
		.points__item:where(.points--layout-ledger[data-rules] *)::after { grid-column: 1; grid-row: 2 / span 2; }
		.points__title:where(.points--layout-ledger *) { grid-row: 1; align-self: stretch; padding: var(--so-space-md); }
		.points__text:where(.points--layout-ledger *) { grid-column: 1; grid-row: 2; padding-block: var(--so-space-md); padding-inline: 0; }
		:where(.points--layout-ledger) :global(.points__link) { grid-column: 1; grid-row: 3; margin-inline-start: 0; }
		.points__number:where(.points--layout-ledger *) { inset-block-start: 0; inset-inline: auto var(--so-space-md); translate: 0 -25%; }
		:where(.points--layout-ledger[data-numbered]) .points__title { padding-inline-end: calc(var(--points-disc) + var(--so-space-lg)); }
		:where(.points--layout-ledger[data-numbered]) .points__text { padding-inline-start: 0; }
		:where(.points--layout-ledger[data-numbered]) :global(.points__link) { margin-inline-start: 0; }
		.points__item:where(.points--layout-ledger .points__item + *) { margin-block-start: var(--so-space-lg); }
	}
</style>
