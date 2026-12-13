<script>
	/** A job sheet figure with a ruled top edge. A caption names the figure before the value is read. */
	import { has } from '../runtime/util.js';

	let {
		value = '4',
		unit = '',
		label = 'Towns served',
		footnote = 'Harbour Bay, Millbrook, Eastside and North Quay.',
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<div class={['stat', `stat--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	{#if has(value)}
		<span class="stat__mark" aria-hidden="true"></span>
		<figure class={['stat__figure', so_o?.figure]}>
			{#if has(label)}<figcaption data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</figcaption>{/if}
			<p class="stat__reading">
				<span data-so-text={so_text?.('value')} dir="auto" class={['stat__value', so_o?.value]}>{@render prose(value)}</span>
				{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
			</p>
		</figure>
	{/if}
	{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
</div>

<style>
	/*
	 * Purlin's figure: a hairline across the top with a short brand tab at its start, the label small above, then one
	 * large Archivo figure with its unit beside it and a footnote under. Static: no counting up.
	 */
	.stat { position: relative; background-color: var(--so-color-background); color: var(--so-color-text); }
	.stat:where(.stat--tone-muted) { background-color: var(--so-color-surface-alt); }
	.stat:where(.stat--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
	}

	.stat {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--stat-rule, var(--so-color-border));
	}
	.stat:where(.stat--tone-muted, .stat--tone-inverse) { padding-inline: var(--so-space-md); }
	.stat:where(.stat--tone-inverse) { --stat-rule: color-mix(in srgb, currentColor 24%, transparent); --stat-tab: var(--so-color-accent); }
	.stat__mark {
		position: absolute;
		inset-block-start: -1px;
		inset-inline-start: 0;
		width: 2.5rem;
		height: 3px;
		background: var(--stat-tab, var(--so-color-brand));
	}
	.stat__figure { display: grid; gap: var(--so-space-xs); margin: 0; }
	.stat__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.stat--tone-inverse) .stat__label { color: var(--so-color-on-inverse); }
	.stat__reading { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: var(--so-space-xs); margin: 0; }
	.stat__value {
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		font-weight: var(--so-text-stat-weight);
		line-height: var(--so-text-stat-line-height);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.stat__unit {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	:where(.stat--tone-inverse) .stat__unit { color: var(--so-color-on-inverse); }
	.stat__footnote { max-width: 30em; margin: 0; font-size: var(--so-text-small-size); font-weight: var(--so-text-small-weight); line-height: var(--so-text-small-line-height); color: var(--so-color-muted); text-wrap: pretty; }
	:where(.stat--tone-inverse) .stat__footnote { color: var(--so-color-on-inverse); }
</style>
