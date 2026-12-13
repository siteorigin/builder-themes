<script>
	let {
		reserveSpace = false,
		variant_spacing = 'default',
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
		variant_side = 'start',
		slot_primary = undefined,
		slot_secondary = undefined,
		so_editing = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const pair = $derived(slot_primary && slot_secondary);
	const divided = $derived(variant_divider === 'line' && (pair || so_editing));
</script>

{#if slot_primary || slot_secondary || so_editing}
	<section
		class={[
			'split',
			'so-section',
			`split--tone-${variant_tone}`,
			`split--spacing-${variant_spacing}`,
			`split--sticky-${variant_sticky}`,
			`split--side-${variant_side}`,
			so_o?.root,
			className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['split__container', (pair || reserveSpace || so_editing) && 'split__container--pair', so_o?.container]}>
			{#if slot_primary || so_editing}
				<div class={['split__primary', so_o?.primary]}>
					{@render slot_primary?.()}
				</div>
			{/if}
			{#if divided}<span class="split__rule" aria-hidden="true"></span>{/if}
			{#if slot_secondary || so_editing}
				<div class={['split__secondary', so_o?.secondary]}>
					{@render slot_secondary?.()}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.split {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the columns centres them in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.split:where(.split--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.split:where(.split--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.split:where(.split--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	.split:where(.split--spacing-compact) {
		padding-block: max(var(--so-space-2xl), calc(var(--so-space-section) * 0.66));
	}
	.split:where(.split--spacing-spacious) {
		padding-block: calc(var(--so-space-section) * 1.33);
	}
	.split:where(.split--spacing-none) {
		padding-block: 0;
	}

	/* What an author places in a column reads in the theme's own type: titles in the display face. */
	:where(.split__primary, .split__secondary) > :global(h1) {
		font: var(--so-text-h1-weight) var(--so-text-h1-size) / var(--so-text-h1-line-height) var(--so-text-h1-family);
		letter-spacing: var(--so-text-h1-tracking);
	}
	:where(.split__primary, .split__secondary) > :global(h2) {
		font: var(--so-text-h2-weight) var(--so-text-h2-size) / var(--so-text-h2-line-height) var(--so-text-h2-family);
		letter-spacing: var(--so-text-h2-tracking);
	}
	:where(.split__primary, .split__secondary) > :global(h3) {
		font: var(--so-text-h3-weight) var(--so-text-h3-size) / var(--so-text-h3-line-height) var(--so-text-h3-family);
		letter-spacing: var(--so-text-h3-tracking);
	}

	/* Keep the actual grid tracks for the canvas divider. Even a one-column site can split in halves.
	   A very large site gutter must still fit inside a narrow column or a custom container width. */
	.split__container {
		--split-share: 6;
		--split-columns: max(2, var(--so-grid-columns));
		--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
		--split-start: var(--split-span);
		--split-line: calc(var(--split-start) + 1);
		--split-gap: min(var(--so-grid-gutter), 80% / var(--split-columns));
		container: columns / inline-size;
		position: relative;
		display: grid;
		grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
		align-items: start;
		gap: var(--so-space-lg) var(--split-gap);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	:where(.split--side-end) > .split__container {
		--split-start: calc(var(--split-columns) - var(--split-span));
	}
	.split__primary,
	.split__secondary {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		grid-column: 1 / -1;
	}
	.split__rule {
		grid-column: 1 / -1;
		width: 100%;
		height: 1px;
		background: color-mix(in srgb, currentColor 28%, transparent);
	}

	/* Only use two columns when there is room in this placement, including inside another layout. */
	@container columns (min-width: 42rem) {
		:where(.split__container--pair) > .split__primary {
			grid-column: 1 / var(--split-line);
			grid-row: 1;
		}
		:where(.split__container--pair) > .split__secondary {
			grid-column: var(--split-line) / -1;
			grid-row: 1;
		}
		:where(.split--side-end > .split__container--pair) > .split__primary {
			grid-column: var(--split-line) / -1;
		}
		:where(.split--side-end > .split__container--pair) > .split__secondary {
			grid-column: 1 / var(--split-line);
		}

		/* The rule runs the full height of the longer column, independent of padding and pinning. */
		.split__rule {
			position: absolute;
			inset-block: 0;
			inset-inline-start: calc((100% + var(--split-gap)) * var(--split-start) / var(--split-columns) - (var(--split-gap) + 1px) / 2);
			width: 1px;
			height: auto;
		}
		:where(.split--sticky-pin-primary > .split__container--pair) > .split__primary,
		:where(.split--sticky-pin-secondary > .split__container--pair) > .split__secondary {
			position: sticky;
			inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
			align-self: start;
		}
	}
	@media print {
		.split__primary,
		.split__secondary {
			position: static;
		}
	}
</style>
