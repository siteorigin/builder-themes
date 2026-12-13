<script>
	/**
	 * Floorplans drawn as a sheet: each plan on white at its own shape (never cropped), a quiet tab row above when
	 * there are two or more, and a title block below it holding the plan's name, its caption and a visible download
	 * link. The link downloads the plan's own picture, unless the plan names another file (a PDF) and words for it, and
	 * its words carry the plan's name for a screen reader. A plan with a file of its own but no picture keeps its tab
	 * and shows its title block alone, so the file can still be had; a plan with neither is left out, and with none the
	 * section draws nothing.
	 *
	 * The tabs follow the WAI-ARIA tabs pattern (as the Tabbed showcase does): the first plan is open until the
	 * visitor chooses another, the arrow keys, Home and End move between them, and a closed plan takes so-state-off
	 * rather than leaving the page, so without scripts (and in print) every plan shows. Selecting a plan opens it full
	 * size in the page's image viewer, so nothing needs a pinch or a drag.
	 */
	import { activeItem, has, itemKey, tabKey } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Floorplans',
		headingLevel = 'h2',
		lead = '',
		items = [],
		note = 'Plans are illustrative, not to scale, and may change.',
		downloadLabel = 'Download plan',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_editing = false,
		class: className = ''
	} = $props();

	const uid = $props.id();

	/** A plan's own file (a PDF): a link and the words for it. */
	const ownFile = (plan) => has(plan.downloadLink) && has(plan.downloadLabel);
	/** Plans with a picture or a file of their own: an empty tab or an empty sheet is never drawn. */
	const plans = $derived((items ?? []).filter((item) => has(item.image) || ownFile(item)));
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));

	/** The plan the visitor chose; until then (or once it is removed) the first is open. */
	let chosen = $state(null);
	const open = $derived(activeItem(plans, chosen, 0));

	const tabId = (plan) => `${uid}-tab-${itemKey(plan.id)}`;
	const panelId = (plan) => `${uid}-panel-${itemKey(plan.id)}`;
	const label = (plan, i) => (has(plan.label) ? plan.label : `Plan ${i + 1}`);

	/**
	 * A plan's download: the file and words the plan names, or else its own picture under the section's words, saved
	 * under the picture's file name. With neither, no link is drawn.
	 */
	const downloadOf = (plan) => {
		if (ownFile(plan)) return { link: plan.downloadLink, own: true };
		const src = typeof plan.image?.src === 'string' ? plan.image.src : '';
		if (!src || !has(downloadLabel)) return null;
		return { link: { href: src, download: src.split(/[?#]/)[0].split('/').pop() }, own: false };
	};
</script>

{#if has(plans) || so_editing}
	<section
		class={['floorplan', !hasIntro && 'floorplan--bare', 'so-section', `floorplan--tone-${variant_tone}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['floorplan__inner', so_o?.container]}>
			{#if hasIntro}
				<div class={['floorplan__intro', so_o?.intro]}>
					<div class={['floorplan__intro-layout', so_o?.introLayout]}>
						{#if has(eyebrow) || has(heading)}
							<div class={['floorplan__heading-column', has(heading) && has(lead) && so_o?.titleColumn]}>
								{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="floorplan__eyebrow">{eyebrow}</p>{/if}
								{#if has(heading)}
									<div class="floorplan__heading-cell">
										<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['floorplan__heading', so_o?.heading]}>{heading}</svelte:element>
									</div>
								{/if}
							</div>
						{/if}
						{#if has(lead)}
							<div class={['floorplan__lead-column', has(heading) && so_o?.leadColumn]}>
								<p data-so-text={so_text?.('lead')} class={['floorplan__lead', so_o?.lead]}>{lead}</p>
							</div>
						{/if}
					</div>
				</div>
			{/if}
			{#if has(plans)}
			<div class="floorplan__sheet so-surface">
				{#if plans.length > 1}
					<div class={['floorplan__tabs', 'so-tablist', so_o?.tabs]} role="tablist" aria-label={has(heading) ? heading : 'Floorplans'}>
						{#each plans as plan, i (plan.id)}
							<SoLink
								appearance="plain"
								so_control
								class={['floorplan__tab', so_o?.tab]}
								role="tab"
								id={tabId(plan)}
								aria-selected={open === plan.id}
								aria-controls={panelId(plan)}
								tabindex={open === plan.id ? 0 : -1}
								onclick={() => (chosen = plan.id)}
								onkeydown={tabKey}
							>
								<span class="floorplan__tab-label" data-so-text={so_text?.('items.label', plan.id)}>{label(plan, i)}</span>
							</SoLink>
						{/each}
					</div>
				{/if}
				{#each items ?? [] as plan (plan.id)}
					{#if plans.includes(plan)}
						{@const i = plans.indexOf(plan)}
						{@const download = downloadOf(plan)}
						<!-- data-tab-label names the panel where every panel shows at once (in print). -->
						<div
							class={['floorplan__panel', plans.length > 1 && open !== plan.id && 'so-state-off', so_o?.panel]}
							id={panelId(plan)}
							role={plans.length > 1 ? 'tabpanel' : undefined}
							aria-labelledby={plans.length > 1 ? tabId(plan) : undefined}
							data-tab-label={plans.length > 1 ? label(plan, i) : undefined}
						>
							<figure class={['floorplan__figure', so_o?.figure, so_oi?.[plan.id]?.figure]}>
								{#if has(plan.image)}
									<SoAction mode="image" image={plan.image} group={[uid, 'plans']}>
										<div class={['floorplan__plate', so_o?.plate, so_oi?.[plan.id]?.plate]}>
											<SoImage
												image={plan.image}
												fallbackAlt={`Floorplan: ${label(plan, i)}`}
												sizes="(min-width: 1344px) 1280px, 100vw"
												class={['floorplan__image', so_o?.image, so_oi?.[plan.id]?.image]}
											/>
										</div>
									</SoAction>
								{/if}
								<!-- With no drawing, the title block is the whole sheet: no rule above it. -->
								<figcaption class={['floorplan__plaque', !has(plan.image) && 'floorplan__plaque--alone']}>
									<div class="floorplan__cell floorplan__cell--name">
										{#if plans.length > 1}<span class="floorplan__count" aria-hidden="true">{i + 1} / {plans.length}</span>{/if}
										<span class="floorplan__name">{label(plan, i)}</span>
									</div>
									{#if has(plan.caption)}
										<p data-so-text={so_text?.('items.caption', plan.id)} class={['floorplan__cell', 'floorplan__caption', so_o?.caption]}>{plan.caption}</p>
									{/if}
									{#if download}
										<div class="floorplan__cell floorplan__cell--download">
											{#if download.own}
												<SoLink data-so-text={so_text?.('items.downloadLabel', plan.id)} link={download.link} appearance="text" class={['floorplan__download', so_o?.download]}>{plan.downloadLabel}</SoLink>
											{:else}
												<SoLink link={download.link} appearance="text" class={['floorplan__download', so_o?.download]}><span data-so-text={so_text?.('downloadLabel')}>{downloadLabel}</span><span class="so-visually-hidden">: {label(plan, i)}</span></SoLink>
											{/if}
										</div>
									{/if}
								</figcaption>
							</figure>
						</div>
					{/if}
				{/each}
			</div>
			{:else}
				<!-- In Edit only: a section with no plan picture yet keeps a place to click, so its plans can be added. -->
				<p class="floorplan__empty">Add a plan picture to show the plans.</p>
			{/if}
			{#if has(note)}<p data-so-text={so_text?.('note')} class={['floorplan__note', so_o?.note]}>{note}</p>{/if}
		</div>
	</section>
{/if}

<style>
	.floorplan__empty {
		margin: 0;
		padding: var(--so-space-xl);
		border: 1px dashed var(--so-color-border);
		color: var(--so-color-muted);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		text-align: center;
	}
	.floorplan {
		--floorplan-muted: var(--so-color-muted);
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	/* Straight under a page's title the plan is the title's own subject, so it starts close beneath it. */
	.floorplan:where(.floorplan--bare) {
		padding-block-start: var(--so-space-xl);
	}
	.floorplan:where(.floorplan--tone-muted) {
		background-color: var(--so-color-surface-alt);
	}
	.floorplan:where(.floorplan--tone-inverse) {
		--floorplan-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.floorplan__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.floorplan__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 44rem;
	}

	.floorplan__intro-layout {
		--floorplan-split: 7;
		display: flex;
		flex-direction: column;
		gap: inherit;
	}
	.floorplan__heading-column {
		display: flex;
		flex-direction: column;
		row-gap: inherit;
		min-inline-size: 0;
	}
	.floorplan__heading-cell,
	.floorplan__lead-column {
		min-inline-size: 0;
	}
	.floorplan__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.floorplan--tone-inverse) .floorplan__eyebrow {
		color: var(--so-color-accent);
	}
	.floorplan__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		text-wrap: balance;
	}
	.floorplan__lead {
		max-width: 36rem;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--floorplan-muted);
	}

	/* The sheet: a hairline frame on white, whatever the section's ground, with the plans' own ink on it. */
	.floorplan__sheet {
		min-width: 0;
		border: 1px solid var(--so-color-border);
		border-radius: var(--so-radius-sm);
		background-color: var(--so-color-surface);
		color: var(--so-color-text);
	}

	/* The tab row hangs from the sheet's top edge. On a phone it scrolls sideways, snapping to each tab. No tab is wider
	   than four fifths of the row (a longer name wraps onto a second line rather than being cut short), so the next tab
	   always shows at the row's end when there is more; a name that wraps keeps clear of the ring drawn inside its tab. A
	   tab moved to by the keyboard scrolls clear of the row's edges, its ring with it. */
	.floorplan__tabs {
		display: flex;
		gap: var(--so-space-xs);
		padding-inline: var(--so-space-sm);
		border-block-end: 1px solid var(--so-color-border);
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scroll-padding-inline: var(--so-space-sm);
	}
	:where(.floorplan__tabs) :global(.floorplan__tab) {
		display: inline-flex;
		align-items: center;
		flex: none;
		max-width: 80%;
		min-height: 3rem;
		padding-block: var(--so-space-xs);
		scroll-snap-align: start;
		scroll-margin-inline: var(--so-space-sm);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	.floorplan__tab-label {
		min-width: 0;
		overflow-wrap: break-word;
		text-wrap: balance;
	}

	.floorplan__figure {
		margin: 0;
	}
	/* Paper under the plan in every look, light or dark: a drawing is dark ink on white, so the sheet is one surface with
	   it and the plan runs to the sheet's edges, its room names as large as the page allows. On a phone the paper's head
	   holds the button that opens it, clear of the drawing. */
	.floorplan__plate {
		display: flex;
		justify-content: center;
		padding: var(--so-space-xs);
		padding-block-start: var(--so-space-2xl);
		background-color: white;
	}
	/* Never cropped: the plan keeps its own ratio, as wide as the sheet allows; a tall one is held to what a window shows at once. */
	:where(.floorplan__plate) :global(.floorplan__image) {
		display: block;
		width: 100%;
		height: auto;
		max-height: clamp(30rem, 85vh, 60rem);
		object-fit: contain;
	}

	/* The title block: name, caption and download in ruled cells under the drawing, as on an architect's sheet. */
	.floorplan__plaque {
		display: flex;
		flex-direction: column;
		border-block-start: 1px solid var(--so-color-border);
	}
	.floorplan__plaque:where(.floorplan__plaque--alone) {
		border-block-start: 0;
	}
	.floorplan__cell {
		padding: var(--so-space-md);
	}
	:where(.floorplan__cell) + .floorplan__cell {
		border-block-start: 1px solid var(--so-color-border);
	}
	.floorplan__cell--name {
		display: flex;
		align-items: baseline;
		gap: var(--so-space-sm);
	}
	.floorplan__count {
		flex: none;
		white-space: nowrap;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-variant-numeric: tabular-nums;
		color: var(--so-color-muted);
	}
	.floorplan__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.floorplan__caption {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	.floorplan__cell--download {
		display: flex;
		align-items: center;
	}
	:where(.floorplan__cell) :global(.floorplan__download) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		font-weight: var(--so-text-button-weight);
	}

	.floorplan__note {
		max-width: 60ch;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--floorplan-muted);
	}

	/* From tablet the title block is a grid: the name and its caption stand in the first column, one over the other,
	   with the download beside both; from desktop all three stand in one row, ruled apart. */
	@media (min-width: 768px) {
		/* From tablet every tab shows: the row wraps onto further rows, and nothing scrolls. Each row is ruled across
		   the sheet at its own foot (the last rule is the strip's edge), drawn from the tabs themselves: every tab in a
		   row stretches to the row's height, and its rule runs out to both edges of the strip, which clips it. So a row
		   whose name wraps onto two lines is ruled under both. */
		.floorplan__tabs {
			flex-wrap: wrap;
			column-gap: var(--so-space-xs);
			row-gap: 0;
			padding-inline: var(--so-space-sm);
			border-block-end: 0;
			overflow: clip;
		}
		/* A name may take the whole row before it wraps. */
		:where(.floorplan__tabs) :global(.floorplan__tab) {
			max-width: 100%;
		}
		:where(.floorplan__tabs) :global(.floorplan__tab::before) {
			content: '';
			position: absolute;
			inset-block-end: 0;
			inset-inline: -100vw;
			border-block-end: 1px solid var(--so-color-border);
			pointer-events: none;
		}
		.floorplan__plate {
			padding: var(--so-space-md);
		}
		.floorplan__plaque {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.floorplan__cell {
			display: flex;
			align-items: center;
			padding-inline: var(--so-space-lg);
			border-block-start: 0;
		}
		/* The counter sits on the first line of a name that wraps. */
		.floorplan__cell--name {
			grid-column: 1;
			grid-row: 1;
			align-items: baseline;
		}
		.floorplan__cell--download {
			grid-column: 2;
			grid-row: 1 / span 2;
			border-inline-start: 1px solid var(--so-color-border);
		}
		.floorplan__caption {
			grid-column: 1;
			grid-row: 2;
			border-block-start: 1px solid var(--so-color-border);
		}
	}
	@media (min-width: 1024px) {
		/* The heading and its lead share a line, so the plan follows close. */
		.floorplan__intro:where(:has(.floorplan__heading):has(.floorplan__lead)) {
			max-width: none;
			column-gap: var(--so-space-xl);
		}
		.floorplan__intro-layout:where(:has(.floorplan__heading):has(.floorplan__lead)) {
			flex-direction: row;
		}
		.floorplan__heading-column:where(.floorplan__intro-layout:has(.floorplan__heading):has(.floorplan__lead) > *) {
			display: grid;
			flex: var(--floorplan-split) 1 0;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: auto auto;
			align-items: end;
		}
		.floorplan__lead-column:where(.floorplan__intro-layout:has(.floorplan__heading):has(.floorplan__lead) > *) {
			flex: calc(12 - var(--floorplan-split)) 1 0;
			align-self: end;
		}
		.floorplan__plaque {
			grid-template-columns: minmax(15rem, 1fr) minmax(0, 2fr) auto;
		}
		.floorplan__cell--download {
			grid-column: 3;
			grid-row: 1;
		}
		.floorplan__caption {
			grid-column: 2;
			grid-row: 1;
			border-block-start: 0;
			border-inline-start: 1px solid var(--so-color-border);
		}
	}
</style>
