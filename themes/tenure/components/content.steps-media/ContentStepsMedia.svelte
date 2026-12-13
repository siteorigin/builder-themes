<script>
	/**
	 * A mounted picture and a ruled list, in reading order. Each step keeps its own figure in the document.
	 * Complete sets share one place for the pictures on a wide screen. A partial set, a phone, a printout or a
	 * page without scripts keeps the picture beside its own words. No empty mounts or buttons without a panel.
	 */
	import { onMount } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Working together',
		heading = 'From a first conversation to your first review',
		headingLevel = 'h2',
		lead = 'What to bring, what to ask and what to take away at each meeting.',
		steps,
		startAt = 1,
		showNumbers = true,
		keepWhole = false,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_display = 'focus',
		so_editing,
		so_eager = false,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	const includes = (step) => has(step.title) || has(step.description) || has(step.image);
	const rows = $derived((steps ?? []).filter(includes));
	const numbers = $derived(new Map(rows.filter((step) => has(step.title) || has(step.description)).map((step, index) => [step.id, String(index + 1).padStart(2, '0')])));
	const pictured = $derived(rows.some((step) => has(step.image)));
	const empty = $derived(!so_editing && !hasIntro && !rows.length);
	const selectable = (step) => has(step.title) && (has(step.description) || has(step.image));
	const choices = $derived(rows.filter(selectable));
	const focus = $derived(variant_display === 'focus' && choices.length > 1);
	const mounted = $derived(focus && rows.every((step) => selectable(step) && has(step.image)));

	let ready = $state(false);
	onMount(() => {
		ready = true;
	});

	let chosen = $state(null);
	const open = $derived(activeItem(choices, chosen, Math.max(0, startAt - 1)));
	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	const controls = (step) => [has(step.description) && detailsId(step), has(step.image) && pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'tour',
		!empty && 'so-section',
		!empty && `tour--tone-${variant_tone}`,
		`tour--layout-${variant_layout}`,
		keepWhole && 'tour--whole',
		!pictured && 'tour--text',
		so_o?.root,
		className
	]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['tour__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['tour__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tour__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if rows.length}
			<ol role="list" class={['tour__layout', mounted && 'tour__layout--mounted', so_o?.layout]}>
				{#each steps as step (step.id)}
					{#if includes(step)}
						{@const toggle = focus && selectable(step)}
						{@const active = !toggle || step.id === open}
						{@const control = toggle && ready}
						<li class={['tour__row', toggle && 'tour__row--select', active && 'tour__row--open']}>
							{#if has(step.title) || has(step.description)}
								<div class={['tour__step', active && step.id === open && so_o?.list, so_o?.step, so_oi?.[step.id]?.step]}>
									{#if showNumbers}
										<span class={['tour__numeral', so_o?.marker, so_oi?.[step.id]?.marker]} aria-hidden="true">{numbers.get(step.id)}</span>
									{/if}
									{#if has(step.title)}
										<svelte:element this={itemHeading} class="tour__title">
											<SoLink
												appearance="plain"
												so_control={control}
												class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
												onclick={control ? () => (chosen = step.id) : undefined}
												aria-expanded={control ? active : undefined}
												aria-disabled={control && active ? 'true' : undefined}
												aria-controls={control ? controls(step) : undefined}
											>
												<span data-so-text={so_text?.('steps.title', step.id)}>{step.title}</span>
												{#if toggle}<span class="tour__switch" aria-hidden="true">{active ? '−' : '+'}</span>{/if}
											</SoLink>
										</svelte:element>
									{/if}
									{#if has(step.description)}
										<p
											data-so-text={so_text?.('steps.description', step.id)}
											id={detailsId(step)}
											class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText, !active && 'so-state-off']}
										>{@render prose(step.description)}</p>
									{/if}
								</div>
							{/if}
							{#if has(step.image)}
								<figure class={['tour__figure', active && step.id === open && so_o?.stage, !active && 'so-state-off']} id={pictureId(step)}>
									<div class={['tour__mount', so_o?.mount]}>
										<div class="tour__frame">
											<SoImage image={step.image} eager={so_eager && active && step.id === rows[0].id} sizes="auto, (min-width: 768px) 50vw, 100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
										</div>
									</div>
									{#if has(step.caption)}
										<figcaption data-so-text={so_text?.('steps.caption', step.id)} class={['tour__caption', so_o?.caption, so_oi?.[step.id]?.caption]}>{step.caption}</figcaption>
									{/if}
								</figure>
							{/if}
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
	</div>
</section>

<style>
	.tour {
		display: grid;
		align-content: center;
		grid-template-columns: minmax(0, 1fr);
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.tour:where([hidden]) {
		display: none;
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.tour) {
		--tour-mark: var(--so-color-brand);
		--tour-mat: var(--so-color-surface-alt);
		--tour-rule: var(--so-color-border);
	}
	:where(.tour--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.tour--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--tour-mat: var(--so-color-background);
	}
	:where(.tour--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tour-mark: var(--so-color-accent);
		--tour-mat: color-mix(in srgb, currentColor 8%, transparent);
		--tour-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.tour__inner {
		container: tour / inline-size;
		grid-template-columns: minmax(0, 1fr);
		display: grid;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.tour__intro {
		max-width: 44rem;
	}
	.tour__eyebrow {
		color: var(--tour-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.tour__eyebrow) + .tour__heading {
		margin-block-start: var(--so-space-xs);
	}
	.tour__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.tour__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.tour__lead:where(:first-child) {
		margin-block-start: 0;
	}
	.tour__layout {
		--tour-split: 6;
		--tour-share: calc((100% - var(--so-grid-gutter)) * var(--tour-split) / 12);
		--tour-tracks: var(--tour-share) minmax(0, 1fr);
		--tour-words: 1;
		--tour-media: 2;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.tour--layout-media-first) .tour__layout {
		--tour-tracks: minmax(0, 1fr) var(--tour-share);
		--tour-words: 2;
		--tour-media: 1;
	}
	.tour__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
		border-block-end: 1px solid var(--tour-rule);
	}
	.tour__row:where(:first-child) {
		border-block-start: 1px solid currentColor;
	}
	.tour__step {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: baseline;
		align-content: start;
		padding-block: var(--so-space-md);
	}
	.tour__step:where(:has(.tour__numeral)) {
		grid-template-columns: max-content minmax(0, 1fr);
	}
	.tour__numeral {
		min-width: 1.2em;
		color: var(--tour-mark);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.tour__title {
		font: inherit;
		letter-spacing: inherit;
	}
	:where(.tour__title) :global(.tour__trigger) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
		min-height: 2.75rem;
		color: inherit;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-align: start;
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.tour__switch {
		display: none;
		color: var(--tour-mark);
	}
	@media screen {
		:global(:where(.so-js)) .tour__switch {
			display: inline;
		}
		:global(:where(.so-js)) :where(.tour__row--select:not(.tour__row--open)) .tour__numeral {
			color: inherit;
		}
	}
	:where(.tour__title) :global(.tour__trigger:where(:focus-visible)) {
		outline: 2px solid var(--tour-mark);
		outline-offset: var(--so-space-xs);
	}
	:where(.tour__row--open) :global(button.tour__trigger) {
		cursor: default;
	}
	.tour__text {
		grid-column: -2;
		max-width: 32em;
		padding-block-end: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	@media (hover: hover) {
		:where(.tour__row:not(.tour__row--open)) :global(button.tour__trigger:where(:hover)) {
			color: var(--tour-mark);
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.2em;
		}
	}

	.tour__figure {
		min-width: 0;
		margin: 0;
		padding-block-end: var(--so-space-md);
	}
	.tour__figure:where(:only-child) {
		max-width: 42rem;
		padding-block-start: var(--so-space-md);
	}
	.tour__mount {
		padding: var(--so-space-md);
		border: 1px solid var(--tour-rule);
		border-radius: var(--so-radius-sm);
		background-color: var(--tour-mat);
	}
	.tour__frame {
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.tour__frame) :global(.tour__picture) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 0;
	}
	:where(.tour--whole .tour__frame) :global(.tour__picture) {
		object-fit: contain;
	}
	.tour__caption {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* The introduction takes the space of the mount when the whole set is text. */
	@media (min-width: 64rem) {
		:where(.tour--text) .tour__inner:where(:has(.tour__intro):has(.tour__layout)) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.tour--text) .tour__layout:where(:only-child) {
			max-width: var(--so-container-reading);
		}
	}
	@container tour (min-width: 44rem) {
		.tour__row:where(:has(.tour__step):has(.tour__figure)) {
			grid-template-columns: var(--tour-tracks);
		}
		:where(.tour__row:has(.tour__figure)) .tour__step {
			grid-column: var(--tour-words);
			grid-row: 1;
		}
		:where(.tour__row:has(.tour__step)) .tour__figure {
			grid-column: var(--tour-media);
			grid-row: 1;
			padding-block-start: var(--so-space-md);
		}

		/* Spread the complete set across two columns. The open picture spans the list and follows the
		   visitor down it. Every step keeps its own figure for a printed or script-free copy. */
		@media screen {
			:global(:where(.so-js)) .tour__layout--mounted {
				grid-template-columns: var(--tour-tracks);
				column-gap: var(--so-grid-gutter);
				align-content: start;
				align-items: start;
			}
			:global(:where(.so-js)) :where(.tour__layout--mounted) .tour__row {
				display: contents;
			}
			:global(:where(.so-js)) :where(.tour__layout--mounted) .tour__step {
				grid-row: auto;
				border-block-end: 1px solid var(--tour-rule);
			}
			:global(:where(.so-js)) :where(.tour__layout--mounted .tour__row:first-child) .tour__step {
				border-block-start: 1px solid currentColor;
			}
			:global(:where(.so-js)) :where(.tour__layout--mounted) .tour__figure {
				grid-row: 1 / span 9;
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-md));
				padding-block: 0;
			}
		}
	}
</style>
