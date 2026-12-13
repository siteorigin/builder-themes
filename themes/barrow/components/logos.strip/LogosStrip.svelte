<script>
	/**
	 * Material names, makers or stockists. A linked row stays still so its links never move out of reach.
	 *
	 * The Ticker layout moves the row past slowly, looping without a seam, but only once the page's scripts run and the
	 * logos are wider than the strip; until then, for a visitor who asks for reduced motion, in print and in the editor's
	 * Edit mode it is the wrapping row. While it moves, a button under it pauses and plays it (WCAG 2.2.2), and pointing
	 * at it or moving focus into the section holds it still. The second copy of the row that closes the loop is a picture
	 * of the first: hidden from assistive technology, out of the tab order, and without the editor's text markers.
	 * The editor's preview says when it shows the page in Edit (so_editing); the published site is given nothing.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'In the collection',
		logos = [],
		speed = 'standard',
		direction = 'start',
		variant_tone = 'default',
		variant_layout = 'wrap',
		variant_finish = 'grey',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const words = visitorText();
	const textLang = visitorTextLang();

	/** How far the row travels each second, by Ticker speed: slow enough to read every name as it passes. */
	const PACE = { slow: 24, standard: 40 };
	/** The motion the ticker may make: on a screen, for a visitor who has not asked for reduced motion. */
	const MOTION = 'screen and (prefers-reduced-motion: no-preference)';

	const usable = (logo) => has(logo?.name) || has(logo?.logo);
	const linked = (logo) => has(logo.link) && (has(logo.name) || has(logo.caption) || (!logo.logo?.decorative && has(logo.logo?.alt)));
	const marks = $derived(Array.isArray(logos) ? logos.filter(usable) : []);
	const ticker = $derived(variant_layout === 'ticker' && marks.length > 1 && !marks.some(linked));
	/** The page runs, the browser can measure the row, and the visitor's screen and settings allow the ticker to move. */
	let motion = $state(false);
	/** Not in the editor's Edit mode, where the row holds still to be selected and typed into. */
	const live = $derived(motion && !so_editing);
	/** The strip, and the one row of logos laid out at its own width while the ticker is live. */
	let viewport = $state();
	let row = $state();
	/** The row's width with no seam after it, in pixels, while it is wider than the strip; 0 while it fits. */
	let span = $state(0);
	/** The space between the row and its copy: the same gap the row leaves between its logos, so the join never shows. */
	let seam = $state(0);
	/**
	 * The visitor's own choice with the button: 'pause', which holds until they play it again, however often the strip
	 * stops and starts meanwhile; 'play', moving even while focus stays in the section, until focus leaves it; or none.
	 */
	let choice = $state('');

	const moving = $derived(ticker && live && span > 0);
	/** One row and its seam, the distance the track travels before it starts again, at the chosen pace. */
	const duration = $derived(`${((span + seam) / (PACE[speed] ?? PACE.standard)).toFixed(2)}s`);

	onMount(() => {
		const media = window.matchMedia?.(MOTION);
		// Without a way to measure the row, the ticker never takes the strip from its wrapping row.
		if (!media || typeof ResizeObserver !== 'function') return;
		motion = media.matches;
		const change = (e) => (motion = e.matches);
		media.addEventListener('change', change);
		return () => media.removeEventListener('change', change);
	});

	// While the ticker is live, the row is one line as wide as its logos: it moves only while that is wider than the
	// strip. Both are watched, so a resized window, a logo that loads late, a font that arrives or an edited list each
	// decide again.
	$effect(() => {
		const strip = viewport;
		const line = row;
		if (!ticker || !live || !strip || !line) {
			span = 0;
			return;
		}
		// Layout sizes, to the fraction of a pixel, which a scaled or entering section leaves as they are.
		const measure = () => {
			const style = getComputedStyle(line);
			const scale = strip.offsetWidth ? strip.getBoundingClientRect().width / strip.offsetWidth : 1;
			const width = line.getBoundingClientRect().width / (scale || 1) - (parseFloat(style.paddingInlineEnd) || 0);
			// The gap between two logos as laid out, whichever way the row runs and however its gap is written.
			const [a, b] = [...line.children].map((item) => item.getBoundingClientRect());
			seam = a && b ? Math.max(b.left - a.right, a.left - b.right, 0) / (scale || 1) : parseFloat(style.columnGap) || 0;
			span = width > strip.clientWidth + 0.5 ? width : 0;
		};
		const observer = new ResizeObserver(measure);
		observer.observe(strip);
		observer.observe(line);
		measure();
		return () => observer.disconnect();
	});

	/**
	 * A Play lets the strip move while focus stays on the button, the section's one stop for the keyboard: focus that
	 * leaves it ends that, and so does focus that arrives at it later, however the last visit ended.
	 */
	function settle() {
		if (choice === 'play') choice = '';
	}
