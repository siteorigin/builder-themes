<script>
	/**
	 * Practical information: the facts a visitor needs (where, when, cost, access, contact) as one ruled panel of
	 * label and value rows, with an optional primary action. A row with no value is left out; a value may be a link;
	 * a new line in a value is a line break. Beside, the heading, supporting text and action sit at the start and the
	 * panel at the end; stacked, the heading comes first and the panel and action follow. A phone always stacks, with
	 * each label above its value.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Plan your visit',
		headingLevel = 'h2',
		lead = 'What you need to know before you come.',
		items = [],
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'beside',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	/** Only the rows that say something: an empty value hides its whole row, label and all. */
	const rows = $derived((items ?? []).filter((item) => has(item.value)));
	/** A value's lines: a new line in the text is a line break in the panel. */
	const lines = (value) => String(value ?? '').split(/\r?\n/).filter((line) => line.trim() !== '');
</script>

{#snippet value(text)}{#each lines(text) as line, i (i)}{#if i > 0}<br />{/if}{line}{/each}{/snippet}

<section
	class={['info', 'so-section', `info--tone-${variant_tone}`, `info--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['info__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['info__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="info__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['info__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['info__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if rows.length}
			<dl class={['info__list', so_o?.list]}>
				{#each rows as item (item.id)}
					<div class={['info__row', so_o?.row, so_oi?.[item.id]?.row]}>
						<dt data-so-text={so_text?.('items.label', item.id)} class={['info__label', so_o?.rowLabel, so_oi?.[item.id]?.rowLabel]}>{item.label}</dt>
						<dd class={['info__value', so_o?.rowValue, so_oi?.[item.id]?.rowValue]}>
							{#if has(item.link)}
								<SoLink link={item.link} appearance="link" class="info__link"><span data-so-text={so_text?.('items.value', item.id)}>{@render value(item.value)}</span></SoLink>
							{:else}
								<span data-so-text={so_text?.('items.value', item.id)}>{@render value(item.value)}</span>
							{/if}
						</dd>
					</div>
				{/each}
			</dl>
		{/if}
		{#if has(actionLabel)}
			<div class="info__actions">
				<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['info__action', so_o?.action]}>{actionLabel}</SoLink>
			</div>
		{/if}
	</div>
</section>

<style>
	.info {
		--info-cell: var(--so-color-surface);
		--info-rule: var(--so-color-border);
		--info-label: var(--so-surface-ink, var(--so-color-brand));
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.info:where(.info--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.info:where(.info--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--info-cell: color-mix(in srgb, var(--so-color-on-inverse) 5%, var(--so-color-inverse));
		--info-rule: color-mix(in srgb, var(--so-color-on-inverse) 20%, var(--so-color-inverse));
		--info-label: var(--so-color-accent);
	}

	/* Stacked: intro, panel, action, one under the other. Beside (below) lays the same three on a grid. */
	.info__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.info__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 44em;
	}
	.info__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--info-label);
	}
	.info__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.info__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 34em;
	}
	:where(.info--tone-inverse) .info__lead {
		color: var(--so-color-on-inverse);
	}

	/* The panel: rows divided by the 1px between them. */
	.info__list {
		display: grid;
		gap: 1px;
		background: var(--info-rule);
		border: 1px solid var(--info-rule);
		border-radius: var(--so-radius-md);
		overflow: hidden;
		min-width: 0;
	}
	.info__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xs);
		padding: var(--so-space-md) var(--so-space-lg);
		background: var(--info-cell);
	}
	.info__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-muted);
	}
	:where(.info--tone-inverse) .info__label {
		color: var(--so-color-on-inverse);
	}
	.info__value {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		min-width: 0;
	}
	/* The row's padding gives the link its room: it is a fingertip tall without moving the text. */
	:where(.info__value) :global(.info__link) {
		display: inline-block;
		/* A full-strength underline: on the panel it is the only sign that the row can be tapped. */
		text-decoration-color: currentColor;
		padding-block: 0.4em;
		margin-block: -0.4em;
	}

	@media (min-width: 640px) {
		.info__row {
			grid-template-columns: 11em minmax(0, 1fr);
			column-gap: var(--so-space-lg);
		}
		.info__label {
			padding-block-start: 0.2em;
		}
	}

	/* Beside, on the site's twelve columns: the heading and action at the start, the panel at the end. */
	@media (min-width: 1024px) {
		:where(.info--layout-beside) .info__inner {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-areas:
				'intro intro intro intro intro panel panel panel panel panel panel panel'
				'action action action action action panel panel panel panel panel panel panel';
			grid-template-rows: auto 1fr;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-lg);
			align-items: start;
		}
		:where(.info--layout-beside) .info__intro {
			grid-area: intro;
		}
		:where(.info--layout-beside) .info__list {
			grid-area: panel;
		}
		:where(.info--layout-beside) .info__actions {
			grid-area: action;
		}
	}
</style>
