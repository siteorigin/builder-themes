<script>
	/**
	 * Passes: the days of an event as the passes you would wear to them, hung from the top of the page on their lanyards
	 * with a line left for a name. What can be done about it today stands beside them. On a phone the words come first
	 * and the passes hang side by side under them.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Registration opens soon',
		headingLevel = 'h1',
		lead = 'Ticket options and prices will appear here when booking opens.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		showPasses = true,
		passes,
		nameLabel = 'Your name',
		variant_tone = 'inverse',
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
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead) || hasPrimary || hasSecondary);
	const days = $derived((showPasses && Array.isArray(passes) ? passes : []).filter((pass) => has(pass?.date) || has(pass?.day) || so_editing));
	/** Keep very tall cards upright so the corners cannot cross the next pass. */
	const upright = $derived(
		String(nameLabel ?? '').length > 18 ||
		days.some((day) => String(day.time ?? '').length > 26 || String(day.day ?? '').length > 14 ||
			String(day.month ?? '').length > 18 || String(day.date ?? '').length > 4)
	);
	const shown = $derived(hasCopy || days.length > 0 || !!so_editing);
</script>

{#if shown}
<section
	class={['hero', 'passes', 'so-section', `passes--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['passes__inner', so_o?.container]}>
		{#if hasCopy}
			<div class={['passes__copy', so_o?.copyColumn]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['passes__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['passes__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['passes__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasPrimary || hasSecondary}
					<div class={['passes__actions', so_o?.actions]}>
						{#if hasPrimary}<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="light" class={['passes__action', so_o?.primaryAction]}>{primaryLabel}</SoLink>{/if}
						{#if hasSecondary}<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="plain" class={['passes__route', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>{/if}
					</div>
				{/if}
			</div>
		{/if}
		{#if days.length}
			<div class={['passes__side', so_o?.passesColumn]}>
				<ul role="list" class={['passes__list', days.length === 3 && 'passes__list--three', upright && 'passes__list--upright', so_o?.list]}>
					{#each passes as pass (pass.id)}
						{#if days.includes(pass)}
							<li class={['passes__pass', so_o?.pass, so_oi?.[pass.id]?.pass]}>
								<!-- Two straps that meet at the clip; they run on up past the top of the page however low the pass hangs. -->
								<svg class="passes__lanyard" viewBox="0 0 320 150" aria-hidden="true">
									<path class="passes__strap passes__strap--under" d="M503-420h44L178 118h-34Z" />
									<path class="passes__strap" d="M-227-420h44L176 118h-34Z" />
									<path class="passes__clip" d="M142 112h36v14h-9v24h-18v-24h-9Z" />
								</svg>
								<div class={['passes__card', so_o?.card, so_oi?.[pass.id]?.card]}>
									<span class="passes__slot" aria-hidden="true"></span>
									{#if has(pass.day)}<p data-so-text={so_text?.('passes.day', pass.id)} class={['passes__day', so_o?.day, so_oi?.[pass.id]?.day]}>{pass.day}</p>{/if}
									{#if has(pass.date)}<p class={['passes__date', String(pass.date).length > 3 && 'passes__date--long', so_o?.date, so_oi?.[pass.id]?.date]}><span data-so-text={so_text?.('passes.date', pass.id)}>{pass.date}</span></p>{/if}
									{#if has(pass.month)}<p data-so-text={so_text?.('passes.month', pass.id)} class={['passes__month', so_o?.month, so_oi?.[pass.id]?.month]}>{pass.month}</p>{/if}
									{#if has(pass.time)}<p data-so-text={so_text?.('passes.time', pass.id)} class={['passes__time', so_o?.time, so_oi?.[pass.id]?.time]}>{#if /\p{L}/u.test(pass.time)}<bdi>{pass.time}</bdi>{:else}<bdo dir="ltr">{pass.time}</bdo>{/if}</p>{/if}
									{#if has(nameLabel)}<p class={['passes__name', so_o?.name, so_oi?.[pass.id]?.name]} aria-hidden="true"><span data-so-text={so_text?.('nameLabel')}>{nameLabel}</span></p>{/if}
								</div>
							</li>
						{/if}
					{/each}
				</ul>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.passes {
		align-content: start;
		overflow-wrap: anywhere;
		overflow: clip;
		padding-inline: var(--so-container-gutter);
		padding-block: var(--so-space-xl) var(--so-space-2xl);
		border-block-start: var(--so-space-sm) solid color-mix(in srgb, var(--so-color-inverse) 62%, black);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.passes:where(.passes--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.passes:where(.passes--tone-page, .passes--tone-muted) {
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.passes:where(.passes--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	:where(.passes--tone-page, .passes--tone-muted) :global(.passes__action) {
		--so-btn-bg: var(--so-color-brand);
		--so-btn-fg: var(--so-color-on-brand);
		--so-btn-bg-hover: var(--so-color-brand-strong);
	}
	/* --passes-copy-share: how many of twelve columns the words take beside the passes. */
	.passes__inner {
		--passes-copy-share: 6;
		display: flex;
		flex-direction: column;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.passes__copy {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.passes__side {
		container: passes-side / inline-size;
		min-width: 0;
	}
	.passes__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-accent);
	}
	:where(.passes--tone-page, .passes--tone-muted) .passes__eyebrow {
		color: var(--so-color-brand);
	}
	:where(.passes--tone-brand) .passes__eyebrow {
		color: var(--so-color-on-brand);
	}
	.passes__heading {
		font-family: var(--so-text-display-family);
		font-size: min(14cqi, var(--so-text-display-size));
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.passes__lead {
		max-width: min(100%, 30em);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		text-wrap: pretty;
	}
	.passes__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
		margin-block-start: var(--so-space-xs);
	}
	:where(.passes__actions) :global(.passes__route) {
		display: inline-flex;
		align-items: center;
		min-width: min(100%, 44px);
		max-width: 100%;
		min-height: 44px;
		font-weight: var(--so-text-eyebrow-weight);
		text-decoration: underline;
		text-underline-offset: 0.25em;
	}
	:where(.passes__actions) :global(.passes__route:where(:focus-visible)) {
		outline-color: currentColor;
	}

	:where(.passes__actions) :global(.passes__action:where(:focus-visible)) {
		outline-color: var(--so-color-on-inverse);
	}
	:where(.passes--tone-brand) :global(.passes__action:where(:focus-visible)) {
		outline-color: var(--so-color-on-brand);
	}
	:where(.passes--tone-page, .passes--tone-muted) :global(.passes__action:where(:focus-visible)) {
		outline-color: var(--so-color-text);
	}
	/* --passes-drop: how much lower each second pass hangs, as a percentage of its normal drop. */
	.passes__list {
		--passes-drop: 100;
		display: flex;
		justify-content: center;
		gap: var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.passes__pass {
		--passes-slot-top: var(--so-space-sm);
		--passes-slot-height: 0.75rem;
		--passes-ground: var(--so-color-accent);
		--passes-ink: var(--so-color-on-accent, oklch(from var(--so-color-text) min(l, 0.34) c h));
		container-type: inline-size;
		flex: 0 1 19rem;
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 0;
		rotate: -1.5deg;
		transform-origin: 50% -8rem;
	}
	.passes__pass:where(:nth-child(even)) {
		--passes-ground: var(--so-color-surface);
		--passes-ink: var(--so-color-text);
		margin-block-start: calc(var(--so-space-2xl) * var(--passes-drop) / 100);
		rotate: 1deg;
	}
	:where(.passes__list--upright) .passes__pass,
	.passes__pass:where(:only-child) {
		rotate: none;
	}
	.passes__lanyard {
		position: relative;
		z-index: 1;
		display: block;
		width: 8rem;
		max-width: 70%;
		height: auto;
		overflow: visible;
		/* The clip ends just inside the slot, even when the top inset changes. */
		margin-block-end: calc(2px - var(--passes-slot-top) - var(--passes-slot-height));
		pointer-events: none;
	}
	.passes__strap {
		fill: color-mix(in srgb, var(--so-color-brand) 78%, var(--so-color-on-brand));
	}
	.passes__strap:where(.passes__strap--under) {
		fill: var(--so-color-brand);
	}
	:where(.passes--tone-brand) .passes__strap {
		fill: var(--so-color-accent);
	}
	:where(.passes--tone-brand) .passes__strap:where(.passes__strap--under) {
		fill: color-mix(in srgb, var(--so-color-accent) 72%, var(--so-color-inverse));
	}
	.passes__clip {
		fill: color-mix(in srgb, var(--so-color-on-inverse) 60%, var(--so-color-inverse));
	}
	.passes__card {
		display: flex;
		flex-direction: column;
		position: relative;
		width: 100%;
		padding-block: var(--so-space-2xl) var(--so-space-md);
		padding-inline: min(11cqi, var(--so-space-sm));
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--passes-ground);
		color: var(--passes-ink);
	}
	.passes__slot {
		position: absolute;
		inset-block-start: var(--passes-slot-top);
		inset-inline: calc(50% - min(2.25rem, 25%));
		height: var(--passes-slot-height);
		border-radius: var(--so-radius-pill);
		background: var(--so-color-inverse);
	}
	.passes__day,
	.passes__month {
		font-family: var(--so-text-h3-family);
		font-size: min(14cqi, var(--so-text-h3-size));
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		overflow-wrap: anywhere;
	}
	.passes__date {
		font-family: var(--so-text-display-family);
		font-size: min(56cqi, 2.9 * var(--so-text-display-size));
		line-height: 0.95;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.passes__date:where(.passes__date--long) {
		font-size: min(27cqi, 1.3 * var(--so-text-display-size));
	}
	.passes__time {
		margin-block-start: var(--so-space-xs);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
		hyphens: auto;
	}
	/* The line to write a name on. */
	.passes__name {
		margin-block-start: var(--so-space-xl);
		padding-block-start: var(--so-space-xs);
		border-block-start: 2px solid currentColor;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	@media (max-width: 767.98px) {
		/* A rail of their own, across the page: the lanyards stop at it, clear of the words above. */
		.passes__side {
			margin-block-start: var(--so-space-lg);
			margin-inline: calc(-1 * var(--so-container-gutter));
			padding-inline: var(--so-container-gutter);
			border-block-start: var(--so-space-xs) solid color-mix(in srgb, var(--so-color-inverse) 62%, black);
			clip-path: inset(0 0 -100vh);
		}
	}
	@media (min-width: 768px) {
		.passes {
			padding-block-start: 0;
		}
		.passes__inner {
			flex-direction: row;
			gap: var(--so-space-xl);
		}
		.passes__copy {
			flex: var(--passes-copy-share) 1 0;
			align-self: center;
			gap: var(--so-space-md);
			padding-block: var(--so-space-xl);
		}
		.passes__side {
			flex: calc(12 - var(--passes-copy-share)) 1 0;
		}
		.passes__list {
			gap: var(--so-space-lg);
		}
		.passes__lanyard {
			width: 11rem;
		}
		.passes__card {
			padding-inline: min(11cqi, var(--so-space-lg));
			padding-block-end: var(--so-space-lg);
		}
		.passes__name {
			margin-block-start: clamp(var(--so-space-xl), 24cqi, var(--so-space-3xl));
		}
	}
	@media (min-width: 1024px) {
		.passes__heading {
			font-size: min(14cqi, 1.25 * var(--so-text-display-size));
		}
	}
	/* A narrow rail cannot carry three passes abreast. Stack the dates under one clip. */
	@container passes-side (max-width: 28rem) {
		.passes__list--three {
			flex-direction: column;
		}
		:where(.passes__list--three) .passes__pass {
			flex: none;
			rotate: none;
			margin-block-start: 0;
		}
		:where(.passes__list--three .passes__pass:not(:first-child)) :is(.passes__lanyard, .passes__slot) {
			display: none;
		}
		:where(.passes__list--three) .passes__card {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			padding: var(--so-space-md);
		}
		:where(.passes__list--three .passes__pass:first-child) .passes__card {
			padding-block-start: var(--so-space-xl);
		}
		:where(.passes__list--three) .passes__card:where(:has(.passes__date)) {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			column-gap: var(--so-space-md);
		}
		:where(.passes__list--three) .passes__date {
			grid-area: 1 / 1 / span 3;
			font-size: min(23cqi, 1.6 * var(--so-text-display-size));
		}
		:where(.passes__list--three) .passes__date:where(.passes__date--long) {
			font-size: min(11cqi, var(--so-text-display-size));
		}
		:where(.passes__list--three) .passes__name {
			grid-column: 1 / -1;
			margin-block-start: var(--so-space-md);
		}
	}
	@media (forced-colors: active) {
		.passes__card {
			border: 1px solid CanvasText;
		}
	}
</style>
