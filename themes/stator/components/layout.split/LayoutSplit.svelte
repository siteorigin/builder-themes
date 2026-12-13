<script>
	/**
	 * Two areas on the page grid, with one draggable divider. Keep both drop areas in Edit. If only one
	 * column is filled, give it the available width on the published page.
	 */
	let {
		stageRings = 'end',
		verticalAlign = 'start',
		variant_tone = 'default',
		variant_divider = 'none',
		variant_sticky = 'flow',
		variant_side = 'start',
		slot_primary = undefined,
		slot_secondary = undefined,
		so_editing,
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
		variant_tone === 'stage' && `split--rings-${stageRings}`,
		variant_sticky === 'flow' && `split--align-${verticalAlign}`,
		!so_editing && 'split--published',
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
	/*
	 * Two areas on the site's twelve-column grid: Primary takes its share (the Primary width variable), Secondary the
	 * rest, whichever side Primary is on. Stacked below tablet, Primary first. The root's side padding is the page's
	 * shared start edge. A hairline divider runs down the middle of the gutter; Secondary can pin under the header.
	 */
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
	:where(.split--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	:where(.split--rings-end:dir(rtl)) {
		--split-origin: 18%;
	}
	:where(.split--rings-center) {
		--split-origin: 50%;
	}
	:where(.split--rings-center, .split--rings-end) {
		background-image: repeating-radial-gradient(
			circle at var(--split-origin, 82%) 130%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	:where(.split) {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
	}
	.split__container {
		--split-share: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-xl) var(--so-grid-gutter);
		margin-inline: auto;
	}
	.split__primary,
	.split__secondary {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	/* Headings an author places take the theme's scale until their own styles say otherwise. */
	.split__container > :where(.split__primary, .split__secondary) > :global(:where(h1)) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.split__container > :where(.split__primary, .split__secondary) > :global(:where(h2)) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.split__container > :where(.split__primary, .split__secondary) > :global(:where(h3)) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	@media (min-width: 768px) {
		.split__container {
			--split-columns: max(2, var(--so-grid-columns));
			--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
			--split-line: calc(var(--split-span) + 1);
			grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
		}
		:where(.split--align-center) .split__container {
			align-items: center;
		}
		:where(.split--align-end) .split__container {
			align-items: end;
		}
		.split__primary {
			grid-row: 1;
			grid-column: 1 / var(--split-line);
		}
		.split__secondary {
			grid-row: 1;
			grid-column: var(--split-line) / -1;
		}
		/* Primary on the end side: it keeps its columns, at the end. */
		:where(.split--side-end) .split__container {
			--split-line: calc(var(--split-columns) - var(--split-span) + 1);
		}
		:where(.split--side-end) .split__primary {
			grid-column: var(--split-line) / -1;
		}
		:where(.split--side-end) .split__secondary {
			grid-column: 1 / var(--split-line);
		}
		/* The hairline sits in the middle of the gutter, at the line where the second column starts. */
		:where(.split--divider-line) .split__container::before {
			content: '';
			grid-row: 1;
			grid-column: var(--split-line) / span 1;
			justify-self: start;
			align-self: stretch;
			width: 1px;
			margin-inline-start: calc(var(--so-grid-gutter) / -2);
			background: color-mix(in srgb, currentColor 18%, transparent);
		}
		:where(.split--sticky-pin-primary) .split__primary {
			position: sticky;
			top: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
		}
		:where(.split--sticky-pin-secondary) .split__secondary {
			position: sticky;
			top: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
		}
	}

	/* A section placed in a column starts on the column's edge: the split already stands inside the page's gutter. */
	.split__primary,
	.split__secondary {
		--so-container-gutter: 0px;
	}

	/* A cleared column leaves neither a divider nor an empty track. */
	:where(.split--published) .split__primary:where(:empty),
	:where(.split--published) .split__secondary:where(:empty),
	:where(.split--published) .split__container:where(:has(> :empty))::before {
		display: none;
	}
	:where(.split--published .split__container:has(> :empty)) .split__primary,
	:where(.split--published .split__container:has(> :empty)) .split__secondary {
		grid-column: 1 / -1;
		position: static;
	}
</style>
