<script>
	/**
	 * Wide picture hero, Cruet's table picture: a masthead (the eyebrow, heading, supporting text, up to two actions and an
	 * optional service note, centred by default) over one wide picture of the table, the room or the counter.
	 *
	 * - With facts (the hours, the address, what is served) the masthead closes on the service strip: the double rule,
	 *   then the facts in a line with the actions at its end, and the picture follows straight on.
	 * - The Mat frame sets the picture on paper with its title on a plate line above it; Edge to edge runs the picture
	 *   the width of the page, where it ends the opening. Either way a caption can sit under it.
	 * - Picture first opens on the picture, edge to edge under the header, with the heading beside its copy beneath it.
	 * - With no picture there is no figure at all, plate line and caption included (both describe the picture): the
	 *   masthead closes on the double rule, a short one under the centred heading or one across both columns.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'From the kitchen',
		heading = 'A long table, set for supper',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Share a few plates and a bottle of wine. There’s always a seat at the long table, Tuesday to Sunday from five.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		facts = [],
		actionPosition = 'strip',
		highlightFacts = false,
		phoneCrop = 'auto',
		image = { src: null, alt: '' },
		frameTitle = '',
		caption = '',
		variant_tone = 'default',
		variant_layout = 'centered',
		variant_frame = 'window',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const pictured = $derived(has(image));
	const pictureFirst = $derived(variant_layout === 'picture-first');
	/** With facts, the masthead closes on the service strip, which can carry the actions too. */
	const stripped = $derived((facts ?? []).some((item) => has(item.text)));
	const onStrip = $derived(stripped && actionPosition === 'strip');
	const actioned = $derived((has(primaryLabel) && has(primaryLink)) || (has(secondaryLabel) && has(secondaryLink)));
	const inCopy = $derived(actioned && !onStrip);
	const worded = $derived(has(eyebrow) || has(heading) || has(lead) || inCopy || has(note));
</script>

