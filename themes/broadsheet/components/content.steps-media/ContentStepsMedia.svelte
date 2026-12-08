<script>
	/**
	 * Broadsheet's numbered notes with plates: after the kicker, headline and italic standfirst, the steps are a list of
	 * notes, each hanging its numeral, large in the headline face, in a start margin beside its title. At most one is
	 * open, the first until the visitor chooses another or closes it with its own button. Once the page's script runs,
	 * its title is a button the width of the notes' reading lane, with a chevron at the lane's end that turns as it
	 * opens, that opens its paragraph and shows its picture, and its numeral turns the masthead red. A step whose title is empty is named by its place ("2 of
	 * 4"); a step with nothing to open is a plain note, with no button. Until the script runs every title is a plain
	 * label, with no chevron. The picture is a plate at 3:2 with the step's number and title as its caption. From desktop
	 * the notes and the plates sit side by side (the plates first with Picture first); below that, the plates follow the
	 * notes, or lead them.
	 *
	 * Until the page's script runs, nothing is closed: every step shows its paragraph and every plate shows, one under
	 * another, and no numeral is marked open. Once it runs, the closed steps take so-state-off rather than leaving the
	 * page, so they still print, and the plates share one cell. On a stacked screen, while the open step has no
	 * picture, the plates' row goes too. With no picture in any step, from desktop the kicker, headline and standfirst
	 * take a start rail and the notes a reading lane beside it. Published, or in Preview, a step's empty plate never shows, and with
	 * no picture in any step the plate column goes and the notes keep one reading column. While some step has a
	 * picture the columns stay put whichever step is open, the plate column simply empty for a step without one. The
	 * editor keeps the empty plates so pictures can be added.
	 */
	import { tick } from 'svelte';
	import { activeItem, has, itemKey } from '../runtime/util.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'How an issue is made',
		headingLevel = 'h2',
		lead = 'Four months from the first commission to the copy in your mailbox.',
		steps,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();

	/** The step the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	/** Whether the visitor closed the open step with its own button, leaving every step closed. */
	let closed = $state(false);
	/** A step opens when there is something to show: its paragraph or its picture (or an empty plate, in the editor). */
	const opens = (step) => has(step.description) || has(step.image) || !!so_editing;
	/** Only a step with something to open can be the open one; the first of those until the visitor chooses. */
	const openable = $derived((steps ?? []).filter(opens));
	const open = $derived(closed ? null : activeItem(openable, chosen, 0));
	/**
	 * A step's button opens it, or closes it when it is the open one. A plate or paragraph closing above it would move
	 * the button, so the page scrolls by as much to keep it where the visitor pressed it, with focus still on it.
	 */
	async function toggle(step, event) {
		const button = event?.currentTarget;
		const before = button?.getBoundingClientRect().top;
		const focused = !!button && document.activeElement === button;
		if (open === step.id) closed = true;
		else {
			chosen = step.id;
			closed = false;
		}
		if (!button || before === undefined) return;
		await tick();
		const shift = button.getBoundingClientRect().top - before;
		if (Math.abs(shift) >= 1) window.scrollBy({ top: shift, behavior: 'instant' });
		if (focused && document.activeElement !== button) button.focus({ preventScroll: true });
	}
	const text = visitorText();

	/** The disclosure works only once the page's script runs: until then each title is a plain label. */
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});

	/** Published, or in Preview, with no pictures at all: no plates, in print or without scripts either. */
	const bare = $derived(!so_editing && !(steps ?? []).some((step) => has(step.image)));
	/** Once the script runs, published or in Preview: the open step has no picture, so on a stacked screen no plate row. */
	const plain = $derived(ready && !so_editing && !bare && !has(steps?.find((step) => step.id === open)?.image));
	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	/** What a step's button opens: its description, when it has one, and its picture. */
	const controls = (step) => [has(step.description) && detailsId(step), pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

{#snippet pictures()}
	<div class="tour__plates">
		{#each steps as step, index (step.id)}
			<figure class={['tour__figure', !so_editing && !has(step.image) && 'tour__figure--empty', ready && open !== step.id && 'so-state-off']} id={pictureId(step)}>
				<SoImage image={step.image} sizes="auto, (min-width: 1024px) 60vw, 100vw" class={['tour__picture', so_o?.picture]} />
				<figcaption class="tour__caption"><span class="tour__caption-number">{index + 1}</span> {step.title}</figcaption>
			</figure>
		{/each}
	</div>
{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, so_editing && 'tour--editing', ready && 'tour--ready', bare && 'tour--bare', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if has(eyebrow) || has(heading) || has(lead)}
		<div class="tour__intro">
			{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="tour__eyebrow">{eyebrow}</p>{/if}
			{#if has(heading)}
				<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
			{/if}
			{#if has(lead)}<p data-so-text={so_text?.('lead')} class="tour__lead">{lead}</p>{/if}
		</div>
	{/if}
	{#if has(steps)}
		<div class={['tour__body', bare && 'tour__body--bare', plain && 'tour__body--plain']}>
			{#if variant_layout === 'media-first'}{@render pictures()}{/if}
			<ol class="tour__steps">
				{#each steps as step, index (step.id)}
					<li class={['tour__step', ready && open === step.id && 'tour__step--open', so_o?.step, so_oi?.[step.id]?.step]}>
						{#if ready && opens(step)}
							<SoLink
								appearance="plain"
								so_control
								class={['tour__title', 'tour__trigger', so_o?.stepTitle]}
								onclick={(event) => toggle(step, event)}
								aria-expanded={open === step.id}
								aria-controls={controls(step)}
							><span data-so-text={so_text?.('steps.title', step.id)} class="tour__label">{has(step.title) ? step.title : fill(text().imageCount, { index: index + 1, count: steps.length })}</span><SoIcon name="chevron-down" class="tour__chevron" /></SoLink>
						{:else if has(step.title)}
							<p data-so-text={so_text?.('steps.title', step.id)} class={['tour__title', 'tour__label', so_o?.stepTitle]}>{step.title}</p>
						{/if}
						{#if has(step.description)}
							<p
								data-so-text={so_text?.('steps.description', step.id)}
								id={detailsId(step)}
								class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText, ready && open !== step.id && 'so-state-off']}
							>{@render prose(step.description)}</p>
						{/if}
					</li>
				{/each}
			</ol>
			{#if variant_layout !== 'media-first'}{@render pictures()}{/if}
		</div>
	{/if}
</section>

<style>
	.tour {
		padding-block: var(--so-space-section);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.tour:where(.tour--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.tour:where(.tour--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The opening's label `space.lg` over its heading and the heading `space.md` over its standfirst, so the gaps open
	   up going down and the label reads at a glance, not stuck to the heading (REVIEW.md D19). */
	.tour__eyebrow {
		margin-block-end: var(--so-space-lg);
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
		max-width: calc(var(--so-container-reading) * 1.2);
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	/* The standfirst in the ground's own ink, not the small print's grey (REVIEW.md D8). */
	.tour__lead {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	/* The steps `space.xl` under the opening, under the item tier (`space.2xl`) they keep, so the heading reads as theirs
	   (REVIEW.md D1). */
	.tour__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-2xl);
		margin-block-start: var(--so-space-xl);
	}
	.tour__body:where(:first-child) {
		margin-block-start: 0;
	}

	/* The notes: a numeral hung in the start column of each, counted by the list, on a lane no wider than the reading
	 * measure, which the buttons and their paragraphs share. */
	.tour__steps {
		counter-reset: tour-step;
		display: grid;
		max-inline-size: var(--so-container-reading);
		row-gap: var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.tour__step {
		counter-increment: tour-step;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		align-items: start;
		min-width: 0;
	}
	.tour__step::before {
		content: counter(tour-step);
		grid-row: 1 / span 2;
		min-inline-size: 1ch;
		font-family: var(--so-text-stat-family);
		font-size: min(var(--so-text-stat-size), calc(2 * var(--so-text-h3-size)));
		line-height: 0.8;
		font-weight: var(--so-text-stat-weight);
		letter-spacing: var(--so-text-stat-tracking);
		text-transform: var(--so-text-stat-transform, none);
		font-variant-numeric: lining-nums tabular-nums;
		text-align: end;
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse) .tour__step::before {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	/* The open note's numeral is the active one, in the masthead red (the lighter accent on the dark ground). */
	.tour__step:where(.tour__step--open)::before {
		color: var(--so-color-brand);
	}
	.tour__step:where(.tour--tone-inverse .tour__step--open)::before {
		color: var(--so-color-accent);
	}

	/*
	 * The title: the headline face, quiet until its note is open. Once the script runs it is the note's button, the
	 * whole width of the lane, its chevron at the lane's end.
	 */
	:where(.tour__step) :global(.tour__title) {
		margin: 0;
		grid-column: 2;
		min-block-size: 24px;
		text-align: start;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		color: inherit;
		text-wrap: pretty;
	}
	/* A closed step's button is quiet; a plain label, and the open step's button, take the section's ink. */
	:where(.tour__step) :global(.tour__trigger) {
		color: var(--so-color-muted);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		inline-size: 100%;
	}
	/* The chevron: small and quiet at the lane's end, pointing down while its note is closed and up once it is open. */
	:where(.tour__step) :global(.tour__chevron) {
		flex: none;
		inline-size: 0.75em;
		block-size: 0.75em;
		color: var(--so-color-muted);
	}
	:where(.tour--tone-inverse .tour__step) :global(.tour__chevron) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.tour__step) :global(.tour__chevron:where([aria-expanded='true'] *)) {
		transform: rotate(180deg);
	}
	:where(.tour--tone-inverse .tour__step) :global(.tour__trigger) {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	:where(.tour__step--open) :global(.tour__title) {
		color: inherit;
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger:where(:hover)) {
			color: var(--so-color-brand);
		}
		:where(.tour--tone-inverse .tour__step) :global(.tour__trigger:where(:hover)) {
			color: var(--so-color-accent);
		}
	}
	/* Below desktop, and wherever a pointer is coarse, the button reaches 44 px by padding that its negative margins
	 * take back, so the note keeps its lines where they are. */
	@media (any-pointer: coarse), (max-width: 1023.98px) {
		:where(.tour__step) :global(.tour__trigger) {
			min-block-size: 44px;
			padding-block: max(0px, calc((44px - 1lh) / 2));
			margin-block: min(0px, calc((1lh - 44px) / 2));
		}
	}
	.tour__text {
		grid-column: 2;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		text-wrap: pretty;
	}

	/* The plates: one under another in print and until the page's script runs; then they share one cell, so switching
	 * steps never moves the page. */
	.tour__plates {
		display: grid;
		row-gap: var(--so-space-lg);
		min-width: 0;
	}
	.tour__figure {
		min-width: 0;
		margin: 0;
	}
	@media screen {
		.tour__figure:where(.tour--ready *) {
			grid-area: 1 / 1;
		}
	}
	:where(.tour__figure) :global(.tour__picture:where(:not(.so-img--placeholder))) {
		display: block;
	}
	:where(.tour__figure) :global(.tour__picture) {
		width: 100%;
		aspect-ratio: 3 / 2;
		min-height: 0;
		object-fit: cover;
		border-radius: var(--so-radius-md);
	}
	.tour__caption {
		margin-block-start: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
		text-wrap: pretty;
	}
	:where(.tour--tone-inverse) .tour__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.tour__caption-number {
		margin-inline-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-text);
	}
	:where(.tour--tone-inverse) .tour__caption-number {
		color: var(--so-color-on-inverse);
	}

	/* From desktop the notes and the plate sit side by side, the plate's top level with the first note. */
	@media (min-width: 1024px) {
		.tour__body {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		.tour__body:where(.tour--layout-media-first *) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		/* Each keeps its own track, so the notes hold their lane whether or not the open step has a plate. */
		.tour__steps {
			grid-row: 1;
			grid-column: 1;
		}
		.tour__plates {
			grid-row: 1;
			grid-column: 2;
		}
		.tour__steps:where(.tour--layout-media-first *) {
			grid-column: 2;
		}
		.tour__plates:where(.tour--layout-media-first *) {
			grid-column: 1;
		}
		.tour__steps:where(.tour__body--bare *) {
			grid-column: 1;
		}
	}

	/*
	 * Published, or in Preview: a step's empty plate never shows, and with no picture in any step the plate column goes
	 * and the notes keep one reading column. While some step has a picture the columns stay whichever step is open.
	 */
	.tour__figure:where(.tour__figure--empty),
	.tour__plates:where(.tour__body--bare *) {
		display: none;
	}
	@media (min-width: 1024px) {
		.tour__body:where(.tour__body--bare) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	/* Stacked, on screen once the script runs: while the open step has no picture, its empty plate row goes too. */
	@media screen and (max-width: 1023.98px) {
		.tour__plates:where(.tour__body--plain *) {
			display: none;
		}
	}
	/*
	 * No picture in any step, from desktop: the kicker, headline and standfirst take a start rail, and the notes a lane
	 * of the reading measure beside it, level with the kicker.
	 */
	@media (min-width: 1024px) {
		.tour:where(.tour--bare) {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, var(--so-container-reading));
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		.tour__body:where(.tour--bare *) {
			grid-column: 2;
			margin-block-start: 0;
		}
		/* With no kicker, headline or standfirst, the notes take the section's start edge. */
		.tour__body:where(.tour--bare *):where(:first-child) {
			grid-column: 1 / -1;
		}
	}
</style>
