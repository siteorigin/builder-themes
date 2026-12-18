<script>
	/** A picture at its natural ratio, numbered, with the numbers' titles listed beside it: a number on the picture or its
	    title opens that note. All notes print together and remain available without scripts. */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'At the desk',
		heading = 'What stays on the table',
		headingLevel = 'h2',
		lead = 'We try each sample in the light of the room where it will live.',
		image = { src: null, alt: '' },
		caption = '',
		notes,
		controlsLabel = 'Picture details',
		placement = 'auto',
		startNote = 1,
		variant_tone = 'default',
		variant_layout = 'default',
		so_editing = false,
		so_text,
		so_o = undefined,
		so_oi,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	const points = $derived((notes ?? []).filter((item) => has(item.title)));
	const interactive = $derived(has(image) && points.length > 1);
	const panelId = (item) => `${uid}-note-${itemKey(item.id)}`;
	let chosen = $state(null);
	// The note under the pointer, so its number on the picture and in the list answer together.
	let pointed = $state(null);
	const open = $derived(activeItem(points, chosen, Math.max(0, startNote - 1)));

	// Test the actual touch targets, including where a number pulls in from an edge.
	// Positions describe the photograph itself and stay physical on right-to-left pages.
	let width = $state(0);
	let height = $state(0);
	const selected = $derived(points.find((item) => item.id === open));
	const at = (percent, size) => Math.max(28, Math.min(size - 28, size * percent / 100));
	const below = $derived.by(() => {
		if (placement === 'below') return true;
		if (width < 160 || height < 100) return true;
		const centres = points.map((item) => ({ x: at(item.x, width), y: at(item.y, height) }));
		return centres.some((a, i) => centres.some((b, j) => i < j && Math.abs(a.x - b.x) < 56 && Math.abs(a.y - b.y) < 56));
	});
</script>

