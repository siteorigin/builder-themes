<script>
	/**
	 * What each choice leaves, drawn: up to four choices, each a pair of open pots filled to their level, with the
	 * amount in words beneath. The drawing is for the eye alone; the words under it carry the same facts. With the
	 * starting level marked, every later pot shows where the first choice stood, so a rise or fall is clear. The
	 * choices stand side by side on a wide screen and one under another on a phone, each pair still side by side.
	 */
	import { has } from '../runtime/util.js';

	let {
		heading = 'You need £10,000 this year. Which pot does it come from?',
		headingLevel = 'h2',
		lead = '',
		firstLabel = 'Savings',
		secondLabel = 'Pension',
		items = [],
		usePercentages = false,
		showStart = false,
		note = 'An example, before tax, charges and any growth.',
		variant_tone = 'inverse',
		so_text,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** How full a pot is, kept between empty and full. */
	const level = (value) => Math.min(100, Math.max(0, Number(value) || 0));
	const present = $derived(has(heading) || has(lead) || has(items) || has(note));
	const start = $derived(items?.[0]);
</script>

{#snippet pot(full, was)}
	<div class="pots__pot" style:--pots-level={`${level(full)}%`} style:--pots-start={`${level(was)}%`} aria-hidden="true">
		<span class="pots__fill"></span>
		{#if showStart && level(was) > 0 && level(was) !== level(full)}
			<span class={['pots__start', level(was) < level(full) && 'pots__start--inside']}></span>
		{/if}
	</div>
{/snippet}

<section
	class={['pots', 'so-section', !present && 'pots--empty', `pots--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['pots__inner', so_o?.container]}>
		{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['pots__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['pots__lead', so_o?.lead]}>{lead}</p>{/if}
		{#if has(items)}
			<ul role="list" class={['pots__list', so_o?.list]}>
				{#each items as item (item.id)}
					<li class={['pots__item', so_o?.item]}>
						{#if has(item.title)}<p data-so-text={so_text?.('items.title', item.id)} class={['pots__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</p>{/if}
						<div class={['pots__pair', so_o?.pots]}>
							<div class="pots__one">
								{@render pot(item.first, start?.first)}
								{#if has(firstLabel)}<p data-so-text={so_text?.('firstLabel')} class={['pots__label', so_o?.label]}>{firstLabel}</p>{/if}
								{#if !usePercentages && has(item.firstText)}
									<p data-so-text={so_text?.('items.firstText', item.id)} class={['pots__amount', so_o?.amount, so_oi?.[item.id]?.amount]}>{item.firstText}</p>
								{:else}
									<p class={['pots__amount', so_o?.amount, so_oi?.[item.id]?.amount]}><bdi>{level(item.first)}%</bdi></p>
								{/if}
							</div>
							<div class="pots__one">
								{@render pot(item.second, start?.second)}
								{#if has(secondLabel)}<p data-so-text={so_text?.('secondLabel')} class={['pots__label', so_o?.secondLabel]}>{secondLabel}</p>{/if}
								{#if !usePercentages && has(item.secondText)}
									<p data-so-text={so_text?.('items.secondText', item.id)} class={['pots__amount', so_o?.secondAmount, so_oi?.[item.id]?.secondAmount]}>{item.secondText}</p>
								{:else}
									<p class={['pots__amount', so_o?.secondAmount, so_oi?.[item.id]?.secondAmount]}><bdi>{level(item.second)}%</bdi></p>
								{/if}
							</div>
						</div>
					</li>
				{/each}
			</ul>
		{/if}
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['pots__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	.pots {
		padding-block: var(--so-space-2xl);
		overflow-wrap: anywhere;
	}
	.pots:where(.pots--empty) {
		padding-block: 0;
	}
	/* The colours the drawing uses, at no specificity, so each tone below sets its own. */
	:where(.pots) {
		--pots-fill: var(--so-color-brand);
		--pots-on-fill: var(--so-color-on-brand);
		--pots-line: var(--so-color-text);
		--pots-quiet: var(--so-color-muted);
	}
	:where(.pots--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.pots--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.pots--tone-inverse) {
		--pots-fill: var(--so-color-accent);
		--pots-on-fill: var(--so-color-inverse);
		--pots-line: var(--so-color-on-inverse);
		--pots-quiet: var(--so-color-on-inverse);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.pots__inner {
		display: grid;
		container: pots / inline-size;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.pots__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
	}
	.pots__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.pots__list {
		--pots-height: 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.pots__list:where(:has(> :only-child)) {
		max-width: 30rem;
		width: 100%;
	}
	.pots__item {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		row-gap: var(--so-space-md);
	}
	.pots__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		text-wrap: balance;
	}
	.pots__pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		/* The two pots' names share a line, and so do their amounts, however either wraps. */
		grid-template-rows: auto auto 1fr;
		column-gap: var(--so-space-md);
	}
	.pots__one {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-row: span 3;
		grid-template-rows: subgrid;
		row-gap: 0;
	}
	/* design-lint-allow literal-radius: a curved foot defines this open vessel in the drawing */
	.pots__pot {
		position: relative;
		height: calc(9rem * var(--pots-height));
		margin-block-end: var(--so-space-sm);
		overflow: hidden;
		border: 2px solid var(--pots-line);
		border-block-start-width: 0;
		border-end-start-radius: 1.25rem;
		border-end-end-radius: 1.25rem;
	}
	.pots__fill {
		position: absolute;
		inset-inline: 0;
		inset-block-end: 0;
		height: var(--pots-level);
		background-color: var(--pots-fill);
	}
	.pots__start {
		position: absolute;
		inset-inline: 0;
		inset-block-end: 0;
		height: var(--pots-start);
		border-block-start: 2px dashed var(--pots-line);
	}
	.pots__start:where(.pots__start--inside) {
		border-color: var(--pots-on-fill);
	}
	.pots__label {
		grid-row: 2;
		color: var(--pots-quiet);
		font-size: var(--so-text-body-size);
		line-height: 1.35;
	}
	.pots__amount {
		grid-row: 3;
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 0.94);
		font-variant-numeric: lining-nums tabular-nums;
		line-height: 1.25;
		text-wrap: balance;
	}
	.pots__note {
		max-width: 44em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	@container pots (min-width: 42rem) {
		.pots__list {
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, 1fr);
			grid-template-columns: none;
		}
		/* The names share a line and the pots stand on one shelf, however the names wrap. */
		.pots__item {
			grid-row: span 2;
			grid-template-rows: subgrid;
		}
		.pots__title {
			grid-row: 1;
			align-self: end;
		}
		.pots__pair {
			grid-row: 2;
			column-gap: var(--so-space-sm);
		}
		.pots__pot {
			height: calc(13rem * var(--pots-height));
		}
	}
	/* Four choices stand two by two until there is room for all of them abreast. */
	@container pots (42rem <= width < 64rem) {
		.pots__list:where(:has(> :nth-child(4))) {
			grid-auto-flow: row;
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container pots (min-width: 56rem) {
		.pots__pot {
			height: calc(18rem * var(--pots-height));
		}
	}
</style>
