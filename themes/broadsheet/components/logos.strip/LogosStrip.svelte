<script>
	/**
	 * Broadsheet's "Stocked at" section: a label in small capitals over the stockists, centred on the page from tablet
	 * and at the start edge on a phone (REVIEW.md D39). Logos stand in one row that wraps, each keeping its proportions
	 * at one height, in the ground's ink. A name without a logo is set upright in the reading face, and names with no
	 * logos among them are a list, one name a line, so each reads as one place (REVIEW.md D14): up to six in one centred
	 * column, more in columns (two from tablet, three from desktop) that start on their own edges and stand together
	 * under the label. No rules and no boxes: space parts the marks.
	 *
	 * Names alone stay a list under every layout. Linked marks stay still so every link can be seen and focused.
	 *
	 * The Ticker layout is the one movement the theme allows, and only because the author chose it: the row moves past
	 * slowly, looping without a seam, once the page's scripts run and the marks are wider than the line; until then, for
	 * a visitor who asks for reduced motion, in print and in the editor's Edit mode (so_editing) it is the wrapping row.
	 * While it moves, a button after it pauses and plays it (WCAG 2.2.2), and pointing at it or moving focus into the
	 * section holds it still. The second copy of the row that closes the loop is hidden from assistive technology, out
	 * of the tab order and without the editor's text markers.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Stocked at',
		logos,
		speed = 'standard',
		direction = 'start',
		variant_tone = 'default',
		variant_layout = 'wrap',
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

	const filled = (entry) => has(entry.name) || has(entry.logo);
	const destination = (entry) => has(entry.name) || (!entry.logo?.decorative && has(entry.logo?.alt)) ? entry.link : undefined;
	const entries = $derived(logos?.filter(filled) ?? []);

	/** Every entry a name without a logo: a list of names, whatever the layout (REVIEW.md D14). */
	const named = $derived(has(logos) && logos.every((logo) => !has(logo.logo)));
	/** More names than one short column holds: the list runs in columns (REVIEW.md D39). */
	const columns = $derived(named && logos.length > 6);
	/** The Ticker, for a row with a logo in it: a list of names never runs past as a line. */
	const ticker = $derived(variant_layout === 'ticker' && !named && entries.length > 1 && !entries.some((entry) => has(destination(entry))));
	/** The page runs, the browser can measure the row, and the visitor's screen and settings allow the ticker to move. */
	let motion = $state(false);
	/** Not in the editor's Edit mode, where the row holds still to be selected and typed into. */
	const live = $derived(motion && !so_editing);
	/** The line the marks run in, and the one row of marks laid out at its own width while the ticker is live. */
	let viewport = $state();
	let row = $state();
	/** The row's width with no seam after it, in pixels, while it is wider than the line; 0 while it fits. */
	let span = $state(0);
	/** The space between the row and its copy: the same gap the row leaves between its marks, so the join never shows. */
	let seam = $state(0);
	/**
	 * The visitor's own choice with the button: 'pause', which holds until they play it again; 'play', moving even while
	 * focus stays in the section, until focus leaves it; or none.
	 */
	let choice = $state('');

	const moving = $derived(ticker && live && span > 0);
	/** One row and its seam, the distance the track travels before it starts again, at the chosen pace. */
	const duration = $derived(`${((span + seam) / (PACE[speed] ?? PACE.standard)).toFixed(2)}s`);

	onMount(() => {
		const media = window.matchMedia?.(MOTION);
		// Without a way to measure the row, the ticker never takes the line from its wrapping row.
		if (!media || typeof ResizeObserver !== 'function') return;
		motion = media.matches;
		const change = (e) => (motion = e.matches);
		media.addEventListener('change', change);
		return () => media.removeEventListener('change', change);
	});

	// While the ticker is live, the row is one line as wide as its marks: it moves only while that is wider than the
	// line it runs in. Both are watched, so a resized window, a logo that loads late, a font that arrives or an edited
	// list each decide again.
	$effect(() => {
		const strip = viewport;
		const line = row;
		if (!ticker || !live || !strip || !line) {
			span = 0;
			return;
		}
		const measure = () => {
			const style = getComputedStyle(line);
			const scale = strip.offsetWidth ? strip.getBoundingClientRect().width / strip.offsetWidth : 1;
			const width = line.getBoundingClientRect().width / (scale || 1) - (parseFloat(style.paddingInlineEnd) || 0);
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

	/** A Play lets the line move while focus stays on the button; focus that leaves it, or arrives later, ends that. */
	function settle() {
		if (choice === 'play') choice = '';
	}
</script>

{#if has(entries) || so_editing}
<section
	class={[
		'logos',
		'so-section',
		`logos--tone-${variant_tone}`,
		`logos--layout-${variant_layout}`,
		ticker && `logos--speed-${speed}`,
		ticker && `logos--direction-${direction}`,
		ticker && live && 'logos--live',
		named && 'logos--names',
		columns && entries.length > 6 && 'logos--columns',
		moving && 'logos--moving',
		moving && direction === 'end' && 'logos--toward-end',
		moving && choice === 'pause' && 'logos--paused',
		moving && choice === 'play' && 'logos--playing',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	style:--logos-count={columns ? entries.length : undefined}
	style:--logos-duration={moving ? duration : undefined}
	style:--logos-seam={moving ? `${seam}px` : undefined}
>
	<div class={['logos__inner', so_o?.container]}>
		{#if has(heading)}<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>{/if}
		{#if has(entries)}
			<div class="logos__line">
				<div class="logos__viewport" bind:this={viewport}>
					<div class="logos__track">
						<ul class={['logos__row', so_o?.row]} bind:this={row}>
							{#each logos as logo (logo.id)}
								{#if filled(logo)}
									<li class="logos__item">
										<SoLink link={destination(logo)} appearance="plain" class="logos__mark">
											{#if has(logo.logo)}
												<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 144px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
											{:else}
												<span data-so-text={so_text?.('logos.name', logo.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
											{/if}
										</SoLink>
									</li>
								{/if}
							{/each}
						</ul>
						{#if moving}
							<ul class={['logos__row', 'logos__copy', so_o?.row]} aria-hidden="true" inert>
								{#each logos as logo (logo.id)}
									{#if filled(logo)}
										<li class="logos__item">
											<span class="logos__mark">
												{#if has(logo.logo)}
													<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 144px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
												{:else}
													<span class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
												{/if}
											</span>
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
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	/* A short section, with a section's whole room above and below it (REVIEW.md D1). */
	.logos {
		align-content: center;
		overflow-wrap: anywhere;
		min-inline-size: 0;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.logos:where(.logos--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.logos:where(.logos--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--so-surface-link-hover: var(--so-color-accent);
	}

	/* The label stands over the marks: at the start edge on a phone, centred from tablet (below). */
	.logos__inner {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The label: small capitals in the label face, the ground's muted ink. */
	.logos__heading {
		flex: none;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-muted);
		text-wrap: balance;
	}
	:where(.logos--tone-inverse) .logos__heading {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	.logos__line {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-md);
		width: 100%;
		min-width: 0;
	}
	.logos__viewport {
		container: stockists / inline-size;
		width: 100%;
		min-width: 0;
	}

	/* One row that wraps, every mark on the same middle line, parted by space alone. */
	.logos__row {
		--logos-height: 28;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.logos__item {
		display: flex;
		align-items: center;
		min-width: 0;
	}

	/* The moving copy has the same dimensions as the original, with no links of its own. */
	:where(.logos__item) :global(.logos__mark) {
		display: inline-flex;
		align-items: center;
		min-inline-size: 0;
		max-inline-size: 100%;
	}
	:where(.logos__item) :global(a.logos__mark) {
		justify-content: center;
		min-block-size: 44px;
		min-inline-size: 44px;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	:where(.logos__item) :global(a.logos__mark:where(:has(img))) {
		border-block-end: 1px solid transparent;
	}
	:where(.logos__item) :global(a.logos__mark:where(:focus-visible)) {
		text-decoration-thickness: 2px;
	}
	@media (hover: hover) {
		:where(.logos__item) :global(a.logos__mark:where(:hover)) {
			text-decoration-thickness: 2px;
		}
		:where(.logos__item) :global(:where(a.logos__mark:hover) .logos__wordmark) {
			color: var(--so-surface-link-hover, var(--so-color-link-hover, var(--so-color-brand)));
		}
		:where(.logos__item) :global(a.logos__mark:where(:hover:has(img))) {
			border-block-end-color: currentColor;
		}
	}

	/* A logo keeps its proportions at one height, drawn in the ground's grey so no one brand shouts. */
	:where(.logos__item) :global(.logos__image) {
		width: auto;
		height: calc(var(--logos-height) * 0.0625rem);
		min-height: 0;
		max-width: min(9rem, 100%);
		object-fit: contain;
		filter: grayscale(1) contrast(1.1);
		mix-blend-mode: multiply;
	}
	/* On the dark ground a logo keeps its own range of tones, in grey, with its darkest tones lifted toward the middle so
	 * a black mark on a transparent ground still shows on the ink; its alpha and detail survive, with no flat tint. */
	:where(.logos--tone-inverse .logos__item) :global(.logos__image) {
		filter: grayscale(1) contrast(0.35) brightness(1.48);
		mix-blend-mode: normal;
	}

	/* A name without a logo is set upright in the reading face at the body size, in the ground's ink, so a run of shop
	 * names reads as type rather than a row of marks (REVIEW.md D14). */
	.logos__wordmark {
		min-inline-size: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-transform: var(--so-text-body-transform, none);
		color: var(--so-color-text);
		text-wrap: pretty;
	}
	:where(.logos--tone-inverse) .logos__wordmark {
		color: var(--so-color-on-inverse);
	}

	/* The ticker's copy and its button exist only while it moves, and never on paper or for reduced motion. */
	.logos__copy,
	.logos__toggle {
		display: none;
	}

	/* Names alone are a list, one name a line. */
	.logos__row:where(.logos--names *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: 0;
	}
	.logos__item:where(:has(:global(a.logos__mark))) {
		min-inline-size: 44px;
	}
	.logos__item:where(.logos--names *) {
		display: block;
		break-inside: avoid;
	}

	/* From tablet the label and what it heads are centred on the page (REVIEW.md D39). */
	@media (min-width: 768px) {
		.logos__inner,
		.logos__line {
			align-items: center;
		}
		.logos__heading {
			max-width: var(--so-container-reading);
			text-align: center;
		}
		.logos__row {
			justify-content: center;
			gap: var(--so-space-lg) var(--so-space-2xl);
		}
		.logos__row:where(.logos--names *) {
			text-align: center;
			row-gap: 0;
		}
		/* A longer list runs down one column and then the next, no wider than its names need, the site grid's gutter
		 * between the columns. */
		.logos__row:where(.logos--columns *) {
			--logos-columns: 2;
			align-items: start;
			grid-auto-flow: column;
			grid-template-columns: repeat(var(--logos-columns), minmax(0, 1fr));
			grid-template-rows: repeat(round(up, var(--logos-count) / var(--logos-columns), 1), auto);
			column-gap: var(--so-grid-gutter);
			width: fit-content;
			max-width: 100%;
			margin-inline: auto;
			text-align: start;
		}
	}
	@media (min-width: 1024px) {
		.logos__row:where(.logos--columns *) {
			--logos-columns: 3;
		}
	}

	/* An inset list needs room for the names themselves, even in a wide window. */
	@container stockists (width < 52rem) {
		.logos__row:where(.logos--columns *) {
			--logos-columns: 2;
		}
	}
	@container stockists (width < 36rem) {
		.logos__row:where(.logos--columns *) {
			--logos-columns: 1;
		}
	}
	/*
	 * The ticker, once the page runs (logos--live) on a screen for a visitor who has not asked for reduced motion, and
	 * never in the editor's Edit mode. The row is one line as wide as its marks. Wider than the line (logos--moving), it
	 * and its copy, each with the same seam after it, travel one row's width and start again where they began.
	 */
	@media screen and (prefers-reduced-motion: no-preference) {
		:where(.logos--live) .logos__viewport {
			display: flex;
			overflow: hidden;
		}
		:where(.logos--live) .logos__track {
			display: flex;
			flex: none;
		}
		/* Marks that fit the line stand still, centred as the wrapping row is. */
		@media (min-width: 768px) {
			.logos__viewport:where(.logos--live:not(.logos--moving) *) {
				justify-content: safe center;
			}
		}
		:where(.logos--live) .logos__row {
			flex: none;
			flex-wrap: nowrap;
			width: max-content;
		}
		:where(.logos--live) .logos__wordmark {
			white-space: nowrap;
		}
		:where(.logos--moving) .logos__viewport {
			--logos-fade: min(12%, var(--so-space-xl));
			mask-image: linear-gradient(to right, transparent, black var(--logos-fade), black calc(100% - var(--logos-fade)), transparent);
		}
		:where(.logos--moving) .logos__row {
			padding-inline-end: var(--logos-seam, var(--so-space-xl));
		}
		:where(.logos--moving) .logos__copy {
			display: flex;
		}
		:where(.logos--moving) .logos__track {
			/* design-lint-allow linear-motion: a ticker keeps an even pace, or the names would speed up and slow down as they pass */
			animation: logos-ticker var(--logos-duration, 40s) linear infinite;
		}
		:where(.logos--moving.logos--toward-end) .logos__track {
			animation-direction: reverse;
		}
		/* Held still while the visitor paused it, points at it, or has moved focus into the section without playing it. */
		:where(.logos--paused, .logos--moving:focus-within:not(.logos--playing)) .logos__track {
			animation-play-state: paused;
		}
		/* The pause button: a label in small capitals with its glyph, square and quiet, a full touch target. */
		:where(.logos--moving) .logos__toggle {
			display: inline-flex;
			align-items: center;
			gap: var(--so-space-xs);
			min-height: 44px;
			min-inline-size: 44px;
			max-inline-size: 100%;
			padding: 0;
			border: 0;
			background: transparent;
			font-family: var(--so-text-eyebrow-family);
			font-size: var(--so-text-eyebrow-size);
			line-height: var(--so-text-eyebrow-line-height);
			font-weight: var(--so-text-eyebrow-weight);
			letter-spacing: var(--so-text-eyebrow-tracking);
			text-transform: var(--so-text-eyebrow-transform, none);
			color: var(--so-color-muted);
			cursor: pointer;
		}
		:where(.logos--tone-inverse) .logos__toggle {
			color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
		}
		.logos__glyph {
			flex: none;
			width: 1rem;
			height: 1rem;
		}
	}

	@media screen and (prefers-reduced-motion: no-preference) and (hover: hover) {
		:where(.logos--moving .logos__viewport:hover) .logos__track {
			animation-play-state: paused;
		}
		.logos__toggle:where(:hover) {
			color: var(--so-color-brand);
		}
		:where(.logos--tone-inverse) .logos__toggle:where(:hover) {
			color: var(--so-color-accent);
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
