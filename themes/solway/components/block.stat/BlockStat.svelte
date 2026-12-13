<script>
	/**
	 * Stat, Solway's figure: a description list whose term says what is counted and whose description is the figure with
	 * its unit in the display face, then a footnote on where the figure comes from. It sits on the page with no card
	 * (the soft and dark tones set it on a ground), so a row of them reads as a plain statement, not a dashboard.
	 */
	import { has } from '../runtime/util.js';

	let {
		value = '50',
		unit = 'minutes',
		label = 'A typical session',
		footnote = 'Follow-up sessions can be shorter.',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if has(value) || so_editing}
<div class={['stat', `stat--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<!-- A figure with a label is a term and its description; without one, the figure stands alone. The value and unit
	     are written out in each (not a snippet), so the assistant finds their text from a selected part. -->
	{#if has(label)}
		<dl class={['stat__figure', so_o?.figure]}>
			<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>
			<dd class="stat__reading">
				<span dir={/\p{L}/u.test(value) ? 'auto' : 'ltr'} data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{value}</span>
				{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
			</dd>
		</dl>
	{:else}
		<p class={['stat__figure', 'stat__reading', so_o?.figure]}>
			<span dir={/\p{L}/u.test(value) ? 'auto' : 'ltr'} data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{value}</span>
			{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
		</p>
	{/if}
	{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
</div>
{/if}

<style>
	.stat {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		color: var(--so-color-text);
	}
	.stat:where(.stat--tone-muted, .stat--tone-inverse) {
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-md);
	}
	.stat:where(.stat--tone-muted) {
		background: color-mix(in srgb, var(--so-color-brand) 6%, var(--so-color-surface));
	}
	.stat:where(.stat--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.stat__figure {
		max-width: 100%;
		overflow-wrap: anywhere;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
	}
	/* The label comes first in the markup (the term) and stays first on the page: small, above its figure. */
	.stat__label {
		max-inline-size: 27em;
		text-wrap: pretty;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	.stat__reading {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--so-space-xs);
		color: var(--so-color-brand);
		font-variant-numeric: lining-nums tabular-nums;
	}
	:where(.stat--tone-inverse) .stat__reading {
		color: var(--so-color-accent);
	}
	.stat__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: var(--so-text-stat-line-height);
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
	}
	.stat__value:where([dir="ltr"]) {
		unicode-bidi: isolate-override;
	}
	.stat__unit {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-h3-weight);
	}
	.stat__footnote {
		max-inline-size: 27em;
		text-wrap: pretty;
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.stat--tone-inverse) .stat__label,
	:where(.stat--tone-inverse) .stat__footnote {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	/* The open version sits directly on the containing band's ground, even on a dark or brand band. */
	.stat:where(.stat--tone-default) {
		color: inherit;
	}
	:where(.stat--tone-default) .stat__label,
	:where(.stat--tone-default) .stat__reading,
	:where(.stat--tone-default) .stat__footnote {
		color: inherit;
	}
</style>
