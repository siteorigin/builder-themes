<script>
	/**
	 * A type-led opening with no picture: a rule across the top, the label and a display-size title beneath it, then a
	 * second ruled row with the lead at the start and the actions and their note at the end. Everything starts at the
	 * start edge, on any tone. Single column stacks the lead, the actions and the note under the title instead, for a
	 * narrower, quieter page opening.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Alder House',
		heading = 'A quiet base beside the river',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'A country house hotel with fourteen rooms, a walled garden and a kitchen that cooks from the valley.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// Edit keeps an unfinished button selectable. A visitor gets no empty action row.
	const primaryShown = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondaryShown = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const hasActions = $derived(primaryShown || secondaryShown);
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note));
</script>

{#if hasContent || so_editing}
	<section
		class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, so_px?.root && 'so-px', so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
		<div class={['hero__container', so_o?.container]}>
			{#if hasContent}
				<div class={['hero__content', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<div class="hero__heading-cell">
							<svelte:element
								this={headingLevel}
								data-so-text={so_text?.('heading')}
								data-appear={headingEntrance === 'words' ? 'words' : undefined}
								class={['hero__heading', so_o?.heading]}
							>{heading}</svelte:element>
						</div>
					{/if}
					{#if has(lead)}<div class="hero__lead-cell"><p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p></div>{/if}
					{#if hasActions}
						<div class={['hero__actions', so_o?.actions]}>
							{#if primaryShown}
								<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
							{/if}
							{#if secondaryShown}
								<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance={primaryShown ? 'secondary' : 'primary'} class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
							{/if}
						</div>
					{/if}
					{#if has(note)}<div class="hero__note-cell"><p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p></div>{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.hero {
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.hero--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--hero-rule: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--hero-hair: var(--so-color-border);
		--hero-accent: var(--so-color-brand);
		--hero-muted: var(--so-color-muted);
	}
	:where(.hero--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--hero-rule: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--hero-hair: color-mix(in srgb, var(--so-color-text) 22%, transparent);
		--hero-accent: var(--so-color-brand);
		--hero-muted: var(--so-color-muted);
	}
	:where(.hero--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--hero-rule: color-mix(in srgb, var(--so-color-on-inverse) 55%, transparent);
		--hero-hair: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--hero-accent: var(--so-color-accent);
		--hero-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}
	:where(.hero--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
		--hero-rule: color-mix(in srgb, var(--so-color-on-brand) 60%, transparent);
		--hero-hair: color-mix(in srgb, var(--so-color-on-brand) 30%, transparent);
		--hero-accent: var(--so-color-on-brand);
		--hero-muted: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
	}

	.hero__container {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* A phone: one column, the rule above the label, the lead and the actions under the title. */
	.hero__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-md);
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--hero-rule);
	}
	.hero__heading-cell,
	.hero__lead-cell,
	.hero__note-cell {
		display: contents;
	}
	.hero__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--hero-accent);
	}
	.hero__heading {
		max-width: 13em;
		margin-block-end: var(--so-space-md);
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.hero__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--hero-muted);
	}
	.hero__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm) var(--so-space-md);
		margin-block-start: var(--so-space-sm);
	}
	.hero__note {
		max-width: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--hero-muted);
	}

	@media (min-width: 768px) {
		.hero {
			padding-block: var(--so-space-3xl);
		}
	}
	/*
	 * Desktop, the default layout: the title across the row, then a hairline, then the lead at the start and the
	 * actions with their note at the end, on the site's grid.
	 */
	@media (min-width: 1024px) {
		:where(.hero--layout-default) .hero__content {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-actions: max(1, round(down, var(--hero-columns) * 5 / 12, 1));
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-md);
			align-items: start;
		}
		:where(.hero--layout-default) .hero__eyebrow { grid-column: 1 / -1; }
		:where(.hero--layout-default) :is(.hero__heading-cell, .hero__lead-cell, .hero__note-cell) {
			display: flow-root;
			min-inline-size: 0;
		}
		:where(.hero--layout-default) .hero__heading-cell { grid-column: 1 / -1; }
		:where(.hero--layout-default) .hero__heading { margin-block-end: var(--so-space-xl); }
		:where(.hero--layout-default) .hero__lead-cell {
			grid-column: 1 / span round(down, var(--hero-columns) * 6 / 12, 1);
			grid-row: 3 / span 2;
		}
		:where(.hero--layout-default) .hero__lead {
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid var(--hero-hair);
			max-width: none;
		}
		:where(.hero--layout-default) .hero__actions {
			grid-column: calc(var(--hero-columns) - var(--hero-actions) + 1) / -1;
			grid-row: 3;
			margin-block-start: 0;
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid var(--hero-hair);
			align-self: stretch;
		}
		:where(.hero--layout-default) .hero__note-cell {
			grid-column: calc(var(--hero-columns) - var(--hero-actions) + 1) / -1;
			grid-row: 4;
		}
	}
</style>
