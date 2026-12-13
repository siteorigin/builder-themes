<script>
	/**
	 * Dates on the stage: the dates of an event as giant numbers standing on the stage, with the crew still at work on
	 * them: one more coat of paint, one last push upright, a sweep of the boards. Each number has its day and its words
	 * on the front of the stage under it. On a desktop the heading is beside the introduction and the buttons, over the
	 * numbers; on a phone a pair shares a stage unless a date is written out in full.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Two days on running places people share',
		headingLevel = 'h1',
		lead = 'Talks and workshops for people who run halls, local groups and community services.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		days,
		variant_tone = 'opening',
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
	const hasTitle = $derived(has(eyebrow) || has(heading));
	const hasAside = $derived(has(lead) || hasPrimary || hasSecondary);
	const dates = $derived((Array.isArray(days) ? days : []).filter((item) => has(item?.date)));
	const shown = $derived(hasTitle || hasAside || dates.length > 0 || !!so_editing);
	/** How many figures wide a date is, a letter counted as more than one: its size is worked out from it, so any date fits. */
	const length = (item) => [...String(item.date)].reduce((sum, character) => sum + (/\p{L}/u.test(character) ? 1.65 : 1), 0);
	/** A range of figures reads from its first day whichever way the page runs. */
	const figures = (date) => !/\p{L}/u.test(String(date));
	const total = $derived(dates.reduce((sum, item) => sum + length(item), 0));
	// A full month or a phrase needs a line of its own. Keep the crew and let the words wrap.
	const longDate = $derived(dates.some((item) => length(item) > 7));
</script>

