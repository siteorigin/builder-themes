<script>
	/** A file of completed jobs. Keep the same references in the full list, a filtered view and a printout. */
	import { filterCategories, filterKey, has, thumbnail } from '../runtime/util.js';
	import { rememberSearch } from '../runtime/search-history.js';
	import { fill, visitorText } from '../runtime/visitor-text.js';
	import SoImage from '../runtime/Image.svelte';
	import SoAction from '../runtime/Action.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Example work',
		heading = 'Around the gardens',
		headingLevel = 'h2',
		lead = '',
		items = [],
		showFilters = true,
		numbered = true,
		enlarge = true,
		showWhole = false,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'grid',
		variant_shape = 'landscape',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const text = visitorText();
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	const linked = (item) => has(item.linkLabel) && (has(item.link?.href) || so_editing);
	const written = (item) => has(item.title) || has(item.description) || has(item.scope) || linked(item);
	const jobs = $derived((items ?? []).filter((item) => so_editing || written(item) || has(item.image)));

	let chosen = $state(null);
	const categories = $derived(filterCategories(jobs, 'group'));
	const filtering = $derived(showFilters && categories.length > 1);
	const active = $derived(filtering && categories.some((c) => c.key === chosen) ? chosen : null);
	const shown = $derived(active === null ? jobs : jobs.filter((item) => filterKey(item.group) === active));
	// If a picture is missing, give every job a full row. No hole for an image and no captions at odds across a pair.
	const rows = $derived(variant_layout === 'rows' || shown.length < 2 || (!so_editing && shown.some((item) => !has(item.image))));
	const leadJob = $derived(variant_layout === 'lead' || (variant_layout === 'grid' && shown.length % 2 === 1));
	const deck = $derived(leadJob ? shown.length - 1 : shown.length);
	const columns = $derived((variant_layout === 'compact' || variant_layout === 'lead') && deck > 2 && deck % 3 !== 1 ? 3 : 2);

	function remember(bar) {
		return rememberSearch(bar, {
			capture: () => ({ category: chosen }),
			restore: (saved) => {
				chosen = typeof saved.category === 'string' ? saved.category : null;
			}
		});
	}
	let ready = $state(false);
	$effect(() => {
		ready = true;
	});
</script>

