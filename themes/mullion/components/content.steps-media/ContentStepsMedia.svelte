<script>
	/**
	 * One picture beside a numbered list of steps. A complete set of pictures shares one fixed slot.
	 * With gaps in the set, each picture stays with its own step. Closed steps remain in the page
	 * for print and for visitors without scripts.
	 */
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Process',
		heading = 'From the first visit to the finished work',
		headingLevel = 'h2',
		lead = 'Each stage ends with something to look at, so you always know where the project stands.',
		steps,
		variant_tone = 'default',
		variant_fit = 'cover',
		variant_layout = 'default',
		so_text,
		so_eager = false,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	const uid = $props.id();

	let chosen = $state(null);
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const filled = (step) => has(step.title) || has(step.description) || has(step.image);
	const entries = $derived((steps ?? []).filter(filled));

	// A lone step and a title with nothing to open are ordinary text.
	const hasPicture = (step) => has(step.image) || so_editing === true;
	const hasDetails = (step) => has(step.title) && (has(step.description) || hasPicture(step));
	const panels = $derived(entries.filter(hasDetails));
	const open = $derived(activeItem(panels, chosen, 0));
	const toggle = (step) => variant_layout !== 'all' && panels.length > 1 && hasDetails(step);
	const expanded = (step) => !toggle(step) || open === step.id;
	const pictured = $derived(variant_layout !== 'all' && entries.every((step) => has(step.title) && hasPicture(step)));
	const opening = $derived(so_eager && entries.find((step) => expanded(step) && has(step.image)));
	const sizes = 'auto, (min-width: 1320px) 820px, (min-width: 768px) 66vw, 100vw';

	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	/** What a step's button opens: its description, when it has one, and its picture. */
	const controls = (step) => [has(step.description) && detailsId(step), hasPicture(step) && pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet print(step)}
	{@const width = step === opening ? sizes.replace(/^auto, /, '') : sizes}
	<figure class={['tour__figure', !expanded(step) && 'so-state-off']} id={pictureId(step)}>
		<SoImage image={step.image} eager={step === opening} sizes={variant_fit === 'contain' ? width : cropped(step.image, 3 / 2, width)} class={['tour__picture', so_o?.picture]} />
	</figure>
{/snippet}

