<script>
	/**
	 * Each card has its own small sign and a place underneath it for blocks or loose type. The Builder gives
	 * every empty slot a drop area while editing. In print and on the site, only occupied cards take any room.
	 */
	import { has } from '../runtime/util.js';

	let {
		firstLabel = '',
		secondLabel = '',
		thirdLabel = '',
		slot_first = undefined,
		slot_second = undefined,
		slot_third = undefined,
		variant_tone = 'default',
		variant_layout = 'cards',
		variant_arrangement = 'across',
		variant_align = 'even',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={['counter', 'so-section', `counter--tone-${variant_tone}`, `counter--layout-${variant_layout}`, `counter--arrangement-${variant_arrangement}`, `counter--align-${variant_align}`, so_o?.root, className]}
	hidden={!slot_first && !slot_second && !slot_third && !so_editing}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['counter__inner', so_o?.container]}>
		{#if slot_first || so_editing}
			<div class={['counter__first', so_o?.first]}>
				{#if has(firstLabel)}<p data-so-text={so_text?.('firstLabel')} class={['counter__first-label', so_o?.firstLabel]}>{firstLabel}</p>{/if}
				<div class="counter__items">{@render slot_first?.()}</div>
			</div>
		{/if}
		{#if slot_second || so_editing}
			<div class={['counter__second', so_o?.second]}>
				{#if has(secondLabel)}<p data-so-text={so_text?.('secondLabel')} class={['counter__second-label', so_o?.secondLabel]}>{secondLabel}</p>{/if}
				<div class="counter__items">{@render slot_second?.()}</div>
			</div>
		{/if}
		{#if slot_third || so_editing}
			<div class={['counter__third', so_o?.third]}>
				{#if has(thirdLabel)}<p data-so-text={so_text?.('thirdLabel')} class={['counter__third-label', so_o?.thirdLabel]}>{thirdLabel}</p>{/if}
				<div class="counter__items">{@render slot_third?.()}</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.counter {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		padding-block: var(--so-space-section);
		align-content: center;
		overflow-wrap: anywhere;
	}
	.counter:where(.counter--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.counter:where(.counter--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.counter:where(.counter--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	.counter__inner {
		--counter-inset: 1;
		display: flex;
		flex-wrap: wrap;
		column-gap: var(--so-grid-gutter);
		row-gap: var(--so-space-lg);
		inline-size: min(100% - 2 * var(--so-container-gutter), var(--so-container-content));
		margin-inline: auto;
	}
	:where(.counter--align-natural) .counter__inner {
		align-items: flex-start;
	}
	.counter__first,
	.counter__second,
	.counter__third {
		min-inline-size: 0;
		inline-size: 100%;
		flex: 1 1 17rem;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	:where(.counter--arrangement-feature) .counter__first {
		flex: 2 1 24rem;
	}
	.counter__inner:where(:has(> :only-child)),
	:where(.counter--arrangement-stack) .counter__inner {
		max-inline-size: var(--so-container-reading);
	}
	:where(.counter--arrangement-stack) .counter__inner {
		flex-direction: column;
	}
	:where(.counter--arrangement-stack) .counter__first,
	:where(.counter--arrangement-stack) .counter__second,
	:where(.counter--arrangement-stack) .counter__third {
		flex: none;
	}

	/* Cards on light stocks use the same sheet as the printed menu. On deep stocks print straight on the
	   section, so a bare link, a nested list of facts and the ink on the sign all follow the section tone. */
	:where(.counter--layout-cards) .counter__first,
	:where(.counter--layout-cards) .counter__second,
	:where(.counter--layout-cards) .counter__third {
		padding: calc(var(--so-space-lg) * var(--counter-inset));
		outline: 1px solid color-mix(in srgb, currentColor 38%, transparent);
		outline-offset: calc(-1 * var(--so-space-xs));
		border-radius: var(--so-radius-sm);
	}
	:where(.counter--layout-cards.counter--tone-default) .counter__first,
	:where(.counter--layout-cards.counter--tone-default) .counter__second,
	:where(.counter--layout-cards.counter--tone-default) .counter__third,
	:where(.counter--layout-cards.counter--tone-muted) .counter__first,
	:where(.counter--layout-cards.counter--tone-muted) .counter__second,
	:where(.counter--layout-cards.counter--tone-muted) .counter__third {
		background-color: var(--so-color-surface);
	}
	:where(.counter--layout-rail) .counter__first,
	:where(.counter--layout-rail) .counter__second,
	:where(.counter--layout-rail) .counter__third {
		border-block-end: 1px solid currentColor;
		padding-block-end: var(--so-space-lg);
	}

	.counter__items {
		display: flex;
		flex-direction: column;
		gap: inherit;
		min-inline-size: 0;
	}
	.counter__first-label,
	.counter__second-label,
	.counter__third-label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		padding-block-end: var(--so-space-xs);
		border-block-end: 1px dotted currentColor;
	}
</style>