</script>

<section
	class={[
		'logos',
		'so-section',
		`logos--tone-${variant_tone}`,
		`logos--layout-${variant_layout}`,
		`logos--finish-${variant_finish}`,
		!marks.length && 'logos--empty',
		ticker && live && 'logos--live',
		moving && 'logos--moving',
		moving && direction === 'end' && 'logos--toward-end',
		moving && choice === 'pause' && 'logos--paused',
		moving && choice === 'play' && 'logos--playing',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	style:--logos-duration={moving ? duration : undefined}
	style:--logos-seam={moving ? `${seam}px` : undefined}
>
	<div class={['logos__inner', so_o?.container]}>
		{#if has(heading)}<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>{/if}
		{#if marks.length}
			<div class="logos__viewport" bind:this={viewport}>
				<div class="logos__track">
					<ul class={['logos__row', so_o?.row]} bind:this={row}>
						{#each logos as logo (logo.id)}
							{#if usable(logo)}
								<li class="logos__item">
									<SoLink link={linked(logo) ? logo.link : null} card="div" class="logos__target">
										<div class={['logos__mark', so_o?.item, so_oi?.[logo.id]?.item]}>
											{#if has(logo.logo)}
												<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 180px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
											{:else}
												<span data-so-text={so_text?.('logos.name', logo.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
											{/if}
											{#if has(logo.caption)}
												<span data-so-text={so_text?.('logos.caption', logo.id)} class={['logos__caption', so_o?.caption, so_oi?.[logo.id]?.caption]}>{logo.caption}</span>
											{/if}
										</div>
									</SoLink>
								</li>
							{/if}
						{/each}
					</ul>
					{#if moving}
						<ul class={['logos__row', 'logos__copy', so_o?.row]} aria-hidden="true" inert>
							{#each logos as logo (logo.id)}
								{#if usable(logo)}
									<li class="logos__item">
										<div class="logos__target">
											<div class={['logos__mark', so_o?.item, so_oi?.[logo.id]?.item]}>
												{#if has(logo.logo)}
													<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 180px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
												{:else}
													<span class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
												{/if}
												{#if has(logo.caption)}
													<span class={['logos__caption', so_o?.caption, so_oi?.[logo.id]?.caption]}>{logo.caption}</span>
												{/if}
											</div>
										</div>
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
				</div>
			</div>
			{#if moving}
				<button type="button" class="logos__toggle" onclick={() => (choice = choice === 'pause' ? 'play' : 'pause')} onfocusin={settle} onfocusout={settle}>
					{#if choice === 'pause'}
						<svg class="logos__glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
						<span lang={textLang('tickerPlay')}>{words().tickerPlay}</span>
					{:else}
						<svg class="logos__glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>
						<span lang={textLang('tickerPause')}>{words().tickerPause}</span>
					{/if}
				</button>
			{/if}
		{/if}
	</div>
</section>

<style>
	.logos {
		overflow-wrap: anywhere;
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.logos:where(.logos--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.logos:where(.logos--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.logos__inner {
		container: stockists / inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.logos__heading {
		max-width: 36em;
		margin-inline: auto;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-align: center;
		color: var(--so-color-muted);
	}
	:where(.logos--tone-inverse) .logos__heading {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}

	/* Two to a row on a phone, three on a tablet, then one centred row that wraps. A logo asks for a little over a
	   quarter or a third of the row and grows to its half or third, so a column gap narrows the logos in a row rather
	   than pushing the last one out of it. */
	.logos__row {
		--mark-scale: 100;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-lg) 0;
	}
	.logos__item {
		display: flex;
		align-items: center;
		justify-content: center;
		flex: 1 1 34%;
		max-width: 50%;
		min-width: 0;
		min-height: 44px;
		padding-inline: var(--so-space-xs);
	}

	:where(.logos__item) :global(.logos__target) {
		display: block;
		max-width: 100%;
		min-width: 0;
	}
	.logos__mark {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		align-items: center;
		justify-content: center;
		min-width: 0;
		max-width: 100%;
		min-height: 44px;
		text-align: center;
	}
	:where(.logos__item) :global(a.logos__target) {
		min-width: 44px;
	}
	:global(:where(a.logos__target)) .logos__caption,
	:global(:where(a.logos__target)) .logos__wordmark:where(:only-child) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 60%, transparent);
	}
	@media (hover: hover) {
		:global(:where(a.logos__target:hover)) .logos__caption,
		:global(:where(a.logos__target:hover)) .logos__wordmark:where(:only-child) {
			text-decoration-color: currentColor;
			text-decoration-thickness: 2px;
		}
	}
	:where(.logos__item) :global(.logos__image) {
		height: calc(2rem * var(--mark-scale) / 100);
		width: auto;
		max-width: min(100%, 8rem);
		object-fit: contain;
	}
	:where(.logos--finish-grey .logos__item) :global(.logos__image) {
		filter: grayscale(1);
	}
	:where(.logos--finish-ink .logos__item) :global(.logos__image) {
		filter: brightness(0);
	}
	:where(.logos--finish-ink.logos--tone-inverse .logos__item) :global(.logos__image) {
		filter: brightness(0) invert(1);
	}
	.logos__caption {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}
	:where(.logos--tone-inverse) .logos__caption {
		color: var(--so-color-on-inverse);
		opacity: 0.84;
	}
	.logos__wordmark {
		font-family: var(--so-text-h3-family);
		font-size: calc(var(--so-text-h3-size) * 1.1);
		line-height: 1.2;
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-align: center;
		color: inherit;
	}

	/* The ticker's copy and its button exist only while it moves, and never on paper or for reduced motion. */
	.logos__copy,
	.logos__toggle {
		display: none;
	}

	@container stockists (36rem <= width < 58rem) {
		.logos__row {
			max-width: 640px;
			margin-inline: auto;
		}
		.logos__item {
			flex-basis: 26%;
			max-width: 33.333%;
		}
		:where(.logos__item) :global(.logos__image) {
			height: calc(2.25rem * var(--mark-scale) / 100);
			max-width: min(100%, 10rem);
		}
	}

	@container stockists (min-width: 58rem) {
		.logos__inner {
			gap: var(--so-space-xl);
		}
		.logos__row {
			max-width: 1000px;
			margin-inline: auto;
			gap: var(--so-space-xl) var(--so-space-2xl);
		}
		.logos__item {
			flex: 0 1 auto;
			max-width: none;
			padding-inline: 0;
		}
		:where(.logos__item) :global(.logos__image) {
			height: calc(2.5rem * var(--mark-scale) / 100);
			max-width: min(100%, 12rem);
		}
		.logos__wordmark {
			font-size: calc(var(--so-text-h3-size) * 1.25);
		}
	}

	/* Each linked mark is one stationary target. Long words wrap within the cell. */
	:where(.logos--layout-index) .logos__row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
		gap: 0 var(--so-space-lg);
		align-items: stretch;
	}
	@container stockists (min-width: 34rem) {
		:where(.logos--layout-index) .logos__row {
			grid-template-columns: repeat(auto-fit, minmax(max(10rem, 28%), 1fr));
		}
		:where(.logos--layout-index) .logos__row:where(:has(> :is(:nth-child(4), :nth-child(8), :nth-child(12)):last-child)) {
			grid-template-columns: repeat(auto-fit, minmax(max(9rem, 21%), 1fr));
		}
	}
	:where(.logos--layout-index) .logos__item {
		max-width: none;
		padding-block: var(--so-space-md);
		border-block-start: 1px solid color-mix(in srgb, currentColor 27%, transparent);
	}
	:where(.logos--layout-index) .logos__mark {
		width: 100%;
		height: 100%;
	}
	:global(:where(html:not([data-so-editing]))) .logos:where(.logos--empty) {
		display: none;
	}
	@container stockists (width < 18rem) {
		.logos__item {
			flex-basis: 100%;
			max-width: 100%;
		}
	}

	/*
	 * The ticker, once the page runs (logos--live) on a screen for a visitor who has not asked for reduced motion, and
	 * never in the editor's Edit mode, where the row holds still to be selected and typed into. The row is one line as
	 * wide as its logos, centred while it fits. Wider than the strip (logos--moving), it and its copy, each with the
	 * same seam after it, travel one row's width and start again where they began, so the loop never shows a join.
	 */
	@media screen and (prefers-reduced-motion: no-preference) {
		:where(.logos--live) .logos__viewport {
			display: flex;
			justify-content: center;
			overflow: hidden;
		}
		:where(.logos--live) .logos__track {
			display: flex;
			flex: none;
		}
		:where(.logos--live) .logos__row {
			flex: none;
			flex-wrap: nowrap;
			width: max-content;
			max-width: none;
			margin-inline: 0;
			column-gap: var(--so-space-2xl);
		}
		:where(.logos--live) .logos__item {
			flex: 0 1 auto;
			max-width: min(27em, 90cqi);
			padding-inline: 0;
		}
		:where(.logos--moving) .logos__viewport {
			justify-content: flex-start;
			mask-image: linear-gradient(to right, transparent, black var(--so-space-xl), black calc(100% - var(--so-space-xl)), transparent);
		}
		:where(.logos--moving) .logos__row {
			padding-inline-end: var(--logos-seam, var(--so-space-2xl));
		}
		:where(.logos--moving) .logos__copy {
			display: flex;
		}
		:where(.logos--moving) .logos__track {
			/* Constant speed keeps the join between identical rows invisible. */
			animation: logos-ticker var(--logos-duration, 40s) linear infinite;
		}
		:where(.logos--moving.logos--toward-end) .logos__track {
			animation-direction: reverse;
		}
		/* Held still while the visitor paused it, points at it, or has moved focus into the section without playing it. */
		:where(.logos--paused, .logos--moving:focus-within:not(.logos--playing)) .logos__track {
			animation-play-state: paused;
		}
		:where(.logos--moving) .logos__toggle {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			gap: var(--so-space-xs);
			align-self: center;
			min-height: 44px;
			padding-block: 0;
			padding-inline: var(--so-space-md);
			border: 1px solid currentColor;
			border-radius: var(--so-radius-button);
			background: transparent;
			font-family: var(--so-text-small-family);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
			font-weight: var(--so-text-small-weight);
			letter-spacing: var(--so-text-small-tracking);
			color: var(--so-color-muted);
			cursor: pointer;
		}
		:where(.logos--tone-inverse) .logos__toggle {
			color: var(--so-color-on-inverse);
		}
		.logos__glyph {
			flex: none;
			width: 16px;
			height: 16px;
		}
	}

	@media screen and (prefers-reduced-motion: no-preference) and (hover: hover) {
		:where(.logos--moving .logos__viewport:hover) .logos__track {
			animation-play-state: paused;
		}
		.logos__toggle:where(:hover) {
			color: var(--so-color-text);
		}
		:where(.logos--tone-inverse) .logos__toggle:where(:hover) {
			color: var(--so-color-on-inverse);
		}
	}

	/* One row's width, which is half the track: toward the start is leftward, or rightward on a right-to-left page. */
	@keyframes logos-ticker {
		to {
			transform: translateX(var(--logos-shift, -50%));
		}
	}
	.logos__track:where(:dir(rtl)) {
		--logos-shift: 50%;
	}
</style>
