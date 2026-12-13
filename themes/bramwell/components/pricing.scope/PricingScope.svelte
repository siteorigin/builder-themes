<script>
	/**
	 * One engagement. The short column says what the work is. A single strong rule starts its fee
	 * schedule, with the agreed work and any extras in separate lists. No checks, crosses or colours
	 * to interpret. Each list and the fee itself can stand alone.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Scope of work',
		heading = 'Workflow review',
		headingLevel = 'h2',
		lead = 'We trace one job from enquiry to invoice with the people who handled it.',
		showFee = true,
		feeLabel = 'Fee',
		fee = 'Fixed by quotation',
		basis = 'We send you a written price after an initial call.',
		includedHeading = 'Included',
		included,
		extrasHeading = 'Priced separately',
		extras,
		note = 'We agree the cost of any extra work with you before it starts.',
		actionLabel = '',
		actionLink = null,
		numbered = true,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_editing = false,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const entries = (items) => Array.isArray(items) ? items.filter((item) => has(item.text)) : [];
	const covered = $derived(entries(included));
	const separate = $derived(entries(extras));
	const hasFee = $derived(showFee && (has(fee) || has(basis)));
	const hasAction = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead) || hasAction);
	const hasTerms = $derived(hasFee || has(covered) || has(separate) || has(note));
	const subheading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel);
	const number = (index) => String(index + 1).padStart(2, '0');
</script>

{#if hasIntro || hasTerms || so_editing}
	<section
		class={['scope', 'so-section', `scope--tone-${variant_tone}`, `scope--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['scope__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['scope__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p class={['scope__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} class={['scope__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p class={['scope__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
					{#if hasAction}
						<SoLink class={['scope__action', so_o?.action]} data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary">{actionLabel}</SoLink>
					{/if}
				</div>
			{/if}
			{#if hasTerms}
				<div class={['scope__terms', so_o?.terms]}>
					{#if hasFee}
						<div class={['scope__total', so_o?.total]}>
							{#if has(fee) && has(feeLabel)}
								<p class={['scope__label', so_o?.feeLabel]} data-so-text={so_text?.('feeLabel')}>{feeLabel}</p>
							{/if}
							<div class="scope__price">
								{#if has(fee)}<p class={['scope__fee', so_o?.fee]} data-so-text={so_text?.('fee')}><bdi>{fee}</bdi></p>{/if}
								{#if has(basis)}<p class={['scope__basis', so_o?.basis]} data-so-text={so_text?.('basis')}>{basis}</p>{/if}
							</div>
						</div>
					{/if}
					{#if has(covered) || has(separate)}
						<div class={['scope__groups', so_o?.groups]}>
							{#if has(covered)}
								<div class={['scope__group', so_o?.includedGroup]}>
									{#if has(includedHeading)}
										<svelte:element this={subheading} class={['scope__label', so_o?.includedHeading]} data-so-text={so_text?.('includedHeading')}>{includedHeading}</svelte:element>
									{/if}
									<ul class="scope__list" role="list">
										{#each included as item (item.id)}
											{#if has(item.text)}
												<li class={['scope__row', so_o?.includedItem, so_oi?.[item.id]?.includedItem]}>
													{#if numbered}<span class="scope__number" aria-hidden="true">{number(covered.indexOf(item))}</span>{/if}
													<span class="scope__text" data-so-text={so_text?.('included.text', item.id)}>{item.text}</span>
												</li>
											{/if}
										{/each}
									</ul>
								</div>
							{/if}
							{#if has(separate)}
								<div class={['scope__group', so_o?.extrasGroup]}>
									{#if has(extrasHeading)}
										<svelte:element this={subheading} class={['scope__label', so_o?.extrasHeading]} data-so-text={so_text?.('extrasHeading')}>{extrasHeading}</svelte:element>
									{/if}
									<ul class="scope__list" role="list">
										{#each extras as item (item.id)}
											{#if has(item.text)}
												<li class={['scope__row', so_o?.extraItem, so_oi?.[item.id]?.extraItem]}>
													{#if numbered}<span class="scope__number" aria-hidden="true">{number(separate.indexOf(item))}</span>{/if}
													<span class="scope__text" data-so-text={so_text?.('extras.text', item.id)}>{item.text}</span>
												</li>
											{/if}
										{/each}
									</ul>
								</div>
							{/if}
						</div>
					{/if}
					{#if has(note)}<p class={['scope__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	.scope {
		--scope-rule: color-mix(in srgb, currentColor 16%, transparent);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.scope:where(.scope--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.scope:where(.scope--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.scope__inner {
		--scope-share: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl) var(--so-grid-gutter);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.scope__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.scope__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.scope__heading {
		max-width: 19em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.scope__lead {
		margin-block-start: var(--so-space-xs);
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.scope__intro) :global(.scope__action:where(:not(:first-child))) {
		margin-block-start: var(--so-space-md);
	}

	.scope__terms {
		container: scope / inline-size;
		min-width: 0;
		border-block-start: 1px solid currentColor;
		font-variant-numeric: tabular-nums;
	}
	.scope__groups,
	.scope__group,
	.scope__total {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-grid-gutter);
	}
	.scope__total,
	.scope__group {
		row-gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
	}
	.scope__groups:where(:not(:first-child)),
	.scope__group:where(:not(:first-child)),
	.scope__note:where(:not(:first-child)) {
		border-block-start: 1px solid var(--scope-rule);
	}
	.scope__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.scope__price {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.scope__fee {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.scope__basis,
	.scope__row {
		max-width: 40em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	.scope__basis {
		color: var(--so-color-muted);
	}
	.scope__list {
		list-style: none;
	}
	.scope__row {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-md);
	}
	.scope__text {
		min-width: 0;
	}
	.scope__row:where(:not(:first-child)) {
		margin-block-start: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--scope-rule);
	}
	.scope__number,
	.scope__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	.scope__number {
		flex: none;
		min-width: 2ch;
	}
	.scope__note {
		padding-block-start: var(--so-space-lg);
	}
	:where(.scope--tone-inverse) .scope__eyebrow,
	:where(.scope--tone-inverse) .scope__lead,
	:where(.scope--tone-inverse) .scope__basis,
	:where(.scope--tone-inverse) .scope__number,
	:where(.scope--tone-inverse) .scope__note {
		color: var(--so-color-on-inverse);
	}

	/* Only set labels beside their lists while the schedule itself has room. Keeping the two groups
	   on one rail also lets a single remaining list fill it when the author removes the other. */
	@container scope (min-width: 32rem) {
		.scope__total:where(:has(> .scope__label)),
		:where(.scope--layout-default) .scope__group:where(:has(> .scope__label)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			align-items: baseline;
		}
		:where(.scope--layout-columns) .scope__total:where(:has(> .scope__label)),
		:where(.scope--layout-columns) .scope__groups:where(:has(> :nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.scope--layout-columns) .scope__group {
			border-block-start: none;
		}
	}

	@media (min-width: 1024px) {
		.scope__inner:where(:has(> .scope__intro + .scope__terms)) {
			--scope-columns: max(2, var(--so-grid-columns));
			--scope-span: round(clamp(1, var(--scope-columns) * var(--scope-share) / 12, var(--scope-columns) - 1), 1);
			grid-template-columns: repeat(var(--scope-columns), minmax(0, 1fr));
		}
		.scope__intro:where(:not(:only-child)) {
			grid-column: span var(--scope-span);
		}
		.scope__terms:where(:not(:only-child)) {
			grid-column: calc(var(--scope-span) + 1) / -1;
		}
	}
</style>
