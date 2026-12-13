<script>
	/** An uncut photograph and its key. Each number links to a note, including on a page without scripts. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'The first visit',
		heading = 'Walking the garden',
		headingLevel = 'h2',
		lead = 'Where do you sit, which plants do you love and what gets in the way? Walk the space with us.',
		image = { src: null, alt: '' },
		items,
		variant_layout = 'split',
		variant_tone = 'default',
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
	const itemHeading = $derived(has(heading) ? `h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}` : headingLevel === 'h1' ? 'h2' : headingLevel);
	const pictured = $derived(so_editing || has(image));
	const linked = (item) => has(item.linkLabel) && (so_editing || has(item.link?.href));
	const shown = $derived((items ?? []).filter((item) => so_editing || has(item.title) || has(item.description) || linked(item)));
	const coordinate = (value) => Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 50;

	// Keep the points in picture coordinates even in RTL. At most four keys share each edge,
	// ordered across the page so nearby points can still have separate, full-size targets.
	const points = $derived.by(() => {
		const ordered = shown.map((item, index) => ({ item, number: index + 1, x: coordinate(item.x), y: coordinate(item.y) }));
		const byHeight = [...ordered].sort((a, b) => a.y - b.y);
		const count = Math.min(4, Math.max(ordered.length - 4, ordered.filter((p) => p.y < 50).length));
		const across = (a, b) => a.x - b.x;
		const top = byHeight.slice(0, count).sort(across);
		const bottom = byHeight.slice(count).sort(across);
		return ordered.map((point) => {
			const row = top.includes(point) ? top : bottom;
			return { ...point, above: row === top, start: 100 * (row.indexOf(point) + 0.5) / row.length };
		});
	});
</script>

{#if pictured || has(shown) || has(eyebrow) || has(heading) || has(lead)}
<section
	class={['plan', 'so-section', `plan--tone-${variant_tone}`, `plan--layout-${variant_layout}`, pictured && has(shown) && 'plan--paired', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['plan__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['plan__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['plan__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['plan__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['plan__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if pictured || has(shown)}
			<div class={['plan__body', so_o?.body]}>
				{#if pictured}
					<figure class={['plan__figure', points.some((p) => p.above) && 'plan__figure--above', points.some((p) => !p.above) && 'plan__figure--below', so_o?.figure]}>
						<div class="plan__picture">
							<SoImage {image} sizes="auto, 100vw" class="plan__image" />
							{#if has(image) && has(points)}
								<div class="plan__drawing" dir="ltr">
									{#each points as point (point.item.id)}
										<div class={['plan__line', point.above && 'plan__line--above']} style:--plan-start={point.start + '%'} style:--plan-x={point.x + '%'} style:--plan-y={point.y + '%'}>
											<svg class="plan__wire" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
												<line class="plan__base" x1={point.start} y1={point.above ? 0 : 100} x2={point.x} y2={point.y} vector-effect="non-scaling-stroke" />
												<line class="plan__trace" x1={point.start} y1={point.above ? 0 : 100} x2={point.x} y2={point.y} vector-effect="non-scaling-stroke" />
											</svg>
											<SoLink link={{ href: `#${uid}-point-${point.item.id}` }} appearance="plain" class="plan__key">
												<span class="plan__number">{point.number}</span>
												<span class="so-visually-hidden" dir="auto">{point.item.title || point.item.description || point.item.linkLabel}</span>
											</SoLink>
										</div>
									{/each}
								</div>
							{/if}
						</div>
					</figure>
				{/if}
				{#if has(shown)}
					<ol role="list" class={['plan__list', so_o?.list]}>
						{#each items as item (item.id)}
							{#if shown.includes(item)}
								<li
									id={uid + '-point-' + item.id}
									tabindex={has(image) ? -1 : undefined}
									class={['plan__note', so_o?.note, so_oi?.[item.id]?.note]}
								>
									<span class="plan__number" aria-hidden="true">{shown.indexOf(item) + 1}</span>
									{#if has(item.title)}
										<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['plan__title', so_o?.title, so_oi?.[item.id]?.title]}>{item.title}</svelte:element>
									{/if}
									{#if has(item.description)}
										<p data-so-text={so_text?.('items.description', item.id)} class={['plan__description', so_o?.description, so_oi?.[item.id]?.description]}>{item.description}</p>
									{/if}
									{#if linked(item)}
										<SoLink link={item.link} appearance="text" data-so-text={so_text?.('items.linkLabel', item.id)} class={['plan__link', so_o?.link, so_oi?.[item.id]?.link]}>{item.linkLabel}</SoLink>
									{/if}
								</li>
							{/if}
						{/each}
					</ol>
				{/if}
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	:where(.plan--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.plan--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.plan--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.plan) {
		--plan-rule: var(--so-color-border);
		--plan-quiet: var(--so-color-muted);
		--plan-field: var(--so-color-surface);
	}
	.plan {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
	}
	:where(.plan--tone-inverse) {
		--plan-rule: color-mix(in srgb, currentColor 26%, transparent);
		--plan-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--plan-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.plan__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.plan__intro { display: grid; align-content: start; gap: var(--so-space-sm); min-width: 0; max-width: 44rem; }
	.plan__eyebrow {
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
	.plan__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.plan__heading {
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
	.plan__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}

	.plan__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--plan-quiet); text-wrap: pretty; }

	.plan__body {
		--plan-split: 7;
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xl) var(--so-grid-gutter);
		align-items: start;
	}
	.plan__figure {
		flex: var(--plan-split) 1 0;
		min-width: min(100%, 22rem);
		margin: 0;
		background: var(--so-color-surface-alt);
	}
	:where(.plan--tone-muted) .plan__figure { background: var(--so-color-background); }
	:where(.plan--tone-inverse) .plan__figure { background: var(--plan-field); }
	.plan__figure--above { padding-block-start: var(--so-space-2xl); }
	.plan__figure--below { padding-block-end: var(--so-space-2xl); }

	/* Size the drawing to the photograph itself. A narrow portrait has the same coordinates as a landscape. */
	.plan__picture { position: relative; width: fit-content; max-width: 100%; margin-inline: auto; }
	:where(.plan__picture) :global(.plan__image) { display: block; width: auto; height: auto; max-width: 100%; max-height: 45rem; }
	.plan__drawing { position: absolute; inset: 0; container: annotations / inline-size; pointer-events: none; }
	.plan__line { position: absolute; inset: 0; }
	.plan__wire { position: absolute; inset: 0; width: 100%; height: 100%; }
	.plan__base { stroke: var(--so-color-text); stroke-width: var(--plan-base-width, 4); }
	.plan__trace { stroke: var(--so-color-background); stroke-width: var(--plan-trace-width, 2); }
	.plan__line::after {
		content: '';
		position: absolute;
		inset-inline-start: clamp(0px, calc(var(--plan-x) - 6px), 100% - 12px);
		inset-block-start: clamp(0px, calc(var(--plan-y) - 6px), 100% - 12px);
		width: 12px;
		height: 12px;
		background: var(--so-color-text);
		border: 3px solid var(--so-color-background);
		outline: 1px solid var(--so-color-text);
	}
	.plan__number {
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		font: inherit;
		font-family: var(--so-text-button-family);
		font-weight: var(--so-text-button-weight);
		font-variant-numeric: tabular-nums;
		line-height: 1;
		background: var(--so-surface-ink, var(--so-color-brand));
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		border-radius: var(--so-radius-sm);
	}
	:where(.plan__line) :global(.plan__key) {
		display: grid;
		place-items: start center;
		position: absolute;
		inset-inline-start: var(--plan-start);
		inset-block-start: 100%;
		transform: translateX(-50%);
		width: max(44px, 2.75rem);
		height: max(44px, 2.75rem);
		pointer-events: auto;
	}
	:where(.plan__line--above) :global(.plan__key) { inset-block: auto 100%; align-items: end; }
	:where(.plan__line) :global(a.plan__key:where(:focus-visible)) { text-decoration: none; outline-offset: -2px; }
	.plan__line:where(:focus-within) { z-index: 1; --plan-base-width: 7; --plan-trace-width: 4; }
	:where(.plan__line:focus-within, .plan__note:is(:focus, :target)) .plan__number {
		background: var(--so-color-accent);
		color: var(--so-color-on-accent, var(--so-color-inverse));
		outline: 2px solid var(--so-color-text);
	}
	@media (hover: hover) {
		:where(.plan__line) :global(a.plan__key:where(:hover)) { text-decoration: none; }
		.plan__line:where(:has(:global(a:hover))) { z-index: 1; --plan-base-width: 7; --plan-trace-width: 4; }
		:where(.plan__line:has(:global(a:hover))) .plan__number {
			background: var(--so-color-accent);
			color: var(--so-color-on-accent, var(--so-color-inverse));
			outline: 2px solid var(--so-color-text);
		}
	}
	/* Exceptionally small pictures cannot hold the keys. Keep the numbered list below. */
	@container annotations (max-width: 11rem) { .plan__line { display: none; } }

	.plan__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: start;
		flex: calc(12 - var(--plan-split)) 1 0;
		min-width: min(100%, 18rem);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.plan__note {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-content: start;
		align-items: start;
		gap: var(--so-space-xs) var(--so-space-md);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--plan-rule);
		scroll-margin-block-start: calc(var(--so-header-offset, 4.5rem) + var(--so-space-md));
	}
	.plan__note:where(:focus-visible) { outline: 2px solid currentColor; outline-offset: 3px; }
	:where(.plan__note) .plan__number { grid-row: 1 / span 3; }
	.plan__title {
		grid-column: 2;
		margin: 0;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
	}
	.plan__description { grid-column: 2; margin: 0; color: var(--plan-quiet); max-width: 38em; text-wrap: pretty; }
	:where(.plan__note) :global(.plan__link) { grid-column: 2; justify-self: start; min-height: 2.75rem; }
	:where(.plan--layout-below) .plan__figure { flex-basis: 100%; }
	@container (min-width: 46rem) {
		:where(.plan--layout-below, .plan:not(.plan--paired)) .plan__list { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
	}
	@media (forced-colors: active) {
		.plan__base { stroke: Canvas; }
		.plan__trace { stroke: CanvasText; }
		.plan__number { border: 2px solid currentColor; }
		.plan__line::after { background: CanvasText; border-color: Canvas; }
	}
	@media print {
		.plan__figure, .plan__note { break-inside: avoid; }
		.plan__number { border: 1px solid currentColor; }
	}
</style>
