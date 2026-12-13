<script>
	/**
	 * Split, Octavo: two columns for a story and its side notes.
	 * The one strong move: a main column and an aside on the site's own grid (an article beside a callout, a signup or
	 * a fact sheet), parted if asked by one hairline in the gutter, the aside able to stay in view while a long main
	 * column scrolls. Primary takes its share of twelve on either side. On a phone it comes first and the aside follows.
	 * The editor supplies a drop target in each empty slot. A visitor gets just the columns in use.
	 */
	let {
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
		variant_side = 'start',
		variant_spacing = 'default',
		slot_primary = undefined,
		slot_secondary = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if slot_primary || slot_secondary}
	<section
		class={[
			'split',
			'so-section',
			`split--tone-${variant_tone}`,
			`split--divider-${variant_divider}`,
			`split--sticky-${variant_sticky}`,
			`split--side-${variant_side}`,
			`split--spacing-${variant_spacing}`,
			slot_primary && slot_secondary && 'split--paired',
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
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
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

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
	.split:where(.split--spacing-compact) {
		padding-block: var(--so-space-xl);
	}
	.split:where(.split--spacing-spacious) {
		padding-block: calc(var(--so-space-section) * 1.5);
	}
	.split:where(.split--spacing-none) {
		padding-block: 0;
	}
	.split__container {
		--split-share: 6;
		--split-columns: max(2, var(--so-grid-columns));
		--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
		--split-line: calc(var(--split-span) + 1);
		container: split / inline-size;
		display: grid;
		grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
		column-gap: min(var(--so-grid-gutter), calc(100% / var(--split-columns)));
		row-gap: var(--so-space-xl);
		align-items: start;
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	:where(.split--side-end) .split__container {
		--split-line: calc(var(--split-columns) - var(--split-span) + 1);
	}
	/* Each column stacks what is placed in it. */
	.split__primary,
	.split__secondary {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		grid-column: 1 / -1;
		min-inline-size: 0;
	}
	/* Bare paragraphs keep a reading measure. Images and other blocks can use the full width. */
	:is(.split__primary, .split__secondary):where(:only-child) > :global(:where(p)) {
		max-inline-size: var(--so-container-reading);
	}

	/*
	 * Let the width of the columns decide. A narrow placement on a wide page still reads as a single column.
	 */
	@container split (min-width: 44rem) {
		:where(.split--paired) .split__primary {
			grid-row: 1;
			grid-column: 1 / var(--split-line);
		}
		:where(.split--paired) .split__secondary {
			grid-row: 1;
			grid-column: var(--split-line) / -1;
		}
		:where(.split--paired.split--side-end) .split__primary {
			grid-column: var(--split-line) / -1;
		}
		:where(.split--paired.split--side-end) .split__secondary {
			grid-column: 1 / var(--split-line);
		}

		/* The hairline sits in the middle of the gutter, and the aside's text keeps clear of it. */
		:where(.split--paired.split--divider-line) .split__secondary {
			margin-inline-start: calc(var(--so-grid-gutter) / -2);
			padding-inline-start: calc(var(--so-grid-gutter) / 2 + var(--so-space-md));
			border-inline-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		}
		:where(.split--paired.split--divider-line.split--side-end) .split__secondary {
			margin-inline: 0 calc(var(--so-grid-gutter) / -2);
			padding-inline: 0 calc(var(--so-grid-gutter) / 2 + var(--so-space-md));
			border-inline-start: 0;
			border-inline-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
		}

		/* The aside stays in view, below the sticky header, while a longer main column scrolls. */
		:where(.split--paired.split--sticky-pin-secondary) .split__secondary {
			align-self: start;
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
		}
	}
</style>
