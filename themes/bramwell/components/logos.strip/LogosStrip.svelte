<script>
	/**
	 * Sectors, credentials or affiliations. The label and entries share the page grid, or an index of
	 * numbered entries fills its width. Each entry can carry a mark, a name, a detail and a link.
	 *
	 * The Ticker layout moves the row past slowly, looping without a seam, but only once the page's scripts run and
	 * the items are wider than the strip; until then, for a visitor who asks for reduced motion, in print and in the
	 * editor's Edit mode it is the ruled grid. While it moves, a button under it pauses and plays it (WCAG 2.2.2), and
	 * pointing at it or moving focus into the section holds it still. The second copy of the row that closes the loop
	 * is hidden from assistive technology, out of the tab order and without the editor's text markers.
	 */
	import { onMount } from 'svelte';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Sectors we work in',
		logos = [],
		showNames = false,
		pictureStyle = 'grey',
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

	const items = $derived((logos ?? []).filter((logo) => has(logo.name) || has(logo.logo)));
	const linked = (logo) => has(logo.link) && has(logo.name);
	const named = (logo) => has(logo.name) && (!has(logo.logo) || showNames || linked(logo));
	// Never move a link out from under a pointer or carry a keyboard target out of view.
	const ticker = $derived(variant_layout === 'ticker' && !items.some(linked) && items.length > 1);
	/** The page runs, the browser can measure the row, and the visitor's screen and settings allow the ticker to move. */
	let motion = $state(false);
	/** Not in the editor's Edit mode, where the row holds still to be selected and typed into. */
	const live = $derived(motion && !so_editing);
	/** The strip, and the one row laid out at its own width while the ticker is live. */
	let viewport = $state();
	let row = $state();
	/** The row's width with no seam after it, in pixels, while it is wider than the strip; 0 while it fits. */
	let span = $state(0);
	/** The space between the row and its copy: the same gap the row leaves between its items, so the join never shows. */
	let seam = $state(0);
	/** The visitor's own choice with the button: 'pause', 'play' (until focus leaves the section), or none. */
	let choice = $state('');

	const moving = $derived(ticker && live && span > 0);
	/** One row and its seam, the distance the track travels before it starts again, at the chosen pace. */
	const duration = $derived(`${((span + seam) / (PACE[speed] ?? PACE.standard)).toFixed(2)}s`);

	onMount(() => {
		const media = window.matchMedia?.(MOTION);
		// Without a way to measure the row, the ticker never takes the strip from its ruled grid.
		if (!media || typeof ResizeObserver !== 'function') return;
		motion = media.matches;
		const change = (e) => (motion = e.matches);
		media.addEventListener('change', change);
		return () => media.removeEventListener('change', change);
	});

	// While the ticker is live, the row is one line as wide as its items: it moves only while that is wider than the
	// strip. Both are watched, so a resized window, a picture that loads late, a font that arrives or an edited list
	// each decide again.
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
			// The gap between two items as laid out, whichever way the row runs and however its gap is written.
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

	/** Focus that leaves the button, or arrives at it later, ends a Play that held while focus stayed on it. */
	function settle() {
		if (choice === 'play') choice = '';
	}
</script>

