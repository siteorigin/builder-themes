<script>
	/** The service desk sign. A written number needs its own dialling link before it becomes a call target. */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoIcon from '../runtime/Icon.svelte';

	let {
		eyebrow = '',
		heading = 'Need a repair visit?',
		headingLevel = 'h2',
		lead = 'Tell us where the job is and what has happened. We’ll check the next available time and the call-out fee with you.',
		phone = '',
		phoneLink = null,
		hours = '',
		area = '',
		note = '',
		showHandset = true,
		handsetAccent = 'var(--so-color-accent)',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'sign',
		so_editing,
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const action = $derived(has(actionLabel) && (has(actionLink?.href) || so_editing));
	const intro = $derived(has(heading) || has(eyebrow) || has(lead));
	const line = $derived(has(phone) || has(hours) || has(area) || has(note) || action);

	// Keep each range in time order in right-to-left text, including times in Arabic digits.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet times(copy)}
	{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}
{/snippet}

{#if intro || line || so_editing}
<section
	class={['callout', 'so-section', `callout--tone-${variant_tone}`, `callout--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['callout__inner', intro && line && 'callout__inner--split', so_o?.container]}>
		{#if intro}
			<div class={['callout__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['callout__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['callout__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['callout__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if line}
			<div class={['callout__line', so_o?.line]}>
				{#if has(phone)}
					{#if showHandset}
						<div class="callout__wire" aria-hidden="true">
							<svg class="callout__receiver" viewBox="0 0 280 78" style:--callout-stripe={handsetAccent} focusable="false">
								<!-- The two cups, a carrying handle and the stretch of coiled cord where it leaves the phone. -->
								<path class="callout__cable" d="M148 55h20c5 0 10 5 10 10s-6 6-6 0c0-7 4-18 12-18s7 22 1 22 2-22 10-22 7 22 1 22 2-22 10-22 7 22 1 22 2-22 10-22 7 22 1 22 2-22 10-22 7 22 1 22 2-22 10-22 7 22 1 22 2-22 10-22c7 0 6 8 16 8h14" />
								<path fill="currentColor" d="M8 26C11 13 44 5 82 5s71 8 74 21l3 16a4 4 0 0 1-4 5l-33 6a5 5 0 0 1-6-4l-3-13c-2-8-60-8-62 0l-3 13a5 5 0 0 1-6 4L9 47a4 4 0 0 1-4-5zM6 50l40 8-1 6a5 5 0 0 1-6 4L7 62a5 5 0 0 1-4-6zm112 8 40-8 3 6a5 5 0 0 1-4 6l-32 6a5 5 0 0 1-6-4z" />
								<path class="callout__stripe" d="m11 34 34 7-1 6-34-7zm108 7 34-7 1 6-34 7z" />
							</svg>
						</div>
					{/if}
					<SoLink link={phoneLink} appearance="plain" class={['callout__phone', so_o?.phone]} data-so-text={so_text?.('phone')}>
						<bdi dir="ltr">{phone}</bdi>
					</SoLink>
				{/if}
				{#if has(hours)}
					<p class={['callout__fact', so_o?.hours]}>
						<span class="callout__icon" aria-hidden="true"><SoIcon name="clock" /></span>
						<span data-so-text={so_text?.('hours')}>{@render times(hours)}</span>
					</p>
				{/if}
				{#if has(area)}
					<p class={['callout__fact', so_o?.area]}>
						<span class="callout__icon" aria-hidden="true"><SoIcon name="map-pin" /></span>
						<span data-so-text={so_text?.('area')}>{area}</span>
					</p>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['callout__note', so_o?.note]}>{@render times(note)}</p>{/if}
				{#if action}
					<SoLink link={actionLink} appearance="text" class={['callout__action', so_o?.action]} data-so-text={so_text?.('actionLabel')}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.callout--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.callout--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.callout--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.callout) {
		--callout-rule: var(--so-color-border);
		--callout-quiet: var(--so-color-muted);
	}
	.callout {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.callout--tone-inverse) {
		--callout-rule: color-mix(in srgb, currentColor 26%, transparent);
		--callout-quiet: color-mix(in srgb, currentColor 80%, transparent);
	}
	.callout__inner {
		--callout-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.callout__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.callout__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.callout__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.callout__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	/* As a page's title the heading takes the page title's size. */
	.callout__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.callout__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--callout-quiet); text-wrap: pretty; }
	:where(.callout--tone-brand) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
		--callout-quiet: color-mix(in srgb, currentColor 90%, transparent);
		--callout-rule: color-mix(in srgb, currentColor 34%, transparent);
		--so-surface-ink: var(--so-color-on-brand);
		--so-surface-ink-text: var(--so-color-brand-strong);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-brand) 88%, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-brand-mark, currentColor);
	}
	.callout__line {
		--callout-number: 100;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		min-width: 0;
		container-type: inline-size;
	}
	.callout__wire { display: flex; align-items: start; color: var(--so-surface-ink, var(--so-color-brand)); }
	.callout__wire::after { content: ''; flex: 1 1 auto; margin-block-start: min(11cqi, 2.75rem); border-block-start: 2px solid currentColor; }
	.callout__receiver { width: min(56cqi, 14rem); height: auto; }
	.callout__receiver:where(:dir(rtl)) { transform: scaleX(-1); }
	.callout__stripe { fill: var(--callout-stripe, var(--so-color-accent)); }
	.callout__cable { fill: none; stroke: currentColor; stroke-width: 3; }
	:where(.callout__line) :global(.callout__phone) {
		display: inline-grid;
		align-items: center;
		justify-self: start;
		max-width: 100%;
		min-height: 44px;
		font-family: var(--so-text-h1-family);
		font-weight: var(--so-text-h1-weight);
		font-size: calc(clamp(calc(var(--so-text-h3-size) * 1.25), 12cqi, var(--so-text-h1-size) * 1.3) * var(--callout-number) / 100);
		font-stretch: var(--so-container-display-lettering, normal);
		line-height: 1.08;
		letter-spacing: var(--so-text-h1-tracking);
		text-decoration: none;
		text-wrap: balance;
		color: inherit;
	}
	:where(.callout__line) :global(a.callout__phone) { color: var(--so-surface-ink, var(--so-color-brand)); }
	@media (hover: hover) {
		:where(.callout__line) :global(a.callout__phone:where(:hover)) { text-decoration: underline; text-underline-offset: 0.12em; text-decoration-thickness: 0.06em; }
	}
	.callout__fact {
		display: grid;
		grid-template-columns: 1.2em minmax(0, 1fr);
		gap: var(--so-space-xs);
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid var(--callout-rule);
	}
	.callout__icon {
		display: grid;
		place-items: center;
		width: 1.2em;
		height: 1lh;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	:where(.callout__icon) :global(svg) { width: 1em; height: 1em; }
	.callout__note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		max-width: 46em;
		color: var(--callout-quiet);
	}
	:where(.callout__line) :global(.callout__action) { justify-self: start; }
	.callout:where(.callout--layout-line) { padding-block: var(--so-space-lg); }
	:where(.callout--layout-line) .callout__inner { gap: var(--so-space-md); }
	:where(.callout--layout-line) :global(.callout__phone) { font-size: calc(clamp(var(--so-text-h3-size), 9cqi, var(--so-text-h2-size)) * var(--callout-number) / 100); }
	:where(.callout--layout-line) .callout__heading { font-size: var(--so-text-h3-size); }
	@container (min-width: 48rem) {
		.callout__inner--split { flex-direction: row; align-items: center; column-gap: var(--so-space-xl); }
		:where(.callout__inner--split) .callout__intro { flex: var(--callout-split) 1 0; max-width: none; }
		:where(.callout__inner--split) .callout__line { flex: calc(12 - var(--callout-split)) 1 0; }
	}
	@media (forced-colors: active) {
		.callout__eyebrow::before { background: Highlight; }
		.callout__receiver { color: CanvasText; }
	}
</style>
