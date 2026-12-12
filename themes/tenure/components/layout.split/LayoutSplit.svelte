<script>
	/**
	 * Split layout: two content areas, Primary then Secondary, for an author's own headings, text, pictures and
	 * components, on the site's grid from tablet up, Primary taking its share of twelve columns (scaled to the site's
	 * column count) beside Secondary, either side. A hairline can stand in the gutter between them, and Secondary can
	 * stay in view while a longer Primary scrolls. Phones keep Primary on top.
	 */
	let {
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
		variant_side = 'start',
		slot_primary = undefined,
		slot_secondary = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={[
		'split',
		'so-section',
		`split--tone-${variant_tone}`,
		`split--divider-${variant_divider}`,
		`split--sticky-${variant_sticky}`,
		`split--side-${variant_side}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['split__container', so_o?.container]}>
		<div class={['split__primary', so_o?.primary]}>
			{@render slot_primary?.()}
		</div>
		<div class={['split__secondary', so_o?.secondary]}>
			{@render slot_secondary?.()}
		</div>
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

	.split__container {
		--split-share: 6;
		display: grid;
		row-gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.split__primary,
	.split__secondary {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}

	/* Tablet up: Primary across its share of the site's columns, Secondary the rest, the gutter between them. */
	@media (min-width: 768px) {
		.split__container {
			--split-columns: max(2, var(--so-grid-columns));
			--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
			--split-line: calc(var(--split-span) + 1);
			grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.split__primary {
			grid-row: 1;
			grid-column: 1 / var(--split-line);
		}
		.split__secondary {
			grid-row: 1;
			grid-column: var(--split-line) / -1;
		}
		/* Primary second: it keeps its columns, at the end. */
		:where(.split--side-end) .split__container {
			--split-line: calc(var(--split-columns) - var(--split-span) + 1);
		}
		:where(.split--side-end) .split__primary {
			grid-column: var(--split-line) / -1;
		}
		:where(.split--side-end) .split__secondary {
			grid-column: 1 / var(--split-line);
		}

		/* A hairline in the middle of the gutter, as tall as the taller column. */
		:where(.split--divider-line) .split__container {
			align-items: stretch;
		}
		:where(.split--divider-line) .split__secondary::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc(var(--so-grid-gutter) / -2);
			border-inline-start: 1px solid var(--split-rule);
		}
		:where(.split--divider-line.split--side-end) .split__secondary::before {
			inset-inline-start: auto;
			inset-inline-end: calc(var(--so-grid-gutter) / -2);
		}

		/* Secondary stays in view while a longer Primary scrolls past it. */
		:where(.split--sticky-pin-secondary) .split__secondary {
			position: sticky;
			inset-block-start: var(--so-space-xl);
			align-self: start;
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.split__container {
			--split-columns: 12;
		}
	}
</style>
