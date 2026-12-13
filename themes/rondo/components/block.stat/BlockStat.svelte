<script>
	/** Read the label first even when the number leads visually. A lone value or label needs no description list. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		value = '12',
		unit = 'sheets',
		label = 'Paper for each workshop place',
		footnote = 'Six for proofing and six for the final run.',
		variant_tone = 'default',
		sourceLink = null,
		emphasis = false,
		variant_layout = 'value',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const paired = $derived(has(value) && has(label));
	const run = $derived(Math.max(4, ...String(value ?? '').split(/\s+/).map((part) => [...part].length)));
</script>

<div class={['stat', emphasis && 'stat--emphasis', variant_layout === 'label' && 'stat--label', variant_tone !== 'default' && `stat--tone-${variant_tone}`, so_o?.root, className]}
	hidden={!has(label) && !has(value) && !has(footnote) && so_editing !== true} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(value) || has(label)}
		<svelte:element this={paired ? 'dl' : 'div'} class={['stat__figure', so_o?.figure]}>
			{#if has(label)}
				<svelte:element this={paired ? 'dt' : 'p'} data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</svelte:element>
			{/if}
			{#if has(value)}
				<svelte:element this={paired ? 'dd' : 'p'} class="stat__reading">
					<span data-so-text={so_text?.('value')} style:--stat-run={run} class={['stat__value', run > 14 && 'stat__value--long', so_o?.value]}>{value}</span>
					{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
				</svelte:element>
			{/if}
		</svelte:element>
	{/if}
	{#if has(footnote)}
		<p class={['stat__footnote', so_o?.footnote]}>
			<SoLink link={sourceLink} appearance="plain" class="stat__source">
				<span data-so-text={so_text?.('footnote')} class="stat__note">{footnote}</span>
			</SoLink>
		</p>
	{/if}
</div>

<style>
	.stat {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: var(--so-space-lg);
		width: 100%;
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: var(--so-space-rule, 2px) solid currentColor;
		border-radius: 0;
		/* A ruled block has no ground of its own. Keep the section's text and link colours. */
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.stat:where(.stat--tone-muted) {
		padding: var(--so-space-lg);
		border-block-start: 0;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.stat:where(.stat--tone-inverse) {
		padding: var(--so-space-lg);
		border-block-start: 0;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.stat:where([hidden]) {
		display: none;
	}
	.stat__figure {
		--stat-scale: 100;
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	/* The figure reads first on screen, its unit on the same baseline. */
	.stat__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-xs);
		order: -1;
	}
	:where(.stat--label) .stat__reading {
		order: 0;
	}
	:where(.stat--emphasis) .stat__value {
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.stat--emphasis.stat--tone-inverse) .stat__value {
		color: var(--so-color-accent);
	}
	.stat__value {
		min-width: 0;
		unicode-bidi: plaintext;
		font-family: var(--so-text-stat-family);
		font-size: clamp(var(--so-text-body-size), min(25cqi, 100cqi / (var(--stat-run, 4) * 0.62)), var(--so-text-stat-size) * var(--stat-scale) / 100);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: tabular-nums;
	}
	.stat__value:where(.stat__value--long) {
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.stat__unit {
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}
	.stat__label {
		max-width: 28em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}
	.stat__footnote {
		max-width: 34em;
		margin-block-start: auto;
		color: var(--so-surface-ink, var(--so-color-muted));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
	}
	:where(.stat--tone-inverse) .stat__label {
		color: var(--so-color-on-inverse);
	}
	:where(.stat--tone-inverse) .stat__unit,
	:where(.stat--tone-inverse) .stat__footnote {
		color: var(--so-color-on-inverse);
	}
	:where(.stat__footnote) :global(.stat__source:where(a)) {
		display: inline-flex;
		align-items: center;
		min-block-size: 44px;
		min-inline-size: min(44px, 100%);
		max-inline-size: 100%;
		color: inherit;
	}
	:where(:global(a.stat__source)) .stat__note {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
</style>
