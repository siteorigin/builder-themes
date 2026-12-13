<script>
	/**
	 * A row opens to a paragraph, a link or a plate (REVIEW.md D34). Keep the picture in the same list
	 * item as its text. On a large screen the open plate stands beside the whole list, level with the
	 * headline. In print and without scripts each step reads straight through, picture included.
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
		cover = { src: null, alt: '' },
		firstStep = 1,
		fit = 'crop',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();

	const linked = (step) => has(step.linkLabel) && (so_editing || has(step.link));
	const copy = (step) => has(step.description) || linked(step);
	const pictured = (step) => so_editing || has(step.image);
	const opens = (step) => copy(step) || pictured(step);
	const printed = (step) => has(step.title) || opens(step);
	const rows = $derived((steps ?? []).filter(printed));
	const openable = $derived(rows.filter(opens));

	// A choice follows its step through a reorder. If it disappears, return to the opening position.
	let chosen = $state(null);
	let closed = $state(false);
	const open = $derived(closed || (firstStep === 0 && !openable.some((step) => step.id === chosen))
		? null
		: activeItem(openable, chosen, Math.max(0, Math.floor(firstStep) - 1)));
	const current = $derived(openable.find((step) => step.id === open));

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

	// Keep a stable reading column when only some steps have pictures. A cover fills the opposite
	// column between plates. Without one, put each plate under its step, as in the printed list.
	const alongside = $derived(ready && variant_layout !== 'inline' && rows.length > 0 &&
		(has(cover) || (openable.length > 0 && openable.every(pictured))));
	const detailsId = (step) => `${uid}-details-${itemKey(step.id)}`;
	const pictureId = (step) => `${uid}-picture-${itemKey(step.id)}`;
	const controls = (step) => [copy(step) && detailsId(step), pictured(step) && pictureId(step)].filter(Boolean).join(' ');
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t  ]*[–—-][ \t  ]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['tour', 'so-section', `tour--tone-${variant_tone}`, `tour--layout-${variant_layout}`, alongside ? 'tour--spread' : 'tour--inline', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['tour__layout', so_o?.layout]} style:--tour-rows={Math.max(1, rows.length)}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['tour__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['tour__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['tour__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['tour__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(cover)}
			<div data-fit={fit} class={['tour__figure', 'tour__cover', ready && current && pictured(current) && 'so-state-off', so_o?.stage]}>
				<SoImage image={cover} eager={so_eager && !current} sizes="auto, (min-width: 1024px) 60vw, 100vw" class={['tour__picture', so_o?.coverPicture]} />
			</div>
		{/if}
		<ol role="list" class="tour__steps" hidden={!rows.length}>
			{#each steps as step (step.id)}
				{@const active = open === step.id}
				<li role="listitem" class="tour__row" hidden={!printed(step)}>
					<div class={['tour__step', so_o?.step, so_oi?.[step.id]?.step]}>
						{#if ready && opens(step)}
							<SoLink
								appearance="plain"
								so_control
								class={['tour__title', 'tour__trigger', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}
								onclick={(event) => toggle(step, event)}
								aria-expanded={active}
								aria-controls={controls(step)}
							>
								<span data-so-text={so_text?.('steps.title', step.id)} class="tour__label">{has(step.title) ? step.title : fill(text().imageCount, { index: rows.indexOf(step) + 1, count: rows.length })}</span>
								<SoIcon name="chevron-down" class="tour__chevron" />
							</SoLink>
						{:else if has(step.title)}
							<p data-so-text={so_text?.('steps.title', step.id)} class={['tour__title', 'tour__label', so_o?.stepTitle, so_oi?.[step.id]?.stepTitle]}>{step.title}</p>
						{/if}
						<div hidden={!copy(step)} id={detailsId(step)} class={['tour__details', ready && !active && 'so-state-off']}>
							{#if has(step.description)}
								<p data-so-text={so_text?.('steps.description', step.id)} class={['tour__text', so_o?.stepText, so_oi?.[step.id]?.stepText]}>{@render prose(step.description)}</p>
							{/if}
							{#if has(step.linkLabel)}
								<SoLink data-so-text={so_text?.('steps.linkLabel', step.id)} link={step.link} appearance="text" class={['tour__link', so_o?.stepLink, so_oi?.[step.id]?.stepLink]}>{step.linkLabel}</SoLink>
							{/if}
						</div>
					</div>
					{#if pictured(step)}
						<div data-fit={has(step.image) ? fit : 'crop'} class={['tour__figure', ready && !active && 'so-state-off', so_o?.stage]} id={pictureId(step)}>
							<SoImage image={step.image} eager={so_eager && active} sizes="auto, (min-width: 1024px) 60vw, 100vw" class={['tour__picture', so_o?.picture, so_oi?.[step.id]?.picture]} />
						</div>
					{/if}
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	.tour {
		padding-block: var(--so-space-section);
		/* A taller minimum height, set by the owner, centres the content; at its own height it changes nothing. */
		align-content: center;
		overflow-wrap: anywhere;
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* What the section lays out: the opening, the steps and the plate. Its split is how many of twelve columns the steps
	   take beside the plate from desktop, of what the gap leaves; the plate takes the rest. */
	.tour__layout {
		--tour-split: 5;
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
	.tour__eyebrow:where(:not(:last-child)) {
		margin-block-end: var(--so-space-lg);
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
	.tour__lead:where(.tour__heading + *) {
		margin-block-start: var(--so-space-md);
	}
	.tour__lead {
		max-width: var(--so-container-reading);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		font-style: italic;
		text-wrap: pretty;
	}

	.tour__intro:where(:has(~ .tour__steps:not([hidden]), ~ .tour__cover)) {
		margin-block-end: var(--so-space-xl);
	}
	.tour__steps {
		max-inline-size: var(--so-container-reading);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.tour__row {
		break-inside: avoid;
	}
	.tour__step {
		min-width: 0;
		padding-block: var(--so-space-md);
	}
	/* Draw one hairline between the rows that have something to print. */
	:where(.tour__row:nth-child(1 of :not([hidden]))) .tour__step {
		padding-block-start: 0;
	}
	:where(.tour__row:nth-last-child(1 of :not([hidden]))) .tour__step {
		padding-block-end: 0;
	}
	:where(.tour__row:not([hidden]) ~ .tour__row) .tour__step {
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	:where(.tour__step) :global(.tour__title) {
		margin: 0;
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
	:where(.tour__step) :global(.tour__trigger) {
		display: flex;
		/* Extend the target into the space around the type. */
		min-block-size: 44px;
		padding-block: max(0px, calc((44px - 1lh) / 2));
		margin-block: min(0px, calc((1lh - 44px) / 2));
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-sm);
		inline-size: 100%;
	}
	/* The chevron: the title's own colour, under the pointer too, pointing down while its step is closed and up once it
	 * is open (REVIEW.md D34). */
	:where(.tour__step) :global(.tour__chevron) {
		flex: none;
		inline-size: 0.85em;
		block-size: 0.85em;
	}
	:where(.tour__step) :global(.tour__chevron:where([aria-expanded='true'] *)) {
		transform: rotate(180deg);
	}
	@media (hover: hover) {
		:where(.tour__step) :global(.tour__trigger:where(:hover)) {
			color: var(--so-color-brand);
		}
		:where(.tour--tone-inverse .tour__step) :global(.tour__trigger:where(:hover)) {
			color: var(--so-color-accent);
		}
	}
	.tour__label {
		min-width: 0;
	}
	.tour__details:where(:not(:first-child)) {
		margin-block-start: var(--so-space-xs);
	}
	.tour__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		white-space: pre-line;
		text-wrap: pretty;
	}
	:where(.tour__details) :global(.tour__link) {
		min-block-size: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
	}
	:where(.tour__text) + :global(.tour__link) {
		margin-block-start: var(--so-space-xs);
	}

	.tour__figure {
		min-width: 0;
		overflow: hidden;
		width: 100%;
		margin-block: var(--so-space-sm) var(--so-space-md);
		aspect-ratio: 3 / 2;
		border-radius: var(--so-radius-md);
	}
	:where(.tour__row:nth-last-child(1 of :not([hidden]))) .tour__figure {
		margin-block-end: 0;
	}
	.tour__cover {
		max-width: var(--so-container-reading);
		margin-block: 0 var(--so-space-xl);
	}
	.tour__cover:where(:has(+ .tour__steps[hidden])) {
		margin-block-end: 0;
	}
	:where(.tour__figure) :global(.tour__picture) {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.tour__figure[data-fit='whole']) :global(.tour__picture) {
		object-fit: contain;
	}
	.tour__figure:where([data-fit='original']) {
		aspect-ratio: auto;
	}
	:where(.tour__figure[data-fit='original']) :global(.tour__picture) {
		display: block;
		height: auto;
		max-height: 36rem;
		object-fit: contain;
	}

	/* Make each open plate a peer of the opening, without lifting it out of its step. The final
	   track absorbs any extra height from a tall picture, keeping the rows on the same rhythm. */
	@media screen and (min-width: 1024px) {
		:where(.tour--spread) .tour__layout {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--tour-split) / 12)) minmax(0, 1fr);
			grid-template-rows: auto repeat(var(--tour-rows), max-content) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.tour--spread) .tour__steps:where(:not([hidden])),
		:where(.tour--spread) .tour__row:where(:not([hidden])) {
			display: contents;
		}
		:where(.tour--spread) .tour__intro,
		:where(.tour--spread) .tour__step {
			grid-column: 1;
		}
		:where(.tour--spread) .tour__figure {
			grid-column: 2;
			grid-row: 1 / -1;
			margin-block: 0;
			max-width: none;
		}
		:where(.tour--spread.tour--layout-media-first) .tour__layout {
			grid-template-columns: minmax(0, 1fr) minmax(0, calc((100% - var(--so-grid-gutter)) * var(--tour-split) / 12));
		}
		:where(.tour--spread.tour--layout-media-first) .tour__intro,
		:where(.tour--spread.tour--layout-media-first) .tour__step {
			grid-column: 2;
		}
		:where(.tour--spread.tour--layout-media-first) .tour__figure {
			grid-column: 1;
		}
		/* Reserve space for the title even when the reading measure grows wider than the page. */
		:where(.tour--inline) .tour__layout:where(:has(.tour__intro):has(.tour__steps:not([hidden]))) {
			display: grid;
			grid-template-columns: minmax(min(40%, 20rem), 1fr) minmax(0, var(--so-container-reading));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		:where(.tour--inline) .tour__intro:where(:has(~ .tour__steps:not([hidden]))) {
			margin-block-end: 0;
		}
		.tour__cover:where(.tour--inline .tour__intro ~ *),
		.tour__steps:where(.tour--inline .tour__intro ~ *) {
			grid-column: 2;
		}
	}
	@media print {
		.tour__layout {
			max-width: var(--so-container-reading);
			margin-inline: auto;
		}
		:where(.tour__step) :global(.tour__chevron) {
			display: none;
		}
	}
</style>
