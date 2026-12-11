<script>
	/**
	 * Stat, plain: a description list whose term says what is counted and whose description is the figure with its
	 * unit, then a footnote on where the figure comes from. Its tone is a modifier class for the theme to design, and it
	 * has nothing around it for the column, slot or design it is placed in. It keeps the contract and carries no design:
	 * redesign it in the theme's own language.
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '0',
		unit = '',
		label = 'What this figure measures',
		footnote = 'Where the figure comes from, or when it was measured.',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<div class={['stat', `stat--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<!-- A figure with a label is a term and its description; without one, the figure stands alone. The value and unit
	     are written out in each (not a snippet), so the assistant finds their text from a selected part. -->
	{#if has(label)}
		<dl class={['stat__figure', so_o?.figure]}>
			<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>
			<dd class="stat__reading">
				<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{value}</span>
				{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
			</dd>
		</dl>
	{:else}
		<p class={['stat__figure', 'stat__reading', so_o?.figure]}>
			<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{value}</span>
			{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
		</p>
	{/if}
	{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
</div>

<style>
	:where(.stat) {
		--stat-muted: var(--so-color-muted);
		--stat-line: var(--so-color-border);
		--stat-mark: var(--so-color-brand);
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
		--stat-mark: var(--so-color-accent);
		--stat-rule: var(--so-color-on-inverse);
	}

	.stat {
		padding-block: var(--so-space-section);
	}
	.stat__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.stat {
		min-width: 0;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--stat-rule);
	}

	/* On a soft or dark ground the block is a panel on it; on the page it is a ruled run with no box. */
	:where(.stat--tone-muted, .stat--tone-inverse) {
		padding: var(--so-space-lg);
		border: 1px solid var(--stat-line);
		border-radius: var(--so-radius-lg);
		border-block-start-color: var(--stat-line);
	}

	:where(.stat--tone-muted, .stat--tone-inverse) {
		padding-block-start: var(--so-space-lg);
	}
	.stat__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		margin: 0;
	}
	.stat__label {
		order: -1;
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
		column-gap: var(--so-space-xs);
		margin: 0;
	}
	.stat__value {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: 1;
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.stat__unit {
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
</style>
