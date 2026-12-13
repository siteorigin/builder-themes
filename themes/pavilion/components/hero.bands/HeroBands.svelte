<script>
	/**
	 * Bands: what a place does, said as large as the page allows. Each thing takes the whole width of the page: its name
	 * and when it happens on a ground of their own, its picture out to the page's edge, and all of it is the link. The
	 * joints between words and pictures step from band to band. A phone keeps short names beside the pictures and stacks longer ones.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Join your neighbours at the community hall',
		headingLevel = 'h1',
		lead = '',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		showPictures = true,
		bands,
		so_eager = false,
		variant_tone = 'muted',
		so_text,
		so_editing,
		so_oi = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasPrimary = $derived(has(primaryLabel) && has(primaryLink));
	const hasSecondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasAside = $derived(has(lead) || hasPrimary || hasSecondary);
	const hasHead = $derived(has(eyebrow) || has(heading) || hasAside);
	const words = (band) => has(band?.title) || has(band?.day) || has(band?.time);
	const pictured = (band) => showPictures && !!band?.image?.src;
	const rows = $derived((Array.isArray(bands) ? bands : []).filter((band) => words(band) || pictured(band) || so_editing));
	/** A band is a link only when something in it says where the link goes. */
	const named = (band) => words(band) || (pictured(band) && has(band.image.alt));
	/** Names set one size for all, by the longest of them. */
	const long = $derived(rows.some((band) => String(band.title ?? '').length > 13));
	const bandHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 1) + 1, 6)}` : headingLevel);
	const shown = $derived(hasHead || rows.length > 0 || !!so_editing);
</script>

{#if shown}
<section
	class={['hero', 'bands', 'so-section', `bands--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if hasHead}
		<div class={['bands__head', so_o?.head]}>
			<div class={['bands__intro', so_o?.intro]}>
				{#if has(heading) || has(eyebrow)}
					<div class={['bands__say', so_o?.headingColumn]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['bands__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bands__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					</div>
				{/if}
				{#if hasAside}
					<div class={['bands__aside', so_o?.asideColumn]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bands__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasPrimary || hasSecondary}
							<div class={['bands__actions', so_o?.actions]}>
								{#if hasPrimary}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['bands__action', so_o?.primaryAction]}>{primaryLabel}</SoLink>{/if}
								{#if hasSecondary}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['bands__route', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</div>
	{/if}
	{#if rows.length}
		<ul role="list" class={['bands__list', long && 'bands__list--long', so_o?.list]}>
			{#each bands as band (band.id)}
				{#if rows.includes(band)}
					<li class="bands__item">
						<SoLink link={named(band) ? band.link : null} card="div" class={['bands__band', so_o?.band, so_oi?.[band.id]?.band]}>
							{#if words(band) || so_editing}
								<div class={['bands__words', so_o?.words, so_oi?.[band.id]?.words]}>
									{#if has(band.title)}<svelte:element this={bandHeading} data-so-text={so_text?.('bands.title', band.id)} class={['bands__name', so_o?.name, so_oi?.[band.id]?.name]}>{band.title}</svelte:element>{/if}
									{#if has(band.day) || has(band.time) || (named(band) && has(band.link))}
										<p class={['bands__when', so_o?.when, so_oi?.[band.id]?.when]}>
											{#if has(band.day)}<span data-so-text={so_text?.('bands.day', band.id)} class="bands__day">{band.day}</span>{/if}
											{#if has(band.time)}<span data-so-text={so_text?.('bands.time', band.id)}>{#if /\p{L}/u.test(band.time)}<bdi>{band.time}</bdi>{:else}<bdo dir="ltr">{band.time}</bdo>{/if}</span>{/if}
											{#if named(band) && has(band.link)}<span class="bands__arrow" aria-hidden="true"></span>{/if}
										</p>
									{/if}
								</div>
							{/if}
							{#if pictured(band)}<div class={['bands__frame', so_o?.frame, so_oi?.[band.id]?.frame]}><SoImage image={band.image} eager={so_eager && band === rows[0]} sizes="(min-width: 768px) 60vw, 100vw" fallbackAlt="" class={['bands__picture', so_o?.picture, so_oi?.[band.id]?.picture]} /></div>{/if}
						</SoLink>
					</li>
				{/if}
			{/each}
		</ul>
	{/if}
</section>
{/if}

<style>
	.bands {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: 0;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.bands:where(.bands--tone-page) {
		background: var(--so-color-background);
	}
	.bands:where(.bands--tone-surface) {
		background: var(--so-color-surface);
	}
	.bands:where(.bands--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:where(.bands--tone-inverse) :global(.bands__action) {
		--so-btn-bg: var(--so-color-on-inverse);
		--so-btn-fg: var(--so-color-inverse);
		--so-btn-bg-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
	}
	:where(.bands--tone-inverse) :global(.bands__route) {
		--so-btn-fg: var(--so-color-on-inverse);
	}
	:where(.bands--tone-inverse) :global(:is(.bands__route, .bands__action):where(:focus-visible)) {
		outline-color: var(--so-color-on-inverse);
	}
	.bands__head {
		padding-block: var(--so-space-lg);
		padding-inline: var(--so-container-gutter);
	}
	.bands__intro {
		--bands-heading-share: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.bands__say,
	.bands__aside {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.bands__aside {
		gap: var(--so-space-md);
	}
	.bands__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.bands--tone-inverse) .bands__eyebrow {
		color: var(--so-color-on-inverse);
	}
	.bands__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.bands__lead {
		max-width: min(100%, 34em);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	.bands__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}

	/*
	 * --bands-words-share: how many of twelve columns the words take. --bands-step: how far the joint moves from one band
	 * to the next, as a percentage of its normal step; at 0 the joints line up.
	 */
	.bands__list {
		--bands-words-share: 6;
		--bands-step: 100;
		container-type: inline-size;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.bands__item {
		--bands-ground: var(--so-color-brand);
		--bands-ink: var(--so-color-on-brand);
		--bands-joint: 0;
	}
	.bands__item:where(:nth-child(3n + 2)) {
		--bands-ground: var(--so-color-accent);
		--bands-ink: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		--bands-joint: 1;
	}
	.bands__item:where(:nth-child(3n)) {
		--bands-ground: var(--so-color-inverse);
		--bands-ink: var(--so-color-on-inverse);
		--bands-joint: 0.5;
	}
	:where(.bands__item) :global(.bands__band) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		background: var(--bands-ground);
		color: var(--bands-ink);
		text-decoration: none;
	}
	.bands__words {
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: var(--so-space-xs);
		min-width: 0;
		padding-block: var(--so-space-sm);
		padding-inline: var(--so-container-gutter);
	}
	.bands__name {
		font-family: var(--so-text-display-family);
		font-size: min(13cqi, 1.5 * var(--so-text-display-size));
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-decoration: var(--bands-underline, none);
		text-decoration-thickness: 0.06em;
		text-underline-offset: 0.12em;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.bands__name:where(.bands__list--long *) {
		font-size: min(10cqi, var(--so-text-display-size));
	}
	.bands__when {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0 var(--so-space-sm);
		font-size: var(--so-text-lead-size);
		line-height: 1.3;
		font-variant-numeric: tabular-nums;
	}
	.bands__day {
		font-weight: var(--so-text-eyebrow-weight);
	}
	.bands__arrow {
		margin-inline-start: auto;
		font-size: 1.4em;
		line-height: 1;
	}
	.bands__arrow::before {
		content: '→';
	}
	.bands__arrow:where(:dir(rtl))::before {
		content: '←';
	}
	.bands__frame {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		min-height: 6rem;
		overflow: hidden;
	}
	:where(.bands__frame) :global(.bands__picture) {
		contain: size;
		min-height: 0;
		min-width: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.bands__item) :global(.bands__band:where(:focus-visible)) {
		outline: 3px solid var(--bands-ink);
		outline-offset: -8px;
	}
	@media (hover: hover) {
		:where(.bands__item) :global(a.bands__band:where(:hover)) {
			--bands-underline: underline;
		}
	}

	/* On a phone each band keeps its picture beside its words, so three of them share the first screen. Long names take the width. */
	@media (max-width: 767.98px) {
		.bands__head {
			padding-block: var(--so-space-md);
		}
		.bands__intro {
			gap: var(--so-space-sm);
		}
		:where(.bands__list:not(.bands__list--long) .bands__item) :global(.bands__band:where(:has(.bands__frame))) {
			grid-template-columns: calc(58% + 8% * var(--bands-joint) * var(--bands-step) / 100) minmax(0, 1fr);
			min-height: 7.75rem;
		}
		.bands__name:where(.bands__list:not(.bands__list--long) *) {
			font-size: min(9.2cqi, var(--so-text-display-size));
		}
		.bands__words:where(.bands__list:not(.bands__list--long) *) {
			padding-inline-end: var(--so-space-xs);
		}
		.bands__when:where(.bands__list:not(.bands__list--long) *) {
			font-size: var(--so-text-body-size);
		}
		.bands__day:where(.bands__list:not(.bands__list--long) *) {
			flex-basis: 100%;
		}
	}
	/* On a short phone the bands close up, so the last of three is still in view. */
	@media (max-width: 767.98px) and (max-height: 700px) {
		:where(.bands__list:not(.bands__list--long) .bands__item) :global(.bands__band:where(:has(.bands__frame))) {
			min-height: 0;
		}
		.bands__words:where(.bands__list:not(.bands__list--long) *) {
			gap: 0;
			padding-block: var(--so-space-xs);
		}
		.bands__frame:where(.bands__list:not(.bands__list--long) *) {
			min-height: 0;
		}
	}
	@media (min-width: 768px) {
		.bands__intro {
			flex-direction: row;
			align-items: end;
			gap: var(--so-space-xl);
		}
		.bands__say {
			flex: var(--bands-heading-share) 1 0;
		}
		.bands__aside {
			flex: calc(12 - var(--bands-heading-share)) 1 0;
		}
		.bands__actions:where(.bands__aside > :only-child) {
			justify-content: flex-end;
		}
		:where(.bands__item) :global(.bands__band:where(:has(.bands__frame))) {
			grid-template-columns: calc(100% * (var(--bands-words-share) + var(--bands-joint) * var(--bands-step) / 100) / 12) minmax(0, 1fr);
		}
		.bands__words {
			min-height: clamp(9rem, 15.5cqi, 15rem);
			/* The words start on the page's own edge; the picture runs out to the window's. */
			padding-inline: max(var(--so-container-gutter), (100cqi - var(--so-container-content)) / 2) var(--so-space-lg);
		}
		.bands__name {
			font-size: min(7.2cqi, 1.6 * var(--so-text-display-size));
		}
		.bands__name:where(.bands__list--long *) {
			font-size: min(4.6cqi, var(--so-text-display-size));
		}
		.bands__frame {
			min-height: 100%;
		}
	}
	.bands__frame:where(:only-child) {
		grid-column: 1 / -1;
		min-height: clamp(10rem, 28cqi, 24rem);
	}
	@media (forced-colors: active) {
		.bands__item {
			border-block-start: 1px solid CanvasText;
		}
	}
</style>
