<script>
	/**
	 * Call to action: a calm ruled panel with an eyebrow, a heading, a line of copy, one primary button and an optional
	 * text link. Its tone colours the panel rather than the band (the band stays the page's ground); the inverse tone is
	 * the closing band. By default the copy and the action sit side by side from desktop up; "start" and "centered" stack them; "band"
	 * drops the panel and lets the tone colour the whole band, edge to edge under one hairline, with the action at the
	 * band's end edge on the copy's last line, wherever the copy ends, which is how a kit's page ends above the dark
	 * footer: in the soft
	 * tone it reads as the last ask of the page, never as a second dark block on the footer. Three more layouts end a page
	 * with a scene, edge to edge like the band: "answer" is the last line of an exercise book, the heading set as the
	 * question and the button as its answer, highlighted in its box; "doorway" puts the words in an arch whose doors stand
	 * open; "peg" hangs a rail of coats over the band with one peg still free. There is no progress
	 * meter or amount: it asks, it does not claim.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Open Hands Initiative',
		heading = 'Join us for Wednesday lunch',
		headingLevel = 'h2',
		lead = 'We eat together from noon to two at Millbrook Community Hall, 12 Cedar Lane. Call or email so we can set you a place.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	/** An action shows only with both its words and somewhere to go: a label whose link was cleared is left out. */
	const hasPrimary = $derived(has(primaryLabel) && has(primaryLink));
	const hasSecondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(hasPrimary || hasSecondary);
	/** Copy with a button, in the board and the band, is a row of two sides: the copy and the actions. */
	const joined = $derived(hasCopy && hasPrimary && ['default', 'band'].includes(variant_layout));
	/** The layouts whose tone colours the whole band, edge to edge, with no panel. */
	const full = $derived(['band', 'answer', 'doorway', 'peg'].includes(variant_layout));
	/** A banner with nothing in it is left off the published page; the editor still shows it, to be filled. */
	const shown = $derived(hasCopy || hasActions || !!so_editing);
</script>

