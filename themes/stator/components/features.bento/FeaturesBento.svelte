<script>
	/**
	 * A large interface above or beside a list of smaller features. Keep the featured panel first
	 * in the reading order whichever side it occupies. A missing panel gives its space to the list.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Product',
		heading = 'Every plan in view, from the first task to the review',
		headingLevel = 'h2',
		lead = 'Open a plan and see its board, list and timeline together, with owners and review status beside every task.',
		featuredTitle = 'A plan you can read at a glance',
		featuredDescription = 'Tasks, owners and dates on one screen. Switch between board, list and timeline without losing your place.',
		featuredImage,
		featuredLabel = '',
		featuredLink,
		items,
		numbered = undefined,
		pictureFit = 'cover',
		panelShape = 'phone',
		stageRings = 'end',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing = undefined,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const panels = $derived(variant_layout === 'panels');
	const showNumbers = $derived(numbered ?? !panels);
	const linked = (item) => has(item.linkLabel) && (so_editing || has(item.link));
	const shown = (item) => so_editing || has(item.title) || has(item.description) || has(item.image) || linked(item);
	const visible = $derived((items ?? []).filter(shown));
	const count = $derived(visible.length);
	const featuredAction = $derived(has(featuredLabel) && (so_editing || has(featuredLink)));
	const featuredWords = $derived(has(featuredTitle) || has(featuredDescription) || featuredAction);
	const featuredPicture = $derived(has(featuredImage) || so_editing);
	const hasPanel = $derived(featuredWords || featuredPicture);

	// Put up to three short rows beside the screenshot. Give a second picture or a bare title
	// one full row, then fill the remaining rows in pairs or threes.
	const beside = $derived.by(() => {
		if (!hasPanel || !count || panels) return 0;
		if (!featuredPicture || visible.some((item) => has(item.image))) return 1;
		return count === 3 || count === 6 ? 3 : Math.min(2, count);
	});
	function placement(item) {
		const index = visible.indexOf(item);
		if (index < beside) return 'bento__card--beside';
		const below = count - beside;
		if (below === 1) return 'bento__card--single';
		if (below === 6 || (below % 2 && count - index <= 3)) return 'bento__card--third';
		return 'bento__card--half';
	}

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={[
		'bento', 'so-section', `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`,
		showNumbers && 'bento--numbered', pictureFit === 'contain' && 'bento--contain',
		panels && panelShape === 'wide' && 'bento--wide', panels && `bento--rings-${stageRings}`, so_o?.root, className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['bento__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['bento__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['bento__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<div class={['bento__title-column', so_o?.titleColumn]}><svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element></div>
				{/if}
				{#if has(lead)}<div class={['bento__lead-column', so_o?.leadColumn]}><p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{lead}</p></div>{/if}
			</div>
		{/if}
		{#if hasPanel || count}
			<ul class={['bento__grid', count % 2 === 1 && 'bento__grid--odd', so_o?.grid]} style:--bento-rows={beside || 1}>
				{#if hasPanel}
					<li class={[
						'bento__featured', !featuredPicture && 'bento__featured--bare', !featuredWords && 'bento__featured--screen',
						!beside && 'bento__featured--full', so_o?.featured
					]}>
						{#if featuredWords}
							<div class={['bento__body', so_o?.featuredBody]}>
								{#if has(featuredTitle)}<svelte:element this={itemHeading} data-so-text={so_text?.('featuredTitle')} class={['bento__title', so_o?.featuredTitle]}>{featuredTitle}</svelte:element>{/if}
								{#if has(featuredDescription)}<p data-so-text={so_text?.('featuredDescription')} class={['bento__text', so_o?.featuredText]}>{@render prose(featuredDescription)}</p>{/if}
								{#if featuredAction}
									<SoLink data-so-text={so_text?.('featuredLabel')} link={featuredLink} appearance="text" class={['bento__link', so_o?.featuredAction]}>{featuredLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if featuredPicture}
							<div class={['bento__featured-media', so_o?.featuredMedia]}>
								<SoImage image={featuredImage} eager={so_eager} sizes="100vw" class={['bento__featured-image', so_o?.featuredImage]} />
							</div>
						{/if}
					</li>
				{/if}
				{#each items as item (item.id)}
					{#if shown(item)}
						<li class={[
							'bento__card', panels ? 'so-surface' : placement(item), !has(item.image) && 'bento__card--bare',
							so_o?.card, so_oi?.[item.id]?.card
						]}>
							{#if has(item.title) || has(item.description) || linked(item)}
								<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
									{#if has(item.title)}<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>{/if}
									{#if has(item.description)}<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>{/if}
									{#if linked(item)}
										<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['bento__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if has(item.image)}
								<SoImage image={item.image} sizes={pictureFit === 'contain' ? '100vw' : 'auto, 100vw'} class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * The move: one large interface panel beside a ruled stack of small features. The product frame is cropped by the
	 * panel's end and foot, as a window sliding out of its stage; the small cells are rows on hairlines, never cards.
	 */
	:where(.bento) {
		--bento-muted: var(--so-color-muted);
		--bento-line: var(--so-color-border);
		--bento-rule: var(--so-color-text);
	}
	:where(.bento--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--bento-line: color-mix(in srgb, var(--so-color-text) 16%, transparent);
	}
	:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--bento-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--bento-line: color-mix(in srgb, var(--so-color-on-inverse) 16%, transparent);
		--bento-rule: var(--so-color-on-inverse);
	}

	.bento {
		align-content: center;
		overflow-wrap: anywhere;
		padding-block: var(--so-space-section);
	}
	.bento__inner {
		display: grid;
		row-gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	/* The introduction: eyebrow over a heading, the lead beside the heading's last line from desktop up. */
	.bento__title-column, .bento__lead-column { display: contents; }
	.bento__intro {
		--bento-title-split: 7;
		display: grid;
		row-gap: var(--so-space-xs);
		min-width: 0;
	}
	.bento__eyebrow {
		color: var(--bento-muted);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.bento__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.bento__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		color: var(--bento-muted);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	@media (min-width: 1024px) {
		.bento__intro {
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--bento-title-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
		}
		.bento__eyebrow {
			grid-column: 1 / -1;
		}
		.bento__title-column {
			display: flow-root;
			grid-column: 1;
		}
		.bento__lead-column {
			display: flow-root;
			grid-column: 2;
			align-self: end;
		}
		.bento__lead {
			margin-block-start: 0;
		}
	}

	.bento__grid {
		--bento-featured-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		counter-reset: bento;
	}
	.bento__featured,
	.bento__card {
		counter-increment: bento;
		min-width: 0;
	}

	/* The featured panel: a quiet stage the frame sits in. */
	.bento__featured {
		--bento-featured-split: 6;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		padding-block-start: var(--so-space-lg);
		overflow: clip;
		border: 1px solid var(--bento-line);
		border-radius: var(--so-radius-lg);
	}
	.bento__featured:where(.bento__featured--bare) {
		padding-block-end: var(--so-space-lg);
		overflow: visible;
	}
	:where(.bento--tone-default) .bento__featured {
		background: color-mix(in srgb, var(--so-color-surface-alt) 55%, var(--so-color-background));
	}
	:where(.bento--tone-muted) .bento__featured {
		background: color-mix(in srgb, var(--so-color-surface) 80%, var(--so-color-surface-alt));
	}
	:where(.bento--tone-inverse) .bento__featured {
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}
	.bento__featured-media { display: contents; }
	.bento__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		justify-items: start;
		min-width: 0;
	}
	:where(.bento__featured) > .bento__body {
		padding-inline: var(--so-space-lg);
	}
	/* Without a picture the featured item has no stage to hold: it opens on the list's rule and reads as a row. */
	.bento__featured:where(.bento__featured--bare) {
		border: 0;
		border-block-start: 1px solid var(--bento-rule);
		border-radius: 0;
		background: transparent;
	}
	:where(.bento__featured--bare) > .bento__body {
		padding-inline: 0;
	}
	:where(.bento--numbered) .bento__body::before {
		content: counter(bento, decimal-leading-zero);
		content: counter(bento, decimal-leading-zero) / '';
		margin-block-end: var(--so-space-md);
		color: var(--bento-muted);
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-variant-numeric: tabular-nums;
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.bento__featured) .bento__title {
		font-size: max(var(--so-text-lead-size), var(--so-text-h2-size) * 0.7);
		text-wrap: balance;
	}
	.bento__text {
		max-width: 30em;
		margin-block-start: var(--so-space-xs);
		color: var(--bento-muted);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.bento__body) :global(.bento__link) {
		margin-block-start: var(--so-space-md);
		margin-inline-start: -1px;
		max-width: 100%;
		min-height: 44px;
		white-space: normal;
		text-align: start;
	}

	/* The frame: cropped by the panel's end and foot, so more of the interface shows. */
	:where(.bento__featured) :global(.bento__featured-image) {
		align-self: stretch;
		flex: 1 1 auto;
		width: auto;
		/* However tall the stack beside it grows, the crop stays a readable part of the interface. */
		max-height: 40rem;
		min-height: 0;
		margin-inline-start: var(--so-space-lg);
		border: 1px solid var(--bento-line);
		border-end-start-radius: 0;
		border-end-end-radius: 0;
		border-start-start-radius: var(--so-radius-md);
		border-start-end-radius: 0;
		border-block-end: 0;
		border-inline-end: 0;
		background: var(--so-color-surface);
		box-shadow: var(--so-shadow-md);
		object-fit: cover;
		object-position: top left;
	}
	:where(.bento__featured) :global(.bento__featured-image):where(:global(.so-img--placeholder)) {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-xs);
		margin-inline-end: var(--so-space-lg);
		border-radius: var(--so-radius-md) var(--so-radius-md) 0 0;
		border-inline-end: 1px solid var(--bento-line);
		color: var(--bento-muted);
		box-shadow: none;
	}
	:where(.bento__featured) :global(.bento__featured-image):where(:global(.so-img--placeholder))::after {
		content: 'Image';
		content: 'Image' / '';
		font-family: var(--so-font-mono, ui-monospace, monospace);
		font-size: var(--so-text-eyebrow-size);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: uppercase;
	}

	/* The small features: ruled rows under one strong rule. */
	.bento__card {
		padding-block: var(--so-space-lg);
		border-block-start: 1px solid var(--bento-line);
	}
	.bento__card:where(:first-child),
	:where(.bento__featured:not(.bento__featured--bare)) + .bento__card {
		border-block-start: 1px solid var(--bento-rule);
	}
	:where(.bento__card) :global(.bento__card-image) {
		width: 100%;
		min-width: 0;
		margin-block-start: var(--so-space-md);
		border: 1px solid var(--bento-line);
		border-radius: var(--so-radius-md);
		object-fit: cover;
		object-position: top left;
	}
	.bento__card {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
	}
	/* The last row closes the stack. */
	.bento__card:where(:last-child) {
		border-block-end: 1px solid var(--bento-line);
	}

	/* On a phone the frame is wider than the panel, so the crop that shows stays large enough to read. */
	@media (max-width: 767.98px) {
		:where(.bento__featured) :global(.bento__featured-image):where(:not(:global(.so-img--placeholder))) {
			align-self: flex-start;
			flex: none;
			width: 150%;
			max-width: none;
		}
	}

	@media (min-width: 768px) {
		.bento__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.bento__featured,
		:where(.bento__grid--odd) .bento__card:where(:last-child) {
			grid-column: 1 / -1;
		}
		.bento__card {
			border-block-start: 0;
			border-block-end: 1px solid var(--bento-line);
		}
		.bento__card:where(:nth-child(-n + 2 of .bento__card)) {
			border-block-start: 1px solid var(--bento-rule);
		}
	}
	@media (max-width: 1023.98px) {
		.bento__featured:where(:not(.bento__featured--bare, :only-child)) {
			margin-block-end: var(--so-space-lg);
		}
	}

	/* The leading row divides at a column the editor can move. The following rows share a baseline. */
	@media (min-width: 1024px) {
		.bento__grid {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		.bento__featured {
			grid-column: 1 / span var(--bento-featured-share);
			grid-row: 1 / span var(--bento-rows);
		}
		:where(.bento--layout-featured-end) .bento__featured {
			grid-column: calc(13 - var(--bento-featured-share)) / -1;
		}
		.bento__featured:where(.bento__featured--bare) {
			border-block-end: 1px solid var(--bento-line);
		}
		.bento__card {
			border-block-start: 0;
		}
		.bento__card:where(:first-child, :first-child + .bento__card, .bento__card--third:first-child + .bento__card + .bento__card) {
			border-block-start: 1px solid var(--bento-rule);
		}
		.bento__card:where(.bento__card--beside) {
			align-content: center;
			grid-column: calc(var(--bento-featured-share) + 1) / -1;
		}
		:where(.bento__featured) + .bento__card {
			border-block-start: 1px solid var(--bento-rule);
		}
		:where(.bento--layout-featured-end) .bento__card:where(.bento__card--beside) {
			grid-column: 1 / span calc(12 - var(--bento-featured-share));
		}
		.bento__card:where(.bento__card--single) {
			grid-column: 1 / -1;
		}
		.bento__card:where(.bento__card--single:not(.bento__card--bare):has(.bento__body)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-grid-gutter);
			align-items: center;
		}
		.bento__card:where(.bento__card--half) {
			grid-column: span 6;
		}
		.bento__card:where(.bento__card--third) {
			grid-column: span 4;
		}
	}

	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.bento__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* Panels: the featured item on the stage colour across the row, its words beside a tall screen; the others two to a
	   row on the soft stage, each screen rising from the panel's foot. Made for phone screens, which show at a phone's
	   size and are cut by the panel rather than shrunk. */
	.bento__grid:where(.bento--layout-panels *) {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-md);
	}
	.bento__featured:where(.bento--layout-panels *),
	.bento__card:where(.bento--layout-panels *) {
		display: grid;
		grid-column: auto;
		grid-row: auto;
		align-content: space-between;
		gap: var(--so-space-xl);
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: var(--so-space-xl) var(--so-space-lg) 0;
		overflow: clip;
		border: 0;
		border-radius: var(--so-radius-lg);
	}
	.bento__featured:where(.bento--layout-panels *) {
		--bento-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-link: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		background-color: var(--so-color-stage, var(--so-color-brand));
		color: var(--so-color-on-stage, var(--so-color-on-brand));
	}
	:where(.bento--rings-end) {
		--bento-rings: 82%;
	}
	:where(.bento--rings-end:dir(rtl)) {
		--bento-rings: 18%;
	}
	:where(.bento--rings-end, .bento--rings-center) .bento__featured {
		background-image: repeating-radial-gradient(
			circle at var(--bento-rings, 50%) 70%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
	}
	.bento__card:where(.bento--layout-panels *) {
		--bento-muted: color-mix(in srgb, var(--so-color-text) 78%, var(--so-color-stage-soft, var(--so-color-surface-alt)));
		background: var(--so-color-stage-soft, var(--so-color-surface-alt));
		color: var(--so-color-text);
	}
	.bento__body:where(.bento--layout-panels *) {
		padding-inline: 0;
	}
	.bento__title:where(.bento--layout-panels *) {
		font-family: var(--so-text-h2-family);
		font-size: max(var(--so-text-h3-size) * 1.2, var(--so-text-h2-size) * 0.7);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.bento__title:where(.bento--layout-panels .bento__featured *) {
		font-size: var(--so-text-h2-size);
	}
	:where(.bento--layout-panels) :global(:is(.bento__featured-image, .bento__card-image)) {
		justify-self: center;
		align-self: end;
		width: min(17rem, 100%);
		max-width: none;
		max-height: none;
		margin: 0;
		border: 1px solid var(--so-color-frame-edge, var(--so-color-border));
		border-block-end: 0;
		border-radius: var(--so-radius-lg) var(--so-radius-lg) 0 0;
		box-shadow: var(--so-shadow-frame, var(--so-shadow-md));
		object-fit: cover;
		object-position: top center;
	}
	@media (min-width: 768px) {
		.bento__grid:where(.bento--layout-panels *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-grid-gutter);
		}
		.bento__card:where(.bento--layout-panels .bento__grid--odd > :last-child) {
			grid-column: 1 / -1;
		}
		.bento__featured:where(.bento__featured--full) {
			display: grid;
			gap: var(--so-space-xl);
			grid-column: 1 / -1;
			grid-template-columns: minmax(0, calc((100% - var(--so-space-xl)) * var(--bento-featured-split) / 12)) minmax(0, 1fr);
			align-items: center;
			padding: var(--so-space-2xl) var(--so-space-2xl) 0;
		}
		.bento__body:where(.bento__featured--full > *) {
			padding-inline: 0;
			padding-block-end: var(--so-space-2xl);
		}
		.bento__featured-media:where(.bento__featured--full *) {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
			min-width: 0;
			align-self: end;
		}
		:where(.bento__featured--full) :global(.bento__featured-image) {
			width: 100%;
			margin-inline: 0;
		}
		:where(.bento--layout-panels) :global(.bento__featured-image) {
			width: min(22rem, 100%);
		}
		.bento__card:where(.bento--layout-panels *) {
			padding: var(--so-space-xl) var(--so-space-xl) 0;
		}
	}

	/* Panels without a picture close after their words, with the room above them repeated below. */
	.bento__card:where(.bento--layout-panels .bento__card--bare) {
		padding-block-end: var(--so-space-xl);
	}
	@media (max-width: 767.98px) {
		.bento__featured:where(.bento--layout-panels .bento__featured--bare) {
			padding-block-end: var(--so-space-xl);
		}
	}
	@media (min-width: 768px) {
		.bento__body:where(.bento__featured--full.bento__featured--bare *),
		.bento__featured-media:where(.bento__featured--full.bento__featured--screen *) {
			grid-column: 1 / -1;
		}
	}

	/* A last picture on a row of its own can share its width with the copy. */
	@media (min-width: 768px) {
		.bento__card:where(.bento--layout-panels .bento__grid--odd > :last-child):where(:not(.bento__card--bare):has(.bento__body)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-grid-gutter);
			align-items: center;
		}
		.bento__body:where(.bento--layout-panels .bento__grid--odd > .bento__card:not(.bento__card--bare):last-child *) {
			padding-block-end: var(--so-space-xl);
		}
	}
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.bento__card:where(.bento__grid--odd > :last-child:not(.bento__card--bare):has(.bento__body)) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--so-grid-gutter);
			align-items: center;
		}
	}

	@media (min-width: 768px) {
		:where(.bento:not(.bento--layout-panels)) .bento__featured:where(.bento__featured--full.bento__featured--bare) {
			padding: var(--so-space-lg) 0;
		}
		:where(.bento:not(.bento--layout-panels) .bento__featured--full.bento__featured--bare) .bento__body {
			padding-block: 0;
		}
	}

	/* Only cropped frames need a shape. Whole images reserve their natural proportions. */
	:where(.bento:not(.bento--contain)) :global(.bento__featured-image) {
		aspect-ratio: 3 / 2;
	}
	:where(.bento:not(.bento--contain)) :global(.bento__card-image) {
		aspect-ratio: 16 / 10;
	}
	:where(.bento--layout-panels:not(.bento--contain, .bento--wide)) :global(:is(.bento__featured-image, .bento__card-image)) {
		aspect-ratio: 4 / 5;
	}
	:where(.bento--wide:not(.bento--contain)) :global(.bento__featured-image) {
		aspect-ratio: 16 / 10;
	}
	:where(.bento--wide) :global(:is(.bento__featured-image, .bento__card-image)) {
		width: 100%;
	}
	/* Keep the whole screen within the panel, even when someone swaps a phone for a wide screenshot. */
	:where(.bento--contain) :global(:is(.bento__featured-image, .bento__card-image)) {
		width: 100%;
		max-width: 100%;
		max-height: 40rem;
		object-fit: contain;
		object-position: center;
		margin: 0;
		border: 0;
		border-radius: var(--so-radius-md);
		box-shadow: none;
		background: transparent;
	}
	:where(.bento--contain) .bento__featured:where(:not(.bento__featured--bare)),
	:where(.bento--contain.bento--layout-panels) .bento__card {
		padding: var(--so-space-lg);
	}
	:where(.bento--contain) .bento__featured-media {
		align-self: center;
	}
	:where(.bento--contain) .bento__body {
		padding: 0;
	}
	:where(.bento--contain:not(.bento--layout-panels)) .bento__card {
		gap: var(--so-space-md);
	}
</style>
