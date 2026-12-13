<script>
	/**
	 * The figure belongs to its numbered step, in reading order, including on paper and without scripts.
	 * On a wide screen the open figure spans the list in a second column. Keep one step open while
	 * choosing between them, or set out the whole walk with a picture beside every step.
	 */
	import { onMount, tick } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'From first look to the front door',
		headingLevel = 'h2',
		lead = 'Send a few dates that suit you. Your stay is booked once the owner confirms.',
		steps,
		showAll = false,
		firstStep = 1,
		stepLabel = 'Step',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();

	let live = $state(false);
	onMount(() => { live = true; });
	let chosen = $state(null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const usable = (step) => has(step.title) || has(step.description) || has(step.image);
	const available = $derived((steps ?? []).filter(usable));
	const oneAtATime = $derived(!showAll && available.length > 1);
	const open = $derived(activeItem(available, chosen, Math.max(0, Math.round(firstStep) - 1)));

	// Closing a long description and its photograph above the new choice can lift the button off screen.
	async function choose(step, button) {
		if (open === step.id) return;
		chosen = step.id;
		await tick();
		button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
	}

	// The contour lines of a stage with no picture: closed rings round one low hill, drawn once from a few sines.
	const contours = Array.from({ length: 9 }, (_, k) => {
		const points = [];
		for (let i = 0; i < 64; i++) {
			const a = (i / 64) * Math.PI * 2;
			const wobble = 1 + 0.1 * Math.sin(3 * a + k * 0.5) + 0.05 * Math.sin(5 * a + k * 1.6);
			points.push(`${(300 + Math.cos(a) * (36 + k * 34) * wobble).toFixed(1)} ${(200 + Math.sin(a) * (22 + k * 21) * wobble).toFixed(1)}`);
		}
		return `M${points.join('L')}Z`;
	});

	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	/** What a step's button opens: its description, when it has one, and its picture. */
	const controls = (step) => [has(step.description) && detailsId(step), pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#if hasIntro || available.length || so_editing}
	<section
		class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_o?.root, className]}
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
			{#if available.length}
				<ol
					class={['tour__layout', oneAtATime && 'tour__layout--choose', so_o?.layout]}
					role="list"
					style:--tour-count={available.length}
				>
					{#each steps as step (step.id)}
						{#if usable(step)}
							{@const order = available.findIndex((item) => item.id === step.id) + 1}
							{@const expanded = !oneAtATime || open === step.id}
							{@const interactive = live && oneAtATime}
							<!-- The split handle measures a single pair, even when the whole walk shows. -->
							{@const measure = oneAtATime ? expanded : order === 1}
							<li class="tour__item" style:--tour-row={order}>
								<div class={['tour__copy', measure && so_o?.currentStep]}>
									<div class={['tour__step', oneAtATime && expanded && 'tour__step--open', so_o?.step, so_oi?.[step.id]?.step]}>
										<span class="tour__number" aria-hidden="true">{String(order).padStart(2, '0')}</span>
										<SoLink
											data-so-text={so_text?.('steps.title', step.id)}
											appearance="plain"
											so_control
											class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
											onclick={interactive ? (event) => choose(step, event.currentTarget) : undefined}
											aria-expanded={interactive ? expanded : undefined}
											aria-disabled={interactive && expanded ? 'true' : undefined}
											aria-controls={interactive ? controls(step) : undefined}
										>{has(step.title) ? step.title : (has(stepLabel) ? stepLabel + ' ' : '') + order}</SoLink>
										{#if has(step.description)}
											<p
												data-so-text={so_text?.('steps.description', step.id)}
												id={detailsId(step)}
												class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText, !expanded && 'so-state-off']}
											>{@render prose(step.description)}</p>
										{/if}
									</div>
								</div>
								<figure class={['tour__stage', !expanded && 'so-state-off', measure && so_o?.stage]} id={pictureId(step)}>
									{#if has(step.image)}
										<div class={['tour__frame', so_o?.frame]}>
											<SoImage image={step.image} sizes="(min-width: 1280px) 680px, (min-width: 768px) 55vw, 100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
										</div>
									{:else}
										<div class="tour__art" aria-hidden="true">
											<svg viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" focusable="false">
												{#each contours as d}<path class="tour__contour" {d} />{/each}
											</svg>
											<span class="tour__art-number">{order}</span>
										</div>
									{/if}
								</figure>
							</li>
						{/if}
					{/each}
				</ol>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.tour {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--tour-rule: var(--so-color-border);
		--tour-muted: var(--so-color-muted);
		--tour-accent: var(--so-color-brand);
		--tour-art: color-mix(in srgb, var(--so-color-text) 8%, var(--so-color-background));
	}
	.tour:where(.tour--tone-muted) {
		background: var(--so-color-surface-alt);
		--tour-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
		--tour-art: color-mix(in srgb, var(--so-color-text) 8%, var(--so-color-surface-alt));
	}
	.tour:where(.tour--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tour-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--tour-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--tour-accent: var(--so-color-accent);
		--tour-art: color-mix(in srgb, var(--so-color-on-inverse) 7%, var(--so-color-inverse));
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
	.tour__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.tour__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--tour-accent);
	}
	.tour__heading {
		max-width: 16ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tour__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--tour-muted);
	}

	/* The Steps and picture part's split: how many of twelve columns the steps take beside the picture. */
	.tour__layout {
		--tour-split: 6;
		--tour-offset: calc(var(--so-header-offset, 4.5rem) + var(--so-space-lg));
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.tour__item,
	.tour__copy {
		min-width: 0;
	}
	.tour__step {
		position: relative;
		display: grid;
		grid-template-columns: clamp(2rem, 8cqi, 3rem) minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--tour-rule);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	/* The open step: a heavier rule across its top, in the brand colour. */
	.tour__step--open {
		border-block-start-color: var(--tour-accent);
		box-shadow: inset 0 1px 0 var(--tour-accent);
	}
	.tour__number {
		grid-row: 1;
		min-height: 44px;
		align-self: start;
		align-content: center;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--tour-muted);
	}
	:where(.tour__step--open) .tour__number {
		color: var(--tour-accent);
	}
	:where(.tour__step) :global(.tour__trigger) {
		grid-column: 2;
		display: block;
		min-height: 44px;
		align-content: center;
		text-align: start;
		min-inline-size: 0;
		white-space: normal;
		overflow-wrap: anywhere;
		scroll-margin-block: var(--tour-offset) var(--so-space-md);
		text-decoration: none;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		color: var(--tour-muted);
	}
	:where(.tour__step) :global(.tour__trigger:where(:not([aria-expanded='false']))) {
		color: inherit;
	}
	.tour__text {
		grid-column: 2;
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--tour-muted);
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger:where(:hover)) {
			color: inherit;
		}
	}

	.tour__stage {
		min-width: 0;
		margin: 0 0 var(--so-space-lg);
	}
	.tour__frame {
		overflow: clip;
	}
	:where(.tour__frame) :global(.tour__picture),
	.tour__art {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
	}
	.tour__art {
		position: relative;
		overflow: clip;
		background: var(--tour-art);
		color: var(--tour-muted);
	}
	.tour__art svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.tour__contour {
		fill: none;
		stroke: color-mix(in srgb, currentColor 30%, transparent);
		stroke-width: 1px;
		vector-effect: non-scaling-stroke;
	}
	.tour__art-number {
		position: absolute;
		inset-block-end: var(--so-space-md);
		inset-inline-start: var(--so-space-lg);
		font-family: var(--so-text-stat-family);
		font-size: var(--so-text-stat-size);
		line-height: 1;
		font-weight: var(--so-text-stat-weight);
		font-variant-numeric: tabular-nums;
		color: var(--tour-accent);
	}

	/* The last flexible track absorbs any height left below a short list. The picture stays
	   beside the live step as the visitor reads, including when the list itself is taller. */
	@media screen {
		@container tour (min-width: 44rem) {
			.tour__layout {
				--tour-copy: calc((100% - var(--so-space-2xl)) * var(--tour-split) / 12);
				--tour-photo: minmax(0, 1fr);
				grid-template-columns: var(--tour-copy) var(--tour-photo);
				column-gap: var(--so-space-2xl);
				align-items: start;
			}
			:where(.tour--layout-media-first) .tour__layout {
				grid-template-columns: var(--tour-photo) var(--tour-copy);
			}
			.tour__item {
				display: contents;
			}
			.tour__copy {
				grid-row: var(--tour-row);
				grid-column: 1;
			}
			:where(.tour__layout--choose .tour__item:last-child) .tour__copy {
				border-block-end: 1px solid var(--tour-rule);
			}
			.tour__stage {
				grid-row: var(--tour-row);
				grid-column: 2;
			}
			:where(.tour--layout-media-first) .tour__copy {
				grid-column: 2;
			}
			:where(.tour--layout-media-first) .tour__stage {
				grid-column: 1;
			}
			:global(:where(.so-js)) .tour__layout:where(.tour__layout--choose) {
				grid-template-rows: repeat(var(--tour-count), max-content) 1fr;
			}
			:global(:where(.so-js)) :where(.tour__layout--choose) .tour__stage {
				grid-row: 1 / -1;
				margin-block-end: 0;
				position: sticky;
				inset-block-start: var(--tour-offset);
			}
		}
	}
</style>