{#snippet copy()}
	<div class={['cta__copy', so_o?.content]}>
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
	</div>
{/snippet}

{#snippet buttons()}
	<div class={['cta__actions', so_o?.actions]}>
		{#if hasPrimary}
			<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
		{/if}
		{#if hasSecondary}
			<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
		{/if}
	</div>
{/snippet}

<!-- One leaf of the doorway, its outer edge nearer and so taller; stretched to the doorway's height. -->
{#snippet leaf(side)}
	<svg class={['cta__leaf', `cta__leaf--${side}`]} viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">
		<path class="cta__wood" d="M0 0L100 22V300H0Z" />
		<path class="cta__groove" d="M18 30L82 42V150L18 146ZM18 172L82 174V300H18Z" />
	</svg>
{/snippet}

<!-- The rail and what hangs on it: the third peg is free. The rail runs on past both edges of the page. -->
{#snippet pegs()}
	<svg class="cta__pegs" viewBox="0 0 640 230" aria-hidden="true">
		<path class="cta__rail" d="M-2400 8H3040V30H-2400Z" />
		<g transform="translate(22 34) scale(1.38)">
			<path class="cta__coat" d="M50 4C40 4 34 12 33 23L16 33 2 99 20 104 29 70 25 128H75L71 70 80 104 98 99 84 33 67 23C66 12 60 4 50 4Z" />
			<path class="cta__trim" d="M37 22C37 12 63 12 63 22 63 33 37 33 37 22Z" />
			<path class="cta__seam" d="M50 34V126M33 92H43M57 92H67" />
		</g>
		<g transform="translate(206 38)">
			<path class="cta__strap" d="M58 0C38 18 34 34 34 50M58 0C78 18 82 34 82 50" />
			<path class="cta__bag" d="M12 78C12 54 32 46 58 46S104 54 104 78V148C104 158 98 162 90 162H26C18 162 12 158 12 148Z" />
			<path class="cta__trim" d="M24 100H92V148H24Z" />
			<path class="cta__seam cta__seam--ink" d="M24 116H92M58 112V124" />
		</g>
		<path class="cta__tag" d="M380 60H468V102H380Z" />
		<path class="cta__seam cta__seam--ink" d="M396 82H452" />
		<g transform="translate(494 34) scale(1.3)">
			<path class="cta__coat cta__coat--warm" d="M50 4C40 4 34 12 33 23L16 33 2 99 20 104 29 70 25 128H75L71 70 80 104 98 99 84 33 67 23C66 12 60 4 50 4Z" />
			<path class="cta__trim" d="M37 22C37 12 63 12 63 22 63 33 37 33 37 22Z" />
			<path class="cta__seam" d="M50 34V126M33 92H43M57 92H67" />
		</g>
		<path class="cta__hook" d="M91 18V36M264 18V36M424 18V40M559 18V36" />
		<circle class="cta__knob" cx="91" cy="38" r="9" /><circle class="cta__knob" cx="264" cy="38" r="9" /><circle class="cta__knob" cx="424" cy="42" r="9" /><circle class="cta__knob" cx="559" cy="38" r="9" />
	</svg>
{/snippet}

{#if shown}
<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, full && 'cta--full', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', hasSecondary && !hasPrimary && 'cta__panel--link-only', joined && 'cta__panel--joined', variant_layout === 'doorway' && 'so-surface', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if joined && variant_layout === 'band'}
				<div class={['cta__row', so_o?.bandRow]}>
					<div class={['cta__side', 'cta__side--copy', so_o?.bandCopy]}>{@render copy()}</div>
					<div class={['cta__side', 'cta__side--actions', so_o?.bandActions]}>{@render buttons()}</div>
				</div>
			{:else if joined}
				<div class={['cta__row', so_o?.boardRow]}>
					<div class={['cta__side', 'cta__side--copy', so_o?.boardCopy]}>{@render copy()}</div>
					<div class={['cta__side', 'cta__side--actions', so_o?.boardActions]}>{@render buttons()}</div>
				</div>
			{:else}
				{#if variant_layout === 'peg'}{@render pegs()}{/if}
				{#if variant_layout === 'doorway'}{@render leaf('start')}{@render leaf('end')}{/if}
				{#if hasCopy}{@render copy()}{/if}
				{#if variant_layout === 'answer' && hasCopy && hasPrimary}<span class="cta__equals" aria-hidden="true"></span>{/if}
				{#if hasActions}{@render buttons()}{/if}
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	/* The band is the page's own ground whatever the tone, so it keeps the theme's colours for what is drawn on it, and
	   the theme never joins it to a neighbouring band on the panel's tone. */
	.cta {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* A minimum height taller than the panel centres it in the band; with none set, this does nothing. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The panel carries the tone, on one hairline. */
	.cta__panel {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		justify-content: center;
		gap: var(--so-space-lg);
		padding: var(--so-space-xl) var(--so-space-lg);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.cta--tone-muted) .cta__panel {
		background: var(--so-color-surface-alt);
	}
	/* The closing band: the dark ground, with the colours drawn on it switched to its own ink. */
	:where(.cta--tone-inverse) .cta__panel {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 52%, transparent);
		border-color: var(--so-color-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.cta__copy {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
		max-width: 38rem;
	}
	.cta__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		margin-block-end: calc(var(--so-space-xs) - var(--so-space-sm));
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		color: var(--so-color-accent);
	}
	.cta__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.cta__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 32em;
	}
	:where(.cta--tone-default, .cta--tone-muted) .cta__lead {
		color: var(--so-color-muted);
	}
	:where(.cta--tone-inverse) .cta__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, transparent);
	}

	/* One primary action, and a quieter text link: stacked on a phone, in a row from tablet up. */
	.cta__actions {
		min-width: 0;
		max-width: 100%;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
	}
	:where(.cta__actions) :global(.cta__action) {
		width: 100%;
	}
	/* The text link keeps the base stylesheet's inline layout, so a label that wraps keeps its arrow on its last word;
	   padding gives it a 44 px target around one line. */
	:where(.cta__actions) :global(.cta__link) {
		min-height: 44px;
		padding-block: max(0px, (44px - 1lh) / 2);
	}
	@media (min-width: 768px) {
		.cta__panel {
			padding: var(--so-space-2xl);
		}
		.cta__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			gap: var(--so-space-lg);
			width: auto;
		}
		:where(.cta__actions) :global(.cta__action) {
			width: fit-content;
		}
	}
	/* The band: no panel, the tone colours the band itself, edge to edge, under one hairline. */
	.cta:where(.cta--full) {
		border-block-start: var(--so-border-default);
	}
	/* In the default tone the band is the page's closing colour, which each look chooses, with its own button. */
	.cta:where(.cta--full.cta--tone-default) {
		--so-surface-ink: var(--so-color-closing-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-closing-action, var(--so-color-on-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-color-closing, var(--so-color-surface)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		border-block-start-color: transparent;
		background: var(--so-color-closing, var(--so-color-surface));
		color: var(--so-color-on-closing, var(--so-color-text));
	}
	.cta:where(.cta--full.cta--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.cta:where(.cta--full.cta--tone-inverse) {
		border-block-start-color: var(--so-color-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.cta__panel:where(.cta--full *) {
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
		color: inherit;
	}
	@media (min-width: 768px) {
		.cta__panel:where(.cta--full *) {
			padding: 0;
		}
	}
	/* From desktop the band keeps its copy to the first eight columns, at a longer measure; a band with a button is the
	   row of two sides below. With no copy the actions keep the start. */
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-band *) {
			display: grid;
			grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
			align-items: center;
			column-gap: var(--so-space-xl);
		}
		.cta__copy:where(.cta--layout-band *) {
			max-width: 40rem;
		}
	}

	/* From desktop the default layout stacks its actions, one under the other in the middle of their cell; with no copy
	   they keep the start. */
	@media (min-width: 1024px) {
		:where(.cta--layout-default) .cta__panel {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: center;
			gap: var(--so-space-2xl);
		}
		:where(.cta--layout-default) .cta__actions {
			flex-direction: column;
			align-items: flex-start;
			gap: var(--so-space-sm);
			align-self: stretch;
			justify-content: center;
		}
	}

	/* A text link with no button beside it reads as the copy's next line, under it at the start edge, in either layout:
	   at the far end of the panel or band it would sit alone, away from the words it follows. */
	@media (min-width: 1024px) {
		.cta__panel:where(.cta__panel--link-only) {
			display: flex;
			align-items: flex-start;
			gap: var(--so-space-lg);
		}
		.cta__actions:where(.cta__panel--link-only *) {
			justify-content: flex-start;
		}
	}

	/* A short invitation with both actions kept together, including when only the text link is set. */
	:where(.cta--layout-centered) .cta__panel,
	:where(.cta--layout-centered) .cta__copy {
		align-items: center;
		text-align: center;
	}
	:where(.cta--layout-centered) .cta__actions {
		align-items: center;
		justify-content: center;
	}
	:where(.cta--layout-centered .cta__actions, .cta--layout-doorway .cta__actions) :global(.cta__link) {
		text-align: center;
	}

	/*
	 * Copy with a button: a row of two sides in the panel, the copy and the actions, one over the other until desktop.
	 * There each side takes its share of twelve, the copy's set by the row: nine in the panel, eight in the band.
	 */
	.cta__panel:where(.cta__panel--joined) {
		display: flex;
		flex-direction: column;
		align-items: stretch;
	}
	.cta__row {
		--cta-board-split: 9;
		--cta-band-split: 8;
		display: flex;
		flex: 1 1 auto;
		flex-direction: column;
		justify-content: center;
		gap: inherit;
		min-width: 0;
	}
	.cta__side {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	/* The panel is then a joined board: the copy in its own cell, the actions in the cell beside it (under it on a
	   phone), on the page's surface. */
	.cta__panel:where(.cta--layout-default .cta__panel--joined) {
		gap: 0;
		padding: 0;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		overflow: hidden;
	}
	.cta__side--copy:where(.cta--layout-default *) {
		flex: 1 0 auto;
	}
	.cta__copy:where(.cta--layout-default .cta__side *) {
		flex: 1 1 auto;
		justify-content: center;
		max-width: none;
		padding: var(--so-space-board, var(--so-space-xl));
	}
	.cta__actions:where(.cta--layout-default .cta__side *) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		width: 100%;
		padding: var(--so-space-lg) var(--so-space-board, var(--so-space-xl));
		border: 0 solid var(--so-color-border);
		border-block-start-width: 1px;
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	@media (min-width: 1024px) {
		.cta__row {
			flex-direction: row;
		}
		.cta__side--copy:where(.cta--layout-default *) {
			flex: var(--cta-board-split) 1 0;
		}
		.cta__side--actions:where(.cta--layout-default *) {
			flex: calc(12 - var(--cta-board-split)) 1 0;
		}
		.cta__copy:where(.cta--layout-default .cta__side *) {
			min-height: 17rem;
		}
		.cta__actions:where(.cta--layout-default .cta__side *) {
			flex: 1 1 auto;
			align-items: center;
			border-block-start-width: 0;
			border-inline-start-width: 1px;
		}
		/* In the band the actions keep one place from page to page however long the copy runs. */
		.cta__row:where(.cta--layout-band *) {
			align-items: center;
		}
		.cta__side--copy:where(.cta--layout-band *) {
			flex: 0 0 calc((100% - var(--so-space-xl)) * var(--cta-band-split) / 12);
		}
		.cta__side--actions:where(.cta--layout-band *) {
			flex: 1 1 0;
		}
	}

	.cta__eyebrow:where(.cta--full.cta--tone-default *) {
		color: inherit;
	}
	.cta__lead:where(.cta--full.cta--tone-default *) {
		color: var(--so-color-on-closing-muted, var(--so-color-muted));
	}

	/*
	 * Answer: the last line of an exercise book. Squared paper and its margin to both edges, the heading as the question,
	 * an equals sign, and the button as the answer, highlighted in its box.
	 */
	.cta:where(.cta--layout-answer) {
		--cta-paper: var(--so-color-surface);
		--cta-ink: var(--so-color-text);
		--so-surface-ink: var(--cta-ink);
		--cta-line: color-mix(in srgb, var(--so-color-border) 62%, var(--cta-paper));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		position: relative;
		background-color: var(--cta-paper);
		background-image: linear-gradient(to right, var(--cta-line) 1px, transparent 1px), linear-gradient(var(--cta-line) 1px, transparent 1px);
		background-size: 1.875rem 1.875rem;
		color: var(--cta-ink);
	}
	.cta:where(.cta--layout-answer.cta--tone-muted) {
		--cta-paper: var(--so-color-surface-alt);
		--cta-line: var(--so-color-border);
	}
	.cta:where(.cta--layout-answer.cta--tone-inverse) {
		--cta-paper: var(--so-color-inverse);
		--cta-ink: var(--so-color-on-inverse);
		--cta-line: color-mix(in srgb, var(--so-color-on-inverse) 12%, var(--so-color-inverse));
	}
	.cta:where(.cta--layout-answer)::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: calc(var(--so-container-gutter) / 2);
		border-inline-start: 2px solid var(--so-color-accent);
	}
	.cta__lead:where(.cta--layout-answer.cta--tone-default *) {
		color: var(--so-color-muted);
	}
	.cta__copy:where(.cta--layout-answer *) {
		gap: var(--so-space-sm);
		max-width: 44rem;
	}
	.cta__heading:where(.cta--layout-answer *) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	/* A narrow measure takes a smaller heading, so a long word keeps its end. */
	.cta__copy:where(.cta--layout-answer *, .cta--layout-doorway *) {
		width: 100%;
	}
	@media (max-width: 479.98px) {
		.cta__heading:where(.cta--layout-answer *, .cta--layout-doorway *) {
			font-size: var(--so-text-h2-size);
			hyphens: auto;
		}
	}
	.cta__equals {
		flex: none;
		width: 2.75rem;
		height: 1.5rem;
		border-block: 0.4375rem solid currentColor;
	}
	.cta__actions:where(.cta--layout-answer *) {
		flex: 0 1 auto;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
	}
	:where(.cta--layout-answer .cta__actions) :global(.cta__action) {
		--so-btn-bg: var(--so-color-accent);
		--so-btn-bg-hover: color-mix(in srgb, var(--so-color-accent) 85%, var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h)));
		--so-btn-fg: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		width: 100%;
		min-height: 6rem;
		padding-inline: var(--so-space-lg);
		border: 4px solid var(--cta-ink);
		border-radius: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: 1.15;
		letter-spacing: var(--so-text-h2-tracking);
		white-space: normal;
	}
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-answer :not(.cta__panel--link-only)) {
			flex-direction: row;
			align-items: center;
			justify-content: flex-start;
			gap: var(--so-space-xl);
		}
		.cta__copy:where(.cta--layout-answer *) {
			flex: 0 1 auto;
		}
		.cta__actions:where(.cta--layout-answer *) {
			max-width: 46%;
		}
	}

	/* What is drawn on the band's ground has some of that ground's ink in it, so it stands clear of it in every look. */
	.cta:where(.cta--layout-doorway, .cta--layout-peg) {
		--cta-ground-ink: var(--so-color-on-closing, var(--so-color-text));
	}
	.cta:where(:is(.cta--layout-doorway, .cta--layout-peg).cta--tone-muted) {
		--cta-ground-ink: var(--so-color-text);
	}
	.cta:where(:is(.cta--layout-doorway, .cta--layout-peg).cta--tone-inverse) {
		--cta-ground-ink: var(--so-color-on-inverse);
	}

	/* Doorway: the words stand in an arch, its two doors open, on the line where the band ends. */
	.cta:where(.cta--layout-doorway) {
		overflow: clip;
		padding-block-end: 0;
		align-content: end;
	}
	.cta__panel:where(.cta--layout-doorway *) {
		--cta-spring: 7rem;
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
		position: relative;
		align-items: center;
		width: calc(100% - 2 * var(--so-space-lg));
		max-width: 46rem;
		margin-inline: auto;
		padding: calc(var(--cta-spring) * 0.8) var(--so-space-sm) var(--so-space-2xl);
		border-start-start-radius: min(50%, var(--so-radius-pill)) var(--cta-spring);
		border-start-end-radius: min(50%, var(--so-radius-pill)) var(--cta-spring);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		text-align: center;
	}
	.cta__copy:where(.cta--layout-doorway *) {
		align-items: center;
		max-width: 30rem;
	}
	.cta__eyebrow:where(.cta--layout-doorway *) {
		color: var(--so-color-brand);
	}
	.cta__lead:where(.cta--layout-doorway *) {
		color: var(--so-color-muted);
	}
	.cta__heading:where(.cta--layout-doorway *) {
		text-wrap: balance;
	}
	.cta__actions:where(.cta--layout-doorway *) {
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-sm);
		width: auto;
	}
	.cta__leaf {
		position: absolute;
		inset-block: calc(var(--cta-spring) * 0.72) 0;
		width: 1.5rem;
		height: calc(100% - var(--cta-spring) * 0.72);
	}
	.cta__leaf--start {
		inset-inline-end: 100%;
	}
	.cta__leaf--end {
		inset-inline-start: 100%;
		scale: -1 1;
	}
	.cta__leaf:where(:dir(rtl)) {
		scale: -1 1;
	}
	.cta__leaf--end:where(:dir(rtl)) {
		scale: 1 1;
	}
	.cta__wood {
		fill: color-mix(in srgb, var(--so-color-brand) 68%, var(--cta-ground-ink));
	}
	.cta__groove {
		fill: none;
		stroke: color-mix(in srgb, var(--so-color-on-brand) 46%, var(--so-color-brand));
		stroke-width: 3;
		vector-effect: non-scaling-stroke;
	}
	@media (min-width: 768px) {
		.cta__panel:where(.cta--layout-doorway *) {
			--cta-spring: 13rem;
			width: calc(100% - 16rem);
			padding: calc(var(--cta-spring) * 0.52) var(--so-space-2xl) var(--so-space-2xl);
		}
		.cta__leaf {
			width: 8rem;
		}
	}

	/* Peg: a rail of coats over the band, one peg still free. */
	.cta:where(.cta--layout-peg) {
		overflow: clip;
		padding-block-start: var(--so-space-lg);
	}
	.cta__pegs {
		display: block;
		width: 100%;
		max-width: 26rem;
		height: auto;
		overflow: visible;
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.cta__rail {
		fill: color-mix(in srgb, currentColor 30%, var(--so-color-surface));
	}
	.cta__hook {
		stroke: currentColor;
		stroke-width: 8;
	}
	.cta__knob {
		fill: currentColor;
	}
	.cta__coat {
		fill: color-mix(in srgb, var(--so-color-brand) 68%, var(--cta-ground-ink));
	}
	.cta__coat--warm {
		fill: color-mix(in srgb, var(--so-color-error) 72%, var(--so-color-accent));
	}
	.cta__bag {
		fill: color-mix(in srgb, var(--so-color-brand) 45%, var(--so-color-surface));
	}
	.cta__trim,
	.cta__tag {
		fill: var(--so-color-surface);
	}
	.cta__strap {
		stroke: color-mix(in srgb, var(--so-color-brand) 45%, var(--so-color-surface));
		stroke-width: 9;
	}
	.cta__seam {
		stroke: var(--so-color-surface);
		stroke-width: 3;
	}
	.cta__seam--ink {
		stroke: var(--so-color-text);
	}
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-peg *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) min(54%, 42rem);
			grid-template-rows: 1fr auto;
			column-gap: var(--so-space-2xl);
			row-gap: var(--so-space-lg);
			align-items: start;
		}
		.cta__pegs {
			grid-column: 2;
			grid-row: 1 / 3;
			max-width: none;
		}
		.cta__copy:where(.cta--layout-peg *) {
			grid-column: 1;
			align-self: end;
			padding-block-start: var(--so-space-2xl);
		}
		.cta__actions:where(.cta--layout-peg *) {
			grid-column: 1;
		}
		/* With no words over it the button keeps clear of the rail itself. */
		.cta__actions:where(.cta--layout-peg .cta__pegs + *) {
			padding-block-start: var(--so-space-2xl);
		}
	}
	@media (forced-colors: active) {
		.cta__leaf,
		.cta__pegs {
			display: none;
		}
		.cta__panel:where(.cta--layout-peg *) {
			display: flex;
		}
		.cta__panel:where(.cta--layout-doorway *) {
			width: 100%;
			padding-block-start: var(--so-space-xl);
			border: 1px solid CanvasText;
			border-radius: 0;
		}
		.cta__copy:where(.cta--layout-peg *),
		.cta__actions:where(.cta--layout-peg *) {
			align-self: start;
			padding-block-start: 0;
		}
	}
</style>
