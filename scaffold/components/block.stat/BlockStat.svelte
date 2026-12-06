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

{#snippet reading()}
	<span data-so-text={so_text?.('value')} class={['stat__value', so_o?.value]}>{value}</span>
	{#if has(unit)}<span data-so-text={so_text?.('unit')} class={['stat__unit', so_o?.unit]}>{unit}</span>{/if}
{/snippet}

<div class={['stat', `stat--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<!-- A figure with a label is a term and its description; without one, the figure stands alone. -->
	{#if has(label)}
		<dl class="stat__figure">
			<dt data-so-text={so_text?.('label')} class={['stat__label', so_o?.label]}>{label}</dt>
			<dd class="stat__reading">{@render reading()}</dd>
		</dl>
	{:else}
		<p class="stat__figure stat__reading">{@render reading()}</p>
	{/if}
	{#if has(footnote)}<p data-so-text={so_text?.('footnote')} class={['stat__footnote', so_o?.footnote]}>{footnote}</p>{/if}
</div>

<style>
	/*
	 * The grounds the tone options paint, from the core tokens and at no specificity, so the theme's links and buttons
	 * read on them. The only styles a plain template has: everything else is the theme's to design.
	 */
	:where(.stat--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	:where(.stat--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
</style>
