<script>
	/** Makers and suppliers on a ruled strip. The moving version starts as the same wrapping list and stays that way with reduced motion, while editing and on paper. */
	import { onMount } from 'svelte';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Materials and suppliers',
		logos,
		showNames = false,
		plates = 'auto',
		so_editing,
		speed = 'standard',
		direction = 'start',
		variant_tone = 'default',
		variant_layout = 'wrap',
		so_text,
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

	const visible = $derived((logos ?? []).filter((logo) => has(logo.logo) || has(logo.name)));
	const plate = $derived(plates === 'paper' || (plates === 'auto' && variant_tone === 'inverse'));
	const ticker = $derived(variant_layout === 'ticker' && visible.length > 1);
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
		!has(visible) && !has(heading) && !so_editing && 'logos--empty',
		plate && 'logos--paper',
		'logos',
		'so-section',
		`logos--tone-${variant_tone}`,
		`logos--layout-${variant_layout}`,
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
		{#if has(visible)}
			<div class="logos__viewport" bind:this={viewport}>
				<div class="logos__track">
					<ul class={['logos__row', so_o?.row]} bind:this={row}>
						{#each logos as logo (logo.id)}
							{#if has(logo.name) || has(logo.logo)}
								<li class="logos__item">
									{#if has(logo.logo)}
										<div class="logos__plate" aria-hidden={showNames && has(logo.name) ? 'true' : undefined}>
											<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 160px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
										</div>
									{/if}
									{#if has(logo.name) && (!has(logo.logo) || showNames)}
										<span data-so-text={so_text?.('logos.name', logo.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
									{/if}
								</li>
							{/if}
						{/each}
					</ul>
					{#if moving}
						<ul class={['logos__row', 'logos__copy', so_o?.row]} aria-hidden="true" inert>
							{#each logos as logo (logo.id)}
								{#if has(logo.name) || has(logo.logo)}
									<li class="logos__item">
										{#if has(logo.logo)}
											<div class="logos__plate" aria-hidden={showNames && has(logo.name) ? 'true' : undefined}>
												<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 160px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
											</div>
										{/if}
										{#if has(logo.name) && (!has(logo.logo) || showNames)}
											<span class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
										{/if}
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

	:where(.logos--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.logos--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.logos--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.logos) {
		--logos-rule: var(--so-color-border);
		--logos-quiet: var(--so-color-muted);
	}
	.logos {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.logos--tone-inverse) {
		--logos-rule: color-mix(in srgb, currentColor 26%, transparent);
		--logos-quiet: color-mix(in srgb, currentColor 80%, transparent);
	}
	.logos__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.logos__heading {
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
		color: var(--logos-quiet);
	}
	.logos__heading::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.logos--empty { display: none; }
	.logos__viewport { border-block: 1px solid var(--logos-rule); }
	.logos__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-xl);
		margin: 0;
		padding: var(--so-space-lg) 0;
		list-style: none;
	}
	.logos__item {
		display: grid;
		align-content: center;
		justify-items: center;
		gap: var(--so-space-xs);
		min-inline-size: 0;
		min-block-size: 2.75rem;
		max-inline-size: 100%;
	}
	.logos__plate { display: grid; place-items: center; max-inline-size: 100%; }
	:where(.logos--paper) .logos__plate { padding: var(--so-space-sm); background: var(--so-color-surface); border-radius: var(--so-radius-sm); }
	:where(.logos__plate) :global(.logos__image) { display: block; width: auto; max-width: min(100%, 10rem); height: 3.5rem; object-fit: contain; object-position: center; }
	:where(.logos__plate) :global(.so-img--placeholder) { width: 6rem; min-height: 0; aspect-ratio: 3 / 2; border-radius: var(--so-radius-sm); }
	.logos__wordmark {
		min-inline-size: 0;
		max-inline-size: min(100%, 22ch);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		color: var(--logos-quiet);
		overflow-wrap: anywhere;
		text-align: center;
		text-wrap: balance;
	}
	:where(.logos__plate) + .logos__wordmark { font-size: var(--so-text-small-size); }
	:where(.logos--layout-grid) .logos__row { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr)); }
	:where(.logos--layout-grid) .logos__item { align-self: stretch; padding-block: var(--so-space-sm); border-inline-start: 2px solid var(--logos-rule); padding-inline: var(--so-space-xs); }

	/* Only a moving list needs the second length of track and a control. */
	.logos__copy, .logos__toggle { display: none; }
	@media screen and (prefers-reduced-motion: no-preference) {
		:where(.logos--live) .logos__viewport { display: flex; overflow: hidden; }
		:where(.logos--live) .logos__track { display: flex; flex: none; min-inline-size: 100%; }
		:where(.logos--live) .logos__row { flex: none; flex-wrap: nowrap; width: max-content; }
		:where(.logos--live) .logos__item { flex: none; max-inline-size: min(18rem, 72cqi); }
		:where(.logos--moving) .logos__row { padding-inline-end: var(--logos-seam, var(--so-space-xl)); }
		:where(.logos--moving) .logos__copy { display: flex; }
		:where(.logos--moving) .logos__track { animation: logos-slide var(--logos-duration, 40s) linear infinite; }
		:where(.logos--moving.logos--toward-end) .logos__track { animation-direction: reverse; }
		:where(.logos--paused, .logos--moving:focus-within:not(.logos--playing)) .logos__track { animation-play-state: paused; }
		:where(.logos--moving) .logos__toggle {
			display: inline-flex;
			align-items: center;
			justify-self: start;
			gap: var(--so-space-xs);
			min-height: 44px;
			max-inline-size: 100%;
			padding: var(--so-space-xs) var(--so-space-sm);
			font-family: var(--so-text-h3-family);
			font-weight: var(--so-text-h3-weight);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
			color: inherit;
			background: none;
			border: 1px solid currentColor;
			border-radius: var(--so-radius-sm);
			cursor: pointer;
		}
		.logos__glyph { flex: none; width: 1rem; height: 1rem; }
		.logos__track:where(:dir(rtl)) { --logos-shift: 50%; }
	}
	@keyframes logos-slide { to { transform: translateX(var(--logos-shift, -50%)); } }
	@media screen and (prefers-reduced-motion: no-preference) and (hover: hover) {
		:where(.logos--moving .logos__viewport:hover) .logos__track { animation-play-state: paused; }
		.logos__toggle:where(:hover) { text-decoration: underline; text-underline-offset: 0.2em; }
	}
	@media (forced-colors: active) { .logos__heading::before { background: Highlight; } }
</style>
