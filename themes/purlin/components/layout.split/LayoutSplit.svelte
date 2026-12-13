<script>
	/**
	 * Split layout, plain: two content areas, Primary then Secondary, for an author's own headings, text, pictures and
	 * components, Primary taking the share of twelve columns its split sets beside Secondary. Its options (tone, a
	 * divider between them, a column that stays in view, and which side Primary takes on wider screens while phones keep
	 * it on top) are modifier classes on the section. Purlin's request pages put the ways to call in Primary, pinned
	 * beside the form in Secondary, so the phone number is first on a phone and stays in view on a desktop.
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
	/*
	 * Two areas side by side from 1024 px on the site's grid, stacked below it, optionally parted by a hairline, with the
	 * secondary area pinned beside long primary content when asked.
	 */
	:where(.split--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.split--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.split--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	/* The opening sign's ground, for a section that opens its page. */
	:where(.split--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--split-rule: color-mix(in srgb, currentColor 30%, transparent);
		--split-quiet: color-mix(in srgb, currentColor 88%, transparent);
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}

	.split { align-content: center; padding-block: var(--so-space-section); }
	.split__container {
		--split-share: 6;
		display: grid;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* What sits in a column starts on the column's edge and at the column's top: a section placed here has no gutter
	   and no section padding of its own, so two columns' first lines start together. */
	.split__primary, .split__secondary { --so-container-gutter: 0px; --so-space-section: 0px; display: flex; flex-direction: column; gap: var(--so-space-lg); min-width: 0; }
	:where(.split--divider-line) .split__secondary { padding-block-start: var(--so-space-xl); border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
	@media (min-width: 1024px) {
		.split__container {
			--split-columns: max(2, var(--so-grid-columns));
			--split-span: round(max(1, min(var(--split-columns) - 1, var(--split-columns) * var(--split-share) / 12)), 1);
			--split-line: calc(var(--split-span) + 1);
			grid-template-columns: repeat(var(--split-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.split__primary { grid-row: 1; grid-column: 1 / var(--split-line); }
		.split__secondary { grid-row: 1; grid-column: var(--split-line) / -1; }
		:where(.split--side-end) .split__container { --split-line: calc(var(--split-columns) - var(--split-span) + 1); }
		:where(.split--side-end) .split__primary { grid-column: var(--split-line) / -1; }
		:where(.split--side-end) .split__secondary { grid-column: 1 / var(--split-line); }
		:where(.split--divider-line) .split__secondary { padding-block-start: 0; border-block-start: 0; }
		:where(.split--divider-line) .split__secondary { padding-inline-start: var(--so-space-lg); border-inline-start: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
		:where(.split--divider-line.split--side-end) .split__secondary { padding-inline-start: 0; padding-inline-end: var(--so-space-lg); border-inline-start: 0; border-inline-end: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
	}
	/* A pinned column stays beside the other while the page scrolls, below the sticky header; on a screen too short to
	   show it whole it scrolls with the page, so nothing in it is ever out of reach. */
	@media (min-width: 1024px) and (min-height: 48rem) {
		:where(.split--sticky-pin-secondary) .split__secondary,
		:where(.split--sticky-pin-primary) .split__primary { position: sticky; inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg)); }
	}
</style>
