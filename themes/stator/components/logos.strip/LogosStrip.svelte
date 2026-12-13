<script>
	/**
	 * Logo strip: a mono heading in a rail at the start and the names or marks beside it, in one hairline-bounded row
	 * in a single muted ink. A logo without an image shows its name as a plain wordmark. As a ticker, the row moves
	 * only once scripts run, the visitor has not asked for less motion and the marks overflow the strip; it holds
	 * still in the editor's Edit mode, pauses on hover and from its own button (WCAG 2.2.2), and is the wrapping row
	 * everywhere else (no scripts, reduced motion, print). The copy that closes the loop is hidden from assistive
	 * technology and inert.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import { visitorText } from '../runtime/visitor-text.js';

	let {
		heading = 'Works with (sample names)',
		logos,
		speed = 'standard',
		direction = 'start',
		variant_tone = 'default',
		variant_layout = 'wrap',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const text = visitorText();
	const visible = (item) => so_editing || has(item.name) || has(item.logo);
	const hasLogos = $derived((logos ?? []).some(visible));
	const ticker = $derived(variant_layout === 'ticker');

	let viewport = $state();
	let row = $state();
	let motion = $state(false);
	let overflows = $state(false);
	let paused = $state(false);
	let seconds = $state(40);

	// How far the marks run, laid end to end: measured from the marks themselves, so it holds whether the row wraps or not.
	function measure() {
		if (!viewport || !row) return;
		const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
		const span = [...row.children].reduce((sum, item) => sum + (item.firstElementChild ?? item).getBoundingClientRect().width + gap, 0);
		// The pause button shares the stage once the ticker starts. Compare against the space the row would
		// have without that button or the gap before the closing copy.
		overflows = span - gap > viewport.parentElement.clientWidth + 1;
		// A steady pace whatever the length of the row: pixels a second, from the speed chosen.
		seconds = Math.max(12, span / (speed === 'slow' ? 24 : 40));
	}
	$effect(() => {
		// No marks, no viewport to watch (the owner removed every item).
		if (!ticker || !viewport || !row || so_editing) return;
		const preference = window.matchMedia('screen and (prefers-reduced-motion: no-preference)');
		const update = () => { motion = preference.matches; };
		update();
		preference.addEventListener('change', update);
		measure();
		const watch = new ResizeObserver(measure);
		watch.observe(viewport);
		watch.observe(row);
		return () => {
			preference.removeEventListener('change', update);
			watch.disconnect();
		};
	});
	// The items or the speed changed: measure again.
	$effect(() => {
		logos;
		speed;
		if (ticker && motion) queueMicrotask(measure);
	});

	const running = $derived(ticker && motion && overflows && !so_editing);
</script>

<!-- With no marks, a published page leaves the strip out (a heading over empty rules says nothing); in Edit it stays,
     to be filled. -->
{#if hasLogos || so_editing}
<section
	class={[
		'logos',
		'so-section',
		`logos--tone-${variant_tone}`,
		`logos--layout-${variant_layout}`,
		ticker && `logos--speed-${speed}`,
		ticker && `logos--direction-${direction}`,
		running && 'logos--running',
		running && paused && 'logos--paused',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['logos__inner', so_o?.container]}>
		{#if has(heading)}
			<div class={['logos__heading-rail', so_o?.headingRail]}>
				<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>
			</div>
		{/if}
		{#if hasLogos}
			<div class={['logos__stage', so_o?.logoStage]}>
				<div class="logos__viewport" bind:this={viewport}>
					<div class="logos__track" style={running ? `--logos-seconds: ${seconds}s` : undefined}>
						<ul class={['logos__row', so_o?.row]} bind:this={row}>
							{#each logos as logo (logo.id)}
								{#if visible(logo)}
									<li class="logos__item">
										{#if has(logo.logo)}
											<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 10rem" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
										{:else}
											<span data-so-text={so_text?.('logos.name', logo.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
										{/if}
									</li>
								{/if}
							{/each}
						</ul>
						{#if running}
							<ul class={['logos__row', 'logos__row--copy', so_o?.row]} aria-hidden="true" inert>
								{#each logos as logo (logo.id)}
									{#if visible(logo)}
										<li class="logos__item">
											{#if has(logo.logo)}
												<SoImage image={logo.logo} sizes="auto, 10rem" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
											{:else}
												<span class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
											{/if}
										</li>
									{/if}
								{/each}
							</ul>
						{/if}
					</div>
				</div>
				{#if running}
					<!-- The name says what a press does (Pause, then Play); no pressed state on top of it, which would announce both. -->
					<button type="button" class="logos__pause" aria-label={paused ? text().tickerPlay : text().tickerPause} onclick={() => (paused = !paused)}>
						<svg class="logos__pause-icon" viewBox="0 0 16 16" aria-hidden="true">
							{#if paused}
								<path d="M5 3.5v9l7-4.5z" fill="currentColor" />
							{:else}
								<path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" fill="currentColor" />
							{/if}
						</svg>
					</button>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.logos--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.logos--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.logos--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	/* Ink and rule per ground, at no weight so each tone below can set its own. */
	:where(.logos) {
		--logos-ink: var(--so-color-muted);
		--logos-line: var(--so-color-border);
	}
	.logos {
		align-content: center;
		/* A compact band: the strip is evidence between sections, not a section of its own. */
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
	}
	:where(.logos--tone-inverse) {
		--logos-ink: color-mix(in srgb, var(--so-color-on-inverse) 72%, transparent);
		--logos-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
	}

	/* The strip: ruled above and below, its heading in a rail at the start, the marks beside it. */
	.logos__inner {
		--logos-split: 3;
		display: grid;
		row-gap: var(--so-space-md);
		align-items: center;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block: var(--so-space-lg);
		border-block: 1px solid var(--logos-line);
	}
	.logos__heading {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--logos-ink);
	}
	.logos__stage {
		display: flex;
		align-items: center;
		gap: var(--so-space-md);
		min-width: 0;
	}
	.logos__viewport {
		flex: 1 1 auto;
		min-width: 0;
		overflow: hidden;
	}
	.logos__track {
		display: flex;
		width: 100%;
	}
	/* Marks fall on shared columns, so a second row lines up under the first. */
	.logos__row {
		flex: 1 1 auto;
		min-width: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(8.5rem, 100%), 1fr));
		align-items: center;
		gap: var(--so-space-md) var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.logos__item {
		display: flex;
		align-items: center;
		min-height: var(--so-space-xl);
		margin: 0;
		padding: 0;
	}
	/* Marks share one ink: a name in the label weight, a picture dropped to the same quiet tone. */
	.logos__wordmark {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: var(--logos-ink);
	}
	:where(.logos__item) :global(.logos__image) {
		width: auto;
		max-width: min(10rem, 100%);
		height: var(--so-space-lg);
		object-fit: contain;
		filter: grayscale(1);
		opacity: 0.8;
	}

	.logos__stage:where(:only-child) {
		grid-column: 1 / -1;
	}

	/* A wide strip: heading rail at the start, the marks filling the rest. */
	@media (min-width: 1024px) {
		.logos__inner {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--logos-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
	}

	/* The ticker: only where motion is welcome. Everywhere else the row above simply wraps. */
	.logos__pause {
		display: none;
	}
	@media screen and (prefers-reduced-motion: no-preference) {
		:where(.logos--running) .logos__viewport {
			mask-image: linear-gradient(to right, transparent, var(--so-color-text) var(--so-space-lg), var(--so-color-text) calc(100% - var(--so-space-lg)), transparent);
		}
		:where(.logos--running) .logos__track {
			width: max-content;
			/* design-lint-allow linear-motion: a ticker is the one movement DESIGN §3.6 lets drift at a constant pace */
			animation: logos-drift var(--logos-seconds, 40s) linear infinite;
		}
		:where(.logos--running:dir(rtl)) .logos__track {
			animation-name: logos-drift-rtl;
		}
		:where(.logos--running.logos--direction-end) .logos__track {
			animation-direction: reverse;
		}
		:where(.logos--running) .logos__row {
			display: flex;
			flex: none;
			min-width: auto;
			padding-inline-end: var(--so-space-xl);
		}
		:where(.logos--running) .logos__item {
			flex: none;
		}
		:where(.logos--running) .logos__wordmark {
			white-space: nowrap;
		}
		:where(.logos--paused) .logos__track {
			animation-play-state: paused;
		}
		:where(.logos--running) .logos__pause {
			display: inline-flex;
		}
	}
	@media screen and (prefers-reduced-motion: no-preference) and (hover: hover) {
		:where(.logos--running .logos__viewport:hover) .logos__track {
			animation-play-state: paused;
		}
	}
	/* One loop is a row and its closing copy: the track slides by half its length toward the start edge. */
	@keyframes logos-drift {
		to {
			transform: translateX(-50%);
		}
	}
	@keyframes logos-drift-rtl {
		to {
			transform: translateX(50%);
		}
	}

	.logos__pause {
		flex: none;
		align-items: center;
		justify-content: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 1px solid var(--logos-ink); /* a control's edge, at least 3:1 on its ground (the marks' rules are dividers) */
		border-radius: var(--so-radius-button);
		background: transparent;
		color: var(--logos-ink);
		cursor: pointer;
	}
	.logos__pause-icon {
		width: 1rem;
		height: 1rem;
	}
	@media (hover: hover) {
		.logos__pause:where(:hover) {
			background: color-mix(in srgb, var(--logos-ink) 10%, transparent);
		}
	}
	.logos__pause:where(:focus-visible) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 2px;
	}
</style>