<!-- The crew, each drawn to stand on the foot of a 120 by 240 frame, the number to the left. -->
{#snippet crew(job, date)}
	<!-- A figure one ends in a narrow upright: whoever is at it stands closer. -->
	<svg class={['stage__crew', /[1١۱]$/.test(String(date)) && 'stage__crew--close']} viewBox="0 0 120 240" aria-hidden="true">
		{#if job === 'paint'}
			<path class="stage__rig" d="M68 118L104 240M60 118L26 240M50 154h30M40 188h52M32 220h66" />
			<path class="stage__legs" d="M62 106L58 148M72 106L78 148" />
			<path class="stage__coat" d="M67 62V100" />
			<path class="stage__arm" d="M66 60L38 46M70 62L88 84" />
			<path class="stage__rig" d="M42 48L10 28" />
			<path class="stage__roller" d="M-4 12l14-6 14 32-14 6z" />
			<path class="stage__pot" d="M80 84h20v20H80z" />
			<circle class="stage__head" cx="68" cy="32" r="15" />
			<path class="stage__hat" d="M50 30q2-18 19-18t17 18z" />
		{:else if job === 'push'}
			<path class="stage__legs stage__legs--far" d="M66 170L74 206L62 234" />
			<path class="stage__legs" d="M68 170L92 198L108 234" />
			<path class="stage__coat stage__coat--lit" d="M44 120L66 164" />
			<path class="stage__arm stage__arm--lit" d="M42 120L4 126M48 130L4 146" />
			<circle class="stage__head stage__head--deep" cx="32" cy="94" r="15" />
		{:else if job === 'sweep'}
			<path class="stage__rig" d="M64 112L22 226" />
			<path class="stage__roller" d="M10 222h26l6 18H2z" />
			<path class="stage__legs" d="M78 170L70 234M84 170L98 234" />
			<path class="stage__coat" d="M80 114V164" />
			<path class="stage__arm" d="M78 116L54 138M82 118L50 152" />
			<circle class="stage__head stage__head--deep" cx="78" cy="84" r="15" />
		{/if}
	</svg>
{/snippet}

{#if shown}
<section
	class={['stage', 'so-section', `stage--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['stage__inner', so_o?.container]}>
		{#if hasTitle || hasAside}
			<div class={['stage__top', so_o?.top]}>
				{#if hasTitle}
					<div class={['stage__title', so_o?.titleColumn]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['stage__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['stage__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
					</div>
				{/if}
				{#if hasAside}
					<div class={['stage__aside', so_o?.copyColumn]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['stage__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasPrimary || hasSecondary}
							<div class={['stage__actions', so_o?.actions]}>
								{#if hasPrimary}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['stage__action', so_o?.primaryAction]}>{primaryLabel}</SoLink>{/if}
								{#if hasSecondary}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="plain" class={['stage__route', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if dates.length}
			<ul role="list" class={['stage__days', longDate && 'stage__days--long', so_o?.list]} style:--stage-letters={total} style:--stage-count={dates.length}>
				{#each days as item (item.id)}
					{#if dates.includes(item)}
						<li class={['stage__day', so_o?.day, so_oi?.[item.id]?.day]} style:--stage-own={length(item)}>
							<div class="stage__set">
								<p class={['stage__date', !longDate && item.crew === 'push' && 'stage__date--tipped', so_o?.date, so_oi?.[item.id]?.date]}><span data-so-text={so_text?.('days.date', item.id)} dir={figures(item.date) ? 'ltr' : 'auto'}>{item.date}</span></p>
								{#if item.crew !== 'none'}{@render crew(item.crew ?? 'paint', item.date)}{/if}
							</div>
							<div class={['stage__front', so_o?.front, so_oi?.[item.id]?.front]}>
								{#if has(item.day)}<p data-so-text={so_text?.('days.day', item.id)} class={['stage__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.day}</p>{/if}
								{#if has(item.note)}<p data-so-text={so_text?.('days.note', item.id)} class={['stage__note', so_o?.note, so_oi?.[item.id]?.note]}>{item.note}</p>{/if}
							</div>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>
{/if}

<style>
	.stage {
		--stage-ground: var(--so-color-background);
		--stage-highlight: var(--so-color-brand);
		--stage-secondary: var(--so-color-muted);
		isolation: isolate;
		align-content: center;
		overflow: clip;
		padding-inline: var(--so-container-gutter);
		padding-block: var(--so-space-xl) 0;
		background: var(--stage-ground);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.stage:where(.stage--tone-opening) {
		--stage-ground: var(--so-color-opening, var(--so-color-background));
		--stage-highlight: var(--so-color-board-link, var(--so-color-brand));
		--stage-secondary: var(--so-color-on-opening-muted, var(--so-color-muted));
		--so-surface-ink: var(--so-color-board-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-board-action, var(--so-color-on-brand));
		--so-surface-ink-hover: var(--so-color-board-action-hover, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 66%, transparent);
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.stage:where(.stage--tone-muted) {
		--stage-ground: var(--so-color-surface-alt);
	}
	.stage:where(:not(.stage--tone-opening)) {
		padding-block-start: var(--so-space-section);
	}
	.stage:where(:not(:has(.stage__days))) {
		padding-block-end: var(--so-space-xl);
	}
	.stage__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* --stage-heading-share: how many of twelve columns the heading takes beside the introduction. */
	.stage__top {
		--stage-heading-share: 7;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.stage__title,
	.stage__aside {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.stage__title {
		container-type: inline-size;
	}
	.stage__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--stage-highlight);
	}
	.stage__heading {
		font-family: var(--so-text-h1-family);
		font-size: min(12cqi, var(--so-text-h1-size));
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.stage__lead {
		max-width: 32em;
		color: var(--stage-secondary);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	.stage__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	:where(.stage__actions) :global(.stage__route) {
		display: inline-flex;
		align-items: center;
		min-width: min(100%, 44px);
		min-height: 44px;
		font-weight: var(--so-text-eyebrow-weight);
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	:where(.stage--tone-opening .stage__actions) :global(:is(.stage__route, .stage__action):where(:focus-visible)) {
		outline-color: var(--so-color-on-opening, var(--so-color-text));
	}

	/*
	 * The numbers are as large as their stage allows: so many characters, and room for a member of the crew at the end of
	 * each. On a phone each has the whole width to itself.
	 */
	.stage__days {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
		container-type: inline-size;
	}
	.stage__set {
		--stage-size: min(60cqi, 84cqi / (var(--stage-own) * 0.6 + 0.4));
		display: flex;
		align-items: end;
		padding-block-start: var(--so-space-lg);
		font-size: var(--stage-size);
	}
	.stage__date {
		font-family: var(--so-text-display-family);
		/* The box ends where the figures stand. */
		line-height: 0.68;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: lining-nums;
		white-space: nowrap;
		color: var(--stage-highlight);
	}
	@supports (text-box: trim-both cap alphabetic) {
		.stage__date {
			line-height: 1;
			text-box: trim-both cap alphabetic;
		}
	}
	.stage__date:where(.stage__day:nth-child(even) *) {
		color: inherit;
	}
	/* Not quite upright yet: it stands on its far corner. */
	.stage__date--tipped {
		rotate: 5deg;
		transform-origin: 100% 100%;
	}
	.stage__date--tipped:where(:dir(rtl)) {
		rotate: -5deg;
		transform-origin: 0 100%;
	}
	.stage__crew {
		flex: none;
		position: relative;
		width: 0.46em;
		height: auto;
		/* Seat the roller against the ink, keeping the same space reserved for the crew on every date. */
		inset-inline-start: -0.04em;
		overflow: visible;
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.stage__crew--close {
		inset-inline-start: -0.14em;
	}
	.stage__crew:where(:dir(rtl)) {
		scale: -1 1;
	}
	.stage__rig {
		stroke: color-mix(in srgb, currentColor 78%, var(--stage-ground));
		stroke-width: 6;
	}
	/* A little of the ground's own ink in each colour keeps the crew clear of it, light or dark. */
	.stage__coat {
		stroke: color-mix(in srgb, var(--so-color-accent) 84%, currentColor);
		stroke-width: 32;
	}
	.stage__arm {
		stroke: color-mix(in srgb, var(--so-color-accent) 84%, currentColor);
		stroke-width: 12;
	}
	.stage__coat--lit,
	.stage__arm--lit {
		stroke: color-mix(in srgb, var(--so-color-error) 62%, var(--so-color-accent));
	}
	.stage__legs {
		stroke: color-mix(in srgb, var(--so-color-inverse) 80%, currentColor);
		stroke-width: 15;
	}
	.stage__legs--far {
		stroke: color-mix(in srgb, var(--so-color-inverse) 62%, var(--so-color-on-inverse));
	}
	.stage__head {
		fill: color-mix(in srgb, var(--so-color-error) 36%, var(--so-color-surface));
	}
	.stage__head--deep {
		fill: color-mix(in srgb, color-mix(in srgb, var(--so-color-error) 60%, var(--so-color-inverse)) 82%, currentColor);
	}
	.stage__hat,
	.stage__pot {
		fill: currentColor;
	}
	.stage__roller {
		fill: var(--so-color-accent);
	}

	/* The front of the stage, to both edges of the page. */
	.stage__front {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		min-width: 0;
		align-items: baseline;
		gap: 0 var(--so-space-sm);
		padding-block: var(--so-space-sm) var(--so-space-md);
		color: var(--so-color-on-inverse);
	}
	.stage__front::before {
		content: '';
		position: absolute;
		z-index: -1;
		inset-block: 0;
		inset-inline: -100vw;
		border-block-start: var(--so-space-xs) solid color-mix(in srgb, var(--so-color-inverse) 70%, var(--so-color-on-inverse));
		background: var(--so-color-inverse);
	}
	.stage__name {
		max-width: 100%;
		padding-block-start: var(--so-space-xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
	}
	.stage__note {
		max-width: 100%;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}

	/* On a phone two dates share the stage side by side, so both are in the first screen; a third begins another. */
	@media (max-width: 767.98px) {
		.stage:where(.stage--tone-opening) {
			padding-block-start: var(--so-space-lg);
		}
		.stage__inner {
			gap: 0;
		}
		.stage__days {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-sm);
		}
		.stage__day {
			display: grid;
			grid-row: span 2;
			grid-template-rows: subgrid;
		}
		.stage__day:where(:only-child, :last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		.stage__set {
			--stage-size: min(34cqi, 47cqi / (var(--stage-own) * 0.6 + 0.4));
		}
		.stage__set:where(:only-child > *, .stage__day:last-child:nth-child(odd) > *) {
			--stage-size: min(60cqi, 84cqi / (var(--stage-own) * 0.6 + 0.4));
		}
		.stage__front {
			flex-direction: column;
			align-items: flex-start;
			padding-block-end: var(--so-space-lg);
		}
	}
	@media (min-width: 768px) {
		.stage__top {
			flex-direction: row;
			align-items: end;
			gap: var(--so-space-xl);
		}
		.stage__title {
			flex: var(--stage-heading-share) 1 0;
		}
		.stage__aside {
			flex: calc(12 - var(--stage-heading-share)) 1 0;
		}
		.stage__days {
			grid-auto-flow: column;
			grid-template-rows: auto auto;
			justify-content: space-between;
		}
		.stage__day {
			display: grid;
			grid-row: span 2;
			grid-template-rows: subgrid;
		}
		/* What is left over goes between the days. */
		.stage__set {
			--stage-size: min(44cqi, 97cqi / (var(--stage-letters) * 0.6 + var(--stage-count) * 0.42));
		}
		.stage__front {
			padding-block: var(--so-space-md) var(--so-space-lg);
		}
	}
	/* Written-out dates keep a readable size, even on a narrow phone. */
	.stage__days--long {
		grid-template-columns: minmax(0, 1fr);
	}
	.stage__set:where(.stage__days--long *) {
		--stage-size: var(--so-text-display-size);
		gap: var(--so-space-sm);
	}
	.stage__date:where(.stage__days--long *) {
		min-width: 0;
		line-height: var(--so-text-display-line-height);
		text-box: normal;
		white-space: normal;
		text-wrap: balance;
	}
	@media (min-width: 768px) {
		.stage__days--long {
			grid-template-columns: repeat(var(--stage-count), minmax(0, 1fr));
			column-gap: var(--so-space-lg);
		}
		.stage__set:where(.stage__days--long *) {
			--stage-size: min(var(--so-text-display-size), 15cqi / var(--stage-count));
		}
	}
	@media (forced-colors: active) {
		/* The backplate drawn behind text is as tall as the font, so the date takes that much room. */
		.stage__date {
			line-height: 1.4;
			text-box: normal;
		}
		.stage__crew {
			display: none;
		}
	}
</style>
