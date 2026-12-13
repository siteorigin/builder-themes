<script>
	/** An opening and a closing span the pair. Only the columns share a
	 * grid, so a pinned column stops before the closing and the hairline
	 * measures the whole row. Primary comes first in the reading order.
	 */
	let {
		variant_spacing = 'default',
		variant_stack = 'tablet',
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
		variant_side = 'start',
		slot_opening = undefined,
		slot_primary = undefined,
		slot_secondary = undefined,
		slot_closing = undefined,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const empty = $derived(!so_editing && !slot_primary && !slot_secondary && !slot_opening && !slot_closing);
</script>

<section
	class={[
		'split',
		!empty && 'so-section',
		'split--spacing-' + variant_spacing,
		'split--stack-' + variant_stack,
		`split--tone-${variant_tone}`,
		`split--divider-${variant_divider}`,
		`split--sticky-${variant_sticky}`,
		`split--side-${variant_side}`,
		so_o?.root,
		className
	]}
	hidden={empty}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__frame', so_o?.frame]}>
		{#if slot_opening}
			<div class={['split__opening', so_o?.opening]}>
				{@render slot_opening()}
			</div>
		{/if}
		{#if slot_primary || slot_secondary}
			<div class={['split__container', so_o?.container]}>
				{#if slot_primary}
					<div class={['split__primary', so_o?.primary]}>
						{@render slot_primary()}
					</div>
				{/if}
				{#if slot_secondary}
					<div class={['split__secondary', so_o?.secondary]}>
						{@render slot_secondary()}
					</div>
				{/if}
			</div>
		{/if}
		{#if slot_closing}
			<div class={['split__closing', so_o?.closing]}>
				{@render slot_closing()}
			</div>
		{/if}
	</div>
</section>

<style>
	:where(.split) {
		--split-rule: var(--so-color-border);
	}
	.split {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		overflow-wrap: anywhere;
	}
	:where(.split--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.split--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.split--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.split--tone-inverse) {
		--split-rule: color-mix(in srgb, currentColor 22%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.split:where([hidden]) {
		display: none;
	}
	.split:where(.split--spacing-compact) {
		padding-block: calc(var(--so-space-section) * 0.6);
	}
	.split:where(.split--spacing-spacious) {
		padding-block: calc(var(--so-space-section) * 1.5);
	}
	.split:where(.split--spacing-none) {
		padding-block: 0;
	}
	.split__frame {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
		container: columns / inline-size;
	}
	.split__container {
		--split-share: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		width: 100%;
		margin-inline: auto;
	}
	.split__opening,
	.split__closing,
	.split__primary,
	.split__secondary {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.split__closing {
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--split-rule);
	}
	/* A filled slot can also become empty, for example on an entry that
	   has no photograph. Empty slots drop out of the grid and the gaps. */
	.split__opening:where(:empty),
	.split__closing:where(:empty),
	.split__primary:where(:empty),
	.split__secondary:where(:empty),
	.split__container:where(:not(:has(> :not(:empty)))) {
		display: none;
	}

	/* The two tracks follow the grid of the site, including a site with a
	   different column count. A short row of content never forces a split. */
	@container columns (min-width: 43rem) {
		.split__container:where(:has(.split__primary:not(:empty) + .split__secondary:not(:empty))) {
			--split-columns: max(2, var(--so-grid-columns));
			--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
			--split-line: calc(var(--split-span) + 1);
			grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.split__primary:where(:has(+ .split__secondary:not(:empty))) {
			grid-column: 1 / var(--split-line);
			grid-row: 1;
		}
		:where(.split__primary:not(:empty) + *).split__secondary {
			grid-column: var(--split-line) / -1;
			grid-row: 1;
		}
		:where(.split--side-end) .split__container {
			--split-line: calc(var(--split-columns) - var(--split-span) + 1);
		}
		:where(.split--side-end) .split__primary:where(:has(+ .split__secondary:not(:empty))) {
			grid-column: var(--split-line) / -1;
		}
		:where(.split--side-end .split__primary:not(:empty) + *).split__secondary {
			grid-column: 1 / var(--split-line);
		}
		:where(.split--divider-line) .split__container:where(:has(.split__primary:not(:empty) + .split__secondary:not(:empty)))::before {
			content: '';
			grid-column: var(--split-line);
			grid-row: 1;
			justify-self: start;
			align-self: stretch;
			margin-inline-start: calc(var(--so-grid-gutter) / -2);
			border-inline-start: 1px solid var(--split-rule);
			pointer-events: none;
		}
		@media screen {
			:where(.split--sticky-pin-primary) .split__primary:where(:has(+ .split__secondary:not(:empty))),
			:where(.split--sticky-pin-secondary .split__primary:not(:empty) + *).split__secondary {
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
				align-self: start;
			}
		}
	}
	@container columns (min-width: 43rem) and (max-width: 57.99rem) {
		:where(.split--stack-desktop) .split__container {
			display: flex;
			flex-direction: column;
			align-items: stretch;
		}
		:where(.split--stack-desktop) .split__container::before {
			content: none;
		}
		:where(.split--stack-desktop) .split__primary,
		:where(.split--stack-desktop) .split__secondary {
			align-self: stretch;
			position: static;
		}
	}
</style>