{#snippet buttons()}
	<div class={['hero__actions', so_o?.actions]}>
		{#if has(primaryLabel) && has(primaryLink)}
			<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
		{/if}
		{#if has(secondaryLabel) && has(secondaryLink)}
			<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
		{/if}
	</div>
{/snippet}

{#snippet stage()}
	{#if has(image)}
		<div class={['hero__stage', so_o?.stage]}>
			<figure class={['hero__figure', so_o?.figure]}>
				<div class={['hero__frame', so_o?.frame]}>
					{#if variant_frame === 'window' && has(frameTitle)}
						<p data-so-text={so_text?.('frameTitle')} class={['hero__frame-title', so_o?.frameTitle]}>{frameTitle}</p>
					{/if}
					<div class="hero__crop" data-phone-crop={phoneCrop}>
						<SoImage {image} eager={so_eager} sizes="100vw" class={['hero__media', so_o?.media]} />
					</div>
				</div>
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['hero__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		</div>
	{/if}
{/snippet}

<section
	hidden={!worded && !pictured && !stripped && !so_editing}
	class={[
		'hero',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${variant_layout}`,
		`hero--frame-${variant_frame}`,
		!pictured && 'hero--bare',
		stripped && 'hero--stripped',
		!worded && 'hero--unworded',
		(stripped || variant_tone === 'default') && 'hero--spacing-none',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if pictureFirst}{@render stage()}{/if}
	<div class={['hero__container', so_o?.container]}>
		{#if worded}
			<div class={['hero__intro', so_o?.content]}>
				{#if has(eyebrow) || has(heading)}
					<div class={['hero__title', so_o?.title]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element
								this={headingLevel}
								data-so-text={so_text?.('heading')}
								data-appear={headingEntrance === 'words' ? 'words' : undefined}
								class={['hero__heading', so_o?.heading]}
							>{heading}</svelte:element>
						{/if}
					</div>
				{/if}
				{#if has(lead) || inCopy || has(note)}
					<div class={['hero__copy', so_o?.copy]}>
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if inCopy}{@render buttons()}{/if}
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
					</div>
				{/if}
			</div>
		{/if}
	</div>
	{#if stripped}
		<div class={['hero__strip', !highlightFacts && 'hero__strip--paper']}>
			<div class={['hero__strip-inner', so_o?.strip]}>
				<ul class="hero__facts" role="list">
					{#each facts as item (item.id)}
						{#if has(item.text)}
							<li class={['hero__fact', so_o?.fact, so_oi?.[item.id]?.fact]}>
								{#if has(item.label)}
									<p data-so-text={so_text?.('facts.label', item.id)} class={['hero__fact-label', so_o?.factLabel, so_oi?.[item.id]?.factLabel]}>{item.label}</p>
								{/if}
								<p class={['hero__fact-text', so_o?.factText, so_oi?.[item.id]?.factText]}>
									<SoLink link={item.link} appearance="plain" class="hero__fact-link">
										<bdi dir={/^[+()\p{Nd} .:–-]+$/u.test(item.text) ? 'ltr' : 'auto'} data-so-text={so_text?.('facts.text', item.id)}>{item.text}</bdi>
									</SoLink>
								</p>
							</li>
						{/if}
					{/each}
				</ul>
				{#if onStrip && actioned}{@render buttons()}{/if}
			</div>
		</div>
	{/if}
	{#if !pictureFirst}{@render stage()}{/if}
</section>

<style>
	/*
	 * Each tone paints its ground and the paper values the masthead rules and the mat read: on the light
	 * tones the mat is the paper-white panel colour, on the dark tone it is the ground tinted by its own text.
	 */
	:where(.hero--tone-default) {
		--hero-card: var(--so-color-surface);
		--hero-edge: color-mix(in srgb, currentColor 34%, transparent);
		--hero-ink: var(--so-color-on-opening, var(--so-color-text));
		--hero-quiet: var(--so-color-opening-muted, var(--so-color-muted));
		--hero-label: var(--so-color-opening-accent, var(--so-color-brand));
		--so-surface-ink: var(--so-color-opening-accent, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-opening-accent, var(--so-color-on-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-color-opening, var(--so-color-background)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
		background-color: var(--so-color-opening, var(--so-color-background));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.hero--tone-muted) {
		--hero-card: var(--so-color-surface);
		--hero-edge: var(--so-color-border);
		--hero-ink: var(--so-color-text);
		--hero-quiet: var(--so-color-muted);
		--hero-label: var(--so-color-brand);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.hero--tone-inverse) {
		--hero-card: color-mix(in srgb, var(--so-color-on-inverse) 8%, var(--so-color-inverse));
		--hero-edge: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--hero-ink: var(--so-color-on-inverse);
		--hero-quiet: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		--hero-label: var(--so-color-accent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.hero {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.hero__container {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/*
	 * The Introduction's split, outside the centred layout: how many of twelve columns the heading takes beside the
	 * copy, from desktop up. Stacked below that.
	 */
	.hero__intro {
		--hero-split: 7;
		display: flex;
		flex-direction: column;
		align-items: center;
		max-width: var(--so-container-reading);
		margin-inline: auto;
		text-align: center;
	}
	:where(.hero--layout-split, .hero--layout-picture-first) .hero__intro {
		align-items: stretch;
		max-width: none;
		margin-inline: 0;
		text-align: start;
	}

	.hero__title,
	.hero__copy {
		min-inline-size: 0;
		max-inline-size: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	:where(.hero--layout-split, .hero--layout-picture-first) :is(.hero__title, .hero__copy) {
		align-items: flex-start;
	}
	.hero__eyebrow {
		margin: 0;
		margin-block-end: var(--so-space-xs);
		color: var(--hero-label);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.hero__heading {
		margin: 0;
		text-wrap: balance;
		max-width: min(100%, 14em);
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
	}
	:where(.hero--layout-split, .hero--layout-picture-first) .hero__heading {
		max-width: none;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}

	/* The service note: one practical line (hours, address) under the actions, on a dotted hairline, in small type. */
	.hero__note {
		inline-size: min(100%, 34em);
		text-align: center;
		margin: var(--so-space-lg) 0 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px dotted color-mix(in srgb, currentColor 38%, transparent);
		color: var(--hero-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		font-variant-numeric: tabular-nums lining-nums;
		text-wrap: pretty;
	}
	:where(.hero--layout-split, .hero--layout-picture-first) .hero__note {
		text-align: start;
	}

	.hero__lead {
		margin: 0;
		max-width: min(100%, 30em);
		margin-block-start: var(--so-space-md);
		color: var(--hero-quiet);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: balance;
	}
	.hero__actions {
		min-inline-size: 0;
		max-inline-size: 100%;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--so-space-sm);
		margin-block-start: var(--so-space-lg);
	}
	:where(.hero--layout-split, .hero--layout-picture-first) .hero__actions {
		justify-content: flex-start;
	}

	/*
	 * No picture: the masthead closes on the double rule (a heavy ink line over a hairline), so the opening ends as a
	 * printed masthead does rather than on a gap. Centred, a short rule under the heading; split, one rule across both
	 * columns, under the copy.
	 */
	:where(.hero--bare.hero--layout-centered:not(.hero--stripped)) .hero__title::after {
		content: '';
		display: block;
		inline-size: 4.5rem;
		block-size: 6px;
		margin: var(--so-space-md) auto 0;
		border-block-start: 2px solid var(--hero-ink);
		border-block-end: 1px solid var(--hero-edge);
	}
	/* (With facts the strip under it opens on that rule already.) */
	:where(.hero--bare:is(.hero--layout-split, .hero--layout-picture-first):not(.hero--stripped)) .hero__intro::after {
		content: '';
		display: block;
		block-size: 6px;
		margin-block-start: var(--so-space-lg);
		border-block-start: 2px solid var(--hero-ink);
		border-block-end: 1px solid var(--hero-edge);
	}

	/* The table picture: a wide figure under the masthead (4:3 on a phone, 3:2, 2:1 from desktop), on a mat (Window) or bare (Plain). */
	.hero__stage {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.hero__figure {
		margin: 0;
		margin-block-start: var(--so-space-xl);
	}
	.hero__frame {
		display: flex;
		flex-direction: column;
	}
	:where(.hero--frame-window) .hero__frame {
		padding: var(--so-space-sm);
		border: 1px solid var(--hero-edge);
		border-radius: var(--so-radius-md);
		background: var(--hero-card);
	}
	/* The plate line: the mat is a separate surface. A dark opening can still have a light mat. */
	.hero__frame-title {
		margin: 0;
		padding-block: var(--so-space-2xs) var(--so-space-sm);
		padding-inline: var(--so-space-xs);
		margin-block-end: var(--so-space-sm);
		border-block-end: 1px dotted color-mix(in srgb, currentColor 38%, transparent);
		color: var(--so-color-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.hero--tone-inverse) .hero__frame-title {
		color: var(--so-color-on-inverse);
	}
	.hero__crop {
		overflow: hidden;
	}
	/* The picture is the runtime image's own element, so it is reached from the frame, at one class of weight. */
	:where(.hero__frame) :global(.hero__media) {
		display: block;
		width: 100%;
		block-size: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		border-radius: var(--so-radius-sm);
		outline: 1px solid color-mix(in srgb, var(--hero-ink) 16%, transparent);
		outline-offset: -1px;
	}
	.hero__caption {
		margin-block-start: var(--so-space-sm);
		color: var(--hero-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		text-align: center;
	}

	@media (max-width: 767.98px) {
		.hero__actions {
			align-self: stretch;
			flex-direction: column;
		}
		:where(.hero__actions) :global(.hero__action) {
			width: 100%;
		}
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 4 / 3;
		}
	}

	@media (min-width: 1024px) {
		:where(.hero__frame) :global(.hero__media) {
			aspect-ratio: 2 / 1;
		}
		:where(.hero--layout-split, .hero--layout-picture-first) .hero__intro {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: end;
		}
		:where(.hero--layout-split, .hero--layout-picture-first) .hero__title {
			grid-row: 1;
			grid-column: 1 / var(--hero-line);
		}
		:where(.hero--layout-split, .hero--layout-picture-first) .hero__copy {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
		}
		:where(.hero--layout-split, .hero--layout-picture-first) .hero__lead {
			margin-block-start: 0;
		}
		:where(.hero--bare:is(.hero--layout-split, .hero--layout-picture-first)) .hero__intro::after {
			grid-row: 2;
			grid-column: 1 / -1;
		}
	}

	/*
	 * The service strip: the hours, the address and the page's actions as one ruled line that closes the opening. A band
	 * in the theme's service colour (the brand colour on a theme without one), hung from the double rule drawn in its
	 * own ink. Its buttons, links and focus rings take the colours of the band they sit on.
	 */
	.hero__strip {
		--strip-ink: var(--so-color-on-service, var(--so-color-on-brand));
		--strip-ground: var(--so-color-service, var(--so-color-brand));
		--so-surface-ink: var(--so-color-service-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-service-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--strip-ground));
		--so-surface-ink-secondary: var(--strip-ink);
		--so-surface-ink-secondary-edge: color-mix(in srgb, var(--strip-ink) 62%, transparent);
		background-color: var(--strip-ground);
		color: var(--strip-ink);
	}
	.hero__strip::before {
		content: '';
		display: block;
		block-size: 6px;
		border-block-start: 2px solid var(--strip-ground);
		border-block-end: 1px solid color-mix(in srgb, var(--strip-ink) 55%, transparent);
	}
	.hero__strip-inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		inline-size: 100%;
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding: var(--so-space-lg) var(--so-container-gutter);
	}
	.hero__facts {
		list-style: none;
		padding: 0;
		min-inline-size: 0;
		max-inline-size: 100%;
		display: grid;
		gap: var(--so-space-md);
		margin: 0;
	}
	.hero__fact {
		overflow-wrap: anywhere;
		min-inline-size: 0;
	}
	.hero__fact-label {
		margin: 0;
		margin-block-end: var(--so-space-2xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.hero__fact-text {
		margin: 0;
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-lead-size);
		line-height: 1.25;
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		font-variant-numeric: lining-nums;
		white-space: pre-line;
	}
	:where(.hero__fact-text) :global(.hero__fact-link:where(a)) {
		display: inline-block;
		min-inline-size: min(100%, 2.75rem);
		max-inline-size: 100%;
		padding-block: var(--so-space-sm);
		margin-block: calc(var(--so-space-sm) * -1);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.22em;
		text-decoration-color: color-mix(in srgb, currentColor 55%, transparent);
	}
	@media (hover: hover) {
		:where(.hero__fact-text) :global(.hero__fact-link:where(a:hover)) {
			text-decoration-color: currentColor;
		}
	}
	:where(.hero__strip) .hero__actions {
		margin-block-start: 0;
	}
	@media (max-width: 767.98px) {
		/* On a phone the action opens the strip, the facts ruled off one under another beneath it. */
		:where(.hero__strip) .hero__actions {
			order: -1;
			flex-flow: row wrap;
			gap: var(--so-space-xs);
		}
		:where(.hero__strip .hero__actions) :global(.hero__action) {
			flex: 1 1 auto;
			inline-size: auto;
		}
		:where(.hero__strip) .hero__facts {
			gap: 0;
		}
		:where(.hero__strip) .hero__strip-inner {
			reading-flow: flex-visual;
			gap: var(--so-space-md);
		}
		.hero__fact {
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			align-items: center;
			column-gap: var(--so-space-md);
			min-block-size: 44px;
			border-block-start: 1px dotted color-mix(in srgb, currentColor 55%, transparent);
		}
		:where(.hero__fact) .hero__fact-text:where(:only-child) {
			grid-column: 1 / -1;
		}
		:where(.hero__fact) .hero__fact-label {
			margin-block-end: 0;
		}
		/* Each linked fact is a row of its own height, so no two targets meet. */
		:where(.hero__fact-text) :global(.hero__fact-link:where(a)) {
			display: flex;
			align-items: center;
			min-block-size: 44px;
			padding-block: var(--so-space-2xs);
			margin-block: 0;
		}
	}
	@media (min-width: 768px) {
		.hero__facts {
			flex: 0 1 auto;
			grid-auto-flow: column;
			grid-auto-columns: minmax(0, auto);
			justify-content: start;
			gap: 0;
		}
		.hero__fact {
			padding-inline: var(--so-space-lg);
			border-inline-start: 1px dotted color-mix(in srgb, currentColor 55%, transparent);
		}
		.hero__fact:where(:first-child) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
		:where(.hero__strip) .hero__actions {
			align-items: center;
		}
		.hero__strip-inner {
			flex-flow: row wrap;
			align-items: center;
			justify-content: space-between;
			padding-block: var(--so-space-md) calc(var(--so-space-md) + var(--so-space-2xs));
		}
	}
	/*
	 * By default the strip sits on the opening's own ground, between the double rule and a hairline, so the
	 * title, the facts and the picture read as one printed sheet. Its button keeps the ground's own colours.
	 */
	.hero__strip:where(.hero__strip--paper) {
		--strip-ground: transparent;
		--strip-ink: var(--hero-ink);
		--so-surface-ink: var(--so-color-opening-accent, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-on-opening-accent, var(--so-color-on-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-color-opening, var(--so-color-background)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}
	:where(.hero--tone-muted) .hero__strip:where(.hero__strip--paper) {
		--so-surface-ink: initial;
		--so-surface-ink-text: initial;
		--so-surface-ink-hover: initial;
		--so-surface-ink-secondary: initial;
		--so-surface-ink-secondary-edge: initial;
	}
	:where(.hero--tone-inverse) .hero__strip:where(.hero__strip--paper) {
		--so-surface-ink: var(--so-color-on-inverse);
		--so-surface-ink-text: var(--so-color-inverse);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-on-inverse) 88%, var(--so-color-inverse));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}
	.hero__strip:where(.hero__strip--paper) {
		max-inline-size: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.hero__strip:where(.hero__strip--paper)::before {
		border-block-start-color: var(--hero-ink);
		border-block-end-color: var(--hero-edge);
	}
	:where(.hero__strip--paper) .hero__strip-inner {
		padding-inline: 0;
	}
	/* The strip and the picture close the opening, so the title sits nearer the header and the picture starts higher. */
	.hero:where(.hero--stripped) {
		padding-block-start: var(--so-space-xl);
	}
	:where(.hero--stripped) .hero__container {
		padding-block-end: var(--so-space-lg);
	}
	:where(.hero--stripped) .hero__figure {
		margin-block-start: 0;
	}
	:where(.hero--stripped) .hero__intro {
		max-width: none;
	}
	:where(.hero--stripped) .hero__heading {
		max-width: 13em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
	}
	:where(.hero--stripped) .hero__lead {
		max-width: 44em;
		margin-block-start: var(--so-space-sm);
	}
	:where(.hero--stripped.hero--layout-split) .hero__heading {
		max-width: none;
	}

	/* Edge to edge: the picture runs the width of the page and ends the opening, its caption kept to the page's column. */
	:where(.hero--frame-plain) .hero__stage {
		max-width: none;
		padding-inline: 0;
	}
	:where(.hero--frame-plain) .hero__caption {
		padding-inline: var(--so-container-gutter);
	}
	:where(.hero--frame-plain .hero__frame) :global(.hero__media) {
		border-radius: 0;
		outline: 0;
	}
	.hero:where(.hero--frame-plain:not(.hero--bare, .hero--layout-picture-first)) {
		padding-block-end: 0;
	}
	:where(.hero--frame-plain) .hero__figure:where(:has(> .hero__caption)) {
		padding-block-end: var(--so-space-lg);
	}
	@media (min-width: 1024px) {
		:where(.hero--frame-plain .hero__frame) :global(.hero__media) {
			aspect-ratio: 5 / 2;
		}
		:where(.hero--stripped.hero--layout-split) .hero__intro {
			display: block;
		}
	}

	/* On a phone the picture comes straight after the title, ahead of the facts, so the food is on the first screen. */
	@media (max-width: 767.98px) {
		.hero:where(.hero--stripped.hero--frame-plain:not(.hero--bare)) {
			display: flex;
			flex-direction: column;
			justify-content: center;
		}
		:where(.hero--stripped.hero--frame-plain:not(.hero--bare)) .hero__strip {
			order: 1;
			inline-size: 100%;
			padding-block-end: var(--so-space-sm);
		}
		:where(.hero--stripped.hero--frame-plain:not(.hero--bare, .hero--layout-picture-first)) .hero__strip::before {
			content: none;
		}
		:where(.hero--stripped.hero--frame-plain .hero__frame) :global(.hero__media) {
			aspect-ratio: 3 / 2;
		}
		:where(.hero--stripped.hero--layout-picture-first.hero--frame-plain .hero__frame) :global(.hero__media) {
			aspect-ratio: 16 / 9;
		}
		:where(.hero--stripped) .hero__strip-inner {
			padding-block-start: var(--so-space-md);
		}
	}

	/* Picture first: the table under the header, the heading and copy side by side beneath it. */
	:where(.hero--layout-picture-first:not(.hero--bare)) .hero__container {
		padding-block-start: var(--so-space-xl);
	}
	.hero:where(.hero--layout-picture-first.hero--frame-plain:not(.hero--bare)) {
		padding-block-start: 0;
	}
	@media (min-width: 1024px) {
		:where(.hero--layout-picture-first.hero--frame-plain .hero__frame) :global(.hero__media) {
			aspect-ratio: auto;
			block-size: clamp(18rem, 100svh - 23.6rem, 26.9rem);
		}
		:where(.hero--stripped.hero--layout-picture-first) .hero__intro {
			display: grid;
		}
		:where(.hero--stripped.hero--layout-picture-first) .hero__heading {
			font-size: min(var(--so-text-display-size), max(var(--so-text-h3-size), 6.4cqi));
		}
	}

	/* One side can be omitted, including when a service strip has taken both actions. */
	.hero__intro > :where(:only-child) {
		grid-column: 1 / -1;
	}
	.hero__copy:where(:only-child) > :where(:first-child) {
		margin-block-start: 0;
	}
	:where(.hero--unworded) .hero__container {
		display: none;
	}
	:where(.hero--layout-picture-first, .hero--unworded) .hero__figure {
		margin-block-start: 0;
	}
	.hero:where(.hero--unworded.hero--frame-plain:not(.hero--bare)) {
		padding-block: 0;
	}
	:where(.hero--layout-picture-first.hero--frame-plain) .hero__figure:where(:has(> .hero__caption)) {
		padding-block-end: 0;
	}
	@media (max-width: 767.98px) {
		:where(.hero__crop[data-phone-crop='natural']) :global(.hero__media) {
			aspect-ratio: auto;
		}
		:where(.hero__crop[data-phone-crop='square']) :global(.hero__media) {
			aspect-ratio: 1;
		}
		:where(.hero__crop[data-phone-crop='wide']) :global(.hero__media) {
			aspect-ratio: 16 / 9;
		}
	}
</style>
