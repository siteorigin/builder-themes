<script>
	/** A ruled figure with a mono label and a date or link back to its source. */
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';

	let {
		value = '4',
		unit = '',
		label = 'Views of one plan',
		footnote = 'Board, list, timeline and inbox read the same tasks.',
		compactValue = false,
		sourceLink = null,
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// Numeric ranges read from the first figure even with Arabic-Indic digits.
	const range = (value) => /^\s*\p{Nd}[\p{Nd}:.,٫٬\s]*[–—-][\p{Nd}:.,٫٬\s]*\p{Nd}\s*$/u.test(value);
	const isRange = $derived(range(value));
</script>

{#if so_editing || has(value)}
<div
	class={['stat', `stat--tone-${variant_tone}`, `stat--layout-${variant_layout}`, compactValue && 'stat--compact', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<!-- A figure with a label is a term and its description; without one, the figure stands alone. The value and unit
	     are written out in each (not a snippet), so the assistant finds their text from a selected part. -->
	{#if has(label)}
		<dl class={['stat__figure', so_o?.figure]}>
			<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>
			<dd class="stat__reading">
				<span dir="auto" data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{#if isRange}<bdo dir="ltr">{value}</bdo>{:else}{value}{/if}</span>
				{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
			</dd>
		</dl>
	{:else}
		<p class={['stat__figure', 'stat__reading', so_o?.figure]}>
			<span dir="auto" data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{#if isRange}<bdo dir="ltr">{value}</bdo>{:else}{value}{/if}</span>
			{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
		</p>
	{/if}
	{#if has(footnote)}
		<p class={['stat__footnote', so_o?.footnote]}>
			{#if has(sourceLink)}
				<SoLink data-so-text={so_text?.('footnote')} link={sourceLink} appearance="plain" class="stat__source">{footnote}</SoLink>
			{:else}
				<span data-so-text={so_text?.('footnote')}>{footnote}</span>
			{/if}
		</p>
	{/if}
</div>
{/if}

<style>
	:where(.stat) {
		--stat-muted: var(--so-color-muted);
		--stat-line: var(--so-color-border);
		--stat-rule: var(--so-color-text);
	}
	:where(.stat--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.stat--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--stat-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.stat--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--stat-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--stat-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--stat-rule: var(--so-color-on-inverse);
	}

	.stat {
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--stat-rule);
	}

	/* One rule on the page, a padded panel on a soft or dark ground. */
	.stat:where(.stat--tone-muted, .stat--tone-inverse) {
		padding: var(--so-space-lg);
		border: 1px solid var(--stat-line);
		border-radius: var(--so-radius-lg);
	}

	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.stat__label {
		color: var(--stat-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}
	.stat__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-xs);
		min-width: 0;
		container-type: inline-size;
		margin: 0;
	}
	.stat__value {
		min-width: 0;
		max-width: 100%;
		font-family: var(--so-text-stat-family);
		font-size: clamp(var(--so-text-lead-size), 21cqi, var(--so-text-stat-size));
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		font-variant-numeric: tabular-nums lining-nums;
		overflow-wrap: anywhere;
	}
	:where(.stat--compact) .stat__value {
		font-size: clamp(var(--so-text-lead-size), 13cqi, var(--so-text-h2-size));
		line-height: var(--so-text-h2-line-height);
	}
	.stat__unit {
		min-width: 0;
		color: var(--stat-muted);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.stat__footnote {
		max-width: 28em;
		margin-block-start: var(--so-space-sm);
		color: var(--stat-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	:where(.stat__footnote) :global(.stat__source) {
		display: inline-flex;
		align-items: center;
		min-height: max(44px, 2.75rem);
		min-width: min(100%, 2.75rem);
		max-width: 100%;
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	.stat--layout-centered {
		text-align: center;
	}
	:where(.stat--layout-centered) .stat__reading {
		justify-content: center;
	}
	:where(.stat--layout-centered) .stat__label,
	:where(.stat--layout-centered) .stat__footnote {
		margin-inline: auto;
	}
</style>
