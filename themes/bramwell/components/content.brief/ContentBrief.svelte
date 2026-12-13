<script>
	/**
	 * A project brief. The subject and reference sit above a single marked rule. The question and the
	 * facts that bear on it sit beside one another, or the facts run across the foot like an index.
	 * A note or document can follow the brief without starting a new section.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Project brief',
		reference = 'Operations / 01',
		heading = 'Where do quotes get held up?',
		headingLevel = 'h2',
		lead = 'We follow a recent enquiry from the first call to the price sent to the customer. At each handover we ask who has the quote and what they need to pass it on.',
		facts,
		showNumbers = false,
		showMark = true,
		markColor = 'var(--so-color-accent)',
		actionLabel = '',
		actionLink = null,
		slot_note = undefined,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_size = 'default',
		so_text,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_editing = false,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasAction = $derived(has(actionLabel) && (has(actionLink) || so_editing));
	const hasCopy = $derived(has(heading) || has(lead) || hasAction);
	const shown = $derived(Array.isArray(facts) ? facts.filter((fact) => has(fact.label) || has(fact.value)) : []);
	// A band of three fills its row even on a tablet. Five or six facts make two rows of three.
	const columns = $derived(shown.length === 5 || shown.length === 6 ? 3 : Math.min(4, shown.length));
</script>

<section
	class={[
		'brief',
		'so-section',
		`brief--tone-${variant_tone}`,
		`brief--layout-${variant_layout}`,
		`brief--size-${variant_size}`,
		showMark && 'brief--marked',
		so_editing && 'brief--editing',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['brief__inner', so_o?.container]} style:--brief-mark={markColor}>
		{#if has(eyebrow) || has(reference)}
			<div class={['brief__masthead', so_o?.masthead]}>
				{#if has(eyebrow)}<p class={['brief__eyebrow', so_o?.eyebrow]} data-so-text={so_text?.('eyebrow')}>{eyebrow}</p>{/if}
				{#if has(reference)}<p class={['brief__reference', so_o?.reference]} data-so-text={so_text?.('reference')}><bdi>{reference}</bdi></p>{/if}
			</div>
		{/if}
		{#if hasCopy || has(shown)}
			<div class={['brief__sheet', so_o?.sheet]}>
				{#if hasCopy}
					<div class={['brief__intro', so_o?.intro]}>
						{#if has(heading)}
							<svelte:element this={headingLevel} class={['brief__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p class={['brief__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
						{#if hasAction}
							<SoLink class={['brief__action', so_o?.action]} data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary">{actionLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(shown)}
					<dl class={['brief__facts', so_o?.facts]} style:--brief-across={columns} style:--brief-tablet={columns === 4 ? 2 : columns}>
						{#each facts as fact (fact.id)}
							{#if shown.includes(fact)}
								<div class={['brief__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
									<dt class={['brief__label', so_o?.label, so_oi?.[fact.id]?.label]}>
										{#if showNumbers}
											<span aria-hidden="true" class="brief__number">{String(shown.indexOf(fact) + 1).padStart(2, '0')}</span>
										{/if}
										<span data-so-text={so_text?.('facts.label', fact.id)}>{fact.label}</span>
									</dt>
									<dd class={['brief__value', so_o?.value, so_oi?.[fact.id]?.value]}>
										{#if has(fact.value)}
											<bdi data-so-text={so_text?.('facts.value', fact.id)}>{fact.value}</bdi>
										{:else}
											<span>—</span>
										{/if}
									</dd>
								</div>
							{/if}
						{/each}
					</dl>
				{/if}
			</div>
		{/if}
		<div class={['brief__note', so_o?.note]}>
			{@render slot_note?.()}
		</div>
	</div>
</section>

<style>
	.brief {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.brief:where(.brief--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.brief:where(.brief--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.brief__inner {
		container: brief / inline-size;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.brief__masthead {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-grid-gutter);
		padding-block-end: var(--so-space-md);
	}
	.brief__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.brief__reference {
		margin-inline-start: auto;
		text-align: end;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	.brief__sheet {
		--brief-share: 8;
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-grid-gutter);
		align-items: start;
		border-block-start: 1px solid currentColor;
		padding-block-start: var(--so-space-lg);
	}
	:where(.brief--marked) .brief__sheet::before {
		content: '';
		position: absolute;
		inset-inline-start: 0;
		inset-block-start: -2px;
		width: 3.5rem;
		height: 3px;
		background: var(--brief-mark);
	}
	.brief__intro {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.brief__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	:where(.brief--size-large) .brief__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.brief__lead {
		max-width: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.brief__intro) :global(.brief__action:where(:not(:first-child))) {
		margin-block-start: var(--so-space-xs);
	}

	/* The facts keep the same inset on every row. Stack a pair when the column itself is narrow,
	   including when the author changes the split or puts this brief in another section. */
	.brief__facts {
		container-type: inline-size;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		min-width: 0;
		font-variant-numeric: tabular-nums;
	}
	.brief__fact {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		align-items: baseline;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.brief--layout-default .brief__facts:only-child) > .brief__fact:where(:first-child) {
		border-block-start: 0;
		padding-block-start: 0;
	}
	.brief__label {
		display: flex;
		gap: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	.brief__number {
		flex: none;
	}
	.brief__value {
		max-width: 36em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.brief--tone-inverse) .brief__eyebrow,
	:where(.brief--tone-inverse) .brief__reference,
	:where(.brief--tone-inverse) .brief__lead,
	:where(.brief--tone-inverse) .brief__label {
		color: var(--so-color-on-inverse);
	}
	@container (min-width: 20rem) {
		:where(.brief--layout-default) .brief__fact {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
		}
	}
	.brief__note {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		margin-block-start: var(--so-space-lg);
	}
	.brief__note:where(:empty),
	.brief:where(:not(.brief--editing):has(> .brief__inner > .brief__note:only-child:empty)) {
		display: none;
	}

	/* The share is in twelfths, snapped to the site's actual tracks. One side on its own uses the sheet. */
	@container brief (min-width: 42rem) {
		:where(.brief--layout-default) .brief__sheet:where(:has(> .brief__intro + .brief__facts)) {
			--brief-columns: max(2, var(--so-grid-columns));
			--brief-span: round(clamp(1, var(--brief-columns) * var(--brief-share) / 12, var(--brief-columns) - 1), 1);
			grid-template-columns: repeat(var(--brief-columns), minmax(0, 1fr));
		}
		:where(.brief--layout-default) .brief__intro:where(:not(:only-child)) {
			grid-column: span var(--brief-span);
		}
		:where(.brief--layout-default) .brief__facts:where(:not(:only-child)) {
			grid-column: calc(var(--brief-span) + 1) / -1;
		}
		:where(.brief--layout-band) .brief__facts {
			grid-template-columns: repeat(var(--brief-tablet), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.brief--layout-default .brief__intro + .brief__facts) > .brief__fact:where(:first-child) {
			border-block-start: 0;
			padding-block-start: 0;
		}
	}
	@container brief (min-width: 58rem) {
		:where(.brief--layout-band) .brief__facts {
			grid-template-columns: repeat(var(--brief-across), minmax(0, 1fr));
		}
	}
</style>
