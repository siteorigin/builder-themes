<script>
	/**
	 * Split, Octavo: two columns for a story and its side notes.
	 * The one strong move: a main column and an aside on the site's own grid (an article beside a callout, a signup or
	 * a fact sheet), parted if asked by one hairline in the gutter, the aside able to stay in view while a long main
	 * column scrolls. Primary takes its share of twelve and keeps its columns whichever side it sits; on a phone it comes
	 * first and the aside follows. It paints a ground only for Soft background and Dark.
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
	/* Each tone paints its ground from the core tokens; the base stylesheet gives links and buttons that ground's colours. */
	:where(.split--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.split--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.split--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.split {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.split__container {
		--split-share: 6;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* Each column stacks what is placed in it. */
	.split__primary,
	.split__secondary {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-inline-size: 0;
	}

	/*
	 * The Container's split, from tablet up, on the site's grid: Primary takes its share of twelve rounded once to whole
	 * columns, and the aside keeps the rest. Primary keeps its columns whichever side it takes, and is first on a phone.
	 */
	@media (min-width: 768px) {
		.split__container {
			--split-columns: max(2, var(--so-grid-columns));
			--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
			--split-line: calc(var(--split-span) + 1);
			display: grid;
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
		:where(.split--side-end) .split__container {
			--split-line: calc(var(--split-columns) - var(--split-span) + 1);
		}
		:where(.split--side-end) .split__primary {
			grid-column: var(--split-line) / -1;
		}
		:where(.split--side-end) .split__secondary {
			grid-column: 1 / var(--split-line);
		}

		/* The hairline sits in the middle of the gutter, and the aside's text keeps clear of it. */
		:where(.split--divider-line) .split__secondary {
			margin-inline-start: calc(var(--so-grid-gutter) / -2);
			padding-inline-start: calc(var(--so-grid-gutter) / 2 + var(--so-space-md));
			border-inline-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		}
		:where(.split--divider-line.split--side-end) .split__secondary {
			margin-inline: 0 calc(var(--so-grid-gutter) / -2);
			padding-inline: 0 calc(var(--so-grid-gutter) / 2 + var(--so-space-md));
			border-inline-start: 0;
			border-inline-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		}

		/* The aside stays in view, below the sticky header, while a longer main column scrolls. */
		:where(.split--sticky-pin-secondary) .split__secondary {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		}
	}
</style>
