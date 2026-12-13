<script>
	/** Paired prints, or two views of the same job under a sliding rule. Both captions stay in the reading order. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoAction from '../runtime/Action.svelte';

	let {
		eyebrow = '',
		heading = 'Before and after',
		headingLevel = 'h2',
		lead = '',
		before = null,
		after = null,
		beforeLabel = 'Before',
		afterLabel = 'After',
		beforeNote = '',
		afterNote = '',
		start = 50,
		openPhotos = true,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'pair',
		variant_shape = 'landscape',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const both = $derived(has(before) && has(after));
	// The two descriptions can still tell the story when a site starts without sample pictures.
	const notes = $derived(!so_editing && !has(before) && !has(after) && has(beforeNote) && has(afterNote));
	const reveal = $derived(both && variant_layout === 'reveal');
	const zoom = $derived(openPhotos && variant_layout === 'pair');
	const first = $derived(has(beforeLabel) ? beforeLabel : 'Before');
	const second = $derived(has(afterLabel) ? afterLabel : 'After');
	const action = $derived(has(actionLabel) && (has(actionLink?.href) || so_editing));

	// Keep an inspector change to the starting point live until the visitor moves the rule.
	let moved = $state(null);
	const position = $derived(moved ?? (Number.isFinite(start) ? Math.min(100, Math.max(0, Math.round(start))) : 50));
</script>

{#snippet beforeKey()}
		{#if has(beforeLabel)}<span class={['compare__label', so_o?.label]} data-so-text={so_text?.('beforeLabel')}>{beforeLabel}</span>{/if}
		{#if has(beforeNote)}<span class={['compare__caption', so_o?.caption]} data-so-text={so_text?.('beforeNote')}>{beforeNote}</span>{/if}
{/snippet}

{#snippet afterKey()}
		{#if has(afterLabel)}<span class={['compare__label', so_o?.label]} data-so-text={so_text?.('afterLabel')}>{afterLabel}</span>{/if}
		{#if has(afterNote)}<span class={['compare__caption', so_o?.caption]} data-so-text={so_text?.('afterNote')}>{afterNote}</span>{/if}
{/snippet}

{#if so_editing || has(before) || has(after) || notes}
<section
	class={['compare', 'so-section', `compare--tone-${variant_tone}`, `compare--shape-${variant_shape}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['compare__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['compare__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['compare__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['compare__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['compare__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		<div class={['compare__board', reveal && 'compare__board--reveal', so_o?.board]} style:--compare-position={position + '%'}>
			{#if notes}
				<div class="compare__key compare__key--first">{@render beforeKey()}</div>
			{:else if so_editing || has(before)}
				<figure class="compare__shot">
					<div class="compare__view compare__view--first">
						<SoAction mode={zoom && has(before) && !before?.decorative ? 'image' : 'none'} image={before} group={[uid, 'work']}>
							<div class="compare__frame">
								<SoImage image={before} fallbackAlt={first} sizes="auto, 100vw" class={['compare__image', so_o?.beforeImage]} />
							</div>
						</SoAction>
					</div>
					{#if has(beforeLabel) || has(beforeNote)}
						<figcaption class="compare__key compare__key--first">{@render beforeKey()}</figcaption>
					{/if}
				</figure>
			{/if}
			{#if notes}
				<div class="compare__key compare__key--last">{@render afterKey()}</div>
			{:else if so_editing || has(after)}
				<figure class="compare__shot">
					<div class="compare__view compare__view--last">
						<SoAction mode={zoom && has(after) && !after?.decorative ? 'image' : 'none'} image={after} group={[uid, 'work']}>
							<div class="compare__frame">
								<SoImage image={after} fallbackAlt={second} sizes="auto, 100vw" class={['compare__image', so_o?.afterImage]} />
							</div>
						</SoAction>
					</div>
					{#if has(afterLabel) || has(afterNote)}
						<figcaption class="compare__key compare__key--last">{@render afterKey()}</figcaption>
					{/if}
				</figure>
			{/if}
			{#if reveal}
				<div class="compare__tool">
					<input
						class="compare__range"
						type="range" min="0" max="100" step="1" value={position}
						aria-label={`${first} / ${second}`}
						aria-valuetext={`${first} ${position}%, ${second} ${100 - position}%`}
						oninput={(event) => (moved = event.currentTarget.valueAsNumber)}
					/>
					<div class="compare__rule" aria-hidden="true">
						<svg class="compare__grip" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.5" focusable="false">
							<path d="m15 18-6 6 6 6m18-12 6 6-6 6M21 12v24m6-24v24" />
						</svg>
					</div>
				</div>
			{/if}
		</div>
		{#if action}
			<SoLink link={actionLink} appearance="text" data-so-text={so_text?.('actionLabel')} class={['compare__action', so_o?.action]}>{actionLabel}</SoLink>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.compare--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.compare--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.compare--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.compare) {
		--compare-rule: var(--so-color-border);
		--compare-quiet: var(--so-color-muted);
		--compare-field: var(--so-color-surface);
	}
	.compare {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.compare--tone-inverse) {
		--compare-rule: color-mix(in srgb, currentColor 26%, transparent);
		--compare-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--compare-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.compare__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.compare__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.compare__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.compare__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.compare__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	/* As a page's title the heading takes the page title's size. */
	.compare__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.compare__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--compare-quiet); text-wrap: pretty; }

	:where(.compare) { --compare-ratio: 3 / 2; }
	:where(.compare--shape-square) { --compare-ratio: 1; }
	:where(.compare--shape-portrait) { --compare-ratio: 4 / 5; }
	:where(.compare--shape-wide) { --compare-ratio: 16 / 9; }
	.compare__board {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-md);
	}
	:where(.compare--shape-portrait) .compare__board:where(.compare__board--reveal, :not(:has(> :nth-child(2)))) { max-width: 38rem; }
	:where(.compare--shape-square) .compare__board:where(.compare__board--reveal, :not(:has(> :nth-child(2)))) { max-width: 52rem; }
	.compare__shot { min-width: 0; margin: 0; }
	.compare__view { min-width: 0; }
	:where(.compare__view) > :global(a) { display: block; width: 100%; color: inherit; }
	.compare__frame { overflow: hidden; aspect-ratio: var(--compare-ratio); background: var(--compare-field); border-radius: var(--so-radius-sm); }
	:where(.compare__frame) :global(.compare__image) { display: block; width: 100%; height: 100%; object-fit: cover; }
	.compare__key {
		display: grid;
		align-content: start;
		gap: var(--so-space-2xs);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid var(--compare-rule);
	}
	.compare__label {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.compare__label::before { content: ''; flex: none; width: 0.6em; height: 0.6em; border: 2px solid var(--so-surface-ink, currentColor); }
	:where(.compare__key--last) .compare__label::before { background: var(--so-surface-ink, currentColor); }
	.compare__caption { max-width: 38em; color: var(--compare-quiet); text-wrap: pretty; }
	:where(.compare__inner) :global(.compare__action) { justify-self: start; }
	@container (min-width: 38rem) {
		.compare__board:where(:has(> :nth-child(2))) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}

	/* Without a script, and on paper, both prints show in full. The live control is a native range.
	   The overlay cuts through the first print, leaving the second in the same fixed frame. */
	.compare__tool { display: none; }
	@media screen {
		:where(:global(.so-js)) .compare__board--reveal {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: 0;
			isolation: isolate;
		}
		:where(:global(.so-js) .compare__board--reveal) .compare__shot { display: contents; }
		:where(:global(.so-js) .compare__board--reveal) .compare__view { grid-area: 1 / 1 / 2 / -1; }
		:where(:global(.so-js) .compare__board--reveal) .compare__view--first {
			z-index: 1;
			clip-path: inset(0 calc(100% - var(--compare-position)) 0 0);
		}
		:where(:global(.so-js) .compare__board--reveal:dir(rtl)) .compare__view--first { clip-path: inset(0 0 0 calc(100% - var(--compare-position))); }
		:where(:global(.so-js) .compare__board--reveal) .compare__key--first { grid-area: 2 / 1; }
		:where(:global(.so-js) .compare__board--reveal) .compare__key--last { grid-area: 2 / 2; }
		:where(:global(.so-js)) .compare__tool {
			display: block;
			position: relative;
			z-index: 2;
			grid-area: 1 / 1 / 2 / -1;
			min-height: 44px;
			min-width: 0;
		}
	}
	.compare__range {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		touch-action: pan-y;
		cursor: ew-resize;
	}
	.compare__rule {
		position: absolute;
		inset: 0;
		display: grid;
		align-items: center;
		pointer-events: none;
	}
	.compare__rule::before {
		content: '';
		position: absolute;
		inset-block: 0;
		inset-inline-start: clamp(0px, calc(var(--compare-position) - 1.5px), 100% - 3px);
		border-inline-start: 3px solid var(--so-color-background);
		box-shadow: 0 0 0 1px var(--so-color-text);
	}
	.compare__grip {
		position: absolute;
		inset-inline-start: clamp(4px, calc(var(--compare-position) - 24px), 100% - 52px);
		width: 48px;
		height: 48px;
		max-width: none;
		padding: 2px;
		color: var(--so-color-on-brand);
		background: var(--so-color-brand);
		border-radius: var(--so-radius-sm);
		border: 2px solid var(--so-color-background);
		outline: 1px solid var(--so-color-text);
	}
	:where(.compare__tool:focus-within) .compare__grip { outline-width: 3px; box-shadow: 0 0 0 6px var(--so-color-background); }
	@media (forced-colors: active) {
		.compare__eyebrow::before, :where(.compare__key--last) .compare__label::before { background: Highlight; }
		.compare__grip { color: ButtonText; background: ButtonFace; border-color: ButtonText; }
		:where(.compare__tool:focus-within) .compare__grip { outline: 3px solid Highlight; outline-offset: 3px; }
	}
	@media print { .compare__shot { break-inside: avoid; } }
</style>