<section
	class={['guide', 'so-section', `guide--tone-${variant_tone}`, `guide--layout-${variant_layout}`, headingLevel === 'h1' && 'guide--opening', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['guide__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['guide__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="guide__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['guide__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['guide__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(image) || points.length || so_editing}
			<div class={['guide__spread', so_o?.spread]}>
				{#if has(image) || so_editing}
					<div class={['guide__picture', so_o?.picture]}>
						<div class="guide__stage" data-below={below || undefined}>
							<div class={['guide__frame', so_o?.frame]} bind:clientWidth={width} bind:clientHeight={height}>
								<SoImage {image} eager={so_eager} sizes="auto, 100vw" class="guide__image" />
								{#if selected && (below || !interactive)}
									<span class="guide__point" aria-hidden="true" style:--pin-x={selected.x + '%'} style:--pin-y={selected.y + '%'}></span>
								{/if}
							</div>
							{#if interactive}
								<div class="guide__numbers so-tablist" role="group" aria-label={has(controlsLabel) ? controlsLabel : points[0].title}>
									{#each points as item, i (item.id)}
										<button
											type="button"
											class="guide__pin"
											aria-label={`${i + 1}. ${item.title}`}
											aria-expanded={open === item.id}
											aria-controls={panelId(item)}
											data-pointed={pointed === item.id || undefined}
											style:--pin-x={item.x + '%'}
											style:--pin-y={item.y + '%'}
											onclick={() => (chosen = item.id)}
											onmouseenter={() => (pointed = item.id)}
											onmouseleave={() => (pointed = null)}
										><span class="guide__number">{i + 1}</span></button>
									{/each}
								</div>
							{/if}
						</div>
						{#if has(caption)}<p class={['guide__caption', so_o?.caption]} data-so-text={so_text?.('caption')}>{caption}</p>{/if}
					</div>
				{/if}
				{#if points.length}
					<div class={['guide__notebook', so_o?.notebook]}>
						{#each points as item, i (item.id)}
							<div class={['guide__note', interactive && open === item.id && 'guide__note--open', so_o?.note, so_oi?.[item.id]?.note]}>
								<svelte:element this={itemHeading} class={['guide__title', so_o?.title, so_oi?.[item.id]?.title]}>
									{#if interactive}
										<button
											type="button"
											class="guide__choice"
											aria-expanded={open === item.id}
											aria-controls={panelId(item)}
											data-pointed={pointed === item.id || undefined}
											onclick={() => (chosen = item.id)}
											onmouseenter={() => (pointed = item.id)}
											onmouseleave={() => (pointed = null)}
										>
											<span class="guide__number" aria-hidden="true">{i + 1}</span>
											<span data-so-text={so_text?.('notes.title', item.id)}>{item.title}</span>
										</button>
									{:else}
										<span class="guide__choice">
											<span class="guide__number" aria-hidden="true">{i + 1}</span>
											<span data-so-text={so_text?.('notes.title', item.id)}>{item.title}</span>
										</span>
									{/if}
								</svelte:element>
								<div class={['guide__words', interactive && open !== item.id && 'so-state-off']} id={panelId(item)}>
									{#if has(item.description)}<p class={['guide__description', so_o?.description, so_oi?.[item.id]?.description]} data-so-text={so_text?.('notes.description', item.id)}>{item.description}</p>{/if}
									{#if has(item.actionLabel) && (has(item.actionLink) || so_editing)}
										<SoLink link={item.actionLink} appearance="text" class={['guide__action', so_o?.action, so_oi?.[item.id]?.action]} data-so-text={so_text?.('notes.actionLabel', item.id)}>{item.actionLabel}</SoLink>
									{/if}
								</div>
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.guide {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	/* Opening a page, it stands as far under the header as every page does. */
	.guide:where(.guide--opening) {
		padding-block-start: var(--so-space-hero, clamp(2rem, 1rem + 3.9vw, 4.25rem));
	}

	.guide:where(.guide--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.guide:where(.guide--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.guide:where(:not(:has(.guide__intro, .guide__spread))) {
		display: none;
	}
	.guide__inner {
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: var(--so-container-content);
		gap: var(--so-space-2xl);
		margin-inline: auto;
	}

	.guide__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: var(--so-container-reading);
	}
	.guide__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.guide--tone-inverse) .guide__eyebrow {
		color: var(--so-color-accent);
	}
	.guide__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.guide__lead:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.guide__lead {
		max-width: 52ch;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.guide--tone-inverse) .guide__lead {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}
	.guide__spread {
		--guide-split: 7;
		container: guide-spread / inline-size;
		display: flex;
		flex-wrap: wrap;
		/* A longer note must not move its own line, or the photograph and its controls, under the pointer. */
		align-items: start;
		row-gap: var(--so-space-lg);
		column-gap: var(--so-space-2xl);
	}
	:where(.guide--layout-end) .guide__spread {
		flex-direction: row-reverse;
	}
	:where(.guide--layout-stack) .guide__spread {
		flex-direction: column;
		align-items: start;
	}
	.guide__picture {
		display: flex;
		flex-direction: column;
		flex: var(--guide-split) 1 0;
		gap: var(--so-space-sm);
		min-width: min(100%, 21rem);
		width: 100%;
	}
	.guide__stage {
		position: relative;
		isolation: isolate;
	}
	.guide__frame {
		position: relative;
		border-radius: var(--so-radius-picture, var(--so-radius-lg));
		overflow: clip;
	}
	:where(.guide__frame) :global(.guide__image) {
		display: block;
		width: 100%;
		height: auto;
	}
	.guide__numbers {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-md);
	}
	:where(.guide__stage:not([data-below])) .guide__numbers {
		position: absolute;
		inset: 0;
		margin: 0;
		pointer-events: none;
	}
	/* The button is a touch target; the number inside it is what shows. */
	.guide__pin {
		display: grid;
		place-content: center;
		flex: none;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: var(--so-radius-pill);
		background: none;
		cursor: pointer;
		pointer-events: auto;
	}
	/* One number, the same size and outline on the picture and beside its title: the match is how a reader pairs them. */
	.guide__picture,
	.guide__notebook {
		--guide-disc: 32px;
		--guide-digit: var(--so-text-small-size);
	}
	@container guide-spread (min-width: 30rem) {
		.guide__picture,
		.guide__notebook {
			--guide-disc: 36px;
			--guide-digit: var(--so-text-body-size);
		}
	}
	.guide__number {
		display: grid;
		place-content: center;
		flex: none;
		width: var(--guide-disc);
		height: var(--guide-disc);
		font-family: var(--so-text-body-family);
		font-size: var(--guide-digit);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: tabular-nums;
		letter-spacing: 0;
		line-height: 1;
		white-space: nowrap;
		border: 1px solid currentColor;
		border-radius: var(--so-radius-pill);
		background: var(--so-color-background);
		color: var(--so-color-text);
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	/* The marker belongs to the image. Only the row of buttons follows the
	   reading direction. Keep each ring inside the photograph. */
	:where(.guide__stage:not([data-below])) .guide__pin {
		position: absolute;
		/* design-lint-allow physical-direction: x measures the same photograph from the left in every language */
		left: clamp(28px, var(--pin-x), 100% - 28px);
		top: clamp(28px, var(--pin-y), 100% - 28px);
		translate: -50% -50%;
	}
	@media (hover: hover) {
		:where([data-pointed]) .guide__number {
			border-color: var(--so-color-brand);
			background: color-mix(in srgb, var(--so-color-brand) 22%, var(--so-color-background));
		}
	}
	:where(.guide__pin, .guide__choice):where([aria-expanded='true']) .guide__number {
		border-color: var(--so-color-brand);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.guide__pin:where(:focus-visible) {
		outline: 3px solid var(--so-color-text);
		outline-offset: 2px;
		box-shadow: 0 0 0 6px var(--so-color-background);
	}
	.guide__point {
		position: absolute;
		top: clamp(12px, var(--pin-y), 100% - 12px);
		/* design-lint-allow physical-direction: x measures the same photograph from the left in every language */
		left: clamp(12px, var(--pin-x), 100% - 12px);
		translate: -50% -50%;
		width: 20px;
		height: 20px;
		pointer-events: none;
		border: 3px solid var(--so-color-background);
		border-radius: var(--so-radius-pill);
		box-shadow: 0 0 0 2px var(--so-color-text);
		background: var(--so-color-brand);
	}
	:where(:global(:root:not(.so-js))) .guide__point {
		display: none;
	}
	.guide__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		max-width: 64ch;
		color: var(--so-color-muted);
	}
	:where(.guide--tone-inverse) .guide__caption {
		color: var(--so-color-on-inverse);
	}
	.guide__notebook {
		flex: calc(12 - var(--guide-split)) 1 0;
		min-width: min(100%, 17rem);
		width: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.guide__notebook:where(:only-child) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 26rem), 1fr));
		column-gap: var(--so-space-lg);
	}
	/* The words line up under the title, past the number. */
	.guide__note {
		--guide-inset: calc(var(--guide-disc) + var(--so-space-sm));
		display: flex;
		flex-direction: column;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 14%, transparent);
		break-inside: avoid;
	}
	.guide__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.guide__choice {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		width: 100%;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-align: start;
		text-transform: inherit;
	}
	.guide__choice:where(button) {
		cursor: pointer;
	}
	.guide__choice:where(button:focus-visible) {
		outline: 3px solid currentColor;
		outline-offset: 2px;
	}
	.guide__words {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
		padding-inline-start: var(--guide-inset);
		padding-block-end: var(--so-space-sm);
	}
	/* The section's own room ends the list. */
	.guide__note:where(:last-child),
	:where(.guide__note:last-child) .guide__words {
		padding-block-end: 0;
	}
	.guide__words:where(:empty) {
		display: none;
	}
	.guide__description {
		max-width: 54ch;
		white-space: pre-line;
	}
	:where(.guide__note) :global(.guide__action) {
		min-height: 44px;
		max-width: 100%;
	}
	@media (forced-colors: active) {
		:where(.guide__pin, .guide__choice):where([aria-expanded='true']) .guide__number {
			border: 3px solid Highlight;
		}
		.guide__point {
			border-color: Highlight;
		}
	}
	@media print {
		.guide__spread {
			display: block;
		}
		.guide__point {
			display: none;
		}
	}
</style>
