<script>
	/**
	 * Purlin's opening: a service sign above a job sheet. The copy sits on the sign's own ground, the photograph of the
	 * work runs to the screen's edge, and one ruled row of services (or practical details) closes the sign.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Harbour Plumbing',
		heading = 'Plumbing repairs in Harbour Bay',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Leaks, blocked drains and bathroom pipework. Tell us what needs fixing and which suburb you’re in.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		services = [],
		variant_tone = 'brand',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_oi = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const uid = $props.id();

	const primary = $derived(has(primaryLabel) && (has(primaryLink?.href) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink?.href) || so_editing));
	const wordsShown = $derived(has(lead) || primary || secondary);
	const pictured = $derived(!!image?.src || so_editing);
	// Keep the original list for the editor's per-item styles. A detail can stand in for an unfinished name.
	const named = (item) => so_editing || has(item.label) || has(item.note);
	const count = $derived((services ?? []).filter(named).length);

	// The illustrated rows have a limited number of attachment points. Keep every service on a longer list.
	const fixed = ['lift', 'under', 'columns', 'pipes', 'breakers', 'wall', 'survey'];
	const layout = $derived(fixed.includes(variant_layout) && count > 6 ? 'stacked' : variant_layout);
	const aside = $derived((layout === 'lift' || layout === 'under') && pictured && wordsShown);
	// Four columns are too thin on a phone, so each service gets a quarter of the picture, two by two.
	const quartered = $derived(layout === 'columns' && count === 4 && !!image?.src);
	// A pipe, a switch, a line to the car or a strip of the picture runs through these rows, which keep the size it needs.
	const tiled = $derived(!['pipes', 'breakers', 'lift', 'under', 'columns'].includes(layout));
	// On the lift, in the strips, behind the wipe, under the cables and inside the survey marks the names and lines follow the picture's own shape, so it takes no other.
	const shaped = $derived(!['lift', 'under', 'columns', 'wipe', 'wall', 'survey', 'swept', 'rise'].includes(layout));
	// The canvas also supplies a class for picking an unstyled part.
	const styled = (classes) => typeof classes === 'string' && classes.split(/\s+/).some((c) => c && !c.startsWith('so-part--'));
</script>

{#snippet picture()}
	{#if pictured}
	<figure class={['hero__figure', shaped && styled(so_o?.figure) && 'hero__figure--sized', shaped && so_o?.figure]}>
		<SoImage {image} eager={so_eager} sizes={['stacked', 'photo-first', 'plate', 'centered', 'pipes', 'portrait', 'breakers', 'lift', 'under', 'columns', 'wipe', 'wall', 'survey', 'swept', 'rise'].includes(variant_layout) ? (quartered || ['under', 'wall', 'survey', 'swept', 'rise'].includes(variant_layout) ? '(max-width: 599.98px) 200vw, 100vw' : '100vw') : '(min-width: 1024px) 50vw, 100vw'} frame={so_px?.media} class={['hero__media', so_o?.media]} />
		{#if layout === 'survey'}
			<!-- A surveyor's marks on the wall: the unit's outline, its corners, and how far it stands from everything around it. -->
			<svg class="hero__marks" viewBox="0 0 1536 1024" aria-hidden="true" focusable="false">
				<path class="hero__mark" stroke-dasharray="14 9" d="M562 332H978V462H562Z" />
				<path class="hero__mark" d="M590 434H950M590 434q4 14 18 14H932q14 0 18-14" />
				<path class="hero__mark" d="M176 397H544M996 397H1450M770 480V690M770 314V40M176 372V422M1450 372V422M745 690H795" />
				<path class="hero__mark" d="M198 386 176 397l22 11M522 386l22 11-22 11M1018 386l-22 11 22 11M1428 386l22 11-22 11M759 502l11-22 11 22M759 668l11 22 11-22M759 292l11 22 11-22" />
				<path class="hero__mark hero__mark--corner" d="M536 366V306H596M944 306H1004V366M1004 428V488H944M596 488H536V428" />
			</svg>
		{/if}
	</figure>
	{/if}
{/snippet}

<!-- A breaker on the board, its lever up, or down in the one that has tripped. -->
{#snippet breaker(on)}
	<svg class={['hero__breaker', on && 'hero__breaker--on']} aria-hidden="true" viewBox="0 0 72 176">
		<use href={'#' + uid + '-breaker'} />
		<path class="hero__breaker-light" d="M19 124H61V129H19Z" />
		<g class="hero__lever">
			<path fill="var(--breaker-lever)" d="M21 84H59V118H21Z" />
			<path fill="var(--breaker-lever-back)" d="M21 84H59V92H21Z" />
			<path fill="var(--breaker-lever-front)" d="M18 109H62V118H18Z" />
			<path stroke="var(--breaker-lever-back)" stroke-width="2.500" d="M27 97H53M27 103H53" />
		</g>
	</svg>
{/snippet}

<!-- The supporting line and the actions. -->
{#snippet words()}
	{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
	{#if primary || secondary}
		<div class={['hero__actions', so_o?.actions]}>
			{#if primary}
				<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
			{/if}
			{#if secondary}
				<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
			{/if}
		</div>
	{/if}
{/snippet}

<section
	class={[
		'hero',
		!pictured && !has(eyebrow) && !has(heading) && !wordsShown && !count && 'hero--empty',
		'so-section',
		`hero--tone-${variant_tone}`,
		`hero--layout-${layout}`,
		quartered && 'hero--quartered',
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if layout === 'breakers' && count > 0}
		<!-- One moulded breaker: its terminals' screws top and bottom, the raised face with I and O, and the slot its lever moves in. -->
		<svg class="hero__breaker-parts" aria-hidden="true" width="0" height="0">
			<symbol id={uid + '-breaker'} viewBox="0 0 72 176">
				<path fill="var(--breaker-body)" d="M3 0H69Q72 0 72 3V173Q72 176 69 176H3Q0 176 0 173V3Q0 0 3 0Z" />
				<path fill="var(--breaker-edge)" d="M67 0H69Q72 0 72 3V173Q72 176 69 176H67ZM0 141H72V145H0Z" />
				<path fill="var(--breaker-slot)" d="M25 7H47Q50 7 50 10V28Q50 31 47 31H25Q22 31 22 28V10Q22 7 25 7ZM25 150H47Q50 150 50 153V168Q50 171 47 171H25Q22 171 22 168V153Q22 150 25 150Z" />
				<path fill="var(--breaker-screw)" d="M45 19A9 9 0 1 1 27 19A9 9 0 1 1 45 19ZM45 160A9 9 0 1 1 27 160A9 9 0 1 1 45 160Z" />
				<path stroke="var(--breaker-slot)" stroke-width="3" d="M30 13.500 42 24.500M42 13.500 30 24.500M30 154.500 42 165.500M42 154.500 30 165.500" />
				<path fill="var(--breaker-face)" d="M0 38H72V135H0Z" />
				<path fill="var(--breaker-edge)" d="M0 135H72V141H0ZM67 41H72V135H67Z" />
				<path fill="none" stroke="var(--breaker-slot)" stroke-width="2.500" d="M9 56V66M9 106A5 5 0 1 0 9 116A5 5 0 1 0 9 106Z" />
				<path fill="var(--breaker-slot)" d="M22 46H58Q61 46 61 49V117Q61 120 58 120H22Q19 120 19 117V49Q19 46 22 46Z" />
			</symbol>
		</svg>
	{/if}
	<div class={['hero__container', so_o?.container]}>
		<!-- The cables come down the page and go on behind the photograph's plaster. -->
		{#if layout === 'wall' && pictured}<span class="hero__cables" aria-hidden="true"><span class="hero__cable"></span><span class="hero__cable"></span></span>{/if}
		{#if has(eyebrow) || has(heading) || (!aside && wordsShown) || so_editing}
			<div class={['hero__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						this={headingLevel}
						data-so-text={so_text?.('heading')}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
						class={['hero__heading', so_o?.heading]}
					>{heading}</svelte:element>
				{/if}
				{#if !aside}{@render words()}{/if}
			</div>
		{/if}
		<!-- On a wide screen the car leaves the details a place beside or beneath it. Keep them in flow as they grow. -->
		{#if aside}<div class="hero__aside">{@render words()}</div>{/if}
		<!-- The picture always follows the copy in the document, so a phone reads the proposition first; the layout options
		     place it on wide screens only. -->
		{@render picture()}
		{#if count > 0}
			<ul class={['hero__services', so_o?.services]} style:--hero-count={count}>
				{#each services as item, n (item.id)}
					{#if named(item)}
						<li class={['hero__service', has(item.image) && 'hero__service--pictured', tiled && so_o?.service, tiled && so_oi?.[item.id]?.service]}>
							{#if quartered}<span class="hero__service-quarter" aria-hidden="true"><SoImage image={{ ...image, alt: '' }} eager={so_eager} sizes="200vw" /></span>{/if}
							{#if has(item.image)}<span class={['hero__service-picture', so_o?.servicePicture, so_oi?.[item.id]?.servicePicture]}><SoImage image={item.image} eager={so_eager} sizes="(min-width: 1024px) 25vw, 50vw" class={['hero__service-image', so_o?.serviceImage]} /></span>{/if}
							{#if layout === 'breakers'}{@render breaker(n > 0)}{/if}
							<span class="hero__service-copy">
								{#if has(item.label) || so_editing}
									<SoLink data-so-text={so_text?.('services.label', item.id)} link={item.link} appearance="plain" class={['hero__service-name', so_o?.serviceName]}>{item.label}</SoLink>
									{#if has(item.note)}<span data-so-text={so_text?.('services.note', item.id)} class={['hero__service-note', so_o?.serviceNote]}>{item.note}</span>{/if}
								{:else}
									<SoLink data-so-text={so_text?.('services.note', item.id)} link={item.link} appearance="plain" class={['hero__service-name', so_o?.serviceName]}>{item.note}</SoLink>
								{/if}
							</span>
							{#if has(item.link)}<SoIcon name="arrow-right" class="hero__service-arrow" />{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * The sign is one board across the screen: a solid ground carrying a heavy heading, the photograph flush against it
	 * and out to the edge, and the job sheet, a light strip of ruled choices, closing it. Nothing floats and nothing is
	 * framed. The layouts move the photograph: at the end, at the start, as a band under or over the copy, or behind it.
	 * Services beside the copy turns the strip into a tall list of large rows.
	 */
	:where(.hero--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); --hero-quiet: var(--so-color-muted); }
	:where(.hero--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); --hero-quiet: var(--so-color-muted); }
	:where(.hero--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	/* The sign's own colours, or the site's brand where its theme has no sign. */
	:where(.hero--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}

	/* The sign turned inside out: its button's colour is the ground, and its own ground is the button. */
	:where(.hero--tone-reversed) {
		background-color: var(--so-color-sign-action, var(--so-color-brand-strong));
		color: var(--so-color-on-sign-action, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-sign, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign, var(--so-color-brand-strong));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-sign, var(--so-color-on-brand)) 88%, var(--so-color-sign-action, var(--so-color-brand)));
		--so-eyebrow-mark: currentColor;
	}

	.hero { --hero-reach: 100; --hero-stroke: 55; --hero-rise: 41; container-type: inline-size; align-content: center; }
	.hero:where(.hero--empty) { display: none; }
	.hero__container {
		--hero-split: 7;
		--hero-car-scale: 100;
		--hero-wipe-clearance: 0;
		--hero-portrait-scale: 100;
		--hero-pipe-scale: 100;
		--hero-band: 36;
		--hero-cable: 100;
		--hero-headline: 100;
		/* From the content's edge to the screen's: the page gutter, and whatever is left over on a wide screen. */
		--hero-edge: max(var(--so-container-gutter), calc((100cqi - var(--so-container-content)) / 2));
		display: grid;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.hero__content { display: grid; align-content: center; gap: var(--so-space-md); min-width: 0; padding-block: var(--so-space-xl); }
	.hero__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-sm);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.hero__eyebrow::before { content: ''; flex: none; width: 0.9em; height: 0.9em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.hero__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.hero__lead {
		max-width: 30em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--hero-quiet, color-mix(in srgb, currentColor 88%, transparent));
	}
	.hero__actions { display: flex; flex-wrap: wrap; gap: var(--so-space-sm); margin-block-start: var(--so-space-xs); }
	.hero__figure { position: relative; margin: 0; margin-inline: calc(-1 * var(--hero-edge)); min-width: 0; aspect-ratio: 3 / 2; overflow: hidden; background: var(--so-color-surface-alt); }
	/* The picture (or its stand-in) fills the frame whatever its own size. A published page wraps the image in a
	   <picture>, which has no box of its own, so every rule here is the image's. */
	:where(.hero__figure) :global(img), :where(.hero__figure) :global(.so-img--placeholder) { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; border: 0; border-radius: 0; aspect-ratio: auto; }

	/* The job sheet: a light strip across the screen. Each row or cell is a square marker, a strong name, a line of detail
	   and an arrow at the end edge when it goes somewhere; the whole of it is the link's target. */
	.hero__services { --hero-breaker-scale: 100;
		--hero-sheet-rule: color-mix(in srgb, currentColor 20%, transparent);
		display: grid;
		align-content: stretch;
		margin: 0;
		margin-inline: calc(-1 * var(--hero-edge));
		padding: 0;
		padding-inline: var(--hero-edge);
		list-style: none;
		background: var(--so-color-sheet, var(--so-color-surface));
		color: var(--so-color-on-sheet, var(--so-color-text));
	}
	.hero__service {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		column-gap: var(--so-space-sm);
		min-height: 4rem;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--hero-sheet-rule);
	}
	.hero__service:where(:first-child) { border-block-start: 0; }
	.hero__service-copy { display: grid; grid-template-columns: auto minmax(0, 1fr); justify-items: start; align-items: center; column-gap: var(--so-space-sm); row-gap: 0.15em; min-width: 0; }
	.hero__service-copy::before { content: ''; width: 0.7rem; height: 0.7rem; background: var(--so-color-sheet-mark, var(--so-color-accent)); }
	:where(.hero__service) :global(.hero__service-name) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.15;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		color: inherit;
		text-decoration: none;
	}
	:where(.hero__service) :global(a.hero__service-name)::after { content: ''; position: absolute; inset: 0; }
	.hero__service-note { grid-column: 2; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: color-mix(in srgb, currentColor 84%, transparent); }
	:where(.hero__service) :global(.hero__service-arrow) { width: 1.35rem; height: 1.35rem; }
	:where(.hero__service) :global(.hero__service-arrow:where(:dir(rtl))) { scale: -1 1; }
	:where(.hero__service) :global(a.hero__service-name:where(:focus-visible)) { outline: none; }
	:where(.hero__service) :global(a.hero__service-name:where(:focus-visible))::after { outline: 2px solid currentColor; outline-offset: -3px; }
	@media (hover: hover) {
		:where(.hero__service:has(:global(a:hover))) :global(.hero__service-name) { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		:where(.hero__service) :global(.hero__service-arrow) { transition: translate 150ms cubic-bezier(0.2, 0, 0, 1); }
		:where(.hero__service:has(:global(a:hover))) :global(.hero__service-arrow) { translate: 4px 0; }
		:where(.hero__service:has(:global(a:hover))) :global(.hero__service-arrow:where(:dir(rtl))) { translate: -4px 0; }
	}

	/* Under a picture the marker and the arrow keep to the name's first line, however many lines it takes. */
	.hero__service:where(.hero__service--pictured) { align-items: start; }
	:where(.hero__service--pictured) .hero__service-copy { align-items: start; }
	:where(.hero__service--pictured) .hero__service-copy::before { margin-block-start: 0.3em; }
	.hero__service-picture { position: relative; grid-column: 1 / -1; aspect-ratio: 4 / 3; margin-block-end: var(--so-space-sm); overflow: hidden; border-radius: var(--so-radius-lg); background: var(--so-color-surface-alt); }
	:where(.hero__service-picture) :global(img) { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }

	:where(.hero--layout-pictures) .hero__service-copy::before { background: var(--so-eyebrow-mark, var(--so-color-brand)); }

	/* The photograph first: over the copy at every size. */
	:where(.hero--layout-photo-first, .hero--layout-plate, .hero--layout-media-start, .hero--layout-framed) .hero__figure { grid-row: 1; }
	@media (max-width: 1023.98px) {
		:where(.hero--layout-framed) .hero__figure { margin-block-start: var(--so-container-gutter); margin-inline: 0; border-radius: var(--so-radius-lg); }
		:where(.hero--layout-centered) .hero__content { justify-items: center; text-align: center; }
		/* Choices in pictures keep to a short board of two by two, close enough to the sign to be part of it. */
		:where(.hero--layout-pictures) .hero__services { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--so-space-md) var(--so-space-sm); padding-block-end: var(--so-space-lg); background: none; color: inherit; }
		:where(.hero--layout-pictures) .hero__service { align-content: start; min-height: 44px; padding: 0; border: 0; }
		:where(.hero--layout-pictures) .hero__service-picture { margin-block-end: var(--so-space-xs); }
		/* The sign on the photograph keeps clear wall beside the work for the sign; with the sign under it, the picture
		   closes in on its end side, where the work is. */
		:where(.hero--layout-plate .hero__figure) :global(img) { inset-inline-start: auto; width: 140%; }
		/* Services beside the copy stay a board of two by two. */
		:where(.hero--layout-selector) .hero__services { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-lg); }
		:where(.hero--layout-selector) .hero__service:where(:nth-child(2)) { border-block-start: 0; }
	}
	@media (max-width: 599.98px) {
		.hero__content { gap: var(--so-space-sm); padding-block: var(--so-space-lg); }
		:where(.hero--layout-photo-first, .hero--layout-plate, .hero--layout-media-start, .hero--layout-framed) .hero__figure { aspect-ratio: 5 / 2; }
		:where(.hero--layout-photo-first, .hero--layout-plate, .hero--layout-media-start, .hero--layout-framed) .hero__content { padding-block-start: var(--so-space-md); }
		:where(.hero--layout-pictures, .hero--layout-selector) .hero__service-note { display: none; }
		:where(.hero--layout-plate) .hero__figure { aspect-ratio: 2 / 1; }
		/* With the services beside the copy the photograph comes straight under the actions, tall enough to show who is at
		   work, and the services close the sign under it. */
		:where(.hero--layout-selector) .hero__figure { aspect-ratio: 3 / 2; }
		/* Beside each other the names start on one line, each mark at its first line. */
		.hero__service:where(.hero--layout-selector *), .hero__service-copy:where(.hero--layout-selector *) { align-items: start; }
		.hero__service-copy:where(.hero--layout-selector *)::before { margin-block-start: 0.4em; }
		/* Four short names with nothing under them stand two by two, so they come sooner. */
		.hero__services:where(.hero--layout-stacked :has(> :nth-child(4):last-child):not(:has(.hero__service-note))) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-md); }
		.hero__service:where(.hero--layout-stacked :has(> :nth-child(4):last-child):not(:has(.hero__service-note)) > :nth-child(2)) { border-block-start: 0; }
		:where(.hero--layout-pictures, .hero--layout-selector) :global(.hero__service-name) { font-size: var(--so-text-body-size); }
		.hero__actions { flex-direction: column; align-items: stretch; }
		:where(.hero__actions) :global(.so-btn) { width: 100%; }
	}
	@media (min-width: 600px) and (max-width: 1023.98px) {
		.hero__figure { aspect-ratio: 2 / 1; }
		/* Over the copy it is shallower, so the headline and its actions share the first screen. */
		:where(.hero--layout-plate) .hero__figure { aspect-ratio: 5 / 2; }
		.hero__services { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		.hero__service:where(:nth-child(2)) { border-block-start: 0; }
		/* Three share one row rather than leave a hole in a second. */
		.hero__services:where(:has(> :nth-child(3):last-child)) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.hero__service:where(:nth-child(3):last-child) { border-block-start: 0; }
		/* Names start on one line when one of them wraps, each mark beside its first line. */
		:where(.hero__services:has(> :nth-child(3):last-child)) > .hero__service { align-items: start; padding-block: var(--so-space-md); }
		:where(.hero__services:has(> :nth-child(3):last-child)) .hero__service-copy { align-items: start; }
		:where(.hero__services:has(> :nth-child(3):last-child)) .hero__service-copy::before { margin-block-start: 0.3em; }
		:where(.hero__services:has(> :nth-child(3):last-child)) :global(.hero__service-arrow) { width: 1rem; height: 1rem; }
		:where(.hero__services:has(> :nth-child(3):last-child)) :global(.hero__service-name) { font-size: calc(var(--so-text-body-size) * 1.1); }
	}
	@media (min-width: 1024px) {
		.hero__container {
			--hero-columns: max(2, var(--so-grid-columns));
			--hero-span: round(max(1, min(var(--hero-columns) - 1, var(--hero-columns) * var(--hero-split) / 12)), 1);
			--hero-line: calc(var(--hero-span) + 1);
			/* With the header above it, the sign and its job sheet close on a laptop's first screen (800 px). */
			min-height: var(--so-opening-height, 42.4375rem);
			grid-template-columns: repeat(var(--hero-columns), minmax(0, 1fr));
			grid-template-rows: minmax(0, 1fr) auto;
			column-gap: var(--so-grid-gutter);
		}
		.hero__content { grid-row: 1; grid-column: 1 / var(--hero-line); padding-block: var(--so-space-2xl); }
		.hero__figure { grid-row: 1; grid-column: var(--hero-line) / -1; margin-inline: 0 calc(-1 * var(--hero-edge)); aspect-ratio: auto; }
		:where(.hero--layout-default) .hero__content:where(:not(:only-child)) { padding-inline-end: var(--so-space-lg); }
		/* A shape set for phones alone leaves a desktop without one, so each kind of opening has its own to fall back on. */
		.hero__figure:where(.hero__figure--sized) { align-self: center; aspect-ratio: 3 / 2; }
		.hero__figure:where(:is(.hero--layout-stacked, .hero--layout-photo-first, .hero--layout-centered) .hero__figure--sized) { aspect-ratio: 5 / 2; }
		.hero__figure:where(.hero--layout-plate .hero__figure--sized) { aspect-ratio: 2 / 1; }
		/* Across the whole sign the headline keeps the lines it has on a laptop, however wide the screen. */
		.hero__heading:where(.hero--layout-stacked *, .hero--layout-photo-first *) { font-size: min(var(--so-text-display-size), 7.6 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); }
		.hero__heading:where(.hero--layout-stacked *) { font-size: calc(var(--hero-headline) / 100 * min(var(--so-text-display-size), 7.6 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter)))); }
		/* Under a photograph the headline has the line beside it, so it stays a size that keeps the services in the first screen. */
		.hero__heading:where(.hero--layout-photo-first *) { font-size: min(var(--so-text-display-size), 6 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); }
		/* Beside a photograph the headline has part of the width: a look with very large type steps down to the copy's own
		   columns, so no word breaks and the choices stay on the first screen. */
		.hero__heading:where(:is(.hero--layout-default, .hero--layout-media-start, .hero--layout-framed, .hero--layout-selector, .hero--layout-plate) .hero__container:has(> .hero__figure) *) { font-size: min(var(--so-text-display-size), var(--hero-span) / var(--hero-columns) * 12.25 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); }

		/* The sheet's cells stand side by side, a hairline between them. */
		.hero__services { grid-row: -2; grid-column: 1 / -1; grid-template-columns: repeat(var(--hero-count), minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		.hero__service { min-height: 7.25rem; border-block-start: 0; padding-block: var(--so-space-md); }
		.hero__service:where(:not(:first-child)) { border-inline-start: 1px solid var(--hero-sheet-rule); margin-inline-start: calc(var(--so-grid-gutter) / -2); padding-inline-start: calc(var(--so-grid-gutter) / 2); }
		.hero__services:where(:has(> :nth-child(5))) { grid-template-columns: repeat(3, minmax(0, 1fr)); }

		/* The picture first: the copy keeps its columns, at the end. */
		:where(.hero--layout-media-start) .hero__container { --hero-line: calc(var(--hero-columns) - var(--hero-span) + 1); }
		:where(.hero--layout-media-start) .hero__content { grid-column: var(--hero-line) / -1; padding-inline-start: var(--so-space-lg); }
		:where(.hero--layout-media-start) .hero__figure { grid-column: 1 / var(--hero-line); margin-inline: calc(-1 * var(--hero-edge)) 0; }

		/* Photograph as a band, under the copy or over it: the heading takes the copy's share, the lead and actions the rest. */
		:where(.hero--layout-stacked) .hero__container { grid-template-rows: auto minmax(16rem, 1fr) auto; }
		:where(.hero--layout-photo-first) .hero__container { grid-template-rows: minmax(18rem, 1fr) auto auto; }
		:where(.hero--layout-stacked, .hero--layout-photo-first) .hero__content {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			row-gap: var(--so-space-md);
			align-items: end;
			padding-block: var(--so-space-xl);
		}
		:where(.hero--layout-stacked .hero__content, .hero--layout-photo-first .hero__content) > * { grid-column: 1 / var(--hero-line); }
		:where(.hero--layout-stacked .hero__content, .hero--layout-photo-first .hero__content) > .hero__eyebrow { grid-row: 1; }
		:where(.hero--layout-stacked .hero__content, .hero--layout-photo-first .hero__content) > .hero__heading { grid-row: 2 / span 2; align-self: end; }
		:where(.hero--layout-stacked .hero__content, .hero--layout-photo-first .hero__content) > .hero__lead { grid-row: 2; grid-column: var(--hero-line) / -1; }
		:where(.hero--layout-stacked .hero__content, .hero--layout-photo-first .hero__content) > .hero__actions { grid-row: 3; grid-column: var(--hero-line) / -1; margin-block-start: 0; }
		/* Under the sign the photograph leaves the heading the whole width, with the lead and actions on one line below it. */
		:where(.hero--layout-stacked .hero__content) > .hero__heading { grid-row: 2; grid-column: 1 / -1; }
		:where(.hero--layout-stacked .hero__content) > .hero__lead { grid-row: 3; grid-column: 1 / var(--hero-line); align-self: center; }
		:where(.hero--layout-stacked .hero__content) > .hero__actions { grid-row: 3; justify-content: flex-end; align-self: center; }
		:where(.hero--layout-stacked, .hero--layout-photo-first) .hero__figure { grid-column: 1 / -1; margin-inline: calc(-1 * var(--hero-edge)); min-height: 20cqi; }
		:where(.hero--layout-stacked) .hero__figure { grid-row: 2; }
		:where(.hero--layout-photo-first) .hero__figure { grid-row: 1; }
		:where(.hero--layout-photo-first) .hero__content { grid-row: 2; }
		:where(.hero--layout-stacked, .hero--layout-photo-first) .hero__services { grid-row: 3; }
		:where(.hero--layout-stacked, .hero--layout-photo-first) .hero__service { min-height: 4rem; padding-block: var(--so-space-sm); }

		/* Sign on the photograph: the picture fills the board and the sign is fixed over its start corner, standing on the sheet. */
		:where(.hero--layout-plate) .hero__figure { grid-row: 1 / span 2; grid-column: 1 / -1; margin-inline: calc(-1 * var(--hero-edge)); }
		:where(.hero--layout-plate) .hero__content {
			grid-row: 2;
			position: relative;
			z-index: 1;
			align-self: end;
			padding-block: var(--so-space-xl);
			padding-inline-end: var(--so-space-xl);
			margin-inline-start: calc(-1 * var(--hero-edge));
			padding-inline-start: var(--hero-edge);
			background: inherit;
		}
		:where(.hero--layout-plate) .hero__container { grid-template-rows: minmax(5rem, 1fr) auto auto; background: inherit; }

		/* Services beside the copy: the strip stands up as a list of large rows, under the photograph when there is one. */
		:where(.hero--layout-selector) .hero__services {
			grid-row: 1;
			grid-column: var(--hero-line) / -1;
			grid-template-columns: minmax(0, 1fr);
			grid-auto-rows: minmax(0, 1fr);
			margin-inline-start: 0;
			padding-inline-start: var(--so-space-xl);
		}
		:where(.hero--layout-selector) .hero__service { min-height: 0; margin: 0; padding-inline: 0; border-inline-start: 0; }
		:where(.hero--layout-selector) .hero__service:where(:not(:first-child)) { border-block-start: 1px solid var(--hero-sheet-rule); }
		:where(.hero--layout-selector) .hero__container:where(:has(> .hero__figure)) { grid-template-rows: minmax(16rem, 1fr) auto; }
		:where(.hero--layout-selector .hero__service) :global(.hero__service-name) { font-size: calc(var(--so-text-h3-size) * 1.3); }
		:where(.hero--layout-selector) .hero__content { grid-row: 1 / -1; padding-inline-end: var(--so-space-lg); }
		:where(.hero--layout-selector .hero__container:has(> .hero__figure)) > .hero__services { grid-row: 2; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-auto-rows: auto; padding-inline-start: var(--so-space-lg); }
		.hero__service:where(.hero--layout-selector .hero__figure ~ .hero__services > *) { min-height: 6.25rem; border-block-start: 0; }
		:where(.hero--layout-selector .hero__container:has(> .hero__figure) .hero__service) :global(.hero__service-name) { font-size: var(--so-text-h3-size); }
		.hero__service:where(.hero--layout-selector .hero__figure ~ .hero__services > :nth-child(n + 3)) { border-block-start: 1px solid var(--hero-sheet-rule); }

		/* A framed photograph: set into the sign with the sign's ground all round it, rather than run to the edge. */
		:where(.hero--layout-framed) .hero__figure { margin: var(--so-space-2xl) 0; border-radius: var(--so-radius-lg); }
		:where(.hero--layout-framed) .hero__content { padding-inline-end: var(--so-space-xl); }

		/* A short centred sign over one wide photograph, the choices ruled under it. */
		:where(.hero--layout-centered) .hero__container { grid-template-rows: auto minmax(23.5rem, 1fr) auto; }
		:where(.hero--layout-centered) .hero__content { grid-row: 1; grid-column: 1 / -1; max-width: none; justify-items: center; text-align: center; row-gap: var(--so-space-xs); padding-inline: 0; padding-block: var(--so-space-lg) var(--so-space-md); }
		:where(.hero--layout-centered) .hero__actions { justify-content: center; }
		:where(.hero--layout-centered) .hero__figure { grid-row: 2; grid-column: 1 / -1; margin-inline: calc(-1 * var(--hero-edge)); }
		:where(.hero--layout-centered) .hero__services { grid-row: 3; }
		:where(.hero--layout-centered) .hero__service { min-height: 4.5rem; }
		/* Services in pictures: a short centred sign, and the choices as a row of photographs standing on it. */
		:where(.hero--layout-pictures) .hero__container { grid-template-rows: auto auto; }
		:where(.hero--layout-pictures) .hero__content { grid-column: 1 / -1; max-width: none; justify-items: center; text-align: center; padding-block: var(--so-space-xl); }
		:where(.hero--layout-pictures) .hero__actions { justify-content: center; }
		:where(.hero--layout-pictures) .hero__services { background: none; color: inherit; padding-block-end: var(--so-space-xl); }
		:where(.hero--layout-pictures) .hero__service { align-content: start; min-height: 44px; margin: 0; padding: 0; border: 0; }
		/* Four choices lead with the first: its picture runs twice as wide, all four on one line. */
		:where(.hero--layout-pictures) .hero__services:where(:has(> :nth-child(4):last-child)) { grid-template-columns: minmax(0, 2fr) repeat(3, minmax(0, 1fr)); column-gap: var(--so-space-sm); }
		.hero__service-picture:where(.hero__services:has(> :nth-child(4):last-child) *) { aspect-ratio: auto; height: 15rem; }
		/* The wide crop keeps to the top of the picture, where a face is. */
		:where(.hero__services:has(> :nth-child(4):last-child) > :first-child .hero__service-picture) :global(img) { object-position: 50% 12%; }
		:where(.hero--layout-pictures) .hero__figure { display: none; }

		/* No picture: the copy takes the whole width, whichever layout. */
		.hero__container:where(:not(:has(> .hero__figure)):not(:is(.hero--layout-selector, .hero--layout-pictures) *)) { min-height: 0; grid-template-rows: auto auto; }
		.hero__content:where(:not(:has(~ .hero__figure)):not(:is(.hero--layout-selector, .hero--layout-pictures) *)) { grid-row: 1; grid-column: 1 / -1; max-width: 56rem; margin-inline: 0; padding: var(--so-space-3xl) 0; }
		.hero__content:where(.hero--layout-centered :not(:has(~ .hero__figure))) { justify-self: center; }
		/* Across the whole sign the line and the actions still stand beside each other, so the words keep its full width. */
		.hero__content:where(:is(.hero--layout-stacked, .hero--layout-photo-first) :not(:has(~ .hero__figure))) { max-width: none; }
	}
	/* The pipe: one run of it comes in at the top of the sign, turns under the headline and drops to each service. It is drawn in the sign's button colour, which always stands out on the sign. The photograph lies
	   under the services, so the run seems to carry on into it. */
	.hero__container:where(.hero--layout-pipes *) {
		/* Whole pixels, so the pieces of the run meet without a step. */
		--hero-pipe: round(clamp(1.1rem, 2.3cqi, 2.1rem) * var(--hero-pipe-scale) / 100, 2px);
		--hero-bend: round(2.6 * var(--hero-pipe), 1px);
		--hero-drop: round(clamp(2.75rem, 4.6cqi, 4.25rem), 1px);
		--hero-pipe-ink: var(--so-surface-ink, var(--so-color-brand));
		/* A collar is the pipe's colour a shade deeper, a little wider than the pipe. */
		--hero-collar: color-mix(in srgb, var(--hero-pipe-ink) 76%, var(--so-surface-ink-text, var(--so-color-on-brand)));
		grid-template-columns: minmax(0, 1fr);
	}
	.hero__services:where(.hero--layout-pipes *) { background: none; color: inherit; }
	.hero__service:where(.hero--layout-pipes *) { border: 0; }
	.hero__service-copy:where(.hero--layout-pipes *) { grid-template-columns: minmax(0, 1fr); }
	.hero__service-copy:where(.hero--layout-pipes *)::before { display: none; }
	.hero__service-note:where(.hero--layout-pipes *) { grid-column: 1; }
	/* The pipe's pieces are drawn over the row, which is the link's target: a tap on them reaches the link. */
	:where(.hero--layout-pipes) .hero__service::before, :where(.hero--layout-pipes) .hero__service::after { content: ''; position: absolute; pointer-events: none; }
	@media (max-width: 1023.98px) {
		/* Narrow, the same run stands upright: down the end edge beside the words, back across under them, and down the start
		   edge to each service in turn. The photograph follows it. */
		.hero__figure:where(.hero--layout-pipes *) { order: 1; }
		.hero__content:where(.hero--layout-pipes:has(.hero__services) *) { position: relative; gap: var(--so-space-sm); padding-block: var(--so-space-md) calc(var(--hero-pipe) + var(--so-space-md)); padding-inline-end: calc(var(--hero-pipe) + var(--so-space-sm)); }
		.hero__content:where(.hero--layout-pipes:has(.hero__services) *)::before {
			content: '';
			position: absolute;
			inset-block: 0;
			inset-inline: var(--hero-bend) 0;
			border: solid var(--hero-pipe-ink);
			border-block-width: 0 var(--hero-pipe);
			border-inline-width: 0 var(--hero-pipe);
			border-end-end-radius: var(--hero-bend);
			pointer-events: none;
		}
		.hero__content:where(.hero--layout-pipes:has(.hero__services) *)::after { content: ''; position: absolute; inset-block-start: var(--so-space-md); inset-inline-end: -0.25rem; width: calc(var(--hero-pipe) + 0.5rem); height: 0.5rem; background: var(--hero-collar); }
		.hero__heading:where(.hero--layout-pipes *) { font-size: min(var(--so-text-display-size), 10.6cqi); }
		/* One button: the other action is a quiet line under it. */
		:where(.hero--layout-pipes .hero__actions) :global(.so-btn--secondary) { min-height: 2.75rem; padding-block: 0; border-color: transparent; background: none; color: inherit; text-decoration: underline; text-underline-offset: 0.3em; }
		.hero__services:where(.hero--layout-pipes *) { position: relative; grid-template-columns: minmax(0, 1fr); padding-block: var(--hero-bend) var(--so-space-md); margin-block-start: calc(-1 * var(--hero-pipe)); }
		/* The bend into the list. Each row carries the run on down beside it, and the last row only to its own middle,
		   where the run turns into it, so nothing runs on under the turn however many lines that row takes. */
		.hero__services:where(.hero--layout-pipes *)::before {
			content: '';
			position: absolute;
			inset-block: 0 auto;
			block-size: var(--hero-bend);
			inset-inline: var(--hero-edge) calc(var(--hero-edge) + var(--hero-bend));
			border: solid var(--hero-pipe-ink);
			border-block-width: var(--hero-pipe) 0;
			border-inline-width: var(--hero-pipe) 0;
			border-start-start-radius: var(--hero-bend);
			pointer-events: none;
		}
		.hero__service:where(.hero--layout-pipes *) { min-height: 4.2rem; padding-inline-start: calc(var(--hero-pipe) + 2.6rem); background: linear-gradient(var(--hero-pipe-ink), var(--hero-pipe-ink)) 0 0 / var(--hero-pipe) 100% no-repeat; }
		.hero__service:where(.hero--layout-pipes *):where(:last-child) { background-size: var(--hero-pipe) 50%; }
		.hero__service:where(.hero--layout-pipes *):where(:dir(rtl)) { background-position-x: 100%; }
		:where(.hero--layout-pipes) .hero__service::before { inset-block-start: calc(50% - var(--hero-pipe) / 2); inset-inline-start: calc(var(--hero-pipe) / 2); width: calc(var(--hero-pipe) / 2 + 1.4rem); height: var(--hero-pipe); background: var(--hero-pipe-ink); }
		:where(.hero--layout-pipes) .hero__service::after { inset-block-start: calc(50% - var(--hero-pipe) / 2 - 0.2rem); inset-inline-start: calc(var(--hero-pipe) + 1.2rem); width: 0.5rem; height: calc(var(--hero-pipe) + 0.4rem); background: var(--hero-collar); }
		.hero__service:where(.hero--layout-pipes *):where(:last-child)::before { border-end-start-radius: calc(var(--hero-pipe) / 2); inset-inline-start: 0; width: calc(var(--hero-pipe) + 1.4rem); }
	}
	@media (min-width: 1024px) {
		.hero__container:where(.hero--layout-pipes .hero__container, .hero--layout-pipes .hero__container:not(:has(> .hero__figure))) { min-height: 0; grid-template-rows: auto auto auto; }
		/* The run itself, around the copy: down the end edge and along the foot. */
		.hero__container:where(.hero--layout-pipes:has(.hero__services) *)::before {
			content: '';
			grid-area: 1 / 1;
			margin-inline-start: var(--hero-bend);
			border: solid var(--hero-pipe-ink);
			border-block-width: 0 var(--hero-pipe);
			border-inline-width: 0 var(--hero-pipe);
			border-end-end-radius: var(--hero-bend);
			pointer-events: none;
		}
		.hero__container:where(.hero--layout-pipes:has(.hero__services) *)::after {
			content: '';
			grid-area: 1 / 1;
			justify-self: end;
			width: calc(var(--hero-pipe) + 0.9rem);
			height: 0.7rem;
			margin-block-start: 2.25rem;
			margin-inline-end: -0.45rem;
			background: var(--hero-collar);
		}
		.hero__content:where(.hero--layout-pipes *, .hero--layout-pipes :not(:has(~ .hero__figure))) {
			grid-area: 1 / 1;
			grid-template-columns: minmax(0, 1fr) auto;
			max-width: none;
			padding-block: var(--so-space-xl) calc(var(--hero-pipe) + var(--so-space-xl));
			padding-inline: 0 calc(var(--hero-pipe) + var(--so-space-xl));
		}
		:where(.hero--layout-pipes .hero__content) > * { grid-column: 1 / -1; }
		:where(.hero--layout-pipes .hero__content) > .hero__lead { grid-column: 1; align-self: center; }
		:where(.hero--layout-pipes .hero__content) > .hero__actions { grid-column: 2; align-self: center; margin: 0; }
		.hero__heading:where(.hero--layout-pipes *) { font-size: min(calc(var(--so-text-display-size) * 1.5), 8.7 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); line-height: 0.96; }
		.hero__services:where(.hero--layout-pipes *) { grid-area: 2 / 1; grid-template-columns: repeat(var(--hero-count), minmax(0, 1fr)); padding-block-end: var(--so-space-lg); }
		.hero__service:where(.hero--layout-pipes *, .hero--layout-pipes :not(:first-child)) { align-items: start; min-height: 0; margin: 0; padding: calc(var(--hero-drop) + var(--so-space-sm)) 0 0; border: 0; }
		:where(.hero--layout-pipes) .hero__service::before { inset-block-start: 0; inset-inline-start: 0; width: var(--hero-pipe); height: var(--hero-drop); background: var(--hero-pipe-ink); }
		/* The run's far end bends down into the first drop. */
		.hero__service:where(.hero--layout-pipes *):where(:first-child)::before {
			inset-block-start: calc(-1 * var(--hero-pipe));
			width: var(--hero-bend);
			height: calc(var(--hero-drop) + var(--hero-pipe));
			border: solid var(--hero-pipe-ink);
			border-block-width: var(--hero-pipe) 0;
			border-inline-width: var(--hero-pipe) 0;
			border-start-start-radius: var(--hero-bend);
			background: none;
		}
		:where(.hero--layout-pipes) .hero__service::after { inset-block-start: calc(var(--hero-drop) - 0.7rem); inset-inline-start: -0.45rem; width: calc(var(--hero-pipe) + 0.9rem); height: 0.7rem; background: var(--hero-collar); }
		:where(.hero--layout-pipes .hero__service) :global(.hero__service-name) { font-size: calc(var(--so-text-h3-size) * 1.15); }
		/* Five or six services have narrow places: their names step down so no word breaks. */
		:where(.hero--layout-pipes .hero__services:has(> :nth-child(5)) .hero__service) :global(.hero__service-name) { font-size: clamp(0.86 * var(--so-text-body-size), 1.45cqi, var(--so-text-h3-size)); }
		.hero__figure:where(.hero--layout-pipes *) { grid-area: 3 / 1; margin-inline: calc(-1 * var(--hero-edge)); aspect-ratio: 5 / 2; }
	}

	/* The dial: the photograph in a thermostat's round face, its ring of marks running from cold to warm. */
	.hero__figure:where(.hero--layout-dial *) { overflow: visible; background: none; }
	.hero__figure:where(.hero--layout-dial *)::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--so-radius-pill);
		background: conic-gradient(from 224.4deg, color-mix(in srgb, currentColor 38%, transparent), currentColor 45deg 110deg, var(--so-eyebrow-mark, var(--so-color-accent)) 190deg 271.2deg, transparent 0);
		mask: repeating-conic-gradient(from 224.4deg, currentColor 0 1.2deg, transparent 0 4.5deg), radial-gradient(closest-side, transparent 90%, currentColor 90.2% 99.4%, transparent 99.6%);
		mask-composite: intersect;
	}
	/* The setting: one long pointer across the ring, on the warm side. */
	.hero__figure:where(.hero--layout-dial *)::after { content: ''; position: absolute; inset-block-start: -1%; inset-inline-start: calc(50% - 1.2%); width: 2.4%; height: 51%; background: linear-gradient(var(--so-eyebrow-mark, var(--so-color-accent)) 24%, transparent 0); transform-origin: 50% 100%; rotate: 54deg; }
	:where(.hero--layout-dial .hero__figure) :global(:is(img, .so-img--placeholder)) { inset: 7.5%; width: 85%; height: 85%; border-radius: var(--so-radius-pill); overflow: hidden; }
	.hero__services:where(.hero--layout-dial *) { background: none; color: inherit; }
	.hero__service-copy:where(.hero--layout-dial *)::before { background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	@media (max-width: 1023.98px) {
		/* Narrow, the upper half of the dial stands on the copy, as a gauge. */
		.hero__figure:where(.hero--layout-dial *) { grid-row: 1; width: min(100%, 34rem); margin: var(--so-space-md) auto 0; aspect-ratio: 1; margin-block-end: calc(-0.4 * min(100%, 34rem)); clip-path: inset(0 0 40% 0); }
	}
	@media (min-width: 1024px) {
		.hero:where(.hero--layout-dial) { overflow: clip; }
		.hero__container:where(.hero--layout-dial .hero__container) { grid-template-rows: minmax(0, 1fr) auto; }
		.hero__figure:where(.hero--layout-dial *) { grid-row: 1 / -1; grid-column: var(--hero-line) / -1; align-self: center; justify-self: end; width: min(100% + var(--so-container-gutter) - var(--so-space-sm), var(--so-opening-height, 42.4375rem) - var(--so-space-lg)); margin: 0; margin-inline-end: calc(var(--so-space-sm) - var(--so-container-gutter)); aspect-ratio: 1; }
		.hero__content:where(.hero--layout-dial *) { padding-block: var(--so-space-xl) var(--so-space-lg); }
		.hero__services:where(.hero--layout-dial *) { grid-row: 2; grid-column: 1 / var(--hero-line); margin-inline: 0; padding-inline: 0; padding-block-end: var(--so-space-lg); border-block-start: 2px solid currentColor; }
		.hero__services:where(.hero--layout-dial .hero__container:not(:has(> .hero__figure)) > *) { grid-column: 1 / -1; }
		.hero__service:where(.hero--layout-dial *) { align-items: start; min-height: 0; }
		/* Half the sign is narrow for the choices, so they give up their marks and arrows and keep their words whole. */
		:where(.hero--layout-dial .hero__service) :global(.hero__service-arrow) { display: none; }
		.hero__service-copy:where(.hero--layout-dial *) { grid-template-columns: minmax(0, 1fr); }
		.hero__service-copy:where(.hero--layout-dial *)::before { display: none; }
		.hero__service-note:where(.hero--layout-dial *) { grid-column: 1; }
		:where(.hero--layout-dial .hero__service) :global(.hero__service-name) { font-size: clamp(var(--so-text-body-size), 1.85cqi, var(--so-text-h3-size)); }
	}

	/* The portrait: one very large figure, cut out of its picture, stands on the sign's own ground beside the words. An
	   ordinary photograph fades into that ground before it reaches them. */
	.hero__figure:where(.hero--layout-portrait *) { background: none; }
	.hero__services:where(.hero--layout-portrait *) { background: none; color: inherit; }
	.hero__service-copy:where(.hero--layout-portrait *) { grid-template-columns: minmax(0, 1fr); }
	.hero__service-copy:where(.hero--layout-portrait *)::before { display: none; }
	.hero__service-note:where(.hero--layout-portrait *) { grid-column: 1; }
	.hero__heading:where(.hero--layout-portrait *) { line-height: 0.94; }
	@media (max-width: 1023.98px) {
		.hero__figure:where(.hero--layout-portrait *) { grid-row: 1; aspect-ratio: 1; mask: linear-gradient(currentColor 46%, transparent calc(100% - var(--so-space-2xl))); }
		.hero__content:where(.hero--layout-portrait .hero__figure ~ *, .hero--layout-portrait :has(~ .hero__figure)) { position: relative; z-index: 1; margin-block-start: calc(-1 * var(--so-space-2xl)); padding-block-start: 0; }
		.hero__heading:where(.hero--layout-portrait *) { font-size: clamp(var(--so-text-display-size), 13cqi, 1.7 * var(--so-text-display-size)); }
	}
	@media (min-width: 600px) and (max-width: 1023.98px) {
		.hero__figure:where(.hero--layout-portrait *) { aspect-ratio: 3 / 2; }
	}
	@media (min-width: 1024px) {
		.hero__figure:where(.hero--layout-portrait *) {
			/* Start the fade at the text column, even after a change of grid or portrait size. */
			--hero-opposite: calc((100cqi - 2 * var(--hero-edge)) * (var(--hero-columns) - var(--hero-span)) / var(--hero-columns));
			--hero-clear: calc(100% - var(--hero-opposite) - min(var(--hero-edge), 8 * var(--so-space-lg)));
			grid-row: 1 / -1;
			grid-column: 1 / -1;
			align-self: end;
			justify-self: end;
			width: calc(var(--hero-portrait-scale) / 100 * min(80cqi, 1.5 * var(--so-opening-height, 42.4375rem)));
			aspect-ratio: 3 / 2;
			margin-inline: 0 calc(-1 * min(var(--hero-edge), 8 * var(--so-space-lg)));
			mask: linear-gradient(to right, transparent var(--hero-clear), currentColor calc(var(--hero-clear) + 9%));
		}
		.hero__figure:where(.hero--layout-portrait :dir(rtl)) { mask: linear-gradient(to left, transparent var(--hero-clear), currentColor calc(var(--hero-clear) + 9%)); }
		.hero__content:where(.hero--layout-portrait *) { position: relative; z-index: 1; align-content: end; padding-block: var(--so-space-xl) var(--so-space-lg); }
		.hero__heading:where(.hero--layout-portrait *, .hero--layout-portrait .hero__container:has(> .hero__figure) *) { font-size: min(calc(var(--so-text-display-size) * 1.4), 8.4 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); }
		.hero__services:where(.hero--layout-portrait *) { position: relative; z-index: 1; grid-column: 1 / var(--hero-line); grid-template-columns: repeat(2, minmax(0, 1fr)); margin-inline: 0; padding-inline: 0; padding-block-end: var(--so-space-lg); }
		.hero__service:where(.hero--layout-portrait *, .hero--layout-portrait :not(:first-child)) { min-height: 0; margin: 0; padding: var(--so-space-sm) 0; border: 0; border-block-start: 1px solid var(--hero-sheet-rule); }
	}
	/*
	 * The fuse board: the services are a row of switches on one rail, each printed with its name, and the main action is
	 * the main switch at the end of the board. The first switch has tripped; the others are up. A photograph lies under
	 * the board. The faces take the sign's words' colour and the levers its button's, so a board reads on every ground.
	 */
	:where(.hero--layout-breakers, .hero--layout-lift) { --hero-ground: var(--so-color-sign, var(--so-color-brand)); --hero-lever: var(--so-surface-ink, var(--so-color-brand)); }
	:where(:is(.hero--layout-breakers, .hero--layout-lift).hero--tone-default) { --hero-ground: var(--so-color-background); }
	:where(:is(.hero--layout-breakers, .hero--layout-lift).hero--tone-muted) { --hero-ground: var(--so-color-surface-alt); }
	:where(:is(.hero--layout-breakers, .hero--layout-lift).hero--tone-inverse) { --hero-ground: var(--so-color-inverse); }
	:where(:is(.hero--layout-breakers, .hero--layout-lift).hero--tone-reversed) { --hero-ground: var(--so-color-sign-action, var(--so-color-brand-strong)); }
	/* One board for all of them: a pale cover with a window across it, the breakers and blank modules side by side in it,
	   and each way's name printed underneath. */
	.hero__services:where(.hero--layout-breakers *) {
		/* Always a pale board with dark slots, whatever the ground: the dark sections' two colours, and the accent for the levers. */
		--breaker-ink: var(--so-color-inverse);
		--breaker-face: color-mix(in srgb, var(--so-color-on-inverse) 60%, white);
		--breaker-body: color-mix(in srgb, var(--breaker-ink) 13%, var(--breaker-face));
		--breaker-edge: color-mix(in srgb, var(--breaker-ink) 32%, var(--breaker-face));
		--breaker-screw: color-mix(in srgb, var(--breaker-ink) 46%, var(--breaker-face));
		--breaker-slot: color-mix(in srgb, var(--breaker-ink) 90%, var(--breaker-face));
		--breaker-lever: var(--so-color-accent);
		--breaker-lever-back: color-mix(in srgb, var(--breaker-lever) 66%, var(--breaker-ink));
		--breaker-lever-front: color-mix(in srgb, var(--breaker-lever) 52%, var(--breaker-face));
		--breaker-cover: color-mix(in srgb, var(--breaker-ink) 7%, var(--breaker-face));
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--so-space-sm) 0;
		margin-inline: 0;
		margin-block-end: var(--so-space-lg);
		padding: var(--so-space-sm) var(--so-space-sm) calc(var(--so-space-sm) + 0.5rem);
		border-radius: var(--so-radius-lg);
		background: var(--breaker-cover);
		box-shadow: inset 0 0 0 2px var(--breaker-face), inset 0 -0.5rem 0 var(--breaker-edge), 0 0 0 1px var(--breaker-edge);
		color: inherit;
	}
	.hero__service:where(.hero--layout-breakers *, .hero--layout-breakers :not(:first-child)) {
		--breaker-height: calc(8rem * var(--hero-breaker-scale) / 100);
		--breaker-blanks: 2;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		min-height: 0;
		margin: 0;
		padding-block: calc(var(--breaker-height) + 1rem + var(--so-space-xs)) 0;
		padding-inline: 0 var(--so-space-xs);
		border: 0;
		background: none;
	}
	.hero__service-copy:where(.hero--layout-breakers *) { grid-template-columns: minmax(0, 1fr); color: var(--breaker-ink); }
	.hero__service-copy:where(.hero--layout-breakers *)::before { display: none; }
	.hero__service-note:where(.hero--layout-breakers *) { grid-column: 1; }
	:where(.hero--layout-breakers .hero__service) :global(.hero__service-arrow) { display: none; }
	.hero__breaker-parts { position: absolute; }
	.hero__breaker { position: absolute; inset-block-start: 0.5rem; inset-inline-start: 0; height: var(--breaker-height); width: calc(var(--breaker-height) * 72 / 176); pointer-events: none; }
	.hero__breaker-light { fill: var(--breaker-screw); }
	:where(.hero__breaker--on) .hero__breaker-light { fill: var(--breaker-lever); }
	/* Up is on: the same lever the other way round. */
	.hero__lever { transform-origin: 50% 47.2%; }
	:where(.hero__breaker--on) .hero__lever { transform: scaleY(-1); }
	/* The window, dark behind the modules, then the blank ones that fill the rest of each way. */
	:where(.hero--layout-breakers) .hero__service::before, :where(.hero--layout-breakers) .hero__service::after { content: ''; position: absolute; inset-inline: 0; pointer-events: none; }
	:where(.hero--layout-breakers) .hero__service::before { inset-block-start: 0; height: calc(var(--breaker-height) + 1rem); background: var(--breaker-slot); }
	:where(.hero--layout-breakers) .hero__service::after { inset-block-start: 0.5rem; inset-inline-start: calc(var(--breaker-height) * 72 / 176 + 2px); height: var(--breaker-height); background: repeating-linear-gradient(to right, var(--breaker-body) 0 calc(100% / var(--breaker-blanks) - 5px), var(--breaker-edge) 0 calc(100% / var(--breaker-blanks) - 2px), var(--breaker-slot) 0 calc(100% / var(--breaker-blanks))); }
	:where(.hero--layout-breakers .hero__service) :global(a.hero__service-name:where(:focus-visible))::after { outline: 3px solid var(--breaker-ink); outline-offset: 2px; }
	@media (hover: hover) {
		/* Pointing at the tripped one puts it back up. */
		:where(.hero--layout-breakers .hero__service:has(:global(a:hover)) .hero__breaker:not(.hero__breaker--on)) .hero__lever { transform: scaleY(-1); }
		:where(.hero--layout-breakers .hero__service:has(:global(a:hover))) .hero__breaker-light { fill: var(--breaker-lever); }
	}
	@media (forced-colors: active) { .hero__breaker { forced-color-adjust: none; } .hero__services:where(.hero--layout-breakers *) { border: 1px solid CanvasText; } }
	@media (max-width: 1023.98px) {
		.hero__figure:where(.hero--layout-breakers *) { order: 1; }
		:where(.hero--layout-breakers .hero__service) :global(.hero__service-name) { font-size: clamp(var(--so-text-body-size), 5.1cqi, var(--so-text-h3-size)); }
	}
	@media (min-width: 600px) and (max-width: 1023.98px) {
		.hero__services:where(.hero--layout-breakers :has(> :nth-child(4):last-child)) { grid-template-columns: repeat(4, minmax(0, 1fr)); }
	}
	@media (min-width: 1024px) {
		.hero__container:where(.hero--layout-breakers .hero__container, .hero--layout-breakers .hero__container:not(:has(> .hero__figure))) { grid-template-rows: auto auto auto; min-height: 0; }
		.hero__content:where(.hero--layout-breakers *, .hero--layout-breakers :not(:has(~ .hero__figure))) {
			grid-row: 1;
			grid-column: 1 / -1;
			max-width: none;
			grid-template-columns: minmax(0, 3fr) minmax(0, 1fr);
			column-gap: 0.75rem;
			row-gap: var(--so-space-sm);
			padding: var(--so-space-xl) 0 var(--so-space-md);
		}
		:where(.hero--layout-breakers .hero__content) > * { grid-column: 1; }
		.hero__heading:where(.hero--layout-breakers *) { font-size: min(calc(var(--so-text-display-size) * 1.3), 7.6 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); line-height: 0.96; }
		.hero__lead:where(.hero--layout-breakers *) { max-width: 38em; }
		:where(.hero--layout-breakers .hero__content) > .hero__actions { grid-column: 2; grid-row: 1 / span 3; align-self: end; justify-self: end; margin: 0; }
		.hero__services:where(.hero--layout-breakers *, .hero--layout-breakers :has(> :nth-child(5))) { grid-row: 2; grid-template-columns: repeat(var(--hero-count), minmax(0, 1fr)); margin-block-end: var(--so-space-xl); padding: var(--so-space-md) var(--so-space-md) calc(var(--so-space-md) + 0.5rem); }
		.hero__service:where(.hero--layout-breakers *, .hero--layout-breakers :not(:first-child)) { --breaker-height: calc(13rem * var(--hero-breaker-scale) / 100); --breaker-blanks: 3; padding-block-start: calc(var(--breaker-height) + 1rem + var(--so-space-sm)); }
		.hero__service:where(.hero--layout-breakers :has(> :nth-child(6)) > *) { --breaker-blanks: 1; }
		:where(.hero--layout-breakers .hero__service) :global(.hero__service-name) { font-size: clamp(var(--so-text-body-size), 2.1cqi, 1.25 * var(--so-text-h3-size)); }
		.hero__figure:where(.hero--layout-breakers *) { grid-row: 3; grid-column: 1 / -1; margin-inline: calc(-1 * var(--hero-edge)); aspect-ratio: 5 / 2; }
	}
	/*
	 * The car on the lift: a picture seen from the side, its front at the left and cut out of its ground, with up to six
	 * services named above and under it and a line from each to its own part of the car. In order: the bonnet, the front
	 * brake, the rear tyre, the dashboard, the rear suspension and the rear lamp. The lines follow the picture, so they
	 * keep their places in a language read from the right. Without a picture the names stand as a plain board.
	 */
	.hero__container:where(.hero--layout-lift .hero__container) { --hero-car: 100cqi; }
	/* The posts run down into the floor and stop short of the headline. */
	.hero:where(.hero--layout-lift) { overflow: clip; }
	.hero__aside { position: relative; z-index: 1; display: grid; align-content: start; min-width: 0; gap: var(--so-space-sm); }
	:where(.hero--layout-lift, .hero--layout-under) .hero__service-copy:where(:dir(rtl)) { direction: rtl; }
	@media (max-width: 1023.98px) {
		.hero__aside { grid-area: 2 / 1; padding-block-end: var(--so-space-md); }
		:where(.hero--layout-lift) .hero__aside { padding-block-end: var(--so-space-2xl); }
	}
	:where(.hero--layout-lift) :is(.hero__eyebrow, .hero__heading) { background: var(--hero-ground); }
	.hero__figure:where(.hero--layout-lift *) { grid-area: 2 / 1; align-self: center; margin-block-end: var(--so-space-lg); aspect-ratio: 1536 / 573; overflow: visible; background: none; }
	:where(.hero--layout-lift .hero__figure) :global(:is(img, .so-img--placeholder)) { inset: -35.7% 0 auto; width: 100%; height: auto; aspect-ratio: 3 / 2; }
	.hero__services:where(.hero--layout-lift *) { position: relative; z-index: 2; direction: ltr; grid-area: 2 / 1; grid-template-rows: 1fr calc(573 / 1536 * var(--hero-car)) 1fr; grid-template-columns: 33.3% 41.7% 25%; column-gap: 0; background: none; color: inherit; padding-block-end: var(--so-space-lg); }
	.hero__services:where(.hero--layout-lift .hero__container:not(:has(> .hero__figure)) > *) { grid-template-rows: auto auto; row-gap: var(--so-space-lg); }
	.hero__service:where(.hero--layout-lift *, .hero--layout-lift :not(:first-child)) { grid-template-columns: minmax(0, 1fr); align-items: start; align-self: end; min-height: 0; margin: 0; padding-block: 0 var(--so-space-2xs); padding-inline: 0 var(--so-space-2xs); border: 0; }
	.hero__service-copy:where(.hero--layout-lift *) { grid-template-columns: minmax(0, 1fr); justify-self: start; width: fit-content; padding-block: 0.15em; background: var(--hero-ground); }
	.hero__service-picture:where(.hero--layout-lift *, .hero--layout-under *) { width: min(100%, 6rem); margin-block-end: var(--so-space-2xs); }
	.hero__service-copy:where(.hero--layout-lift *)::before { display: none; }
	.hero__service-note:where(.hero--layout-lift *) { grid-column: 1; }
	:where(.hero--layout-lift .hero__service) :global(.hero__service-arrow) { display: none; }
	.hero__service:where(.hero--layout-lift .hero__services > :nth-child(1)) { grid-area: 1 / 1; --hero-x: 0.15; --hero-from: 0; --hero-drop: 0.15; }
	.hero__service:where(.hero--layout-lift .hero__services > :nth-child(4)) { grid-area: 1 / 2; --hero-x: 0.39; --hero-from: 0.333; --hero-drop: 0.095; }
	.hero__service:where(.hero--layout-lift .hero__services > :nth-child(6)) { grid-area: 1 / 3; --hero-x: 0.948; --hero-from: 0.75; --hero-drop: 0.16; }
	.hero__service:where(.hero--layout-lift .hero__services > :nth-child(2)) { grid-area: 3 / 1; --hero-x: 0.174; --hero-from: 0; --hero-drop: 0.08; }
	.hero__service:where(.hero--layout-lift .hero__services > :nth-child(3)) { grid-area: 3 / 2; --hero-x: 0.6; --hero-from: 0.333; --hero-drop: 0.08; }
	/* The tyre's name stands where its line comes down. */
	.hero__service-copy:where(.hero--layout-lift .hero__figure ~ .hero__services > :nth-child(3) *) { margin-inline-start: calc(0.19 * var(--hero-car)); }
	.hero__service:where(.hero--layout-lift .hero__services > :nth-child(5)) { grid-area: 3 / 3; --hero-x: 0.824; --hero-from: 0.75; --hero-drop: 0.18; }
	.hero__service:where(.hero--layout-lift .hero__container:not(:has(> .hero__figure)) .hero__services > :nth-child(n)) { align-self: start; }
	.hero__service:where(.hero--layout-lift .hero__container:not(:has(> .hero__figure)) .hero__services > :is(:nth-child(2), :nth-child(3), :nth-child(5))) { grid-row: 2; }
	.hero__service:where(.hero--layout-lift .hero__figure ~ .hero__services > :is(:nth-child(2), :nth-child(3), :nth-child(5))) { align-self: start; padding-block: var(--so-space-2xs) 0; }
	/* A line, and the dot it ends in, measured along the picture: how far across it stands and how far into the car it goes. */
	:where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service::before, :where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service::after { content: ''; position: absolute; pointer-events: none; inset-block-start: 100%; inset-inline-start: calc((var(--hero-x) - var(--hero-from)) * var(--hero-car)); }
	:where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service::before { width: 2px; height: calc(var(--hero-drop) * var(--hero-car)); background: currentColor; box-shadow: 0 0 0 1px color-mix(in srgb, var(--hero-ground) 55%, transparent); }
	:where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service::after { width: 0.875rem; height: 0.875rem; margin-block: calc(var(--hero-drop) * var(--hero-car)) 0; margin-inline: calc(1px - 0.4375rem) 0; border: 3px solid currentColor; border-radius: var(--so-radius-pill); background: var(--hero-ground); }
	:where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service:where(:is(:nth-child(2), :nth-child(3), :nth-child(5)))::before { inset-block: auto 100%; }
	:where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service:where(:is(:nth-child(2), :nth-child(3), :nth-child(5)))::after { inset-block: auto 100%; margin-block: 0 calc(var(--hero-drop) * var(--hero-car)); }
	/* The tyre's line turns the corner to reach the tread. */
	:where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(3))::before { width: calc(0.152 * var(--hero-car)); border-block-start: 2px solid currentColor; border-inline-start: 2px solid currentColor; background: none; box-shadow: none; }
	:where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(3))::after { margin-inline-start: calc(0.152 * var(--hero-car)); margin-block-end: calc(var(--hero-drop) * var(--hero-car) - 0.5rem); }
	@media (max-width: 599.98px) {
		.hero__services:where(.hero--layout-lift *) { margin-inline: calc(-1 * var(--hero-edge)); padding-inline: 0; }
		.hero__service-note:where(.hero--layout-lift *) { display: none; }
		:where(.hero--layout-lift .hero__service) :global(.hero__service-name) { font-size: clamp(0.76 * var(--so-text-body-size), 4cqi, var(--so-text-h3-size)); overflow-wrap: anywhere; hyphens: auto; }
	}
	@media (max-width: 1023.98px) {
		.hero__service:where(.hero--layout-lift .hero__services > *) { display: block; }
		.hero__services:where(.hero--layout-lift *) { margin-inline: calc(-1 * var(--hero-edge)); padding-inline: 0; }
		.hero__service:where(.hero--layout-lift .hero__services > *) { padding-inline: var(--so-space-2xs) 0; }
		.hero__service:where(.hero--layout-lift .hero__services > :is(:nth-child(1), :nth-child(2))) { padding-inline-start: var(--so-container-gutter); }
		.hero__container:where(.hero--layout-lift .hero__container) { grid-template-rows: auto auto; }
		.hero__content:where(.hero--layout-lift *) { padding-block-end: var(--so-space-2xl); }
		.hero__content:where(.hero--layout-lift :has(~ .hero__aside)) { padding-block-end: var(--so-space-sm); }
	}
	@media (min-width: 1024px) {
		.hero__container:where(.hero--layout-lift .hero__container, .hero--layout-lift .hero__container:not(:has(> .hero__figure))) {
			grid-template-columns: minmax(0, 1fr);
			position: relative;
			grid-template-rows: auto auto;
			--hero-car: min(min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter)) - 2 * var(--so-container-gutter) - 16rem, 0.0077 * var(--hero-car-scale) * (min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter)) - 2 * var(--so-container-gutter)));
		}
		/* The headline runs across the top, and the words and the button stand at the foot of the space the car leaves beside it. */
		.hero__content:where(.hero--layout-lift *, .hero--layout-lift :not(:has(~ .hero__figure))) { z-index: 1; grid-area: 1 / 1; max-width: none; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-xs); padding: var(--so-space-lg) 0 var(--so-space-sm); }
		.hero__heading:where(.hero--layout-lift *) { justify-self: start; font-size: min(calc(var(--so-text-display-size) * 1.2), 6.3 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); line-height: 0.96; }
		:where(.hero--layout-lift) .hero__aside {
			grid-area: 2 / 1;
			align-self: end;
			justify-self: end;
			width: calc(100% - var(--hero-car) - var(--so-space-md));
			padding-block-end: var(--so-space-lg);
		}
		.hero__lead:where(.hero--layout-lift *) { font-size: var(--so-text-body-size); }
		.hero__actions:where(.hero--layout-lift *) { margin: 0; }
		:where(.hero--layout-lift .hero__actions) :global(.so-btn) { width: 100%; }
		.hero__figure:where(.hero--layout-lift *) { grid-area: 2 / 1; inline-size: var(--hero-car); margin-inline: 0; aspect-ratio: 1536 / 573; }
		.hero__services:where(.hero--layout-lift *, .hero--layout-lift :has(> :nth-child(5))) { grid-area: 2 / 1; inline-size: var(--hero-car); margin-inline: 0; padding-inline: 0; grid-template-columns: 33.3% 41.7% 25%; }
		:where(.hero--layout-lift .hero__service) :global(.hero__service-name) { font-size: clamp(var(--so-text-body-size), 2.2cqi, 1.3 * var(--so-text-h3-size)); }
	}
	/*
	 * One picture in columns: it runs the whole width of the screen, and each service has its own upright part of it,
	 * named at the foot, so a picture made of as many strips (a garden in four seasons) is the choice itself. The names
	 * stand on a fade of the job sheet's colour; on a phone they stand under their strip.
	 */
	.hero__figure:where(.hero--layout-columns *) { grid-row: 2; grid-column: 1; aspect-ratio: 3 / 2; }
	.hero__services:where(.hero--layout-columns *) { position: relative; z-index: 1; grid-row: 2; grid-column: 1; margin-inline: calc(-1 * var(--hero-edge)); padding: 0; grid-template-columns: repeat(var(--hero-count), minmax(0, 1fr)); column-gap: 0; background: none; }
	.hero__services:where(.hero--layout-columns .hero__container:not(:has(> .hero__figure)) > *) { background: var(--so-color-sheet, var(--so-color-surface)); }
	.hero__service:where(.hero--layout-columns *, .hero--layout-columns :not(:first-child)) { grid-template-columns: minmax(0, 1fr); align-content: end; align-items: start; min-height: 0; margin: 0; padding: var(--so-space-sm); border: 0; }
	.hero__service-copy:where(.hero--layout-columns *) { grid-template-columns: minmax(0, 1fr); }
	.hero__service-copy:where(.hero--layout-columns *)::before { display: none; }
	.hero__service-note:where(.hero--layout-columns *) { grid-column: 1; }
	:where(.hero--layout-columns .hero__service) :global(.hero__service-arrow) { display: none; }
	@media (max-width: 599.98px) {
		/* Two by two: each cell shows its quarter of the picture's width, at the height where the planting is. */
		/* The four crops are decorative. Keep the original picture's description available once. */
		.hero__figure:where(.hero--quartered *) { position: absolute; width: 1px; height: 1px; margin: 0; clip-path: inset(50%); }
		.hero__services:where(.hero--quartered *) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px; background: var(--hero-sheet-rule); }
		.hero__service:where(.hero--quartered .hero__services > *, .hero--quartered .hero__service:not(:first-child)) { align-content: start; padding: 0; border: 0; background: var(--so-color-sheet, var(--so-color-surface)); }
		:where(.hero--quartered) .hero__service-quarter { display: block; direction: ltr; position: relative; overflow: hidden; aspect-ratio: 4 / 5; }
		:where(.hero--quartered .hero__service-quarter) :global(img) { position: absolute; inset-block-start: -62%; inset-inline-start: 0; width: 400%; max-width: none; height: auto; aspect-ratio: 3 / 2; object-fit: cover; }
		:where(.hero--quartered .hero__service:nth-child(2) .hero__service-quarter) :global(img) { inset-inline-start: -100%; }
		:where(.hero--quartered .hero__service:nth-child(3) .hero__service-quarter) :global(img) { inset-inline-start: -200%; }
		:where(.hero--quartered .hero__service:nth-child(4) .hero__service-quarter) :global(img) { inset-inline-start: -300%; }
		.hero__service-copy:where(.hero--quartered *) { padding-block: var(--so-space-xs) var(--so-space-md); padding-inline: var(--so-container-gutter) var(--so-space-xs); }
		.hero__service-copy:where(.hero--quartered .hero__service:nth-child(even) *) { padding-inline: var(--so-space-sm) var(--so-space-xs); }
		.hero__service-note:where(.hero--quartered *) { display: block; }
		:where(.hero--quartered .hero__service) :global(.hero__service-name) { font-size: var(--so-text-h3-size); }
		/* Other counts share the panorama and keep each note on the sheet below it. */
		.hero__services:where(.hero--layout-columns:not(.hero--quartered) *) { grid-row: 3; grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.hero__service:where(.hero--layout-columns:not(.hero--quartered) *) {
			align-content: start;
			padding: var(--so-space-sm) var(--so-container-gutter);
			background: var(--so-color-sheet, var(--so-color-surface));
			border-block-end: 1px solid var(--hero-sheet-rule);
		}
		.hero__service:where(.hero--layout-columns:not(.hero--quartered) .hero__service:nth-child(even)) { border-inline-start: 1px solid var(--hero-sheet-rule); }
		.hero__service:where(.hero--layout-columns .hero__service:nth-child(odd):last-child) { grid-column: 1 / -1; }
		:where(.hero--layout-columns:not(.hero--quartered) .hero__service) :global(.hero__service-name) { font-size: var(--so-text-body-size); }
	}
	@media (min-width: 600px) {
		:where(.hero--quartered) .hero__service-quarter { display: none; }
		.hero__services:where(.hero--quartered *) { direction: ltr; }
		.hero__service-copy:where(.hero--quartered :dir(rtl)) { direction: rtl; }
		/* Keep an optional second picture out of the row shared by the names. */
		.hero__service-picture:where(.hero--layout-columns .hero__figure ~ .hero__services *) {
			grid-area: 1 / 1;
			place-self: end center;
			width: min(60%, 10rem);
		}
		/* The fade ends where the longest label starts, however many lines any one service needs. */
		.hero__services:where(.hero--layout-columns .hero__figure ~ *) {
			--hero-paper: var(--so-color-sheet, var(--so-color-surface));
			--hero-fade: color-mix(in srgb, var(--hero-paper) 92%, transparent);
			grid-template-rows: minmax(11rem, 1fr) auto;
		}
		.hero__service:where(.hero--layout-columns .hero__figure ~ .hero__services > *) {
			grid-row: span 2;
			grid-template-rows: subgrid;
			padding: 0;
		}
		.hero__service:where(.hero--layout-columns .hero__figure ~ .hero__services > *)::before {
			content: '';
			grid-area: 1 / 1;
			align-self: end;
			height: min(100%, 8rem);
			background: linear-gradient(transparent, var(--hero-fade));
		}
		.hero__service-copy:where(.hero--layout-columns .hero__figure ~ .hero__services *) {
			grid-area: 2 / 1;
			align-self: stretch;
			align-content: end;
			padding: var(--so-space-md);
			background: linear-gradient(var(--hero-fade), var(--hero-paper));
		}
		.hero__service-copy:where(.hero--layout-columns .hero__figure ~ .hero__services > :first-child *) { padding-inline-start: min(var(--hero-edge), 4rem); }
		:where(.hero--layout-columns .hero__service:has(:global(a:focus-visible))) .hero__service-copy { outline: 2px solid currentColor; outline-offset: -4px; }
		:where(.hero--layout-columns .hero__service) :global(.hero__service-name) { font-size: clamp(var(--so-text-h3-size), 2.6cqi, 1.7 * var(--so-text-h3-size)); hyphens: auto; }
		:where(.hero--layout-columns .hero__services:has(> :nth-child(5))) :global(.hero__service-name) { font-size: var(--so-text-h3-size); }
	}
	@media (min-width: 600px) and (max-width: 1023.98px) {
		.hero__service-copy:where(.hero--layout-columns .hero__figure ~ .hero__services *) { padding-inline: var(--so-space-sm); }
		.hero__services:where(.hero--layout-columns .hero__services:has(> :nth-child(5))) {
			grid-row: 3;
			grid-template-columns: repeat(3, minmax(0, 1fr));
			grid-template-rows: auto;
			background: var(--so-color-sheet, var(--so-color-surface));
		}
		.hero__service:where(.hero--layout-columns .hero__services:has(> :nth-child(5)) > *) { grid-row: auto; grid-template-rows: auto; align-content: start; border-block-end: 1px solid var(--hero-sheet-rule); }
		.hero__service:where(.hero--layout-columns .hero__services:has(> :nth-child(5)) > *)::before { display: none; }
		.hero__service-copy:where(.hero--layout-columns .hero__services:has(> :nth-child(5)) *) { grid-row: 1; }
	}
	@media (min-width: 1024px) {
		.hero__container:where(.hero--layout-columns .hero__container) { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(27rem, 1fr); }
		.hero__container:where(.hero--layout-columns .hero__container:not(:has(> .hero__figure))) { grid-template-rows: auto auto; min-height: 0; }
		.hero__content:where(.hero--layout-columns *, .hero--layout-columns :not(:has(~ .hero__figure))) { grid-row: 1; grid-column: 1; max-width: none; grid-template-columns: minmax(0, 1fr) minmax(0, 22rem); column-gap: var(--so-space-2xl); row-gap: var(--so-space-sm); align-items: end; padding: var(--so-space-lg) 0; }
		:where(.hero--layout-columns .hero__content) > * { grid-column: 1; }
		:where(.hero--layout-columns .hero__content) > .hero__heading { grid-row: 2 / span 2; align-self: end; font-size: min(calc(var(--so-text-display-size) * 1.15), 7 / 100 * min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter))); line-height: 0.98; }
		:where(.hero--layout-columns .hero__content) > .hero__eyebrow { grid-row: 1; }
		:where(.hero--layout-columns .hero__content) > .hero__lead { grid-column: 2; grid-row: 2; align-self: end; }
		:where(.hero--layout-columns .hero__content) > .hero__actions { grid-column: 2; grid-row: 3; margin: 0; }
		.hero__figure:where(.hero--layout-columns *) { margin-inline: calc(-1 * var(--hero-edge)); aspect-ratio: auto; min-height: 24rem; }
		.hero__services:where(.hero--layout-columns *, .hero--layout-columns :has(> :nth-child(5))) { grid-row: 2; grid-column: 1; grid-template-columns: repeat(var(--hero-count), minmax(0, 1fr)); }
	}
	@media (hover: hover) and (min-width: 600px) {
		:where(.hero--layout-columns .hero__figure ~ .hero__services) > .hero__service:where(:has(:global(a:hover))) { --hero-fade: var(--hero-paper); }
	}

	/* One pass across the pane. Keep the copy and the links in the cleared two thirds.
	   The mask also keeps the type legible if the owner replaces the cut-out with a photo. */
	.hero:where(.hero--layout-wipe) { position: relative; overflow: clip; }
	.hero__container:where(.hero--layout-wipe *) {
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto auto;
		align-content: center;
		padding-block: var(--so-space-2xl);
	}
	.hero__content:where(.hero--layout-wipe *) {
		grid-area: auto / 1;
		max-inline-size: none;
		padding: 0;
		container-type: inline-size;
	}
	/* Size the lettering against the cleared space. Beyond the site grid, the outer
	   gutters keep growing but the words have little more room. */
	.hero__heading:where(.hero--layout-wipe *) {
		font-size: min(calc(1.7 * var(--so-text-display-size)), 15cqi);
		line-height: 0.96;
	}
	.hero__lead:where(.hero--layout-wipe *) { text-wrap: balance; }
	.hero__figure:where(.hero--layout-wipe *) {
		position: absolute;
		inset-block: -7% 0;
		inset-inline: 0;
		margin: 0;
		background: none;
		aspect-ratio: auto;
		pointer-events: none;
		/* Crop in the photograph's own direction, then mirror the whole pane. */
		direction: ltr;
	}
	.hero__figure:where(.hero--layout-wipe :dir(rtl)) { scale: -1 1; }
	:where(.hero--layout-wipe .hero__figure) :global(img) { object-fit: fill; }
	.hero__services:where(.hero--layout-wipe *) {
		grid-area: auto / 1;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		background: none;
		color: inherit;
	}
	.hero__services:where(.hero--layout-wipe .hero__content ~ *) { margin-block-start: var(--so-space-xl); }
	.hero__service:where(.hero--layout-wipe *) {
		align-items: center;
		min-block-size: clamp(3.5rem, 4.5cqi, 5rem);
		margin: 0;
		padding: var(--so-space-xs) 0;
		border: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 36%, transparent);
	}
	.hero__service-copy:where(.hero--layout-wipe *) { grid-template-columns: minmax(0, 1fr) fit-content(40%); align-items: center; }
	.hero__service-copy:where(.hero--layout-wipe *)::before { display: none; }
	:where(.hero--layout-wipe .hero__service) :global(.hero__service-name) {
		display: flex;
		align-items: center;
		min-block-size: 2.75rem;
		font-size: clamp(1.2 * var(--so-text-h3-size), 2.4cqi, 1.5 * var(--so-text-h3-size));
	}
	:where(.hero--layout-wipe .hero__service) :global(.hero__service-arrow) { inline-size: 1.6rem; block-size: 1.6rem; }

	@media (min-width: 768px) {
		.hero__container:where(.hero--layout-wipe :has(> .hero__figure)) {
			padding-inline-end: calc((41 + var(--hero-wipe-clearance)) * 1cqi - var(--hero-edge) + var(--so-container-gutter));
			--hero-clearance: max(var(--so-space-3xl), 6cqi);
			padding-block: var(--hero-clearance);
			min-block-size: max(min(50cqi, var(--so-container-content)), min(72cqi, var(--so-opening-height, 42.4375rem)));
		}
		/* Keep the blade at the same point on a taller pane by cropping through the handle.
		   So the froth never meets the words, its two edges fade inside the padding. */
		.hero__figure:where(.hero--layout-wipe *) {
			container-type: size;
			mask: linear-gradient(90deg, transparent calc(59% - 1% * var(--hero-wipe-clearance)), currentColor calc(62% - 1% * var(--hero-wipe-clearance))),
				linear-gradient(currentColor 9%, transparent calc(6% + var(--hero-clearance)) calc(100% - var(--hero-clearance)), currentColor calc(100% - var(--hero-clearance) + var(--so-space-md)));
		}
		:where(.hero--layout-wipe .hero__figure) :global(img) {
			--hero-pane: max(100cqi, 125cqb);
			inline-size: var(--hero-pane);
			margin-inline-start: calc((100cqi - var(--hero-pane)) * 0.65);
		}
		.hero__heading:where(.hero--layout-wipe:has(.hero__service:nth-child(5)) *) {
			font-size: min(var(--so-text-display-size), 10cqi);
		}
	}
	@media (max-width: 1023.98px) {
		.hero__service-copy:where(.hero--layout-wipe *) { grid-template-columns: minmax(0, 1fr); }
		.hero__service-note:where(.hero--layout-wipe *) { grid-column: 1; }
		:where(.hero--layout-wipe .hero__service) :global(.hero__service-name) {
			font-size: var(--so-text-h3-size);
			padding-block: var(--so-space-xs);
			margin-block: calc(-1 * var(--so-space-xs));
		}
	}
	@media (max-width: 767.98px) {
		/* On a narrow pane the blade pulls down, stopping just past the last link. */
		.hero__container:where(.hero--layout-wipe :has(> .hero__figure)) {
			padding-block: var(--so-space-xl) 64cqi;
			padding-inline: 11cqi 13cqi;
		}
		.hero__heading:where(.hero--layout-wipe:has(.hero__service:nth-child(5)) *) { font-size: min(var(--so-text-display-size), 12.5cqi); }
		.hero__figure:where(.hero--layout-wipe *) {
			/* Crop the transparent margin above the foam, now at the end edge. */
			--hero-blade: 107cqi;
			inset-block: auto -1px;
			inline-size: var(--hero-blade);
			block-size: calc(1.5 * var(--hero-blade));
			mask: linear-gradient(transparent, currentColor 12%) intersect,
				linear-gradient(90deg, currentColor 7%, transparent 9% 89%, currentColor 90%),
				linear-gradient(transparent 59%, currentColor 62%);
		}
		:where(.hero--layout-wipe .hero__figure) :global(:is(img, .so-img--placeholder)) {
			inline-size: calc(1.5 * var(--hero-blade));
			block-size: var(--hero-blade);
			inset: auto;
			inset-inline-start: calc(-0.25 * var(--hero-blade));
			inset-block-start: calc(0.25 * var(--hero-blade));
			rotate: 90deg;
		}
	}
	/*
	 * Behind the plaster, and the survey: one wide photograph, drawn on. Its width is the screen's, so what is drawn over
	 * it or runs into it keeps its place. --hero-zoom is how many screens wide the photograph is, --hero-pan how much of
	 * it is off the start edge, and --hero-tilt how far down it the band sits; on a phone it comes closer.
	 */
	.hero__container:where(.hero--layout-wall *, .hero--layout-survey *) {
		--hero-zoom: 1;
		--hero-pan: 0;
		--hero-tilt: 0.78;
		--hero-band-height: min(var(--hero-band) * 1cqi, 36rem);
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto;
		min-height: 0;
	}
	.hero__container:where(.hero--layout-survey *) { --hero-tilt: 0.4; }
	.hero__content:where(.hero--layout-wall *, .hero--layout-survey *) { grid-area: 1 / 1; max-width: none; gap: var(--so-space-sm); padding-block: var(--so-space-lg); }
	.hero__figure:where(.hero--layout-wall *, .hero--layout-survey *) { grid-area: 2 / 1; aspect-ratio: auto; margin-inline: calc(-1 * var(--hero-edge)); height: var(--hero-band-height); min-height: 0; direction: ltr; }
	:where(.hero--layout-wall .hero__figure, .hero--layout-survey .hero__figure) :global(:is(img, .so-img--placeholder, .hero__marks)) {
		position: absolute;
		inset-block: calc(var(--hero-tilt) * (var(--hero-band-height) - var(--hero-zoom) * 66.667cqi)) auto;
		inset-inline: calc(-1cqi * var(--hero-pan)) auto;
		width: calc(var(--hero-zoom) * 100cqi);
		max-width: none;
		height: calc(var(--hero-zoom) * 66.667cqi);
	}
	.hero__services:where(.hero--layout-wall *, .hero--layout-survey *) { grid-area: 3 / 1; }
	.hero__cables { grid-area: 1 / 1; position: relative; margin-inline: calc(-1 * var(--hero-edge)); direction: ltr; pointer-events: none; }
	.hero__cable {
		--cable: color-mix(in srgb, white 76%, black);
		position: absolute;
		inset-block: 0 -2px;
		inset-inline-start: calc(1cqi * (12.1 * var(--hero-zoom) - var(--hero-pan)));
		width: calc(0.01cqi * var(--hero-cable) * var(--hero-zoom));
		translate: -50% 0;
		background: linear-gradient(90deg, color-mix(in srgb, var(--cable) 62%, black), var(--cable) 30%, color-mix(in srgb, var(--cable) 80%, white) 55%, color-mix(in srgb, var(--cable) 62%, black));
	}
	.hero__cable:where(:last-child) { inset-inline-start: calc(1cqi * (26.3 * var(--hero-zoom) - var(--hero-pan))); }
	/* A cable's clips. */
	.hero__cable::before { content: ''; position: absolute; inset-block: 1.75rem 0; inset-inline: -22%; background: linear-gradient(color-mix(in srgb, var(--cable) 88%, white) 0.3rem, color-mix(in srgb, var(--cable) 50%, black) 0 0.4rem, transparent 0) 0 0 / 100% 7rem; }
	.hero__marks { overflow: visible; pointer-events: none; }
	.hero__mark { fill: none; stroke: var(--so-color-inverse); stroke-width: 2.5px; vector-effect: non-scaling-stroke; }
	.hero__mark:where(.hero__mark--corner) { stroke: var(--so-color-accent); stroke-width: 7px; }
	@media (max-width: 639.98px) {
		.hero__container:where(.hero--layout-wall *) { --hero-zoom: 2.15; --hero-pan: 48.5; --hero-tilt: 0.76; --hero-band-height: calc(var(--hero-band) * 2cqi); }
		.hero__container:where(.hero--layout-survey *) { --hero-zoom: 2; --hero-pan: 52; --hero-tilt: 0.5; --hero-band-height: calc(var(--hero-band) * 2cqi); }
		.hero__mark:where(.hero__mark--corner) { stroke-width: 5px; }
		.hero__content:where(.hero--layout-wall .hero__cables ~ *) { padding-inline-start: 2.75rem; }
		/* The first cable is off the screen's edge up here. */
		.hero__cable:where(:first-child) { display: none; }
	}
	@media (min-width: 640px) {
		.hero__content:where(.hero--layout-wall .hero__cables ~ *) { padding-inline-start: calc(31cqi - var(--hero-edge)); }
	}
	@media (min-width: 1024px) {
		.hero__content:where(.hero--layout-survey *) { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); column-gap: var(--so-space-xl); align-items: end; }
		:where(.hero--layout-survey .hero__content) > .hero__eyebrow, :where(.hero--layout-survey .hero__content) > .hero__heading { grid-column: 1 / -1; }
		.hero__services:where(.hero--layout-wall *, .hero--layout-survey *) { grid-template-columns: repeat(var(--hero-count), minmax(0, 1fr)); }
		.hero__service:where(.hero--layout-wall *, .hero--layout-survey *) { align-items: start; min-height: 0; padding-block: var(--so-space-md); }
		.hero__service-copy:where(.hero--layout-wall *, .hero--layout-survey *) { align-items: start; }
		.hero__service-copy:where(.hero--layout-wall *, .hero--layout-survey *)::before { margin-block-start: 0.4em; }
	}

	/*
	 * On a phone the lift comes closer: the front half of the car, with a numbered dot on each part and the key to them
	 * under it, at a size a thumb can use. The places are fractions of the picture: --hero-x across it, --hero-y down it.
	 */
	@media (max-width: 599.98px) {
		.hero__container:where(.hero--layout-lift .hero__container:has(> .hero__figure)) { --hero-near: 170cqi; --hero-near-height: 69cqi; }
		.hero__content:where(.hero--layout-lift :has(~ .hero__figure)) { padding-block-end: var(--so-space-md); }
		.hero__figure:where(.hero--layout-lift *) { aspect-ratio: auto; height: var(--hero-near-height); margin-block-end: 0; overflow: hidden; direction: ltr; }
		:where(.hero--layout-lift .hero__figure) :global(:is(img, .so-img--placeholder)) { inset-block: calc(-1 * var(--hero-crop, 0.18) * var(--hero-near) / 1.5) auto; inset-inline: -3cqi auto; width: var(--hero-near); max-width: none; }
		.hero__services:where(.hero--layout-lift .hero__figure ~ *) { grid-area: 3 / 1; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: none; column-gap: var(--so-space-md); margin-inline: calc(-1 * var(--hero-edge)); padding-inline: var(--hero-edge); padding-block: 0 var(--so-space-md); counter-reset: hero-key; background: var(--hero-ground); }
		:where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service { grid-area: auto; align-self: stretch; display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: center; column-gap: var(--so-space-xs); min-height: 3rem; padding-block: var(--so-space-2xs); padding-inline: 0; border-block-start: 1px solid color-mix(in srgb, currentColor 34%, transparent); counter-increment: hero-key; position: static; }
		:where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(n))::before, :where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(n))::after {
			content: counter(hero-key);
			content: counter(hero-key) / '';
			position: static;
			box-sizing: border-box;
			display: grid;
			place-items: center;
			width: 1.75rem;
			height: 1.75rem;
			margin: 0;
			border: 2px solid currentColor;
			border-radius: var(--so-radius-pill);
			background: none;
			box-shadow: none;
			font-family: var(--so-text-h3-family);
			font-size: var(--so-text-small-size);
			font-weight: var(--so-text-h3-weight);
			line-height: 1;
		}
		:where(.hero--layout-lift .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(n))::after { position: absolute; inset-block: calc((var(--hero-y) - var(--hero-crop, 0.18)) * var(--hero-near) / 1.5 - var(--hero-near-height)) auto; inset-inline: calc(var(--hero-x) * var(--hero-near) - 3cqi) auto; translate: -50% -50%; background: var(--hero-ground); box-shadow: 0 0 0 2px var(--hero-ground); }
		.hero__service:where(.hero--layout-lift .hero__figure ~ .hero__services > :nth-child(1)) { --hero-x: 0.15; --hero-y: 0.415; }
		.hero__service:where(.hero--layout-lift .hero__figure ~ .hero__services > :nth-child(2)) { --hero-x: 0.194; --hero-y: 0.637; }
		.hero__service:where(.hero--layout-lift .hero__figure ~ .hero__services > :nth-child(3)) { --hero-x: 0.139; --hero-y: 0.715; }
		.hero__service:where(.hero--layout-lift .hero__figure ~ .hero__services > :nth-child(4)) { --hero-x: 0.39; --hero-y: 0.345; }
		.hero__service:where(.hero--layout-lift .hero__figure ~ .hero__services > :nth-child(5)) { --hero-x: 0.204; --hero-y: 0.49; }
		.hero__service:where(.hero--layout-lift .hero__figure ~ .hero__services > :nth-child(6)) { --hero-x: 0.05; --hero-y: 0.467; }
		:where(.hero--layout-lift) .hero__aside { padding-block-end: var(--so-space-md); }
		.hero__service-picture:where(.hero--layout-lift .hero__figure ~ .hero__services *) { grid-column: 2; grid-row: 1; }
		/* The numbered pin is positioned against the entire list. Give each stretched link its own local target. */
		.hero__service-copy:where(.hero--layout-lift .hero__figure ~ .hero__services > :nth-child(n) *) {
			position: relative;
			grid-column: 2;
			align-self: stretch;
			justify-self: stretch;
			width: auto;
			min-height: 44px;
			margin: 0;
			padding: 0;
			background: none;
		}
		:where(.hero--layout-lift .hero__figure ~ .hero__services) :global(a.hero__service-name)::after { inset-inline-start: calc(-1.75rem - var(--so-space-xs)); }
		:where(.hero--layout-lift .hero__figure ~ .hero__services) :global(a.hero__service-name:where(:dir(rtl)))::after { inset-inline: 0 calc(-1.75rem - var(--so-space-xs)); }
		.hero__service:where(.hero--layout-lift .hero__container:not(:has(> .hero__figure)) .hero__services > *) { min-height: 44px; }
		:where(.hero--layout-lift .hero__figure ~ .hero__services) :global(.hero__service-name) { font-size: calc(1.08 * var(--so-text-body-size)); }
	}

	/*
	 * Reaching in: a picture cut out of its ground, a hand and what it holds, coming in from the end edge of the screen
	 * over the sign. The words stand clear of it. On a phone it comes close under them and runs off the edge.
	 */
	.hero:where(.hero--layout-reach) { overflow: clip; }
	@media (max-width: 1023.98px) { .hero__container:where(.hero--layout-reach .hero__container) { grid-template-columns: minmax(0, 1fr); } }
	.hero__figure:where(.hero--layout-reach *) { --hero-arm: calc(1.3cqi * var(--hero-reach)); grid-row: auto; justify-self: start; width: var(--hero-arm); max-width: none; margin-inline: calc(var(--so-space-sm) - var(--hero-edge)) 0; margin-block-end: var(--so-space-md); aspect-ratio: 3 / 2; overflow: visible; background: none; }
	:where(.hero--layout-reach .hero__figure) :global(img) { object-fit: contain; }
	.hero__content:where(.hero--layout-reach :has(~ .hero__figure)) { padding-block-end: var(--so-space-md); }
	@media (min-width: 768px) {
		.hero__figure:where(.hero--layout-reach *) { --hero-arm: calc(min(0.65cqi, 0.64rem) * var(--hero-reach)); position: relative; z-index: 0; grid-area: 1 / 1 / auto / -1; align-self: center; justify-self: end; margin-inline: 0 calc(-1 * var(--hero-edge)); margin-block: var(--so-space-md); mask: linear-gradient(to right, transparent 1%, currentColor 5%); }
		.hero__figure:where(.hero--layout-reach :dir(rtl)) { mask: linear-gradient(to left, transparent 1%, currentColor 5%); }
		.hero__content:where(.hero--layout-reach :has(~ .hero__figure)) { position: relative; z-index: 1; grid-area: 1 / 1 / auto / -1; align-self: center; width: calc(100% + var(--hero-edge) - min(0.65cqi, 0.64rem) * var(--hero-reach)); min-width: 30%; max-width: none; padding-block: var(--so-space-lg); padding-inline-end: 0; }
		.hero__heading:where(.hero--layout-reach *) { --hero-room: calc((50cqi + min(50cqi, var(--so-container-content) / 2) - var(--so-space-md) - min(0.65cqi, 0.64rem) * var(--hero-reach)) / 6.2); font-size: min(var(--so-text-display-size), 5.3cqi, var(--hero-room)); }
		.hero__services:where(.hero--layout-reach *) { grid-row: 2; }
	}

	/*
	 * From under the lift: the car seen from below, as whoever works on it sees it, wider than the screen. The first three
	 * services are named large over it, each with a line down to its own part (the front brake, the gearbox, the rear
	 * tyre), and the rest are listed under it. On a phone the car stands on its tail down the page, its names beside it.
	 */
	.hero:where(.hero--layout-under) { overflow: clip; }
	.hero__container:where(.hero--layout-under *) { --hero-car: min(1.04cqi * var(--hero-car-scale), 1rem * var(--hero-car-scale)); --hero-car-in: calc((100cqi - var(--hero-car)) / 2); position: relative; grid-template-columns: minmax(0, 1fr); }
	.hero__content:where(.hero--layout-under *) { grid-column: 1; max-width: none; padding-block: var(--so-space-lg) var(--so-space-sm); gap: var(--so-space-sm); }
	.hero__heading:where(.hero--layout-under *) { max-width: none; }
	.hero__figure:where(.hero--layout-under *) { direction: ltr; aspect-ratio: auto; overflow: visible; background: none; }
	:where(.hero--layout-under .hero__figure) :global(:is(img, .so-img--placeholder)) { inset-block: calc(-0.087 * var(--hero-car)) auto; inset-inline: 0 auto; width: var(--hero-car); height: calc(var(--hero-car) / 1.5); clip-path: inset(13% 0); }
	.hero__services:where(.hero--layout-under *) { position: relative; z-index: 1; background: none; color: inherit; }
	.hero__service:where(.hero--layout-under *) { display: block; min-height: 0; margin: 0; padding: var(--so-space-xs) 0; border: 0; border-block-start: 1px solid color-mix(in srgb, currentColor 34%, transparent); }
	.hero__service-copy:where(.hero--layout-under *) { display: block; }
	.hero__service-copy:where(.hero--layout-under *)::before { display: none; }
	.hero__service-note:where(.hero--layout-under *) { display: block; }
	:where(.hero--layout-under .hero__service) :global(.hero__service-arrow) { display: none; }
	:where(.hero--layout-under .hero__service:nth-child(-n + 3)) :global(.hero__service-name) { font-family: var(--so-text-h2-family); font-size: clamp(1.15 * var(--so-text-h3-size), 3.2cqi, 0.95 * var(--so-text-h2-size)); hyphens: auto; font-weight: var(--so-text-h2-weight); line-height: 1.05; letter-spacing: var(--so-text-h2-tracking); text-transform: var(--so-text-h2-transform, none); font-stretch: var(--so-container-display-lettering, normal); }
	:where(.hero--layout-under .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(-n + 3))::before, :where(.hero--layout-under .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(-n + 3))::after { content: ''; position: absolute; box-sizing: border-box; background: currentColor; pointer-events: none; }
	:where(.hero--layout-under .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(-n + 3))::after { width: 1.1rem; height: 1.1rem; border: 3px solid currentColor; border-radius: var(--so-radius-pill); background: var(--so-color-accent); }
	.hero__service:where(.hero--layout-under .hero__services > :nth-child(1)) { --hero-x: 0.18; --hero-y: 0.165; --hero-from: 0; }
	.hero__service:where(.hero--layout-under .hero__services > :nth-child(2)) { --hero-x: 0.275; --hero-y: 0.324; --hero-from: 0.255; }
	.hero__service:where(.hero--layout-under .hero__services > :nth-child(3)) { --hero-x: 0.78; --hero-y: 0.118; --hero-from: 0.745; }
	@media (min-width: 600px) {
		.hero__heading:where(.hero--layout-under *) { font-size: min(calc(var(--so-text-display-size) * 1.1), 5.7cqi); }
		.hero__services:where(.hero--layout-under *) { grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--so-space-lg); padding-block-end: var(--so-space-lg); }
		.hero__container:where(.hero--layout-under .hero__container:has(> .hero__figure)) { grid-template-rows: auto auto; }
		.hero__figure:where(.hero--layout-under *) { grid-area: 2 / 1; align-self: center; width: var(--hero-car); height: calc(0.4935 * var(--hero-car)); margin-inline: calc(var(--hero-car-in) - var(--hero-edge)) 0; }
		.hero__services:where(.hero--layout-under .hero__figure ~ *) { direction: ltr; grid-area: 2 / 1; grid-template-rows: 1fr calc(0.4935 * var(--hero-car)) 1fr; grid-template-columns: minmax(0, 1fr) calc(0.49 * var(--hero-car)) minmax(0, 1fr); column-gap: 0; margin: 0; padding: 0; }
		.hero__service:where(.hero--layout-under .hero__figure ~ .hero__services > *) { grid-row: 3; align-self: start; padding-block: var(--so-space-sm) var(--so-space-lg); padding-inline: 0 var(--so-space-sm); border: 0; }
		.hero__service:where(.hero--layout-under .hero__figure ~ .hero__services > :nth-child(-n + 3)) { grid-row: 1; align-self: end; padding-block: var(--so-space-sm) var(--so-space-2xs); padding-inline-end: var(--so-space-sm); }
		/* The picture can run off the screen. The names stay inside the gutter and the pins follow the picture. */
		.hero__service:where(.hero--layout-under .hero__figure ~ .hero__services > :nth-child(3n)) { padding-inline-end: 0; }
		.hero__service:where(.hero--layout-under .hero__figure ~ .hero__services > :first-child) { --hero-start: calc(var(--hero-car-in) - var(--hero-edge)); }
		:where(.hero--layout-under .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(-n + 3))::before { width: 2px; height: calc((var(--hero-y) - 0.087) * var(--hero-car)); inset-block: 100% auto; inset-inline: calc((var(--hero-x) - var(--hero-from)) * var(--hero-car) + var(--hero-start, 0px)) auto; }
		:where(.hero--layout-under .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(-n + 3))::after { inset-block: calc(100% + (var(--hero-y) - 0.087) * var(--hero-car)) auto; inset-inline: calc((var(--hero-x) - var(--hero-from)) * var(--hero-car) + var(--hero-start, 0px) + 1px - 0.55rem) auto; }
	}
	@media (min-width: 1024px) {
		:where(.hero--layout-under) .hero__aside {
			grid-area: 3 / 1;
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			justify-content: space-between;
			gap: var(--so-space-md) var(--so-space-xl);
			padding-block: var(--so-space-sm) var(--so-space-lg);
		}
		:where(.hero--layout-under .hero__aside) .hero__actions { max-width: 100%; margin: 0; }
		:where(.hero--layout-under .hero__aside) .hero__lead { flex: 1 1 22rem; max-width: 46em; }
	}
	@media (max-width: 599.98px) {
		.hero__container:where(.hero--layout-under *) { --hero-car: calc(1.28cqi * var(--hero-car-scale)); }
		.hero__figure:where(.hero--layout-under *) { grid-area: 2 / 1; height: calc(0.93 * var(--hero-car)); }
		:where(.hero--layout-under .hero__figure) :global(:is(img, .so-img--placeholder)) { inset-block: calc(-0.035 * var(--hero-car)) auto; inset-inline: 0 auto; transform-origin: 0 0; transform: translateX(calc(54cqi + 0.087 * var(--hero-car))) rotate(90deg); }
		/* The first labels meet the two close-set pins. A long name adds to its own row, so labels never collide. */
		.hero__services:where(.hero--layout-under .hero__figure ~ *) {
			--hero-half-target: 22px;
			direction: ltr;
			grid-area: 2 / 1;
			grid-template-rows: minmax(calc(0.145 * var(--hero-car) + var(--hero-half-target)), auto)
				minmax(calc(0.60 * var(--hero-car) - 2 * var(--hero-half-target)), auto)
				minmax(calc(0.205 * var(--hero-car) + var(--hero-half-target)), auto);
			padding-block-end: var(--so-space-md);
		}
		.hero__service:where(.hero--layout-under .hero__figure ~ .hero__services > :nth-child(-n + 3)) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			align-self: start;
			min-height: calc(2 * var(--hero-half-target));
			margin-inline-start: 59cqi;
			padding: 0;
			border: 0;
		}
		.hero__service:where(.hero--layout-under .hero__figure ~ .hero__services > :first-child) { align-self: end; }
		.hero__service:where(.hero--layout-under .hero__figure ~ .hero__services > :nth-child(2)) { margin-block-start: max(0px, 0.095 * var(--hero-car) - 2 * var(--hero-half-target)); }
		.hero__service-note:where(.hero--layout-under .hero__figure ~ .hero__services > :nth-child(-n + 3) *) { display: none; }
		:where(.hero--layout-under .hero__figure ~ .hero__services) :global(.hero__service-name) { line-height: 1.2; }
		:where(.hero--layout-under .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(-n + 3))::before { width: calc(3.5cqi + (var(--hero-y) - 0.087) * var(--hero-car)); height: 2px; inset-block: calc(var(--hero-half-target) - 1px) auto; inset-inline: auto calc(100% + 1.5cqi); }
		:where(.hero--layout-under .hero__figure ~ .hero__services) > .hero__service:where(:nth-child(-n + 3))::after { inset-block: calc(var(--hero-half-target) - 0.55rem) auto; inset-inline: auto calc(100% + 5cqi + (var(--hero-y) - 0.087) * var(--hero-car) - 0.55rem); }
		:where(.hero--layout-under .hero__figure ~ .hero__services) > .hero__service:where(:first-child)::before { inset-block: auto calc(var(--hero-half-target) - 1px); }
		:where(.hero--layout-under .hero__figure ~ .hero__services) > .hero__service:where(:first-child)::after { inset-block: auto calc(var(--hero-half-target) - 0.55rem); }
	}

	@media (max-width: 1023.98px) {
		.hero__figure:where(.hero__aside ~ *), .hero__services:where(.hero__aside ~ *) { grid-row: 3; }
	}
	@media (max-width: 599.98px) {
		.hero__services:where(.hero--layout-lift .hero__aside ~ *) { grid-row: 4; }
	}

	/*
	 * Swept: the picture fills the sign, one broad stroke wiped across it from the start edge, and the words stand on the
	 * clean part of it. The sign has no colour of its own here. On a phone the headline alone stays on the stroke.
	 */
	.hero:where(.hero--layout-swept) {
		overflow: clip;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--so-surface-ink: var(--so-color-brand);
		--so-surface-ink-text: var(--so-color-on-brand);
		--so-surface-ink-hover: var(--so-color-brand-strong);
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
	}
	.hero__container:where(.hero--layout-swept *) { grid-template-columns: minmax(0, 1fr); }
	.hero__content:where(.hero--layout-swept :has(~ .hero__figure)) { display: contents; }
	.hero__content:where(.hero--layout-swept :has(~ .hero__figure)) > * { position: relative; z-index: 1; }
	.hero__eyebrow:where(.hero--layout-swept *) { color: inherit; }
	.hero__heading:where(.hero--layout-swept :has(~ .hero__figure) *) { grid-area: 1 / 1; align-self: end; max-width: 60cqi; padding-block: var(--so-space-md) 31cqi; font-size: min(var(--so-text-display-size), 12cqi); line-height: 0.98; hyphens: auto; }
	.hero__figure:where(.hero--layout-swept *) { grid-area: 1 / 1; min-height: 112cqi; aspect-ratio: auto; background: none; isolation: isolate; }
	/* The window's clear stroke is already bright. Lighten any dark patches that a new photograph puts behind the ink. */
	.hero__figure:where(.hero--layout-swept *)::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(to right, color-mix(in srgb, var(--so-color-accent) 84%, black) 65%, transparent 76%);
		mix-blend-mode: lighten;
		pointer-events: none;
	}
	.hero__figure:where(.hero--layout-swept :dir(rtl))::after { scale: -1 1; }
	.hero__heading:where(.hero--layout-swept :has(~ .hero__figure) *) { color: var(--so-color-on-accent, var(--so-color-text)); }
	:where(.hero--layout-swept .hero__figure) :global(img) { object-position: 71% 50%; }
	.hero__lead:where(.hero--layout-swept :has(~ .hero__figure) *) { padding-block-start: var(--so-space-md); }
	.hero__actions:where(.hero--layout-swept :has(~ .hero__figure) *) { margin: 0; padding-block: var(--so-space-md) var(--so-space-lg); }
	@media (min-width: 768px) {
		.hero__container:where(.hero--layout-swept *) { --hero-pane: min(1cqi * var(--hero-stroke), 1rem * var(--hero-stroke)); }
		.hero__content:where(.hero--layout-swept :has(~ .hero__figure)) { display: grid; grid-area: 1 / 1; align-self: end; gap: var(--so-space-sm); width: min(52cqi, max(26rem, 65cqi - var(--hero-edge))); max-width: none; padding-block: var(--so-space-lg) max(var(--so-space-md), 0.45 * var(--hero-pane) - 14cqi); }
		.hero__figure:where(.hero--layout-swept *) { margin-inline: calc(-1 * var(--hero-edge)); min-height: var(--hero-pane); }
		:where(.hero--layout-swept .hero__figure) :global(img) { object-position: 50% 55%; }
		.hero__heading:where(.hero--layout-swept :has(~ .hero__figure) *) { grid-area: auto; max-width: none; padding: 0; font-size: min(calc(1.45 * var(--so-text-display-size)), 7.4cqi); }
		.hero__content:where(.hero--layout-swept :has(~ .hero__figure)) { color: var(--so-color-on-accent, var(--so-color-text)); --so-eyebrow-mark: currentColor; }
		.hero__lead:where(.hero--layout-swept :has(~ .hero__figure) *) { padding: 0; color: inherit; }
		.hero__actions:where(.hero--layout-swept :has(~ .hero__figure) *) { padding: 0; }
	}

	/*
	 * Rising: a round object cut out of its ground, a dial say, wider than the screen and cut off by the foot of the sign,
	 * so its scale crosses the page. The words stand in the corner its curve leaves.
	 */
	.hero:where(.hero--layout-rise) { overflow: clip; }
	.hero__container:where(.hero--layout-rise *) { grid-template-columns: minmax(0, 1fr); }
	.hero__content:where(.hero--layout-rise *) { max-width: none; }
	.hero__content:where(.hero--layout-rise :has(~ .hero__figure)) { position: relative; z-index: 1; align-content: start; padding-block: var(--so-space-lg) 0; }
	.hero__heading:where(.hero--layout-rise *) { max-width: none; }
	.hero__figure:where(.hero--layout-rise *) { direction: ltr; height: 80cqi; aspect-ratio: auto; overflow: hidden; background: none; }
	:where(.hero--layout-rise .hero__figure) :global(:is(img, .so-img--placeholder)) { inset-block: -24cqi auto; inset-inline: -57cqi auto; width: 186cqi; height: 124cqi; }
	@media (min-width: 768px) {
		.hero__container:where(.hero--layout-rise *) { --hero-dial: min(1cqi * var(--hero-rise), 1.1rem * var(--hero-rise)); }
		.hero__content:where(.hero--layout-rise :has(~ .hero__figure)) { grid-area: 1 / 1; padding-block-end: calc(var(--hero-dial) - min(8cqi, 4rem)); }
		.hero__heading:where(.hero--layout-rise *) { font-size: min(var(--so-text-display-size), 5.6cqi); }
		.hero__lead:where(.hero--layout-rise *) { max-width: min(36cqi, 30em); }
		/* Leave the upper edge under the copy clear, even for an uncut photograph. */
		.hero__figure:where(.hero--layout-rise *) {
			mask: linear-gradient(transparent min(8cqi, 4rem), currentColor min(13cqi, 7rem)), linear-gradient(to right, transparent 42%, currentColor 55%);
		}
		.hero__figure:where(.hero--layout-rise :dir(rtl)) {
			mask: linear-gradient(transparent min(8cqi, 4rem), currentColor min(13cqi, 7rem)), linear-gradient(to left, transparent 42%, currentColor 55%);
		}
		.hero__figure:where(.hero--layout-rise *) { grid-area: 1 / 1; align-self: end; margin-inline: calc(-1 * var(--hero-edge)); height: var(--hero-dial); }
		:where(.hero--layout-rise .hero__figure) :global(:is(img, .so-img--placeholder)) { inset-block: -15.5cqi auto; inset-inline: 0 auto; width: 100cqi; height: 66.67cqi; }
	}

	@media (forced-colors: active) { .hero__eyebrow::before, .hero__service-copy::before { background: Highlight; } }
</style>
