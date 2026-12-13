<script>
	/**
	 * A first visit in pictures. Keep the photograph with its step in reading order. On a wide screen
	 * the open picture spans the steps. Otherwise it sits with the words it belongs
	 * to. The whole guide is legible on paper and with scripting off, in the same order.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = '',
		heading = 'A walk through your first visit',
		headingLevel = 'h2',
		lead = 'Here’s what happens at each stage and what to bring.',
		steps,
		variant_tone = 'default',
		variant_layout = 'default',
		variant_display = 'guided',
		showWholePictures = false,
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	let chosen = $state(null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	// With no section heading, keep its level for the items. Reserve Heading 1 for the page title.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) || headingLevel === 'h1' ? 1 : 0), 6)}`);
	const hasDetails = (step) => has(step.description) || has(step.note);
	const shown = $derived((steps ?? []).filter((step) => has(step.title) || hasDetails(step) || has(step.image) || so_editing));
	// Don't turn a lone stage or a list of titles into controls with nothing to choose or reveal.
	const guided = $derived(variant_display === 'guided' && shown.length > 1 &&
		shown.every((step) => has(step.title) && (hasDetails(step) || has(step.image))));
	const open = $derived(activeItem(shown, chosen, 0));
	const withPictures = $derived(shown.some((step) => has(step.image)));
	const paired = $derived(withPictures && (guided || shown.length === 1));
	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	const controls = (step) => [hasDetails(step) && detailsId(step), has(step.image) && pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || shown.length || so_editing}
<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`,
		paired && 'tour--paired', guided && 'tour--guided', !withPictures && 'tour--plain',
		showWholePictures && 'tour--whole', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['tour__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tour__eyebrow">{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tour__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<ol role="list" class={['tour__steps', so_o?.layout]} style:--tour-count={shown.length}>
				{#each steps ?? [] as step (step.id)}
					{@const index = shown.indexOf(step)}
					{@const closed = guided && open !== step.id}
					{#if index !== -1}
						<li class="tour__entry">
							<div class={['tour__step', guided && !closed && 'tour__step--open', index === shown.length - 1 && 'tour__step--last', so_o?.step, so_oi?.[step.id]?.step]}>
								{#if has(step.title)}
									<svelte:element this={itemHeading} class="tour__label">
										{#if guided}
											<button
												type="button"
												class="tour__trigger"
												onclick={() => (chosen = step.id)}
												aria-expanded={!closed}
												aria-disabled={!closed ? 'true' : undefined}
												aria-controls={controls(step)}
											>
												<span class="tour__marker" aria-hidden="true">{index + 1}</span>
												<span data-so-text={so_text?.('steps.title', step.id)} class={['tour__title', so_o?.stepTitle]}>{step.title}</span>
											</button>
										{/if}
										<!-- The printed and script-free heading is plain text, with no inactive button. -->
										<span class="tour__plain">
											<span class="tour__marker" aria-hidden="true">{index + 1}</span>
											<span data-so-text={!guided ? so_text?.('steps.title', step.id) : undefined} class={['tour__title', so_o?.stepTitle]}>{step.title}</span>
										</span>
									</svelte:element>
								{:else}
									<span class="tour__marker" aria-hidden="true">{index + 1}</span>
								{/if}
								{#if hasDetails(step)}
									<div id={detailsId(step)} class={['tour__details', closed && 'so-state-off']}>
										{#if has(step.description)}
											<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
										{/if}
										{#if has(step.note)}
											<p data-so-text={so_text?.('steps.note', step.id)} class={['tour__note', so_o?.stepNote, so_oi?.[step.id]?.stepNote]}>{@render prose(step.note)}</p>
										{/if}
									</div>
								{/if}
							</div>
							{#if has(step.image)}
								<figure class={['tour__stage', 'so-surface', closed && 'so-state-off', so_o?.stage]} id={pictureId(step)}>
									<SoImage image={step.image} sizes="auto, 100vw" class={['tour__picture', so_o?.picture]} />
								</figure>
							{/if}
						</li>
					{/if}
				{/each}
			</ol>
		{/if}
	</div>
</section>
{/if}

<style>
	/* The section: Solway's section rhythm on a quiet ground; a minimum height set on it leaves room, the content sits in the middle. */
	.tour {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.tour:where(.tour--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tour:where(.tour--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.tour__inner {
		container: tour / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The introduction: a sentence-case eyebrow on the heading, a lead a step away. */
	:where(.tour--plain) .tour__inner {
		max-inline-size: var(--so-container-reading);
	}
	.tour__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		max-width: 40rem;
	}
	.tour__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.tour--tone-inverse) .tour__eyebrow {
		color: var(--so-color-accent);
	}
	.tour__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tour__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		max-width: 27em;
		margin-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	.tour:where(.tour--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.tour--tone-opening) .tour__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.tour--tone-opening) .tour__lead {
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.tour__steps {
		--tour-split: 6;
		display: grid;
		min-inline-size: 0;
	}
	.tour__entry {
		min-width: 0;
		break-inside: avoid;
	}
	.tour__step {
		position: relative;
		min-inline-size: 0;
	}
	.tour__step:where(:not(.tour__step--last)) {
		padding-block-end: var(--so-space-md);
	}
	.tour__step:where(:not(.tour__step--last))::after {
		content: '';
		position: absolute;
		inset-inline-start: calc(1.25rem - 0.5px);
		inset-block: calc(2.625rem + 3px) 3px;
		width: 1px;
		background: color-mix(in srgb, currentColor 24%, transparent);
	}
	.tour__label {
		font: inherit;
	}
	.tour__trigger, .tour__plain {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-md);
		width: 100%;
		min-height: max(44px, 2.75rem);
		padding: 0;
		margin: 0;
		color: inherit;
		background: none;
		border: 0;
		font: inherit;
		text-align: start;
	}
	.tour__trigger {
		display: none;
		cursor: pointer;
	}
	.tour__trigger:where([aria-disabled]) {
		cursor: default;
	}
	.tour__trigger:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, currentColor);
		outline-offset: 4px;
		border-radius: var(--so-radius-sm);
	}
	.tour__trigger:where([aria-expanded="false"])::after {
		content: '';
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		margin-inline-start: auto;
		margin-inline-end: var(--so-space-xs);
		margin-block-start: var(--so-space-sm);
		border-inline-end: 2px solid;
		border-block-end: 2px solid;
		transform: rotate(45deg);
	}
	.tour__trigger:where(:dir(rtl))::after {
		transform: rotate(-45deg);
	}
	@media screen {
		:where(:global(.so-js) .tour--guided) .tour__trigger {
			display: flex;
		}
		:where(:global(.so-js) .tour--guided) .tour__plain {
			display: none;
		}
	}
	.tour__marker {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		color: var(--so-color-brand);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-brand);
		border-radius: calc(var(--so-radius-lg) * 4);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1;
		font-variant-numeric: tabular-nums;
		transition: background-color 150ms cubic-bezier(0.2, 0, 0, 1), color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.tour__step--open) .tour__marker {
		color: var(--so-color-on-brand);
		background: var(--so-color-brand);
	}
	:where(.tour--tone-inverse) .tour__marker {
		color: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		border-color: var(--so-color-accent);
	}
	:where(.tour--tone-inverse .tour__step--open) .tour__marker {
		color: var(--so-color-inverse);
		background: var(--so-color-accent);
	}
	:where(.tour--tone-opening .tour__step--open) .tour__marker {
		border-color: var(--so-color-on-opening, var(--so-color-text));
	}
	.tour__title {
		min-width: 0;
		margin-block-start: max(0px, (2.5rem - 1lh) / 2);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.tour__details {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-xs) var(--so-space-md);
		padding-inline-start: calc(2.5rem + var(--so-space-md));
	}
	:where(.tour__step--last) .tour__details {
		padding-block-end: 0;
	}
	.tour__text {
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__text {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.tour__note {
		max-width: 27em;
		padding: var(--so-space-xs) var(--so-space-sm);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		background: color-mix(in srgb, var(--so-color-brand) 9%, transparent);
		border-radius: var(--so-radius-sm);
	}
	:where(.tour--tone-inverse) .tour__note {
		background: color-mix(in srgb, var(--so-color-on-inverse) 10%, transparent);
	}
	:where(.tour--tone-opening) .tour__text {
		color: inherit;
	}
	:where(.tour--tone-opening) .tour__note {
		background: color-mix(in srgb, currentColor 8%, transparent);
	}
	@media (hover: hover) {
		:where(.tour__trigger[aria-expanded="false"]:hover) .tour__title {
			color: var(--so-surface-ink, currentColor);
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	@media (forced-colors: active) {
		:where(.tour__step--open) .tour__marker {
			outline: 3px solid Highlight;
		}
	}
	.tour__stage {
		margin: 0 0 var(--so-space-xl);
		min-inline-size: 0;
		max-inline-size: var(--so-container-reading);
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-lg);
	}
	:where(.tour__entry:last-child) .tour__stage {
		margin-block-end: 0;
		margin-block-start: var(--so-space-md);
	}
	:where(.tour__stage) :global(.tour__picture) {
		width: 100%;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		object-position: 50% 25%;
		border-radius: max(0px, var(--so-radius-lg) - var(--so-space-xs) - 1px);
	}
	:where(.tour--whole) :global(.tour__picture) {
		object-fit: contain;
		object-position: center;
		background: var(--so-color-surface-alt);
	}

	/* A guided tour shares a single picture track. With all stages open, including in
	   print, each photograph occupies the same row as its own words. */
	@container tour (width >= 48rem) {
		.tour__steps {
			--tour-words: calc((100% - var(--so-space-2xl)) * var(--tour-split) / 12);
			--tour-columns: var(--tour-words) minmax(0, 1fr);
			--tour-side: 2;
			--tour-copy: 1;
		}
		:where(.tour--layout-media-first) .tour__steps {
			--tour-columns: minmax(0, 1fr) var(--tour-words);
			--tour-side: 1;
			--tour-copy: 2;
		}
		:where(.tour:not(.tour--plain)) .tour__entry {
			display: grid;
			grid-template-columns: var(--tour-columns);
			column-gap: var(--so-space-2xl);
			align-items: stretch;
		}
		.tour__step {
			grid-row: 1;
			grid-column: var(--tour-copy);
		}
		.tour__stage {
			grid-row: 1;
			align-self: start;
			grid-column: var(--tour-side);
			margin-block-start: 0;
		}
		@media screen {
			:where(:global(.so-js) .tour--paired) .tour__steps {
				grid-template-columns: var(--tour-columns);
				grid-template-rows: repeat(var(--tour-count), auto);
				column-gap: var(--so-space-2xl);
			}
			:where(:global(.so-js) .tour--paired) .tour__entry {
				display: contents;
			}
			:where(:global(.so-js) .tour--paired) .tour__step {
				grid-row: auto;
			}
			:where(:global(.so-js) .tour--paired) .tour__stage {
				grid-row: 1 / -1;
				align-self: start;
				margin-block: 0;
				position: sticky;
				inset-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
			}
		}
	}
</style>
