<script>
	/**
	 * A tour of the issue. With a full set of illustrations the open step changes the picture
	 * beside the list. At phone widths, or with a mix of steps with and without art, an
	 * illustration sits right under its own text. Closed material stays in print and plain HTML.
	 */
	import { tick } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'A walk through one issue',
		heading = 'Where to start, and where to stop',
		headingLevel = 'h2',
		lead = 'From the long read to the back page, here’s what goes into each issue.',
		steps,
		firstStep = 1,
		showAll = false,
		imageShape = 'auto',
		showWholeImage = false,
		so_editing,
		so_eager = false,
		variant_tone = 'default',
		variant_layout = 'default',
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
	let width = $state(0);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const more = (step) => has(step?.description) || has(step?.image);
	const visible = (step) => has(step?.title) || more(step);
	const rows = $derived(Array.isArray(steps) ? steps.filter(visible) : []);
	const choices = $derived(rows.filter((step) => has(step.title) && more(step)));
	const open = $derived(activeItem(choices, chosen, Math.max(0, Math.trunc(firstStep) - 1)));
	const expanded = $derived(showAll || choices.length < 2);
	const separate = $derived(
		!expanded && variant_layout !== 'inline' && (!width || width >= 768) &&
		rows.every((step) => has(step.title) && has(step.image))
	);
	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	const controls = (step) => [has(step.description) && detailsId(step), has(step.image) && pictureId(step)].filter(Boolean).join(' ');

	// Moving the illustration also changes the height. Switch columns between size
	// observations so the move cannot cause a second layout in the same frame.
	function measure(node) {
		let frame;
		const read = () => (width = node.clientWidth);
		read();
		const observer = new ResizeObserver(() => {
			if (node.clientWidth === width) return;
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(read);
		});
		observer.observe(node);
		return {
			destroy() {
				cancelAnimationFrame(frame);
				observer.disconnect();
			}
		};
	}

	async function choose(event, step) {
		const trigger = event.currentTarget;
		chosen = step.id;
		await tick();
		// Closing a tall item further up can move the chosen step above the viewport.
		if (!so_editing && trigger.getBoundingClientRect().top < (parseFloat(getComputedStyle(trigger).scrollMarginTop) || 0)) {
			trigger.scrollIntoView({ block: 'start' });
		}
	}

	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet illustration(step, closed)}
	<figure class={['tour__figure', closed && 'so-state-off']} id={pictureId(step)}>
		<SoImage image={step.image} eager={so_eager && open === step.id} sizes="(min-width: 48rem) 58vw, 100vw" class={['tour__picture', so_o?.picture]} />
		{#if separate}
			<figcaption class="tour__caption">{step.title}</figcaption>
		{/if}
	</figure>
{/snippet}

{#if hasIntro || rows.length || so_editing}
	<section
		class={[
			'tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, `tour--shape-${imageShape}`,
			showWholeImage && 'tour--whole', hasIntro && !separate && rows.length && 'tour--words',
			so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['tour__inner', so_o?.container]} use:measure>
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
				<div class={['tour__layout', separate && 'tour__layout--paired', so_o?.layout]}>
					<ol class={['tour__steps', so_o?.list]} role="list">
						{#each steps as step (step.id)}
							{#if visible(step)}
								{@const disclosure = !expanded && has(step.title) && more(step)}
								{@const closed = disclosure && open !== step.id}
								<li class={['tour__step', closed && 'tour__step--closed', so_o?.step, so_oi?.[step.id]?.step]}>
									{#if has(step.title)}
										<SoLink
											data-so-text={so_text?.('steps.title', step.id)}
											appearance="plain" so_control
											class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
											onclick={disclosure && width ? (event) => choose(event, step) : undefined}
											aria-expanded={disclosure && width ? !closed : undefined}
											aria-disabled={disclosure && width && !closed ? 'true' : undefined}
											aria-controls={disclosure && width ? controls(step) : undefined}
										>{step.title}</SoLink>
									{/if}
									{#if has(step.description)}
										<p
											data-so-text={so_text?.('steps.description', step.id)}
											id={detailsId(step)}
											class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText, closed && 'so-state-off']}
										>{@render prose(step.description)}</p>
									{/if}
									{#if !separate && has(step.image)}{@render illustration(step, closed)}{/if}
								</li>
							{/if}
						{/each}
					</ol>
					{#if separate}
						<div class={['tour__stage', so_o?.stage]}>
							{#each rows as step (step.id)}
								{@render illustration(step, open !== step.id)}
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.tour--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--tour-rule: var(--so-color-border);
		--tour-muted: var(--so-color-muted);
		--tour-kicker: var(--so-color-brand);
	}
	:where(.tour--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--tour-rule: var(--so-color-border);
		--tour-muted: var(--so-color-muted);
		--tour-kicker: var(--so-color-brand);
	}
	:where(.tour--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--tour-rule: color-mix(in srgb, currentColor 30%, transparent);
		--tour-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--tour-kicker: var(--so-color-accent);
	}

	.tour {
		align-content: center;
		container-type: inline-size;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.tour__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.tour__intro {
		display: grid;
		justify-items: start;
		row-gap: var(--so-space-xs);
		max-width: 44rem;
	}
	.tour__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--tour-kicker);
	}
	.tour__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.tour__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		max-width: 34em;
		margin-block-start: var(--so-space-xs);
	}

	/*
	 * The Layout's split: how many of twelve columns the steps take beside the picture. Stacked below tablet; from
	 * there, each takes its share of what the gap leaves.
	 */
	.tour__layout {
		--tour-split: 6;
		min-inline-size: 0;
		display: grid;
		row-gap: var(--so-space-xl);
	}
	.tour__steps {
		counter-reset: tour;
		margin: 0;
		padding: 0;
		list-style: none;
		min-width: 0;
		border-block-end: 1px solid var(--tour-rule);
	}
	.tour__step {
		counter-increment: tour;
		min-width: 0;
		padding-inline-start: var(--so-space-2xl);
		border-block-start: 1px solid var(--tour-rule);
	}
	/* The open step takes the strong rule above it. */
	.tour__step:where(:not(.tour__step--closed)) {
		border-block-start-color: currentColor;
	}
	:where(.tour__step) :global(.tour__trigger) {
		position: relative;
		display: flex;
		align-items: center;
		width: 100%;
		min-height: 3.25rem;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-align: start;
		color: var(--tour-muted);
	}
	:where(.tour__step:not(.tour__step--closed)) :global(.tour__trigger) {
		color: inherit;
	}
	/* The number sits in the padding at the step's start. */
	:where(.tour__step) :global(.tour__trigger)::before {
		content: counter(tour);
		content: counter(tour) / '';
		position: absolute;
		inset-inline-start: calc(-1 * var(--so-space-2xl));
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		font-variant-numeric: tabular-nums;
	}
	:where(.tour__step:not(.tour__step--closed)) :global(.tour__trigger)::before {
		color: var(--tour-kicker);
	}
	.tour__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		max-width: 34em;
		margin-block-end: var(--so-space-md);
	}
	.tour__stage {
		min-width: 0;
	}
	.tour__figure {
		margin: 0;
	}
	:where(.tour__figure) :global(.tour__picture) {
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
	}

	@container (min-width: 48rem) {
		:where(.tour--words) .tour__inner {
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
			column-gap: var(--so-grid-gutter);
		}
	}
	@media screen {
		:where(:global(.so-js)) .tour__caption {
			display: none;
		}
	}
	@media screen and (min-width: 768px) {
		.tour__layout:where(.tour__layout--paired) {
			display: flex;
			flex-wrap: wrap;
			align-items: flex-start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.tour__layout--paired) > .tour__steps {
			flex: var(--tour-split) 1 0;
		}
		:where(.tour__layout--paired) > .tour__stage {
			flex: calc(12 - var(--tour-split)) 1 0;
		}
	}

	:where(.tour__step) > .tour__figure {
		max-inline-size: var(--so-container-reading);
		padding-block-end: var(--so-space-lg);
	}
	:where(.tour__step) .tour__text:where(:first-child),
	:where(.tour__step) .tour__figure:where(:first-child) {
		padding-block-start: var(--so-space-md);
	}
	.tour__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		margin-block: var(--so-space-xs) var(--so-space-md);
	}
	:where(.tour--shape-square .tour__figure) :global(.tour__picture) {
		aspect-ratio: 1;
	}
	:where(.tour--shape-portrait .tour__figure) :global(.tour__picture) {
		aspect-ratio: 4 / 5;
	}
	:where(.tour--shape-auto .tour__step .tour__figure) :global(.tour__picture),
	:where(.tour--shape-original .tour__figure) :global(.tour__picture) {
		aspect-ratio: auto;
		max-block-size: var(--so-container-reading);
		object-fit: contain;
	}
	:where(.tour--whole .tour__figure) :global(.tour__picture) {
		object-fit: contain;
	}
	:where(.tour--layout-media-first) .tour__stage {
		order: -1;
	}
	:where(.tour__layout:not(.tour__layout--paired)) .tour__steps {
		max-inline-size: var(--so-container-reading);
	}
	:where(.tour__layout--paired) .tour__stage {
		position: sticky;
		inset-block-start: calc(var(--so-header-offset, 0px) + var(--so-space-lg));
	}
	@media print {
		.tour__stage {
			position: static;
		}
		.tour__figure {
			break-inside: avoid;
		}
	}
</style>
