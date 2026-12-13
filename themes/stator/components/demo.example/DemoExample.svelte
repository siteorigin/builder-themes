<script>
	/**
	 * Static example: an eyebrow, a heading and supporting copy, then one worked example in a labelled frame, an input
	 * beside its output (stacked on a phone, or always when chosen). It is an honest example and never a live demo:
	 * the frame carries a mono "Example" tab and a visible provenance line, there is no field to type in and nothing
	 * that looks like a conversation, and the input and output are always real, selectable text, never pictures.
	 *
	 * A long output is capped at a height of the author's choosing and fades out where it is cut, with a link to the
	 * full example; terminal output (the code format) instead scrolls inside its own region past that height. Scripts do the capping: without them, in print and in the editor's Edit mode the whole output
	 * shows, so nothing is ever hidden from a visitor who cannot reach the link.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = '',
		heading = 'From rough notes to a status update',
		headingLevel = 'h2',
		lead = 'One worked example, so you can see the shape of the result before you try it.',
		exampleLabel = 'Example',
		provenance = 'A static example written by hand. Not a live result.',
		inputLabel = 'Input',
		input = 'Turn these notes into a status update for the team.\n\nFixed the export bug. Invoices page ships Tuesday. Onboarding still needs a design review.',
		outputLabel = 'Output',
		output = [],
		outputMaxHeight = 20,
		moreLabel = '',
		moreLink = null,
		checkLabel = 'To check',
		checkQuote = '',
		check = '',
		note = '',
		variant_tone = 'default',
		variant_layout = 'default',
		variant_format = 'prose',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_editing = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const limit = $derived(Number(outputMaxHeight) > 0 ? Number(outputMaxHeight) : 0);
	const checks = $derived(has(checkQuote) || has(check));
	const code = $derived(variant_format === 'code');

	// The output is capped only once the page's script has measured it as taller than the limit.
	let inner = $state(null);
	let capped = $state(false);
	$effect(() => {
		// Terminal output scrolls inside its own region instead (below), so it is never cut; and an output is cut only
		// when a link to the full example follows it, so nothing is hidden with no way to read it.
		if (!inner || !limit || so_editing || code || !has(moreLabel)) {
			capped = false;
			return;
		}
		const measure = () => {
			const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
			capped = inner.offsetHeight > limit * rem + 1;
		};
		measure();
		const watch = new ResizeObserver(measure);
		watch.observe(inner);
		return () => watch.disconnect();
	});
</script>

<section
	class={['example', 'so-section', `example--tone-${variant_tone}`, `example--layout-${variant_layout}`, `example--format-${variant_format}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['example__container', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['example__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['example__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['example__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['example__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}

		<div class={['example__frame', 'so-surface', so_o?.frame]} role="group" aria-labelledby={has(exampleLabel) ? `${uid}-tab` : undefined}>
			{#if has(exampleLabel) || has(provenance)}
				<div class={['example__bar', so_o?.bar]}>
					{#if has(exampleLabel)}<p id="{uid}-tab" data-so-text={so_text?.('exampleLabel')} class={['example__tab', so_o?.tab]}>{exampleLabel}</p>{/if}
					{#if has(provenance)}<p data-so-text={so_text?.('provenance')} class={['example__provenance', so_o?.provenance]}>{provenance}</p>{/if}
				</div>
			{/if}
			<div class={['example__body', checks && 'example__body--checked', so_o?.body]}>
				<!-- The divider on the canvas stands between these two parts. Beside a check three columns share the row by another
				     setting (Brief and draft balance), so they are not offered to it there. -->
				<div class={['example__input-column', !checks && so_o?.inputColumn]}>
					<div class={['example__input', so_o?.inputPanel]}>
						{#if has(inputLabel)}<p data-so-text={so_text?.('inputLabel')} class={['example__label', so_o?.inputLabel]}>{inputLabel}</p>{/if}
						<!-- dir="auto": an example in another language reads in its own direction. -->
						<p dir="auto" data-so-text={so_text?.('input')} class={['example__input-text', so_o?.input]}>{input}</p>
					</div>
				</div>
				<div class={['example__output-column', !checks && so_o?.outputColumn]}>
					<div class={['example__output', so_o?.outputPanel]}>
						{#if has(outputLabel)}<p data-so-text={so_text?.('outputLabel')} class={['example__label', so_o?.outputLabel]}>{outputLabel}</p>{/if}
						<div class={['example__clip', capped && 'example__clip--capped']} style="--example-cap: {limit}">
							<!-- Terminal output keeps its lines whole: a line wider than the panel scrolls, in a region a keyboard can reach. -->
							<div
								class="example__inner"
								bind:this={inner}
								role={code ? 'region' : undefined}
								aria-label={code ? (has(outputLabel) ? outputLabel : 'Output') : undefined}
								tabindex={code ? 0 : undefined}
								style={code && limit ? `--example-scroll: ${limit}rem` : undefined}
							>
								<SoRichText dir="auto" data-so-text={so_text?.('output')} value={output} class={['example__output-text', so_o?.output]} />
							</div>
						</div>
						{#if has(moreLabel) && !checks}
							<SoLink data-so-text={so_text?.('moreLabel')} link={moreLink} appearance="text" class={['example__more', so_o?.more]}>{moreLabel}</SoLink>
						{/if}
					</div>
				</div>
				{#if checks}
					<div class={['example__check', so_o?.checkPanel]}>
						{#if has(checkLabel)}<p data-so-text={so_text?.('checkLabel')} class="example__label">{checkLabel}</p>{/if}
						{#if has(checkQuote)}<p class="example__quote"><mark dir="auto" data-so-text={so_text?.('checkQuote')} class="example__mark">{checkQuote}</mark></p>{/if}
						{#if has(check)}
							<div class="example__advice-cell">
								<p data-so-text={so_text?.('check')} class={['example__advice', so_o?.checkAdvice]}>{check}</p>
							</div>
						{/if}
						{#if has(moreLabel)}<SoLink data-so-text={so_text?.('moreLabel')} link={moreLink} appearance="text" class={['example__more', so_o?.more]}>{moreLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		</div>
		{#if has(note)}<p data-so-text={so_text?.('note')} class={['example__note', so_o?.note]}>{note}</p>{/if}
	</div>
</section>

<style>
	:where(.example--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.example--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.example--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.example {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}
	.example__container {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.example__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: var(--so-container-reading);
	}
	.example__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.example--tone-inverse) .example__eyebrow {
		color: var(--so-color-accent);
	}
	.example__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.example__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.example--tone-inverse) .example__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* The frame: always a light surface with its own ink, whatever ground the section has. */
	.example__frame {
		overflow: clip;
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
	}

	/* The title bar: a mono "Example" tab at the start and the provenance beside it, so it never reads as live. */
	.example__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block: var(--so-space-sm);
		padding-inline: var(--so-space-md);
		border-block-end: 1px solid var(--so-color-border);
		background: var(--so-color-surface-alt);
	}
	.example__tab {
		padding-block: var(--so-space-xs);
		padding-inline: var(--so-space-sm);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		background: var(--so-color-surface);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-text);
	}
	.example__provenance {
		min-width: 0;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}

	.example__body {
		--example-input-split: 5;
		--example-checked-input-bias: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.example__input-column,
	.example__output-column {
		display: contents;
	}
	@media (min-width: 768px) {
		:where(.example:not(.example--layout-stacked)) .example__body {
			grid-template-columns: calc(100% * var(--example-input-split) / 12) minmax(0, 1fr);
		}
		:where(.example:not(.example--layout-stacked)) .example__input-column,
		:where(.example:not(.example--layout-stacked)) .example__output-column {
			display: grid;
			min-width: 0;
		}
	}

	.example__input,
	.example__output {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-width: 0;
		padding: var(--so-space-lg);
	}
	/* On a phone the panels' inset narrows, so a line of output keeps the width rather than the margin. */
	@media (max-width: 479.98px) {
		.example__input,
		.example__output {
			padding-inline: var(--so-space-md);
		}
	}
	/* The input is the quieter panel, on the alternate ground, with a hairline between it and the output. */
	.example__input {
		background: color-mix(in srgb, var(--so-color-surface-alt) 45%, var(--so-color-surface));
		border-block-end: 1px solid var(--so-color-border);
	}
	@media (min-width: 768px) {
		:where(.example:not(.example--layout-stacked)) .example__input {
			border-block-end: 0;
			border-inline-end: 1px solid var(--so-color-border);
		}
	}

	.example__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	/* The input keeps its line breaks, and every word of it wraps. */
	.example__input-text {
		width: 100%;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.example__clip {
		position: relative;
		width: 100%;
	}
	.example__clip:where(.example__clip--capped) {
		max-height: calc(var(--example-cap) * 1rem);
		/* Hidden, not clipped: a link under the cut that takes focus scrolls into view rather than staying unseen. */
		overflow: hidden;
	}
	/* A fade where the output is cut: the frame's own ground into itself, no wider than a few lines. */
	.example__clip:where(.example__clip--capped)::after {
		content: '';
		position: absolute;
		inset-inline: 0;
		inset-block-end: 0;
		height: var(--so-space-3xl);
		background: linear-gradient(to bottom, transparent, var(--so-color-surface));
		pointer-events: none;
	}
	.example__inner {
		width: 100%;
	}
	:where(.example__inner) :global(.example__output-text) {
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		overflow-wrap: anywhere;
	}
	/* Terminal output: the command and its output in the mono face, the output one line per paragraph with no gap between
	   them, as a terminal prints it. */
	:where(.example--format-code) .example__input-text {
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-small-size);
	}
	/* Its spaces are kept and its lines never wrap, so columns line up; the type fits a 40-column line (a terminal's
	   sample width) to the panel, no larger than small text, and a longer line scrolls inside the panel. */
	:where(.example--format-code) .example__clip {
		container-type: inline-size;
	}
	/* Terminal output past the height limit scrolls in its region, so its last line (usually the result) stays reachable. */
	:where(.example--format-code) .example__inner {
		max-height: var(--example-scroll, none);
		overflow: auto;
	}
	.example__inner:where(.example--format-code *, .example--format-code):where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
	:where(.example--format-code .example__inner) :global(.example__output-text) {
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: clamp(calc(var(--so-text-small-size) * 0.93), 100cqi / 24, var(--so-text-small-size));
		line-height: 1.6;
		white-space: pre;
		overflow-wrap: normal;
		font-variant-ligatures: none;
	}
	/* The theme wraps paragraphs prettily, which would let these break: a terminal's line stays one line. */
	:where(.example--format-code .example__inner) :global(.example__output-text > *) {
		text-wrap: nowrap;
	}
	:where(.example--format-code .example__inner) :global(.example__output-text > * + *) {
		margin-block-start: 0;
	}
	@media print {
		.example__clip:where(.example__clip--capped),
		:where(.example--format-code) .example__inner {
			max-height: none;
		}
		.example__clip:where(.example__clip--capped)::after {
			display: none;
		}
	}

	/* A 44px target: the text button has no height of its own, so its padding gives it one. */
	:where(.example__output, .example__check) :global(.example__more) {
		padding-block: var(--so-space-sm);
	}

	/* The note qualifies the example, so it sits close under it, not a block's gap away. */
	.example__note {
		margin-block-start: calc(var(--so-space-md) - var(--so-space-2xl));
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		max-width: var(--so-container-reading);
		/* A shade of the text around it, so it reads on a light page and inside a dark section alike. */
		color: color-mix(in srgb, currentColor 72%, transparent);
	}

	/* Product stage: the section opens a page on the theme's stage colour. */
	:where(.example--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 88% 8%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}
	.example__eyebrow:where(.example--tone-stage *), .example__lead:where(.example--tone-stage *) {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.example__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	.example__heading:where(h1):where(.example--tone-stage *) {
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
	}
	.example__frame:where(.example--tone-stage *) {
		border-color: var(--so-color-frame-edge, var(--so-color-border));
		border-radius: var(--so-radius-frame, var(--so-radius-lg));
		box-shadow: var(--so-shadow-frame, var(--so-shadow-lg));
	}
	.example__note:where(.example--tone-stage *) {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	.example__intro:where(.example--tone-stage *) {
		max-width: 56rem;
	}

	/* To check: a third panel, the words that need a decision under a highlighter mark. Under the pair on a tablet, at
	   the end of the row on a wide screen. */
	.example__check {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
		padding: var(--so-space-lg);
		border-block-start: 1px solid var(--so-color-border);
	}
	.example__quote {
		font-family: var(--so-text-h3-family);
		font-size: max(var(--so-text-h3-size) * 1.2, var(--so-text-h2-size) * 0.66);
		line-height: 1.3;
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.example__mark {
		padding: 0.08em 0.2em;
		margin-inline-start: -0.2em;
		background-color: var(--so-color-highlight, var(--so-color-surface-alt));
		color: inherit;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	.example__advice {
		max-width: 34em;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--so-color-muted);
	}
	@media (max-width: 479.98px) {
		.example__check {
			padding-inline: var(--so-space-md);
		}
	}
	@media (min-width: 768px) {
		.example__check:where(.example:not(.example--layout-stacked) *) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1024px) {
		.example__body:where(.example__body--checked):where(.example:not(.example--layout-stacked) *) {
			grid-template-columns:
				calc(100% * (4 + var(--example-checked-input-bias)) / 13)
				calc(100% * (5 - var(--example-checked-input-bias)) / 13)
				minmax(0, 1fr);
		}
		:where(.example__body--checked) .example__input-column,
		:where(.example__body--checked) .example__output-column {
			display: contents;
		}
		.example__check:where(.example:not(.example--layout-stacked) *) {
			grid-column: auto;
			border-block-start: 0;
			border-inline-start: 1px solid var(--so-color-border);
		}
	}

	/* With something to check, bold words in the output carry the same mark, so a reader meets them where they stand. */
	:where(.example__body--checked .example__output) :global(strong) {
		padding: 0.05em 0.15em;
		font-weight: inherit;
		background-color: var(--so-color-highlight, var(--so-color-surface-alt));
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}
	/* A written document is read, not skimmed: from desktop its text takes a step up from the notes around it. */
	@media (min-width: 1024px) {
		:where(.example:not(.example--format-code) .example__inner) :global(.example__output-text) {
			font-size: calc(var(--so-text-body-size) * 1.15);
		}
	}
</style>
