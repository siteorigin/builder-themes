<script>
	/**
	 * Page introduction: an inner page's title with an eyebrow, a line of copy, an optional button and photograph, and a
	 * row of choices closing it. Layout arranges them the way the Home opening does. With Breadcrumbs on, the trail from
	 * Home to the page sits above the title.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = '',
		heading = 'Plumbing repairs',
		headingLevel = 'h1',
		lead = 'From a dripping tap to a blocked drain, here’s what we can put right on a visit.',
		image,
		actionLabel = '',
		actionLink,
		choices = [],
		showBreadcrumbs = false,
		variant_layout = 'default',
		variant_tone = 'brand',
		so_text,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	// Keep the original list for the editor’s per-item styles. An unfinished name can use its detail.
	const named = (item) => so_editing || has(item.label) || has(item.note);
	const count = $derived((choices ?? []).filter(named).length);
	const illustrated = ['signs', 'panels', 'painted', 'van', 'ground'];
	const layout = $derived(count > 6 && illustrated.includes(variant_layout) ? 'stacked' : variant_layout);
	const pictured = $derived(variant_layout !== 'panels' && has(image));
	const action = $derived(has(actionLabel) && (has(actionLink?.href) || so_editing));
	// These layouts run the photograph across the page; the others stand it beside the title from desktop up.
	const sizes = $derived(['stacked', 'across', 'photo-first', 'plate', 'centered', 'signs', 'painted', 'ground'].includes(layout) ? '100vw' : layout === 'whole' ? '(min-width: 1024px) 64vw, 100vw' : '(min-width: 1024px) 45vw, 100vw');
	const hasContent = $derived(steps.length > 0 || has(eyebrow) || has(heading) || has(lead) || action);
	// The layouts that stand the words beside a picture, or beside the choices, share the width between two sides.
	const split = $derived(
		layout === 'board'
			? (pictured || count > 0) && 'board'
			: pictured && { default: 'end', framed: 'end', 'media-start': 'start', whole: 'whole' }[layout]
	);
	// These two show the picture at its own shape.
	const sizable = $derived(!['whole', 'across', 'signs', 'panels', 'painted', 'van', 'ground'].includes(layout));
	// The canvas also supplies a class for picking an unstyled part.
	const styled = (classes) => typeof classes === 'string' && classes.split(/\s+/).some((c) => c && !c.startsWith('so-part--'));
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

{#snippet words()}
	<div class={['intro__content', so_o?.content]}>
		{#if steps.length}
			<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
			<nav class="intro__breadcrumb" aria-labelledby={nameId}>
				<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
				<ol class="intro__crumbs">
					{#each steps as step, i (i)}
						<li class="intro__crumb">
							{#if i < steps.length - 1}
								<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
							{:else}
								<span aria-current="page">{step.name}</span>
							{/if}
						</li>
					{/each}
				</ol>
			</nav>
		{/if}
		{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
		{#if has(heading)}
			<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element>
		{/if}
		{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p>{/if}
		{#if action}
			<p class="intro__actions"><SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['intro__action', so_o?.action]}>{actionLabel}</SoLink></p>
		{/if}
	</div>
{/snippet}

<section class={['intro', 'so-section', !so_editing && !hasContent && !pictured && !count && 'intro--empty', `intro--layout-${layout}`, layout === 'across' && 'intro--layout-stacked', `intro--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['intro__inner', pictured && 'intro__inner--pictured', count > 0 && 'intro__inner--choices', so_o?.container]}>
		{#if hasContent}
			{#if split}
				<div
					class={[
						'intro__copy',
						split === 'end' && so_o?.copyColumn,
						split === 'start' && so_o?.mirroredCopy,
						split === 'whole' && so_o?.wholeCopy,
						split === 'board' && so_o?.boardCopy
					]}
				>
					{@render words()}
				</div>
			{:else}
				{@render words()}
			{/if}
		{/if}
		{#if pictured}
			<figure
				class={[
					'intro__figure',
					sizable && styled(so_o?.figure) && 'intro__figure--sized',
					sizable && so_o?.figure,
					split === 'end' && so_o?.pictureColumn,
					split === 'start' && so_o?.mirroredPicture,
					split === 'whole' && so_o?.wholePicture,
					split === 'board' && so_o?.boardColumn
				]}
			><SoImage {image} eager={so_eager} {sizes} class={['intro__image', so_o?.image]} /></figure>
		{/if}
		{#if count > 0}
			<ul class={['intro__choices', so_o?.choices, split === 'board' && !pictured && so_o?.boardColumn]} style:--intro-count={count}>
				{#each choices as item (item.id)}
					{#if named(item)}
						<li class={['intro__choice', so_o?.choice, so_oi?.[item.id]?.choice]}>
							<span class="intro__choice-copy">
								{#if has(item.label) || so_editing}
									<SoLink data-so-text={so_text?.('choices.label', item.id)} link={item.link} appearance="plain" class={['intro__choice-name', so_o?.choiceName]}>{item.label}</SoLink>
									{#if has(item.note)}<span data-so-text={so_text?.('choices.note', item.id)} class={['intro__choice-note', so_o?.choiceNote]}>{item.note}</span>{/if}
								{:else}
									<SoLink data-so-text={so_text?.('choices.note', item.id)} link={item.link} appearance="plain" class={['intro__choice-name', so_o?.choiceName]}>{item.note}</SoLink>
								{/if}
							</span>
							{#if has(item.link)}<SoIcon name="arrow-right" class="intro__choice-arrow" />{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's page introduction: the opening sign again, shorter. The title stands on the sign's ground, the photograph
	 * joins it edge to edge, and a ruled row of choices closes it. Each layout answers one of the Home openings, so the
	 * pages of a site open like its front page without repeating it.
	 */
	:where(.intro--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.intro--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.intro--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	/* The opening sign's ground: every page starts under the same board. */
	:where(.intro--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}

	.intro:where(.intro--empty) { display: none; }
	.intro { container-type: inline-size; align-content: center; }
	.intro__inner {
		--intro-split: 7;
		--intro-mirrored-split: 6;
		--intro-whole-split: 4;
		--intro-board-split: 6;
		--intro-plate-lift: 0;
		--intro-sign: 100;
		--intro-tilt: 14;
		--intro-paint: 52;
		/* From the content's edge to the screen's: the page gutter, and whatever is left over on a wide screen. */
		--intro-edge: max(var(--so-container-gutter), calc((100cqi - var(--so-container-content)) / 2));
		display: grid;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* Beside a picture or a board the words stand in a side of their own, so their reading width stays inside it. */
	.intro__copy { display: flex; min-width: 0; }
	:where(.intro__copy) > .intro__content { flex: 1 1 0; }
	.intro__content { --intro-heading-split: 7; display: grid; align-content: center; gap: var(--so-space-sm); min-width: 0; max-width: 60rem; padding-block: var(--so-space-xl); }
	.intro__actions { margin: var(--so-space-xs) 0 0; }
	/* The photograph is part of the board: from edge to edge on a phone, and joined to the words beside it. */
	.intro__figure { position: relative; min-width: 0; margin: 0; margin-inline: calc(-1 * var(--intro-edge)); aspect-ratio: 16 / 9; overflow: hidden; background: var(--so-color-surface-alt); }
	:where(.intro__figure) :global(:is(picture, img, .so-img--placeholder)) { position: absolute; inset: 0; width: 100%; height: 100%; max-width: none; object-fit: cover; border: 0; border-radius: 0; aspect-ratio: auto; }
	:where(.intro__figure) :global(picture) > :global(img) { position: static; }

	/* The job sheet that closes the title: a marker, a strong name, its detail, and an arrow when it leads somewhere. */
	.intro__choices {
		--intro-sheet-rule: color-mix(in srgb, currentColor 20%, transparent);
		display: grid;
		margin: 0;
		margin-inline: calc(-1 * var(--intro-edge));
		padding: 0;
		padding-inline: var(--intro-edge);
		list-style: none;
		background: var(--so-color-sheet, var(--so-color-surface));
		color: var(--so-color-on-sheet, var(--so-color-text));
	}
	.intro__choice { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: var(--so-space-sm); min-height: 4rem; padding-block: var(--so-space-sm); border-block-start: 1px solid var(--intro-sheet-rule); }
	.intro__choice:where(:first-child) { border-block-start: 0; }
	.intro__choice-copy { display: grid; grid-template-columns: auto minmax(0, 1fr); justify-items: start; align-items: center; column-gap: var(--so-space-sm); row-gap: 0.15em; min-width: 0; }
	.intro__choice-copy::before { content: ''; width: 0.7rem; height: 0.7rem; background: var(--so-color-sheet-mark, var(--so-color-accent)); }
	/* A detail that leads nowhere is not a choice: a thin rule stands where a choice has its square. */
	:where(.intro__choice:not(:has(:global(a)))) .intro__choice-copy::before { width: 2px; height: 1.1em; justify-self: start; margin-inline-end: calc(0.7rem - 2px); opacity: 0.6; background: currentColor; }
	:where(.intro__choice) :global(.intro__choice-name) {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: 1.15;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		font-stretch: var(--so-container-label-lettering, normal);
		font-variant-numeric: tabular-nums;
		color: inherit;
		text-decoration: none;
		overflow-wrap: anywhere;
		hyphens: auto;
	}
	:where(.intro__choice) :global(a.intro__choice-name)::after { content: ''; position: absolute; inset: 0; }
	.intro__choice-note { grid-column: 2; font-size: var(--so-text-small-size); line-height: var(--so-text-small-line-height); color: color-mix(in srgb, currentColor 84%, transparent); }
	:where(.intro__choice) :global(.intro__choice-arrow) { width: 1.35rem; height: 1.35rem; }
	:where(.intro__choice) :global(.intro__choice-arrow:where(:dir(rtl))) { scale: -1 1; }
	:where(.intro__choice) :global(a.intro__choice-name:where(:focus-visible)) { outline: none; }
	:where(.intro__choice) :global(a.intro__choice-name:where(:focus-visible))::after { outline: 2px solid currentColor; outline-offset: -3px; }
	@media (hover: hover) {
		:where(.intro__choice:has(:global(a:hover))) :global(.intro__choice-name) { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 4px; }
	}
	.intro__breadcrumb { font-size: var(--so-text-small-size); color: var(--so-color-muted); }
	:where(.intro--tone-inverse, .intro--tone-brand) .intro__breadcrumb { color: color-mix(in srgb, currentColor 88%, transparent); }
	.intro__crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: 0 var(--so-space-xs); margin-block: calc((1lh - 2.75rem) / 2); }
	/* Every crumb, the current page's too, holds the links' 2.75rem row, so a trail that wraps keeps even rows and the
	   trimmed margin above and below never pulls the eyebrow into the last one. */
	.intro__crumb { display: flex; align-items: center; min-height: 2.75rem; }
	.intro__crumb:where(:not(:first-child))::before { content: '/'; margin-inline-end: var(--so-space-xs); opacity: 0.6; }
	/* On a phone the trail stops at the page above: the current page is the heading right under it, so its crumb is
	   kept for screen readers alone and the trail stays one row. */
	@media (max-width: 599.98px) {
		.intro__crumb:where(:last-child:not(:first-child)) { position: absolute; width: 1px; height: 1px; min-height: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
	}
	.intro__crumb-link { display: inline-flex; align-items: center; min-width: 44px; min-height: 2.75rem; color: inherit; }
	.intro__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.intro__eyebrow::before { content: ''; flex: none; width: 0.7em; height: 0.7em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.intro__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		font-weight: var(--so-text-h1-weight);
		line-height: var(--so-text-h1-line-height);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.intro__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); color: var(--so-color-muted); }
	:where(.intro--tone-inverse, .intro--tone-brand) .intro__lead { color: color-mix(in srgb, currentColor 88%, transparent); }

	/* Layouts that lead with the photograph keep it first on a phone too. */
	:where(.intro--layout-media-start, .intro--layout-photo-first, .intro--layout-plate, .intro--layout-framed) .intro__figure { grid-row: 1; }
	@media (max-width: 1023.98px) {
		:where(.intro--layout-framed, .intro--layout-centered) .intro__figure { margin-inline: 0; border-radius: var(--so-radius-lg); }
		:where(.intro--layout-framed) .intro__figure { margin-block-start: var(--so-container-gutter); }
		:where(.intro--layout-centered) .intro__figure { margin-block-end: var(--so-space-xl); }
		:where(.intro--layout-board) .intro__choices:where(:has(> :nth-child(4))) { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-space-lg); }
		:where(.intro--layout-board .intro__choices:has(> :nth-child(4))) .intro__choice:where(:nth-child(2)) { border-block-start: 0; }
	}
	@media (max-width: 599.98px) {
		:where(.intro--layout-board .intro__choices:has(> :nth-child(4))) .intro__choice-note { display: none; }
		:where(.intro--layout-board .intro__choices:has(> :nth-child(4))) :global(.intro__choice-name) { font-size: var(--so-text-body-size); }
		:where(.intro__actions) :global(.so-btn) { width: 100%; }
	}
	@media (min-width: 600px) and (max-width: 1023.98px) {
		.intro__figure { aspect-ratio: 2 / 1; }
		.intro__choices { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		.intro__choice:where(:nth-child(2)) { border-block-start: 0; }
		.intro__choices:where(:has(> :nth-child(3):last-child)) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.intro__choice:where(:nth-child(3):last-child) { border-block-start: 0; }
		:where(.intro__choices:has(> :nth-child(3):last-child)) :global(.intro__choice-arrow) { width: 1rem; height: 1rem; }
		.intro__choice:where(.intro__choices:has(> :nth-child(3):last-child) *) { align-items: start; column-gap: var(--so-space-2xs); padding-block: var(--so-space-md); }
		.intro__choice-copy:where(.intro__choices:has(> :nth-child(3):last-child) *) { align-items: start; column-gap: var(--so-space-xs); }
		.intro__choice-copy:where(.intro__choices:has(> :nth-child(3):last-child) *)::before { margin-block-start: 0.3em; }
		:where(.intro__choices:has(> :nth-child(3):last-child)) :global(.intro__choice-name) { font-size: calc(var(--so-text-body-size) * 1.1); }
	}
	/* Three across would break an address or an email, so on a large phone they are rows. */
	@media (min-width: 600px) and (max-width: 767.98px) {
		.intro__choices:where(:has(> :nth-child(3):last-child)) { grid-template-columns: minmax(0, 1fr); }
		.intro__choice:where(:not(:first-child)) { border-block-start: 1px solid var(--intro-sheet-rule); }
	}
	@media (min-width: 1024px) {
		.intro__inner { --intro-line: calc(var(--intro-split) + 1); grid-template-columns: repeat(12, minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		.intro__copy { grid-row: 1; grid-column: 1 / var(--intro-line); }
		.intro__content { grid-column: 1 / -1; row-gap: var(--so-space-md); padding-block: var(--so-space-2xl); }
		.intro__inner--pictured { grid-template-rows: minmax(22rem, 1fr) auto; }
		:where(.intro__inner--pictured) .intro__content { grid-row: 1; grid-column: 1 / 8; padding-inline-end: var(--so-space-lg); }
		.intro__figure { grid-row: 1; grid-column: var(--intro-line) / -1; margin-inline: 0 calc(-1 * var(--intro-edge)); aspect-ratio: auto; }
		.intro__choices { grid-row: 2; grid-column: 1 / -1; grid-template-columns: repeat(min(var(--intro-count), 4), minmax(0, 1fr)); column-gap: var(--so-grid-gutter); }
		.intro__choices:where(:has(> :nth-child(5))) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.intro__choice { min-height: 5.5rem; border-block-start: 0; }
		.intro__choice:where(:not(:first-child)) { border-inline-start: 1px solid var(--intro-sheet-rule); margin-inline-start: calc(var(--so-grid-gutter) / -2); padding-inline-start: calc(var(--so-grid-gutter) / 2); }

		:where(.intro--layout-media-start .intro__inner--pictured) .intro__content { padding-inline: var(--so-space-lg) 0; }
		/* The picture first: the copy keeps its columns, at the end. */
		:where(.intro--layout-media-start) .intro__inner { --intro-line: calc(13 - var(--intro-mirrored-split)); }
		:where(.intro--layout-media-start) .intro__copy { grid-column: var(--intro-line) / -1; }
		:where(.intro--layout-media-start) .intro__figure { grid-column: 1 / var(--intro-line); margin-inline: calc(-1 * var(--intro-edge)) 0; }

		/* A band of photograph under or over the title; the title takes its line whole and the lead sits at its foot. */
		:where(.intro--layout-stacked, .intro--layout-photo-first) .intro__content {
			grid-column: 1 / -1;
			max-width: none;
			grid-template-columns: subgrid;
			align-items: end;
			padding-inline-end: 0;
			padding-block: var(--so-space-xl);
		}
		:where(.intro--layout-stacked .intro__content, .intro--layout-photo-first .intro__content) > * { grid-column: 1 / -1; }
		:where(.intro--layout-stacked .intro__content, .intro--layout-photo-first .intro__content) > .intro__lead { grid-column: 1 / 8; }
		:where(.intro--layout-stacked .intro__content) > .intro__actions { grid-column: 8 / -1; grid-row: 3; justify-self: end; margin: 0; }
		:where(.intro--layout-stacked) .intro__heading { font-size: calc(var(--so-text-h1-size) * 1.3); }
		:where(.intro--layout-photo-first .intro__content) > .intro__heading { grid-column: 1 / calc(var(--intro-heading-split) + 1); }
		:where(.intro--layout-photo-first .intro__content) > .intro__lead { grid-column: calc(var(--intro-heading-split) + 1) / -1; }
		:where(.intro--layout-stacked, .intro--layout-photo-first) .intro__figure { grid-column: 1 / -1; margin-inline: calc(-1 * var(--intro-edge)); }
		:where(.intro--layout-stacked) .intro__inner--pictured { grid-template-rows: auto minmax(18rem, 26cqi) auto; }
		:where(.intro--layout-stacked) .intro__figure { grid-row: 2; }
		:where(.intro--layout-photo-first) .intro__inner--pictured { grid-template-rows: minmax(20rem, 28cqi) auto auto; }
		:where(.intro--layout-photo-first .intro__inner--pictured) .intro__content { grid-row: 2; }
		:where(.intro--layout-stacked, .intro--layout-photo-first) .intro__choices { grid-row: auto; }

		/* The title on a plate of its own, fixed over the photograph's start corner. */
		:where(.intro--layout-plate) .intro__inner--pictured { grid-template-rows: minmax(6rem, 1fr) auto auto; min-height: 30rem; background: inherit; }
		:where(.intro--layout-plate) .intro__figure { grid-row: 1 / span 2; grid-column: 1 / -1; margin-inline: calc(-1 * var(--intro-edge)); }
		:where(.intro--layout-plate .intro__inner--pictured) .intro__content {
			position: relative;
			z-index: 1;
			grid-row: 2;
			margin-block-end: calc(1rem * var(--intro-plate-lift));
			margin-inline-start: calc(-1 * var(--intro-edge));
			padding-block: var(--so-space-xl);
			padding-inline: var(--intro-edge) var(--so-space-xl);
			background: inherit;
		}
		:where(.intro--layout-plate) .intro__choices { position: relative; z-index: 1; grid-row: auto; }

		/* The photograph set into the sign, its ground all round it. */
		:where(.intro--layout-framed) .intro__figure { margin-block: var(--so-space-xl); margin-inline: 0; border-radius: var(--so-radius-lg); }

		:where(.intro--layout-centered) .intro__content { grid-column: 1 / -1; justify-self: center; justify-items: center; text-align: center; padding-inline: 0; }
		:where(.intro--layout-centered) .intro__inner--pictured { grid-template-rows: auto auto auto; }
		:where(.intro--layout-centered) .intro__figure { grid-row: 2; grid-column: 1 / -1; height: max(18rem, 30cqi); margin-inline: 0; margin-block-end: var(--so-space-2xl); border-radius: var(--so-radius-lg); }
		:where(.intro--layout-centered .intro__inner--pictured) .intro__content { padding-block-end: var(--so-space-xl); }
		:where(.intro--layout-centered) .intro__choices { grid-row: auto; }

		/* The choices beside the title, standing under the photograph when there is one. */
		:where(.intro--layout-board) .intro__inner--choices { grid-template-rows: minmax(0, 1fr); min-height: 26rem; }
		:where(.intro--layout-board .intro__inner--choices) .intro__content { padding-inline-end: var(--so-space-xl); }
		:where(.intro--layout-board) .intro__inner { --intro-line: calc(var(--intro-board-split) + 1); }
		:where(.intro--layout-board) .intro__copy { grid-row: 1 / -1; }
		:where(.intro--layout-board) .intro__choices { grid-row: 1; grid-column: var(--intro-line) / -1; grid-template-columns: minmax(0, 1fr); grid-auto-rows: minmax(0, 1fr); margin-inline-start: 0; padding-inline-start: var(--so-space-lg); }
		:where(.intro--layout-board) .intro__choice { margin: 0; padding-inline: 0; border-inline-start: 0; }
		:where(.intro--layout-board) .intro__choice:where(:not(:first-child)) { border-block-start: 1px solid var(--intro-sheet-rule); }
		:where(.intro--layout-board .intro__inner--pictured) :global(.intro__choice-name) { font-size: var(--so-text-h3-size); }
		:where(.intro--layout-board .intro__inner:not(.intro__inner--pictured)) :global(.intro__choice-name) { font-size: calc(var(--so-text-h3-size) * 1.3); }
		:where(.intro--layout-board) .intro__inner--pictured:where(.intro__inner--choices) { grid-template-rows: minmax(16rem, 1fr) auto; min-height: 32rem; }
		:where(.intro--layout-board .intro__inner--pictured) .intro__figure { grid-row: 1; grid-column: var(--intro-line) / -1; }
		:where(.intro--layout-board .intro__inner--pictured) .intro__choices { container: intro-board / inline-size; grid-row: 2; grid-template-columns: repeat(auto-fit, minmax(min(100%, max(11rem, 50% - var(--so-grid-gutter))), 1fr)); grid-auto-rows: auto; }
		/* Two to a row where a phone number keeps to one line, else one under the other with a rule between them. */
		@container intro-board (min-width: 23.5rem) { :where(.intro--layout-board .intro__inner--pictured) .intro__choice:where(:nth-child(2)) { border-block-start: 0; } }
	}
	/* A picture given a shape of its own keeps it, and the rows follow it. The shape may be set for phones alone, so a
	   desktop always has one to fall back on: with none, nothing would hold the picture open. */
	@media (min-width: 1024px) {
		.intro__figure:where(.intro__figure--sized) { align-self: center; aspect-ratio: 3 / 2; }
		.intro__figure:where(:is(.intro--layout-stacked, .intro--layout-photo-first, .intro--layout-centered) .intro__figure--sized) { aspect-ratio: 10 / 3; }
		.intro__figure:where(.intro--layout-plate .intro__figure--sized) { aspect-ratio: 2 / 1; }
		.intro__inner:where(:is(.intro--layout-stacked, .intro--layout-photo-first, .intro--layout-centered) :has(> .intro__figure--sized)) { grid-template-rows: auto auto auto; }
		.intro__figure:where(.intro--layout-centered .intro__figure--sized) { height: auto; }
		.intro__inner:where(.intro--layout-plate :has(> .intro__figure--sized)) { min-height: 0; }
		.intro__inner:where(.intro--layout-board .intro__inner--choices:has(> .intro__figure--sized)) { grid-template-rows: auto minmax(0, 1fr); }
	}
	/* A drawing or a cutaway is shown whole, at its own shape and without a frame, so nothing in it is lost. */
	.intro__figure:where(.intro--layout-whole *) { aspect-ratio: auto; background: none; overflow: visible; }
	:where(.intro--layout-whole .intro__figure) :global(:is(picture, img, .so-img--placeholder)) { position: static; display: block; height: auto; }
	:where(.intro--layout-whole .intro__figure) :global(.so-img--placeholder) { aspect-ratio: 3 / 2; }
	@media (min-width: 1024px) {
		.intro__inner--pictured:where(.intro--layout-whole *) { grid-template-rows: auto; }
		:where(.intro--layout-whole .intro__inner--pictured) .intro__content { padding-inline-end: 0; }
		:where(.intro--layout-whole) .intro__inner { --intro-line: calc(var(--intro-whole-split) + 1); }
		.intro__figure:where(.intro--layout-whole *) { grid-row: 1; grid-column: var(--intro-line) / -1; align-self: center; margin-block: var(--so-space-sm); margin-inline: 0 calc(-0.6 * var(--so-container-gutter)); }
		:where(.intro--layout-whole) .intro__choices { grid-row: auto; }
	}
	/* The wide picture whole: the stacked title over a picture that keeps its own shape from edge to edge. */
	@media (min-width: 600px) {
		.intro__figure:where(.intro--layout-across *) { aspect-ratio: auto; background: none; }
		:where(.intro--layout-across .intro__figure) :global(:is(picture, img, .so-img--placeholder)) { position: static; display: block; height: auto; }
		:where(.intro--layout-across .intro__figure) :global(.so-img--placeholder) { aspect-ratio: 3 / 1; }
	}
	@media (min-width: 1024px) {
		.intro__inner--pictured:where(.intro--layout-across *) { grid-template-rows: auto auto auto; }
		.intro__content:where(.intro--layout-across *) { padding-block-end: var(--so-space-md); }
	}
	/* Centred at every width, so a phone carries the same sign. */
	@media (max-width: 1023.98px) {
		:where(.intro--layout-centered) .intro__content { justify-items: center; text-align: center; justify-self: center; }
	}
	/*
	 * Signs on the floor: the photograph is a floor just mopped, and each choice is a folding sign standing on it. On a
	 * phone they stand one behind another, the nearest the widest.
	 */
	.intro__figure:where(.intro--layout-signs *) { grid-area: 2 / 1 / auto / -1; margin-inline: calc(-1 * var(--intro-edge)); aspect-ratio: auto; }
	.intro__content:where(.intro--layout-signs *) { padding-block: var(--so-space-lg); }
	.intro__choices:where(.intro--layout-signs *, .intro--layout-signs :has(> :nth-child(n))) { z-index: 1; grid-area: 2 / 1 / auto / -1; grid-template-columns: minmax(0, 1fr); align-content: end; justify-items: center; row-gap: var(--so-space-md); padding-block: clamp(7rem, 40cqi, 14rem) var(--so-space-lg); background: none; color: var(--so-color-on-accent, var(--so-color-text)); }
	.intro__choices:where(.intro--layout-signs .intro__inner:not(.intro__inner--pictured) *) { padding-block-start: var(--so-space-md); }
	.intro__choice:where(.intro--layout-signs *, .intro--layout-signs :nth-child(n)) { isolation: isolate; align-self: end; align-content: center; width: calc(100% - 9% * (var(--intro-count) - var(--intro-nth, 1))); min-width: 70%; min-height: calc(7.5rem * var(--intro-sign) / 100); margin: 0; padding-block: 2.5rem var(--so-space-md); padding-inline: 13%; border: 0; }
	.intro__choice:where(.intro--layout-signs :nth-child(2)) { --intro-nth: 2; }
	.intro__choice:where(.intro--layout-signs :nth-child(3)) { --intro-nth: 3; }
	.intro__choice:where(.intro--layout-signs :nth-child(4)) { --intro-nth: 4; }
	.intro__choice:where(.intro--layout-signs :nth-child(n + 5)) { --intro-nth: var(--intro-count); }
	/* The sheet in front, with its two feet, and the one it leans on behind it. */
	:where(.intro--layout-signs) .intro__choice::before, :where(.intro--layout-signs) .intro__choice::after { content: ''; position: absolute; z-index: -1; inset: 0; pointer-events: none; }
	:where(.intro--layout-signs) .intro__choice::before { background: var(--so-color-accent); clip-path: polygon(8% 0, 92% 0, 93% 0.3rem, 100% 100%, 90% 100%, 89.4% calc(100% - 0.6rem), 10.6% calc(100% - 0.6rem), 10% 100%, 0 100%, 7% 0.3rem); }
	:where(.intro--layout-signs) .intro__choice::after { z-index: -2; inset-inline: 3% -3%; inset-block: 0.2rem 0.6rem; background: color-mix(in srgb, var(--so-color-accent) 58%, var(--so-color-inverse)); clip-path: polygon(8% 0, 90% 0, 100% 100%, 90% 100%, 89.4% calc(100% - 0.6rem), 0 calc(100% - 0.6rem)); }
	.intro__choices:where(.intro--layout-signs *) { filter: drop-shadow(0 0.5rem 0.4rem color-mix(in srgb, var(--so-color-inverse) 45%, transparent)); }
	.intro__choice-copy:where(.intro--layout-signs *, .intro--layout-signs :has(> :nth-child(3):last-child) *) { grid-template-columns: minmax(0, 1fr); justify-items: center; text-align: center; }
	/* The hole it is carried by. */
	.intro__choice-copy:where(.intro--layout-signs *, .intro--layout-signs .intro__choice:not(:has(:global(a))) *)::before { position: absolute; inset-block-start: 0.8rem; inset-inline: calc(50% - 1.75rem) auto; width: 3.5rem; height: 0.9rem; margin: 0; border-radius: var(--so-radius-pill); opacity: 1; background: color-mix(in srgb, var(--so-color-accent) 40%, var(--so-color-inverse)); }
	.intro__choice-note:where(.intro--layout-signs *) { grid-column: 1; color: inherit; }
	:where(.intro--layout-signs .intro__choice) :global(.intro__choice-name) { font-size: calc(1.1 * var(--so-text-h3-size)); }
	@media (min-width: 768px) {
		.intro__choices:where(.intro--layout-signs *, .intro--layout-signs :has(> :nth-child(n))) { grid-template-columns: repeat(min(var(--intro-count), 4), minmax(0, 1fr)); column-gap: clamp(1rem, 4cqi, 4rem); padding-block: clamp(9rem, 17cqi, 18rem) var(--so-space-xl); }
		.intro__choices:where(.intro--layout-signs :has(> :nth-child(5))) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		:where(.intro--layout-signs .intro__choice) :global(.intro__choice-name) { font-size: clamp(1.1 * var(--so-text-h3-size), 2.5cqi, 1.6 * var(--so-text-h3-size)); }
		.intro__choice-note:where(.intro--layout-signs *) { font-size: var(--so-text-body-size); line-height: 1.35; }
		.intro__choice:where(.intro--layout-signs *, .intro--layout-signs :nth-child(n)) { width: 100%; min-height: calc(15cqi * var(--intro-sign) / 100); padding-block: 3rem var(--so-space-lg); }
		.intro__choice:where(.intro--layout-signs :only-child) { min-width: 0; max-width: 24rem; padding-inline: min(13%, 3rem); }
	}
	@media (min-width: 1024px) {
		.intro__inner:where(.intro--layout-signs *, .intro--layout-signs .intro__inner--pictured) { grid-template-rows: auto auto; }
		.intro__content:where(.intro--layout-signs *, .intro--layout-signs .intro__inner--pictured *) { grid-column: 1 / -1; max-width: none; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); column-gap: var(--so-space-xl); align-items: end; padding-block: var(--so-space-xl) var(--so-space-lg); padding-inline-end: 0; }
		:where(.intro--layout-signs .intro__content) > * { grid-column: 1 / -1; }
		:where(.intro--layout-signs .intro__content) > .intro__heading { grid-column: 1; font-size: calc(1.2 * var(--so-text-h1-size)); }
		:where(.intro--layout-signs .intro__content) > .intro__lead { grid-column: 2; }
		.intro__choices:where(.intro--layout-signs *) { grid-area: 2 / 1 / auto / -1; }
	}

	/*
	 * Lit panels: an office ceiling seen from below, a grid of dark tiles with a panel alight for each choice, its name
	 * printed on the light. From a laptop up it runs away overhead and the title stands in the room under it: the tiles and
	 * the panels' shapes are in perspective, and the words stay upright on them.
	 */
	.intro:where(.intro--layout-panels) { overflow: clip; }
	.intro__figure:where(.intro--layout-panels *) { display: none; }
	.intro__choices:where(.intro--layout-panels *, .intro--layout-panels :has(> :nth-child(n))) { --intro-tile: calc((100cqi - 2 * var(--so-container-gutter)) / 4); position: relative; isolation: isolate; grid-template-columns: minmax(0, 1fr); gap: calc(var(--intro-tile) / 3); margin-inline: 0; padding: calc(var(--intro-tile) / 3) 0 calc(var(--intro-tile) / 2); background: none; color: inherit; }
	:where(.intro--layout-panels) .intro__choices::before { content: ''; position: absolute; z-index: -1; inset-block: 0; inset-inline: calc(-12 * var(--intro-tile)); background: linear-gradient(to right, color-mix(in srgb, currentColor 20%, transparent) 2px, transparent 0) 0 0 / var(--intro-tile) 100%, linear-gradient(color-mix(in srgb, currentColor 20%, transparent) 2px, transparent 0) 0 0 / 100% var(--intro-tile), color-mix(in srgb, currentColor 5%, transparent); mask-image: linear-gradient(currentColor 60%, transparent); }
	.intro__choice:where(.intro--layout-panels *, .intro--layout-panels :nth-child(n)) { --intro-light: color-mix(in srgb, var(--so-color-accent) 9%, white); align-content: center; min-height: var(--intro-tile); margin: 0; padding: var(--so-space-sm) var(--so-space-md); border: 0; isolation: isolate; color: var(--so-color-inverse); }
	:where(.intro--layout-panels) .intro__choice {
		--intro-frame: color-mix(in srgb, var(--so-color-inverse) 60%, white);
		filter: drop-shadow(0 0 1.75rem color-mix(in srgb, var(--so-color-accent) 45%, transparent));
	}
	:where(.intro--layout-panels) .intro__choice::before, :where(.intro--layout-panels) .intro__choice::after {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0;
		pointer-events: none;
		background: radial-gradient(closest-side, white 40%, var(--intro-light));
	}
	:where(.intro--layout-panels) .intro__choice::after { z-index: -2; inset: -3px; background: var(--intro-frame); }
	.intro__choice-copy:where(.intro--layout-panels *, .intro--layout-panels :has(> :nth-child(3):last-child) *) { grid-template-columns: minmax(0, 1fr); }
	.intro__choice-copy:where(.intro--layout-panels *, .intro--layout-panels .intro__choice:not(:has(:global(a))) *)::before { display: none; }
	.intro__choice-note:where(.intro--layout-panels *) { grid-column: 1; }
	:where(.intro--layout-panels .intro__choice) :global(.intro__choice-name) { font-size: calc(1.1 * var(--so-text-h3-size)); }
	@media (min-width: 768px) {
		.intro__choices:where(.intro--layout-panels *, .intro--layout-panels :has(> :nth-child(n))) { --intro-per: min(var(--intro-count), 4); --intro-tile: calc((min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter)) - 2 * var(--so-container-gutter)) / (4 * var(--intro-per) - 1)); grid-template-columns: repeat(var(--intro-per), minmax(0, 1fr)); gap: var(--intro-tile); padding: var(--intro-tile) 0; }
		.intro__choices:where(.intro--layout-panels :has(> :nth-child(5))) { --intro-per: 3; }
		.intro__choices:where(.intro--layout-panels :has(> :only-child)) { --intro-per: 3; grid-template-columns: minmax(0, calc(3 * var(--intro-tile))); justify-content: center; }
		.intro__choice:where(.intro--layout-panels :only-child) { --intro-place: 1; }
		.intro__choices:where(.intro--layout-signs .intro__inner:not(.intro__inner--pictured) *) { padding-block-start: var(--so-space-md); }
	}
	/* Four across a tablet would be too narrow for their names. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.intro__choices:where(.intro--layout-panels :has(> :nth-child(4):last-child)) { --intro-per: 2; }
		.intro__choices:where(.intro--layout-signs :has(> :nth-child(4):last-child)) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
	@media (min-width: 768px) {
		.intro__choice:where(.intro--layout-panels *, .intro--layout-panels :nth-child(n)) { align-items: center; min-height: calc(2 * var(--intro-tile)); padding: var(--so-space-sm) 14%; }
		.intro__choice-copy:where(.intro--layout-panels *) { row-gap: var(--so-space-xs); }
		:where(.intro--layout-panels .intro__choice) :global(.intro__choice-name) { font-size: clamp(var(--so-text-h3-size), 2.6cqi, 1.6 * var(--so-text-h3-size)); }
		.intro__choice-note:where(.intro--layout-panels *) { font-size: var(--so-text-body-size); }
		:where(.intro--layout-panels .intro__choices:has(> :nth-child(4):last-child)) :global(.intro__choice-name) { font-size: var(--so-text-h3-size); }
		:where(.intro--layout-panels .intro__choices:has(> :nth-child(4):last-child)) .intro__choice-note { font-size: var(--so-text-small-size); }
	}
	@media (min-width: 1024px) {
		.intro__inner:where(.intro--layout-panels *) { grid-template-rows: auto auto; }
		.intro__choices:where(.intro--layout-panels *) { --intro-ceiling: perspective(70rem) rotateX(calc(-1deg * var(--intro-tilt))); grid-row: 1; padding-block-start: calc(var(--intro-tile) / 2); }
		:where(.intro--layout-panels) .intro__choices::before { transform: var(--intro-ceiling); transform-origin: 50% 0; }
		/* Keep four lamps legible by putting the arrow below the label. */
		.intro__choice:where(.intro--layout-panels .intro__choices:has(> :nth-child(4):last-child) > *) { grid-template-columns: minmax(0, 1fr); row-gap: var(--so-space-xs); }
		/* A taller light still recedes to the centre. Limit the inset to its padding so all the text stays on it. */
		:where(.intro--layout-panels) .intro__choice {
			--intro-angle: calc(0.064% * var(--intro-tilt));
			--intro-near: calc((2 * var(--intro-per) - 0.5 - 4 * var(--intro-place, 0)) * var(--intro-angle));
			--intro-far: calc(var(--intro-near) - 3 * var(--intro-angle));
		}
		:where(.intro--layout-panels) .intro__choice::before, :where(.intro--layout-panels) .intro__choice::after {
			/* A tenth of the wider box on each side lets an edge lean into the gap. */
			inset-inline: -12.5%;
			clip-path: polygon(10% 0, 90% 0, calc(90% + var(--intro-far)) 100%, calc(10% + var(--intro-near)) 100%);
			scale: var(--intro-way, 1) 1;
		}
		:where(.intro--layout-panels) .intro__choice::after { inset-inline: calc(-12.5% - 4px); }
		.intro__choice:where(.intro--layout-panels :nth-child(2)) { --intro-place: 1; }
		.intro__choice:where(.intro--layout-panels :nth-child(3)) { --intro-place: 2; }
		.intro__choice:where(.intro--layout-panels :nth-child(4)) { --intro-place: 3; }
		.intro__choice:where(.intro--layout-panels .intro__choices:has(> :nth-child(5)) > :nth-child(3n + 1)) { --intro-place: 0; }
		.intro__choice:where(.intro--layout-panels .intro__choices:has(> :nth-child(5)) > :nth-child(3n + 2)) { --intro-place: 1; }
		.intro__choice:where(.intro--layout-panels .intro__choices:has(> :nth-child(5)) > :nth-child(3n + 3)) { --intro-place: 2; }
		.intro__choices:where(.intro--layout-panels *):where(:dir(rtl)) { --intro-way: -1; }
		.intro__content:where(.intro--layout-panels *, .intro--layout-panels .intro__inner--pictured *) { grid-row: 2; grid-column: 1 / -1; max-width: none; grid-template-columns: minmax(0, 7fr) minmax(0, 4fr); column-gap: var(--so-space-xl); align-items: end; padding-block: var(--so-space-sm) var(--so-space-xl); }
		:where(.intro--layout-panels .intro__content) > * { grid-column: 1 / -1; }
		:where(.intro--layout-panels .intro__content) > .intro__heading { grid-column: 1; font-size: calc(1.3 * var(--so-text-h1-size)); }
		:where(.intro--layout-panels .intro__content) > .intro__lead { grid-column: 2; }
	}
	/*
	 * Painted: the title and a short list, opening hours say, lettered straight on to a wall that fills the sign. The
	 * picture's plain side fades into the sign's own ground under the words. On a phone the wall goes on below them.
	 */
	.intro:where(.intro--layout-painted) { overflow: clip; }
	:where(.intro--layout-painted) .intro__inner { --intro-ink: var(--so-color-sign, var(--so-color-brand)); }
	:where(.intro--tone-default) .intro__inner { --intro-ink: var(--so-color-background); }
	:where(.intro--tone-muted) .intro__inner { --intro-ink: var(--so-color-surface-alt); }
	:where(.intro--tone-inverse) .intro__inner { --intro-ink: var(--so-color-inverse); }
	.intro__content:where(.intro--layout-painted *) { position: relative; z-index: 1; padding-block-end: var(--so-space-sm); }
	.intro__figure:where(.intro--layout-painted *) { position: relative; order: 3; margin-inline: calc(-1 * var(--intro-edge)); height: auto; aspect-ratio: 5 / 4; }
	.intro__figure:where(.intro--layout-painted *)::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to bottom, var(--intro-ink), transparent 30%); }
	:where(.intro--layout-painted .intro__figure) :global(:is(picture, img)) { display: block; width: 100%; height: 100%; max-width: none; aspect-ratio: auto; border-radius: 0; object-fit: cover; object-position: 88% 50%; }
	.intro__choices:where(.intro--layout-painted *, .intro--layout-painted :has(> :nth-child(n))) { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-sm); margin: 0; padding-block: var(--so-space-sm) var(--so-space-lg); padding-inline: 0; border: 0; background: none; color: inherit; }
	.intro__choices:where(.intro--layout-painted *)::before { display: none; }
	.intro__choice:where(.intro--layout-painted *, .intro--layout-painted :nth-child(n)) { min-height: 0; margin: 0; padding: 0; border: 0; background: none; color: inherit; }
	.intro__choice-copy:where(.intro--layout-painted *, .intro--layout-painted :has(> :nth-child(3):last-child) *) { display: grid; grid-template-columns: minmax(7.5rem, 2fr) minmax(0, 3fr); align-items: baseline; gap: 0 var(--so-space-sm); margin: 0; padding: 0; }
	.intro__choice-copy:where(.intro--layout-painted *, .intro--layout-painted .intro__choice:not(:has(:global(a))) *)::before { display: none; }
	:where(.intro--layout-painted .intro__choice) :global(.intro__choice-name) { grid-column: 1; font-size: var(--so-text-lead-size); }
	.intro__choice-note:where(.intro--layout-painted *) { grid-column: 2; font-family: var(--so-text-h2-family); font-size: clamp(var(--so-text-h3-size), 8.6cqi, 1.1 * var(--so-text-h2-size)); font-weight: var(--so-text-h2-weight); line-height: 1.05; letter-spacing: var(--so-text-h2-tracking); text-transform: var(--so-text-h2-transform, none); font-stretch: var(--so-container-display-lettering, normal); font-variant-numeric: tabular-nums; color: inherit; }
	/* On the narrowest phones the time goes under its day. */
	@container (max-width: 23rem) {
		.intro__choice-copy:where(.intro--layout-painted *, .intro--layout-painted :has(> :nth-child(3):last-child) *) { grid-template-columns: minmax(0, 1fr); }
		.intro__choice-note:where(.intro--layout-painted *) { grid-column: 1; }
	}
	@media (min-width: 768px) {
		.intro__inner:where(.intro--layout-painted *) { position: relative; grid-template-columns: minmax(0, 1fr); align-content: center; min-height: min(46cqi, 44rem); padding-block: var(--so-space-xl); }
		.intro__content:where(.intro--layout-painted *, .intro--layout-painted .intro__inner--pictured *) { grid-area: auto; width: calc(1% * var(--intro-paint)); max-width: none; padding-block: 0 var(--so-space-md); }
		.intro__choices:where(.intro--layout-painted *, .intro--layout-painted :has(> :nth-child(n))) { grid-area: auto; width: calc(1% * var(--intro-paint)); padding-block: var(--so-space-sm) 0; }
		.intro__figure:where(.intro--layout-painted *) { position: absolute; grid-area: auto; width: auto; height: auto; min-height: 0; inset-block: 0; inset-inline: calc(var(--so-container-gutter) - var(--intro-edge)); margin: 0; aspect-ratio: auto; }
		.intro__figure:where(.intro--layout-painted *)::after { background: linear-gradient(to right, color-mix(in srgb, var(--intro-ink) 94%, transparent) calc(var(--intro-edge) + (100% - 2 * var(--intro-edge)) * var(--intro-paint) / 100), transparent 82%); }
		.intro__figure:where(.intro--layout-painted *):where(:dir(rtl))::after { transform: scaleX(-1); }
		.intro__choice-note:where(.intro--layout-painted *) { font-size: clamp(var(--so-text-h3-size), 3.6cqi, 1.25 * var(--so-text-h2-size)); }
	}
	/*
	 * Van: the back of a works van with its doors open. The picture is the load space; the doors are drawn either side in
	 * the sign's own colour, the title lettered on one and the points on the other. On a phone the words stand over and
	 * under the load space, with the edges of the doors beside it.
	 */
	.intro { --intro-van: 40; --intro-ground: 100; }
	.intro:where(.intro--layout-van) { --van-line: color-mix(in srgb, currentColor 26%, transparent); --van-seal: color-mix(in srgb, var(--so-color-inverse) 86%, black); overflow: clip; }
	.intro__inner:where(.intro--layout-van *) { grid-template-columns: minmax(0, 1fr); }
	.intro__content:where(.intro--layout-van *) { grid-area: auto; max-width: none; padding-block: var(--so-space-lg); }
	.intro__figure:where(.intro--layout-van *) { grid-area: auto; margin-inline: calc(var(--so-space-lg) - var(--intro-edge)); aspect-ratio: 1 / 1; overflow: visible; background: var(--van-seal); border-inline: 0.5rem solid var(--van-seal); }
	:where(.intro--layout-van .intro__figure) :global(:is(picture, img)) { object-position: 50% 62%; }
	/* Two hinges to a door, across the gap it turns on. */
	.intro__figure:where(.intro--layout-van *)::before {
		--van-hinge: linear-gradient(color-mix(in srgb, white 70%, var(--so-color-inverse)), color-mix(in srgb, white 34%, var(--so-color-inverse)));
		content: '';
		position: absolute;
		z-index: 1;
		inset-block: 0;
		inset-inline: -0.9rem;
		background: var(--van-hinge) 0 14% / 0.8rem 2.25rem, var(--van-hinge) 0 86% / 0.8rem 2.25rem, var(--van-hinge) 100% 14% / 0.8rem 2.25rem, var(--van-hinge) 100% 86% / 0.8rem 2.25rem;
		background-repeat: no-repeat;
		pointer-events: none;
	}
	.intro__choices:where(.intro--layout-van *) { grid-area: auto; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-md); margin: 0; padding-block: var(--so-space-lg); padding-inline: 0; border: 0; background: none; color: inherit; }
	.intro__choices:where(.intro--layout-van *)::before { display: none; }
	.intro__choice:where(.intro--layout-van *) { min-height: 0; margin: 0; padding: 0; border: 0; background: none; color: inherit; }
	.intro__choice-copy:where(.intro--layout-van *) { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-2xs); margin: 0; padding: 0; }
	.intro__choice-copy:where(.intro--layout-van *)::before { display: none; }
	:where(.intro--layout-van .intro__choice) :global(.intro__choice-name) { grid-column: 1; font-size: calc(1.15 * var(--so-text-h3-size)); line-height: 1.1; }
	.intro__choice-note:where(.intro--layout-van *) { grid-column: 1; font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); color: inherit; }
	@media (min-width: 768px) {
		.intro__figure:where(.intro--layout-van *) { aspect-ratio: 4 / 3; }
		.intro__choices:where(.intro--layout-van *) { grid-template-columns: repeat(auto-fit, minmax(min(100%, 13rem), 1fr)); }
	}
	@media (min-width: 1024px) {
		.intro__inner--pictured:where(.intro--layout-van *) { --van-open: min(1cqi * var(--intro-van), 0.9rem * var(--intro-van)); position: relative; grid-template: minmax(0, 1fr) / minmax(0, 1fr) var(--van-open) minmax(0, 1fr); column-gap: 0; min-height: min(51cqi, 46rem); }
		/* Each door's pressed panel, drawn from the opening to the edge of the screen. */
		.intro__inner--pictured:where(.intro--layout-van *)::before, .intro__inner--pictured:where(.intro--layout-van *)::after {
			content: '';
			position: absolute;
			inset-block: var(--so-space-sm);
			inset-inline: calc(var(--so-container-gutter) - var(--intro-edge) + var(--so-space-sm)) calc(50% + var(--van-open) / 2 + var(--so-space-sm));
			border: 2px solid var(--van-line);
			border-radius: var(--so-radius-lg);
			pointer-events: none;
		}
		.intro__inner--pictured:where(.intro--layout-van *)::after { inset-inline: calc(50% + var(--van-open) / 2 + var(--so-space-sm)) calc(var(--so-container-gutter) - var(--intro-edge) + var(--so-space-sm)); }
		.intro__content:where(.intro--layout-van .intro__inner--pictured *) { grid-area: 1 / 1; align-content: space-between; padding-block: calc(var(--so-space-sm) + var(--so-space-lg)); padding-inline: 0 calc(var(--so-space-sm) + var(--so-space-lg)); }
		.intro__figure:where(.intro--layout-van *) { grid-area: 1 / 2; margin: 0; width: auto; height: 100%; aspect-ratio: auto; }
		:where(.intro--layout-van .intro__figure) :global(:is(picture, img)) { object-position: 50% 50%; }
		.intro__choices:where(.intro--layout-van .intro__inner--pictured *) { grid-area: 1 / 3; grid-template-columns: minmax(0, 1fr); align-content: space-between; gap: var(--so-space-lg); padding-block: calc(var(--so-space-sm) + var(--so-space-lg)); padding-inline: calc(var(--so-space-sm) + var(--so-space-lg)) 0; }
		:where(.intro--layout-van .intro__inner--pictured .intro__choice) :global(.intro__choice-name) { font-size: clamp(var(--so-text-h3-size), 2.2cqi, 1.6 * var(--so-text-h3-size)); }
		.intro__heading:where(.intro--layout-van .intro__inner--pictured *) { --van-title: clamp(1.75rem, ((min(100cqi, var(--so-container-content) + 2 * var(--so-container-gutter)) - var(--van-open)) / 2 - var(--so-container-gutter) - var(--so-space-sm) - var(--so-space-lg)) / 5.6, var(--so-text-display-size)); font-size: var(--van-title); line-height: 1; hyphens: auto; }
	}
	/*
	 * Ground: a garden, or anything else that is built, cut down through the ground. The title stands in the sky over
	 * it, and each choice is named under the part it belongs to, with a line up to that part from the width of a laptop.
	 */
	.intro:where(.intro--layout-ground) { --ground-deep: var(--so-color-inverse); --ground-sky: var(--so-color-sign, var(--so-color-brand)); overflow: clip; }
	.intro__inner:where(.intro--layout-ground *) { grid-template-columns: minmax(0, 1fr); }
	.intro__content:where(.intro--layout-ground *) { position: relative; z-index: 1; grid-area: auto; max-width: none; padding-block: var(--so-space-lg) 0; }
	.intro__content:where(.intro--layout-ground .intro__inner:not(.intro__inner--pictured) *) { padding-block-end: var(--so-space-lg); }
	.intro__choices:where(.intro--layout-ground .intro__inner:not(.intro__inner--pictured) *) { padding-block-start: var(--so-space-lg); }
	.intro__figure:where(.intro--layout-ground *) { grid-area: auto; margin-inline: calc(-1 * var(--intro-edge)); aspect-ratio: 1 / 1; background: none; }
	:where(.intro--layout-ground .intro__figure) :global(:is(picture, img)) { object-position: 42% 50%; }
	.intro__figure:where(.intro--layout-ground *)::after { content: ''; position: absolute; inset: 0; background: linear-gradient(to bottom, transparent 70%, var(--ground-deep) 93%); }
	.intro__choices:where(.intro--layout-ground *) { position: relative; grid-area: auto; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-md); padding-block: var(--so-space-md) var(--so-space-xl); border: 0; background: var(--ground-deep); color: var(--so-color-on-inverse); }
	.intro__choices:where(.intro--layout-ground *)::before { display: none; }
	.intro__choice:where(.intro--layout-ground *) { position: relative; min-height: 0; margin: 0; padding: 0; border: 0; background: none; color: inherit; }
	.intro__choice-copy:where(.intro--layout-ground *) { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--so-space-2xs); margin: 0; padding: 0; }
	.intro__choice-copy:where(.intro--layout-ground *)::before { display: none; }
	:where(.intro--layout-ground .intro__choice) :global(.intro__choice-name) { grid-column: 1; font-size: calc(1.15 * var(--so-text-h3-size)); line-height: 1.15; }
	.intro__choice-note:where(.intro--layout-ground *) { grid-column: 1; max-width: 30em; font-size: var(--so-text-body-size); line-height: var(--so-text-body-line-height); color: color-mix(in srgb, currentColor 84%, transparent); }
	@media (min-width: 768px) {
		.intro__figure:where(.intro--layout-ground *) { aspect-ratio: 3 / 2; }
		.intro__choices:where(.intro--layout-ground *) { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--so-space-lg); }
	}
	@media (min-width: 1024px) {
		/* The picture is as wide as the screen up to a point, then stands in the middle of its own ground. */
		.intro__inner--pictured:where(.intro--layout-ground *) { --ground-wide: min(1cqi * var(--intro-ground), 1.1rem * var(--intro-ground)); --ground-start: calc((100cqi - var(--ground-wide)) / 2); }
		.intro__content:where(.intro--layout-ground .intro__inner--pictured *) { width: auto; margin-inline-start: max(0px, calc(var(--ground-start) + 0.295 * var(--ground-wide) - var(--intro-edge))); align-content: start; min-height: 0; padding-block: var(--so-space-lg) 0; }
		.intro__figure:where(.intro--layout-ground *) { height: auto; aspect-ratio: auto; margin-block-start: calc(-0.1 * var(--ground-wide)); background: linear-gradient(to bottom, transparent 47.5%, var(--ground-deep) 47.5%); }
		:where(.intro--layout-ground .intro__figure) :global(:is(picture, img, .so-img--placeholder)) { position: static; display: block; width: var(--ground-wide); height: auto; margin-inline: auto; aspect-ratio: 3 / 2; }
		.intro__choices:where(.intro--layout-ground .intro__inner--pictured *) { margin-block-start: calc(-0.09 * var(--ground-wide)); padding-block: 0 var(--so-space-xl); background: none; }
		.intro__choices:where(.intro--layout-ground .intro__inner--pictured *)::before { content: ''; display: block; position: absolute; z-index: -1; inset: calc(0.09 * var(--ground-wide)) 0 0; background: var(--ground-deep); }
		.intro__choices:where(.intro--layout-ground .intro__inner--pictured *) { isolation: isolate; }
	}
	@media (min-width: 1024px) {
		.intro__choices:where(.intro--layout-ground .intro__inner--pictured *):where(:has(> :nth-child(4):last-child)) { grid-template-columns: 27fr 21.5fr 29.5fr 22fr; column-gap: 0; padding-inline: calc(var(--ground-start) + 0.03 * var(--ground-wide)) calc(var(--ground-start) + 0.01 * var(--ground-wide)); }
		.intro__choice:where(.intro--layout-ground .intro__inner--pictured *):where(:has(~ :last-child), :last-child) { align-items: start; padding-inline-end: var(--so-space-lg); }
		.intro__choice:where(.intro--layout-ground .intro__inner--pictured .intro__choices:has(> :nth-child(4):last-child) > *)::before, .intro__choice:where(.intro--layout-ground .intro__inner--pictured .intro__choices:has(> :nth-child(4):last-child) > *)::after { content: ''; position: absolute; inset-inline-start: 0.4rem; inset-block-end: calc(100% + var(--so-space-sm)); width: 2px; height: calc(var(--ground-rise, 0.14) * var(--ground-wide)); background: var(--so-color-on-inverse); }
		.intro__choice:where(.intro--layout-ground .intro__inner--pictured .intro__choices:has(> :nth-child(4):last-child) > *)::after { box-sizing: border-box; inset-inline-start: calc(0.4rem + 1px - 0.5rem); margin-block-end: calc(var(--ground-rise, 0.14) * var(--ground-wide) - 0.5rem); width: 1rem; height: 1rem; border: 3px solid var(--so-color-on-inverse); border-radius: var(--so-radius-pill); background: var(--so-color-accent); }
	}
	.intro__choice:where(:is(.intro--layout-van, .intro--layout-painted, .intro--layout-ground) :has(:global(a))) { min-height: 44px; }
	@media (forced-colors: active) { .intro__choice:where(:is(.intro--layout-signs, .intro--layout-panels) *) { border: 1px solid CanvasText; } }
	@media (forced-colors: active) { .intro__eyebrow::before, .intro__choice-copy::before { background: Highlight; } }
</style>