{#snippet pictures()}
	<div class={['tour__stage', so_o?.stage]}>
		{#each entries as step (step.id)}
			{@render print(step)}
		{/each}
	</div>
{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--fit-${variant_fit}`, `tour--layout-${variant_layout}`, so_editing && 'tour--editing', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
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
		{#if has(entries)}
			<div class={['tour__layout', so_o?.layout]}>
				{#if pictured && variant_layout === 'media-first'}{@render pictures()}{/if}
				<ol role="list" class={['tour__steps', so_o?.list]}>
					{#each steps as step (step.id)}
						{#if filled(step)}
							<li class={['tour__step', expanded(step) && 'tour__step--open', so_o?.step, so_oi?.[step.id]?.step]}>
								{#if has(step.title)}
									<SoLink
										data-so-text={so_text?.('steps.title', step.id)}
										appearance="plain"
										so_control
										class={['tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
										onclick={toggle(step) ? () => (chosen = step.id) : undefined}
										aria-expanded={toggle(step) ? open === step.id : undefined}
										aria-disabled={toggle(step) && open === step.id ? 'true' : undefined}
										aria-controls={toggle(step) ? controls(step) : undefined}
									>{step.title}</SoLink>
								{:else}
									<span class="tour__number" aria-hidden="true"></span>
								{/if}
								{#if has(step.description)}
									<p
										data-so-text={so_text?.('steps.description', step.id)}
										id={detailsId(step)}
										class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText, !expanded(step) && 'so-state-off']}
									>{@render prose(step.description)}</p>
								{/if}
								{#if !pictured && hasPicture(step)}{@render print(step)}{/if}
							</li>
						{/if}
					{/each}
				</ol>
				{#if pictured && variant_layout !== 'media-first'}{@render pictures()}{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.tour {
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--tour-quiet: var(--so-color-muted);
		--tour-line: var(--so-color-border);
		--tour-rule: var(--so-color-text);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.tour:where(.tour--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.tour:where(.tour--tone-inverse) {
		--tour-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--tour-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		--tour-rule: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.tour:where(:not(.tour--editing):not(:has(.tour__intro, .tour__steps))) {
		display: none;
	}
	.tour__inner {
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
		min-width: 0;
	}
	.tour__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--tour-quiet);
	}
	.tour__heading {
		text-wrap: balance;
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.tour__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--tour-quiet);
	}

	/* The steps and the picture: the picture takes the larger share (the Container's split is how many of twelve columns
	   the steps take), the steps hung from one firm rule beside it. Stacked below tablet. */
	.tour__layout {
		--tour-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
	}
	.tour__steps {
		min-width: 0;
		counter-reset: tour;
		border-block-start: 1px solid var(--tour-rule);
	}
	:where(.tour__layout:not(:has(.tour__stage))) .tour__steps {
		max-width: 52rem;
	}
	.tour__step {
		counter-increment: tour;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--tour-line);
	}
	/* An untitled note begins level with the number, not on a vacant title's next line. */
	.tour__step:where(:has(.tour__number)) {
		display: grid;
		grid-template-columns: 1.75rem minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: baseline;
	}
	.tour__step:where(:last-child) {
		border-block-end: 0;
	}
	/* The step's title is the control: numbered, quiet while closed, in the ink while open. */
	:where(.tour__step) :global(.tour__trigger) {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-md);
		min-height: 44px;
		min-width: 0;
		max-width: 100%;
		text-align: start;
		text-decoration: none;
		color: var(--tour-quiet);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		cursor: pointer;
	}
	.tour__number::before,
	:where(.tour__step) :global(.tour__trigger)::before {
		content: counter(tour, decimal-leading-zero);
		flex: none;
		min-width: 1.75rem;
		font-variant-numeric: tabular-nums;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
	}
	:where(.tour__step--open) :global(.tour__trigger) {
		cursor: default;
		color: inherit;
	}
	/* A closed step ends in a plus, so it reads as something to open. */
	:where(.tour__step:not(.tour__step--open)) :global(.tour__trigger)::after {
		content: '';
		flex: none;
		align-self: center;
		width: 11px;
		height: 11px;
		margin-inline-start: auto;
		background:
			linear-gradient(currentColor, currentColor) center / 100% 1px no-repeat,
			linear-gradient(currentColor, currentColor) center / 1px 100% no-repeat;
	}
	.tour__text {
		max-width: 32em;
		margin-inline-start: calc(1.75rem + var(--so-space-md));
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--tour-quiet);
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger):where(:hover) {
			text-decoration: none;
			color: inherit;
		}
	}

	/* The stage: every picture in one fixed slot, so switching steps moves nothing. */
	.tour__stage {
		min-width: 0;
	}
	.tour__figure {
		margin: 0;
	}
	:where(.tour__figure) :global(.tour__picture) {
		width: 100%;
		aspect-ratio: 3 / 2;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
		object-fit: cover;
	}

	:where(.tour--fit-contain .tour__figure) :global(.tour__picture) {
		object-fit: contain;
		object-position: center;
		background-color: var(--so-color-mat, var(--so-color-surface-alt));
	}
	:where(.tour__step) .tour__figure {
		margin-block-start: var(--so-space-xs);
		margin-inline-start: calc(1.75rem + var(--so-space-md));
	}
	:where(.tour__step:has(.tour__number)) .tour__text,
	:where(.tour__step:has(.tour__number)) .tour__figure {
		grid-column: 2;
		margin-inline-start: 0;
	}
	@media (min-width: 768px) {
		.tour__layout {
			flex-direction: row;
			align-items: flex-start;
			column-gap: var(--so-grid-gutter);
		}
		.tour__steps {
			flex: var(--tour-split) 1 0;
		}
		.tour__stage {
			flex: calc(12 - var(--tour-split)) 1 0;
		}
	}
</style>