{#if has(jobs) || so_editing}
<section
	class={['jobs', 'so-section', `jobs--tone-${variant_tone}`, `jobs--shape-${variant_shape}`, showWhole && 'jobs--whole', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['jobs__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['jobs__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['jobs__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['jobs__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['jobs__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if filtering}
			<div class={['jobs__filter', 'so-filter', so_o?.filters]} role="group" aria-label={text().filterLabel} {@attach remember}>
				<button type="button" class="so-filter__pill" aria-pressed={active === null} disabled={!ready} onclick={() => (chosen = null)}>{text().filterAll}</button>
				{#each categories as category (category.key)}
					<button type="button" class="so-filter__pill" aria-pressed={active === category.key} disabled={!ready} onclick={() => (chosen = category.key)}>{category.label}</button>
				{/each}
				<p class="so-visually-hidden" role="status">{fill(shown.length === 1 ? text().filterOne : text().filterMany, { count: shown.length })}</p>
			</div>
		{/if}
		{#if has(jobs)}
			<ul class={['jobs__grid', !rows && `jobs__grid--${columns}`, so_o?.grid]}>
				{#each items ?? [] as item (item.id)}
					{#if jobs.includes(item)}
						{@const pictured = so_editing || has(item.image)}
						{@const photo = item.image && !has(item.image.alt) && has(item.title) ? { ...item.image, alt: item.title } : item.image}
						{@const wide = rows || (leadJob && (shown[0] === item || (columns === 2 && deck % 2 === 1 && shown.at(-1) === item)))}
						<li class={['jobs__job', wide && 'jobs__job--wide', !wide && deck % 3 === 2 && shown.slice(-2).includes(item) && 'jobs__job--pair', !pictured && 'jobs__job--plain', !shown.includes(item) && 'so-state-off', so_o?.job, so_oi?.[item.id]?.job]}>
							{#if pictured}
								<div class="jobs__photo">
									<SoAction mode={enlarge ? 'image' : 'none'} image={photo} group={[uid, 'jobs']}>
										<figure class="jobs__figure">
											<div class="jobs__frame">
												<SoImage image={enlarge ? thumbnail(photo) : photo} sizes="auto, 100vw" class={['jobs__image', so_o?.image, so_oi?.[item.id]?.image]} />
											</div>
											{#if enlarge && has(item.title) && (photo?.decorative || photo?.alt !== item.title)}
												<figcaption class="so-visually-hidden">{item.title}</figcaption>
											{/if}
										</figure>
									</SoAction>
								</div>
							{/if}
							{#if written(item) || has(item.group) || has(item.place) || so_editing}
								<div class={['jobs__details', so_o?.details, so_oi?.[item.id]?.details]}>
									{#if numbered || has(item.group) || has(item.place)}
										<p class="jobs__label">
											{#if numbered}<span class="jobs__number" aria-hidden="true">{String(jobs.indexOf(item) + 1).padStart(2, '0')}</span>{/if}
											{#if has(item.group)}<span data-so-text={so_text?.('items.group', item.id)} class={['jobs__group', so_o?.group, so_oi?.[item.id]?.group]}>{item.group}</span>{/if}
											{#if has(item.place)}<span data-so-text={so_text?.('items.place', item.id)} class={['jobs__place', so_o?.place, so_oi?.[item.id]?.place]}>{item.place}</span>{/if}
										</p>
									{/if}
									<div class="jobs__story">
										{#if has(item.title)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['jobs__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
										{/if}
										{#if has(item.description)}
											<p data-so-text={so_text?.('items.description', item.id)} class={['jobs__description', so_o?.description, so_oi?.[item.id]?.description]}>{item.description}</p>
										{/if}
									</div>
									{#if has(item.scope) || linked(item)}
										<div class="jobs__foot">
											{#if has(item.scope)}
												<p data-so-text={so_text?.('items.scope', item.id)} class={['jobs__scope', so_o?.scope, so_oi?.[item.id]?.scope]}>{item.scope}</p>
											{/if}
											{#if linked(item)}
												<SoLink link={item.link} appearance="text" data-so-text={so_text?.('items.linkLabel', item.id)} class={['jobs__link', so_o?.link, so_oi?.[item.id]?.link]}>{item.linkLabel}</SoLink>
											{/if}
										</div>
									{/if}
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if has(actionLabel) && (has(actionLink?.href) || so_editing)}
			<SoLink link={actionLink} appearance="primary" data-so-text={so_text?.('actionLabel')} class={['jobs__action', so_o?.action]}>{actionLabel}</SoLink>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.jobs--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.jobs--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.jobs--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.jobs) {
		--jobs-rule: var(--so-color-border);
		--jobs-quiet: var(--so-color-muted);
		--jobs-field: var(--so-color-surface);
	}
	.jobs {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.jobs--tone-inverse) {
		--jobs-rule: color-mix(in srgb, currentColor 26%, transparent);
		--jobs-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--jobs-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.jobs__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.jobs__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.jobs__eyebrow {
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
	.jobs__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.jobs__heading {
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
	.jobs__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.jobs__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--jobs-quiet); text-wrap: pretty; }
	.jobs__filter { display: flex; flex-wrap: wrap; gap: var(--so-space-xs); margin-block-end: 0; }
	:where(:global(html:not(.so-js))) .jobs__filter { display: none; }
	:where(.jobs__filter) :global(.so-filter__pill) { border-radius: var(--so-radius-sm); max-inline-size: 100%; min-block-size: 44px; text-align: start; }
	.jobs__grid {
		--jobs-split: 6;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl) var(--so-space-lg);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.jobs__job {
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-sm);
	}
	.jobs__photo { min-width: 0; }
	.jobs__figure { margin: 0; }
	.jobs__frame { min-width: 0; overflow: hidden; border-radius: var(--so-radius-sm); background: var(--jobs-field); }
	:where(.jobs--shape-square) { --jobs-ratio: 1; }
	:where(.jobs--shape-portrait) { --jobs-ratio: 4 / 5; }
	:where(.jobs--shape-wide) { --jobs-ratio: 16 / 9; }
	:where(.jobs--whole) { --jobs-fit: contain; }
	:where(.jobs__frame) :global(.jobs__image) { display: block; width: 100%; aspect-ratio: var(--jobs-ratio, 3 / 2); object-fit: var(--jobs-fit, cover); }
	:where(.jobs__frame) :global(.so-img--placeholder) { min-height: 0; align-content: center; }
	.jobs__details { flex: 1 1 auto; display: flex; flex-direction: column; gap: var(--so-space-sm); min-width: 0; }
	.jobs__label {
		display: flex;
		align-items: baseline;
		flex-wrap: wrap;
		gap: var(--so-space-2xs) var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.jobs__number {
		flex: none;
		min-width: 2em;
		text-align: center;
		padding: var(--so-space-2xs);
		font-variant-numeric: tabular-nums;
		background-color: var(--so-surface-ink, var(--so-color-brand));
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		border-radius: var(--so-radius-sm);
	}
	.jobs__place:where(:not(:first-child)) { margin-inline-start: auto; }
	.jobs__place { color: var(--jobs-quiet); }
	.jobs__story { display: grid; gap: var(--so-space-xs); min-width: 0; }
	.jobs__story:where(:empty) { display: none; }
	.jobs__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-wrap: balance;
	}
	.jobs__description { max-width: 36em; text-wrap: pretty; color: var(--jobs-quiet); }
	.jobs__foot {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		column-gap: var(--so-space-sm);
		margin-block-start: auto;
		padding-block-start: var(--so-space-xs);
		border-block-start: 1px solid var(--jobs-rule);
	}
	.jobs__scope { font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); padding-block: var(--so-space-2xs); }
	:where(.jobs__foot) :global(.jobs__link:where(:not(:first-child))) { margin-inline-start: auto; }
	:where(.jobs__inner) :global(.jobs__action) { justify-self: start; }
	.jobs__job--plain { padding-block-start: var(--so-space-sm); border-block-start: 1px solid var(--jobs-rule); }
	@container (min-width: 42rem) {
		.jobs__grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.jobs__job--wide { grid-column: 1 / -1; flex-direction: row; align-items: center; gap: var(--so-space-lg); }
		:where(.jobs__job--wide) .jobs__photo { flex: var(--jobs-split) 1 0; }
		:where(.jobs__job--wide) .jobs__details { flex: calc(12 - var(--jobs-split)) 1 0; }
		:where(.jobs__job--wide) .jobs__title { font-size: clamp(var(--so-text-h3-size), 3cqi, var(--so-text-h2-size)); }
		:where(.jobs__job--plain) .jobs__details { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2fr) minmax(0, 1fr); align-items: start; gap: var(--so-space-lg); }
		:where(.jobs__job--plain) .jobs__label { flex-direction: column; }
		:where(.jobs__job--plain) .jobs__place { margin-inline-start: 0; }
		:where(.jobs__job--plain) .jobs__story { grid-column: 2; }
		:where(.jobs__job--plain) .jobs__foot { grid-column: 3; margin-block-start: 0; padding-block-start: 0; border-block-start: 0; display: grid; justify-items: start; }
		:where(.jobs__job--plain) :global(.jobs__link) { margin-inline-start: 0; }
	}
	@container (min-width: 62rem) {
		.jobs__grid--3 { grid-template-columns: repeat(6, minmax(0, 1fr)); }
		:where(.jobs__grid--3) .jobs__job:where(:not(.jobs__job--wide)) { grid-column: span 2; }
		:where(.jobs__grid--3) .jobs__job--pair { grid-column: span 3; }
	}
	@media print {
		.jobs__filter { display: none; }
		.jobs__job { break-inside: avoid; }
	}
	@media (forced-colors: active) {
		.jobs__number { outline: 1px solid ButtonText; }
		.jobs__eyebrow::before { background: Highlight; }
	}
</style>
