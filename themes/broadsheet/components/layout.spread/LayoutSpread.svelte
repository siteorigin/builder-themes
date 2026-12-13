<script>
	/**
	 * Three independent desks under one heading. A lead can take the first half of a wide spread,
	 * with two shorter pieces alongside, or run across the top. The first piece comes first in
	 * reading order at every width. Empty desks leave neither a gap nor a rule in print.
	 */
	import { has } from '../runtime/util.js';

	let {
		heading = 'From the desks',
		headingLevel = 'h2',
		dateline = '',
		variant_tone = 'default',
		variant_layout = 'columns',
		variant_divider = 'line',
		slot_first = undefined,
		slot_second = undefined,
		slot_third = undefined,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={[
		'spread', 'so-section',
		`spread--tone-${variant_tone}`,
		`spread--layout-${variant_layout}`,
		`spread--divider-${variant_divider}`,
		so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['spread__inner', so_o?.container]}>
		{#if has(heading) || has(dateline)}
			<div class="spread__head">
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['spread__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(dateline)}
					<p data-so-text={so_text?.('dateline')} class={['spread__dateline', so_o?.dateline]}>{dateline}</p>
				{/if}
			</div>
		{/if}
		<div class={['spread__columns', so_o?.columns]}>
			<div class={['spread__column', 'spread__first', so_o?.first]}>{@render slot_first?.()}</div>
			<div class={['spread__column', 'spread__second', so_o?.second]}>{@render slot_second?.()}</div>
			<div class={['spread__column', 'spread__third', so_o?.third]}>{@render slot_third?.()}</div>
		</div>
	</div>
</section>

<style>
	.spread {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.spread:where(.spread--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.spread:where(.spread--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.spread__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: spread / inline-size;
	}
	.spread__head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--so-space-md) var(--so-grid-gutter);
	}
	.spread__heading {
		max-width: 22em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.spread__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.spread__dateline {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
	}
	:where(.spread--tone-inverse) .spread__dateline {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	.spread__columns {
		--spread-share: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
	}
	.spread__column {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	/* The canvas puts a drop target in an empty desk. On the page there is nothing to reserve. */
	.spread__column:where(:empty),
	.spread__columns:where(:not(:has(> :not(:empty)))) {
		display: none;
	}
	/* One desk of type gets the reading measure. A large plate can use the full spread. */
	:where(.spread__column) > :global(:is(p, blockquote, ul, ol, h1, h2, h3, h4, h5, h6)) {
		max-width: var(--so-container-reading);
	}

	/* At two columns the lead runs across both if all three desks have copy. A missing
	   first, middle or last desk leaves the others side by side. */
	@container spread (width >= 40rem) {
		.spread__columns:where(:has(> :not(:empty) ~ :not(:empty))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.spread__first:where(.spread__columns:not(:has(> :empty)) > *) {
			grid-column: 1 / -1;
		}
		.spread__column:where(.spread--divider-line .spread__column:not(:empty) ~ *)::before {
			--spread-lean: calc(var(--so-grid-gutter) / 7);
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2 - var(--spread-lean));
			border-inline-start: var(--so-border-column, 1px solid color-mix(in srgb, currentColor 20%, transparent));
			pointer-events: none;
		}
		.spread__second:where(.spread__columns:not(:has(> :empty)) > *)::before {
			content: none;
		}
		/* Between pictures, tables or full-width actions the rule stands in the middle (D44). */
		.spread__column:where(.spread__column:has(:global(:is(img, table, button, .so-btn))) + *, :has(:global(:is(img, table, button, .so-btn))))::before {
			--spread-lean: 0px;
		}
	}
	/* The site grid leaves twelve parts after the two gutters. The last desks share what
	   the first one leaves equally. In Across the first story keeps its full line. */
	@container spread (width >= 60rem) {
		.spread__columns:where(.spread--layout-columns *):where(:not(:has(> :empty))) {
			--spread-first: calc((100% - 2 * var(--so-grid-gutter)) * var(--spread-share) / 12);
			grid-template-columns: minmax(0, var(--spread-first)) repeat(2, minmax(0, 1fr));
		}
		.spread__first:where(.spread--layout-columns *) {
			grid-column: auto;
		}
		.spread__second:where(.spread--layout-columns.spread--divider-line .spread__columns:not(:has(> :empty)) > *)::before {
			content: '';
		}
	}
</style>