{#if items.length || so_editing}
<section
	class={[
		'logos',
		'so-section',
		`logos--tone-${variant_tone}`,
		`logos--layout-${variant_layout}`,
		`logos--pictures-${pictureStyle}`,
		items.length === 3 && 'logos--threes',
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
		{#if has(heading)}<div class={['logos__heading-column', so_o?.headingColumn]}><p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p></div>{/if}
		{#if items.length}
			<div class={['logos__viewport', so_o?.itemsColumn]} bind:this={viewport}>
				<div class="logos__track">
					<ul class={['logos__row', so_o?.row]} bind:this={row} style:--logos-across={Math.min(Math.max(items.length, 1), items.length === 6 ? 3 : 4)}>
						{#each logos ?? [] as logo (logo.id)}
							{#if items.includes(logo)}
								<li class={['logos__item', linked(logo) && 'logos__item--linked', so_o?.item, so_oi?.[logo.id]?.item]}>
									<div class="logos__label">
										{#if has(logo.logo)}
											<SoImage image={logo.logo} fallbackAlt={named(logo) ? '' : logo.name} aria-hidden={named(logo) || undefined} sizes="auto, 160px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
										{/if}
										{#if named(logo)}
											<span class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>
												{#if linked(logo)}
													<SoLink link={logo.link} data-so-text={so_text?.('logos.name', logo.id)} appearance="plain" class="logos__link">{logo.name}</SoLink>
												{:else}
													<span data-so-text={so_text?.('logos.name', logo.id)}>{logo.name}</span>
												{/if}
											</span>
										{/if}
										{#if has(logo.detail)}
											<span data-so-text={so_text?.('logos.detail', logo.id)} class={['logos__detail', so_o?.detail, so_oi?.[logo.id]?.detail]}>{logo.detail}</span>
										{/if}
									</div>
								</li>
							{/if}
						{/each}
					</ul>
					{#if moving}
						<ul class={['logos__row', 'logos__copy', so_o?.row]} aria-hidden="true" inert>
							{#each logos ?? [] as logo (logo.id)}
								{#if items.includes(logo)}
									<li class={['logos__item', so_o?.item, so_oi?.[logo.id]?.item]}>
										<div class="logos__label">
											{#if has(logo.logo)}
												<SoImage image={logo.logo} sizes="auto, 160px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
											{/if}
											{#if named(logo)}
												<span class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
											{/if}
											{#if has(logo.detail)}
												<span class={['logos__detail', so_o?.detail, so_oi?.[logo.id]?.detail]}>{logo.detail}</span>
											{/if}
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
{/if}

<style>
	/* Each tone paints its ground from the core tokens. */
	.logos {
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.logos:where(.logos--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.logos:where(.logos--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The label and the items: stacked until desktop, then the label in the start rail beside the ruled items. The split
	   is how many of twelve columns the label takes there. */
	.logos__inner {
		--logos-heading-share: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.logos__heading {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		max-width: 22em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
	}

	.logos__viewport {
		--logos-picture-height: 36;
		min-width: 0;
	}

	/* The ruled grid: one column on a phone, so no name is left alone half a row wide, two from 480px and three from
	   tablet. One strong rule on top, a hairline under every row, and a small tabular index over each name. */
	.logos__row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
		counter-reset: logos;
		font-variant-numeric: tabular-nums;
	}
	.logos__item {
		position: relative;
		counter-increment: logos;
		min-width: 0;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.logos__item::before {
		content: counter(logos, decimal-leading-zero);
		content: counter(logos, decimal-leading-zero) / '';
		display: block;
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--so-color-muted);
	}
	:where(.logos--tone-inverse) .logos__item::before {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}
	.logos__label {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-xs);
	}

	/* design-lint-allow literal-font-weight: the name's 500 sits between the detail's 400 and a title's 600 */
	.logos__wordmark {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: 500;
		letter-spacing: var(--so-text-body-tracking);
	}
	.logos__detail {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.logos--tone-inverse) .logos__detail {
		color: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
	}

	/* The link covers the whole cell, including its picture and explanation. */
	:where(.logos__item--linked) .logos__wordmark {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-xs);
		max-width: 100%;
	}
	:where(.logos__wordmark) :global(.logos__link) {
		min-width: min(44px, 100%);
		min-height: 44px;
		padding-block: max(0px, (44px - 1lh) / 2);
		margin-block: min(0px, (1lh - 44px) / 2);
		color: inherit;
		text-decoration: none;
	}
	:where(.logos__item--linked) .logos__wordmark::after {
		content: '→';
		content: '→' / '';
	}
	:where(.logos__item--linked:dir(rtl)) .logos__wordmark::after,
	:global(:where(html[dir="rtl"])) :where(.logos__item--linked) .logos__wordmark::after {
		content: '←';
		content: '←' / '';
	}
	:where(.logos__wordmark) :global(a.logos__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.logos__wordmark) :global(.logos__link:where(:focus-visible)) {
		outline: none;
	}
	:where(.logos__wordmark) :global(.logos__link:where(:focus-visible))::after {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	@media (hover: hover) {
		:where(.logos__item:hover) :global(a.logos__link) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}

	/* Preserve opaque marks on a dark section. A light mount keeps a transparent logo legible too. */
	:where(.logos__label) :global(.logos__image) {
		width: auto;
		height: calc(var(--logos-picture-height) * 1px);
		min-height: 0;
		max-width: min(100%, 10rem);
		object-fit: contain;
	}
	:where(.logos--pictures-grey .logos__label) :global(.logos__image) {
		filter: grayscale(1) contrast(1.1);
	}
	:where(.logos--tone-inverse .logos__label) :global(.logos__image) {
		height: calc(var(--logos-picture-height) * 1px + 2 * var(--so-space-xs));
		padding: var(--so-space-xs);
		background: var(--so-color-surface);
	}
	/* The ticker's copy and its button exist only while it moves, and never on paper or for reduced motion. */
	.logos__copy,
	.logos__toggle {
		display: none;
	}

	/* On a phone a short list stays short: the index sits beside the name on one line, and the rows are closer. */
	@media (max-width: 479.98px) {
		:where(.logos:not(.logos--live, .logos--layout-wrap)) .logos__item {
			display: grid;
			grid-template-columns: 2.25em minmax(0, 1fr);
			align-items: baseline;
			padding-block: var(--so-space-sm);
		}
		:where(.logos:not(.logos--live)) .logos__item::before {
			margin-block-end: 0;
		}
	}
	@media (min-width: 480px) {
		.logos__row {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		/* With a mix of pictures and plain names, align the copy at the foot of each row. */
		:where(.logos:not(.logos--live) .logos__row:has(:global(.logos__image))) .logos__item {
			display: flex;
			flex-direction: column;
		}
		:where(.logos:not(.logos--live) .logos__row:has(:global(.logos__image))) .logos__label {
			margin-block-start: auto;
		}
	}
	@media (min-width: 768px) {
		.logos__row {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	/* The index is set as a list of names: fewer across than the row, and without numbers, which are the services' and the
	   steps' own. */
	:where(.logos--layout-wrap) .logos__item::before {
		display: none;
	}
	@media (min-width: 768px) {
		:where(.logos--layout-wrap) .logos__row {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		:where(.logos--layout-wrap.logos--threes) .logos__row {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}

	@media (min-width: 1024px) {
		.logos {
			padding-block: var(--so-space-3xl);
		}
		.logos__inner {
			--logos-columns: max(2, var(--so-grid-columns));
			--logos-span: round(max(1, min(var(--logos-columns) - 1, var(--logos-columns) * var(--logos-heading-share) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--logos-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-md);
			align-items: start;
		}
		/* The label stands in the rail the other sections' headings stand in, and the names in the wide column beside it,
		   on the same line as every index and list. A moving row takes the whole width. */
		.logos__heading-column {
			grid-column: 1 / -1;
			grid-row: 1;
		}
		.logos__viewport {
			grid-column: 1 / -1;
		}
		.logos__toggle {
			grid-column: 1 / -1;
		}
		:where(.logos--layout-wrap) .logos__heading-column {
			grid-column: 1 / span var(--logos-span);
		}
		:where(.logos--layout-wrap) .logos__viewport:where(:not(:first-child)) {
			grid-row: 1;
			grid-column: calc(var(--logos-span) + 1) / -1;
		}
		:where(.logos:not(.logos--live, .logos--layout-wrap)) .logos__row {
			grid-template-columns: repeat(var(--logos-across, 3), minmax(0, 1fr));
		}
		/* With no label, the items take the whole width. */
		.logos__viewport:where(:first-child) {
			grid-column: 1 / -1;
		}
	}

	/*
	 * The ticker, once the page runs (logos--live) on a screen for a visitor who has not asked for reduced motion, and
	 * never in the editor's Edit mode. The row is one line as wide as its items, still while it fits. Wider than the
	 * strip (logos--moving), it and its copy, each with the same seam after it, travel one row's width and start
	 * again where they began, so the loop never shows a join.
	 */
	@media screen and (prefers-reduced-motion: no-preference) {
		:where(.logos--live) .logos__viewport {
			overflow: hidden;
		}
		:where(.logos--live) .logos__track {
			display: flex;
			/* The transform is half of the two rows together, however narrow the viewing window. */
			width: max-content;
			max-width: none;
		}
		:where(.logos--live) .logos__row {
			display: flex;
			flex: none;
			flex-wrap: nowrap;
			width: max-content;
			max-width: none;
			column-gap: 0;
		}
		:where(.logos--live) .logos__item {
			display: flex;
			flex: none;
			max-width: min(26rem, 90vw);
			align-items: center;
			padding-inline: var(--so-space-lg);
			border-inline-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		}
		:where(.logos--live) .logos__item::before {
			display: none;
		}
		:where(.logos--moving) .logos__viewport {
			mask-image: linear-gradient(to right, transparent, black var(--so-space-lg), black calc(100% - var(--so-space-lg)), transparent);
		}
		:where(.logos--moving) .logos__row {
			padding-inline-end: var(--logos-seam, 0px);
		}
		:where(.logos--moving) .logos__copy {
			display: flex;
		}
		/* design-lint-allow linear-motion: the ticker's constant drift, the author's choice, as DESIGN §3.6 allows */
		:where(.logos--moving) .logos__track {
			animation: logos-ticker var(--logos-duration, 40s) linear infinite;
		}
		:where(.logos--moving.logos--toward-end) .logos__track {
			animation-direction: reverse;
		}
		/* Held still while the visitor paused it, or has moved focus into the section without playing it. */
		:where(.logos--paused, .logos--moving:focus-within:not(.logos--playing)) .logos__track {
			animation-play-state: paused;
		}
		:where(.logos--moving) .logos__toggle {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			gap: var(--so-space-xs);
			align-self: start;
			justify-self: start;
			min-height: 44px;
			padding-block: 0;
			padding-inline: var(--so-space-md);
			border: 1px solid color-mix(in srgb, currentColor 62%, transparent);
			border-radius: var(--so-radius-button);
			background: transparent;
			font-family: var(--so-text-small-family);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
			font-weight: var(--so-text-small-weight);
			letter-spacing: var(--so-text-small-tracking);
			color: inherit;
			cursor: pointer;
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
			border-color: currentColor;
		}
	}

	/* One row's width, which is half the track: toward the start is leftward, or rightward on a right-to-left page. */
	@keyframes logos-ticker {
		to {
			transform: translateX(var(--logos-shift, -50%));
		}
	}
	/* Keep an explicit page direction even in exports that compile :dir() to a set of languages. */
	.logos__track:where(:dir(rtl)),
	:global(:where(html[dir="rtl"])) .logos__track {
		--logos-shift: 50%;
	}
</style>
