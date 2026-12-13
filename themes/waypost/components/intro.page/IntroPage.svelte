<script>
	/**
	 * Page introduction: a large title at the start with its location as the eyebrow, and the page's one-line summary
	 * set in a rail beside it from desktop, on a band of the site's own introduction colour, so an inner page opens as
	 * plainly in the site's character as Home does. With Breadcrumbs on, the trail from Home to the page sits small above
	 * the title. An optional picture follows the words, with its own caption below the frame.
	 *
	 * Layouts: rail sets the summary beside the title; key stands it on a column of the site's key colour at the end of
	 * the window; sheet puts the location and the summary in a ruled line over a title the size of Home's.
	 */
	import { getContext } from 'svelte';
	import { resolve } from '$app/paths';
	import SoImage from '../runtime/Image.svelte';
	import { has } from '../runtime/util.js';
	import { visitorText, visitorTextLang } from '../runtime/visitor-text.js';

	let {
		eyebrow = 'The house and grounds',
		heading = 'Rooms with a view',
		headingLevel = 'h1',
		lead = 'The rooms at the front look across the valley. The quieter rooms at the back open onto the walled garden.',
		showBreadcrumbs = false,
		image = { src: null, alt: '' },
		imageShape,
		caption = '',
		variant_tone = 'panel',
		variant_layout = 'rail',
		so_text,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// The trail the page hands down, from Home to the page itself ({ name, route }), as its structured data gives it to
	// search engines. Nothing on Home, or where no page hands one down.
	const trail = getContext('siteorigin:breadcrumb');
	const steps = $derived(showBreadcrumbs === true && Array.isArray(trail) && trail.length > 1 ? trail : []);
	const hasTitle = $derived(has(eyebrow) || has(heading));
	// A key column needs words on both sides. A drawing sheet needs a title.
	const paired = $derived(hasTitle && has(lead));
	const layout = $derived(
		(variant_layout === 'key' && !paired) || (variant_layout === 'sheet' && !has(heading)) ? 'rail' : variant_layout
	);
	const rail = $derived(layout === 'rail' && paired);
	const key = $derived(layout === 'key');
	const shape = $derived(imageShape ?? (variant_layout === 'sheet' ? 'whole' : 'strip'));
	const hasContent = $derived(steps.length > 0 || hasTitle || has(lead));
	// The breadcrumb's name and Home's, in the language of the page.
	const text = visitorText();
	const textLang = visitorTextLang();
	const uid = $props.id();
	const nameId = `so-crumbs:${uid}`;
</script>

{#if hasContent || has(image) || so_editing}
	<section class={['intro', 'so-section', `intro--tone-${variant_tone}`, `intro--layout-${layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
		<div class={['intro__inner', so_o?.container]}>
			{#if hasContent}
				<div class={['intro__content', rail && 'intro__content--rail', so_o?.content]}>
					{#if steps.length}
						<!-- Named by a hidden element rather than aria-label, so the name can be marked as English when it is. -->
						<nav class="intro__breadcrumb" aria-labelledby={nameId}>
							<span id={nameId} hidden lang={textLang('breadcrumb')}>{text().breadcrumb}</span>
							<ol class={['intro__crumbs', so_o?.breadcrumbs]}>
								{#each steps as step, i (i)}
									<li class="intro__crumb">
										{#if i < steps.length - 1}
											<a class="intro__crumb-link" href={resolve(step.route)} lang={step.name ? undefined : textLang('home')}>{step.name || text().home}</a>
										{:else}
											<span class="intro__crumb-here" aria-current="page">{step.name}</span>
										{/if}
									</li>
								{/each}
							</ol>
						</nav>
					{/if}
					<div class={['intro__layout', rail && 'intro__layout--rail', key && 'intro__layout--key', so_o?.titleLayout]}>
						{#if hasTitle}
							<div class={['intro__title-side', rail && so_o?.railTitle, key && so_o?.keyTitle]}>
								<div class="intro__title">
									{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['intro__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
									{#if has(heading)}
										<div class="intro__heading-cell"><svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['intro__heading', so_o?.heading]}>{heading}</svelte:element></div>
									{/if}
								</div>
							</div>
						{/if}
						{#if has(lead)}
							<div class={['intro__lead-side', rail && so_o?.railLead, key && so_o?.keyLead]}>
								<div class="intro__lead-cell"><p data-so-text={so_text?.('lead')} class={['intro__lead', so_o?.lead]}>{lead}</p></div>
							</div>
						{/if}
					</div>
				</div>
			{/if}
			{#if has(image)}
				<figure class={['intro__figure', `intro__figure--${shape}`]}>
					<div class="intro__frame">
						<SoImage {image} eager={so_eager} sizes="100vw" class={['intro__picture', so_o?.picture]} />
					</div>
					{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['intro__caption', so_o?.caption]}>{caption}</figcaption>{/if}
				</figure>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	/* The grounds: each tone paints its own, from the core tokens. */
	.intro {
		--intro-rule: var(--so-color-border);
		overflow-wrap: anywhere;
		padding-block: var(--so-space-2xl) var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.intro:where(.intro--tone-panel) {
		background-color: var(--so-color-intro, var(--so-color-surface-alt));
		color: var(--so-color-intro-text, var(--so-color-text));
		/* A breadcrumb on sea-glass or navy needs the introduction’s ink for its focus ring. */
		--so-surface-ink: var(--so-color-intro-text, var(--so-color-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
		--so-surface-ink-text: var(--so-color-intro, var(--so-color-surface-alt));
		--intro-label: currentColor;
		--intro-crumb: currentColor;
		--intro-lead: currentColor;
	}
	.intro:where(.intro--tone-muted) {
		background-color: var(--so-color-surface-alt);
		--intro-rule: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.intro:where(.intro--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--intro-rule: color-mix(in srgb, var(--so-color-on-inverse) 26%, transparent);
	}

	.intro__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The content is one block: breadcrumb, then the title, then (from desktop) the summary in a rail
	   beside it. */
	.intro__content {
		display: grid;
		gap: var(--so-space-md);
	}
	/* On the page's own grounds it is ruled off below; a band of its own colour ends by itself. */
	.intro__content:where(.intro:not(.intro--tone-panel) *) {
		padding-block-end: var(--so-space-md);
		border-block-end: 1px solid var(--intro-rule);
	}

	.intro__layout {
		--intro-rail-split: 7;
		--intro-key-split: 8;
		display: contents;
	}

	.intro__title-side,
	.intro__lead-side {
		display: contents;
	}

	.intro__breadcrumb {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.intro__crumbs {
		display: flex;
		flex-wrap: wrap;
		gap: 0 var(--so-space-xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.intro__crumb {
		display: flex;
		max-inline-size: 100%;
		min-inline-size: 0;
		align-items: center;
		gap: var(--so-space-xs);
	}
	/* A slash between the steps, drawn as a hairline stroke so it reads in every face and mirrors on right-to-left pages. */
	:where(.intro__crumb + .intro__crumb)::before {
		content: '';
		flex: none;
		width: 1px;
		height: 0.9em;
		background: color-mix(in srgb, currentColor 45%, transparent);
		rotate: 25deg;
	}
	:where(.intro__crumb:dir(rtl) + .intro__crumb)::before {
		rotate: -25deg;
	}
	.intro__crumb-link,
	.intro__crumb-here {
		display: inline-flex;
		min-inline-size: 0;
		align-items: center;
		color: var(--intro-crumb, var(--so-color-muted));
	}
	.intro:where(.intro--tone-inverse) {
		--intro-crumb: var(--so-color-on-inverse);
	}
	.intro__crumb-link {
		min-height: 44px;
		min-width: 44px;
		text-decoration: underline;
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.2em;
	}
	.intro__crumb-here {
		color: inherit;
		font-weight: var(--so-text-button-weight);
	}
	@media (hover: hover) {
		.intro__crumb-link:where(:hover) {
			text-decoration-color: currentColor;
		}
	}

	.intro__title {
		display: grid;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.intro__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--intro-label, var(--so-color-brand));
	}
	:where(.intro--tone-inverse) .intro__eyebrow {
		color: var(--so-color-accent);
	}
	.intro__heading {
		font-family: var(--so-text-h1-family);
		font-size: calc(var(--so-text-h1-size) * 1.12);
		text-wrap: balance;
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.intro__heading-cell,
	.intro__lead-cell {
		min-inline-size: 0;
	}
	.intro__lead {
		max-width: 34em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--intro-lead, var(--so-color-muted));
	}
	:where(.intro--tone-inverse) .intro__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* Key: the summary is set on the site's key colour, a band under the title that becomes a column down the window's
	   end from a desktop up, as Home's routes are. */
	.intro:where(.intro--layout-key) {
		--intro-edge: max(var(--so-container-gutter), calc((100cqw - var(--so-container-content)) / 2));
		padding: 0;
	}
	.intro__inner:where(.intro--layout-key > *) {
		container-type: inline-size;
		max-width: none;
	}
	.intro__content:where(.intro--layout-key *):where(:nth-child(n)) {
		gap: 0;
		padding: 0;
		border: 0;
	}
	.intro__breadcrumb:where(.intro--layout-key *) {
		padding: var(--so-space-xl) var(--intro-edge) 0;
	}
	.intro__title:where(.intro--layout-key *) {
		align-content: end;
		padding: var(--so-space-2xl) var(--intro-edge) var(--so-space-xl);
	}
	.intro__lead-cell:where(.intro--layout-key *) {
		padding: var(--so-space-xl) var(--intro-edge);
		background: var(--so-color-key, var(--so-color-surface-alt));
		color: var(--so-color-key-text, var(--so-color-text));
	}
	.intro__lead:where(.intro--layout-key *) {
		max-width: none;
		color: inherit;
	}
	.intro__lead:where(.intro--layout-key.intro--tone-inverse *) {
		color: var(--so-color-key-text, var(--so-color-text));
	}

	/* The strip stays within the paper's margins. Key has a full-width
	   title so its picture runs from edge to edge as well. */
	.intro__figure {
		margin: 0;
	}
	.intro__figure:where(.intro:not(.intro--layout-key) .intro__content + *) {
		margin-block-start: var(--so-space-xl);
	}
	.intro__frame {
		overflow: clip;
	}
	:where(.intro__frame) :global(.intro__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		aspect-ratio: 2 / 1;
		object-fit: cover;
	}
	:where(.intro__figure--landscape) :global(.intro__picture) {
		aspect-ratio: 4 / 3;
	}
	:where(.intro__figure--whole) :global(.intro__picture) {
		aspect-ratio: auto;
		max-block-size: 36rem;
		object-fit: contain;
	}
	.intro__caption {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
	}
	.intro__caption:where(.intro--layout-key *) {
		padding-inline: var(--intro-edge);
		padding-block-end: var(--so-space-md);
	}
	@media (min-width: 768px) {
		:where(.intro__figure--strip) :global(.intro__picture) {
			aspect-ratio: 4 / 1;
		}
		:where(.intro__figure--landscape) :global(.intro__picture) {
			aspect-ratio: 5 / 2;
		}
	}

	@media (min-width: 1024px) {
		.intro__layout:where(.intro__layout--rail, .intro__layout--key) {
			display: flex;
			column-gap: inherit;
		}
		.intro__layout:where(.intro__layout--rail) {
			--intro-heading-share: var(--intro-rail-split);
			align-items: flex-end;
		}
		.intro__layout:where(.intro__layout--key) {
			--intro-heading-share: var(--intro-key-split);
		}
		:is(.intro__title-side, .intro__lead-side):where(:is(.intro__layout--rail, .intro__layout--key) > *) {
			display: flex;
			flex-direction: column;
			min-inline-size: 0;
		}
		.intro__title-side:where(:is(.intro__layout--rail, .intro__layout--key) > *) {
			flex: var(--intro-heading-share) 1 0px;
		}
		.intro__lead-side:where(:is(.intro__layout--rail, .intro__layout--key) > *) {
			flex: calc(12 - var(--intro-heading-share)) 1 0px;
		}
		:is(.intro__title, .intro__lead-cell):where(.intro__layout--key *) {
			flex: 1;
		}
		.intro__lead-cell:where(.intro--layout-key *) {
			display: flex;
			flex-direction: column;
			justify-content: flex-end;
			padding-block: var(--so-space-3xl) var(--so-space-xl);
			padding-inline: var(--so-space-xl) var(--intro-edge);
		}
		.intro__title:where(.intro--layout-key *) {
			padding-block: var(--so-space-3xl) var(--so-space-xl);
		}
		.intro {
			padding-block: var(--so-space-3xl) var(--so-space-2xl);
		}
		.intro:where(.intro--layout-key) {
			padding: 0;
		}
		/* A drawing sheet's title block is tight to its rule, and what it heads starts close under it. */
		.intro:where(.intro--layout-sheet) {
			padding-block: var(--so-space-2xl) var(--so-space-md);
		}
		.intro__content--rail,
		.intro__content:where(.intro--layout-sheet *):where(:has(.intro__title):has(.intro__lead)) {
			column-gap: var(--so-space-3xl);
		}
		/* Sheet: the location and the summary share one ruled line, and the title stands under it at Home's size. */
		.intro__content:where(.intro--layout-sheet *) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			align-items: start;
			row-gap: var(--so-space-md);
		}
		.intro__title:where(.intro--layout-sheet *) {
			display: contents;
		}
		.intro__eyebrow:where(.intro--layout-sheet *) {
			grid-column: 1;
		}
		.intro__lead-cell:where(.intro--layout-sheet *) {
			grid-column: 2;
			grid-row: 1;
		}
		.intro__lead-cell:where(.intro--layout-sheet .intro__layout:not(:has(.intro__eyebrow)) *) {
			grid-column: 1 / -1;
		}
		.intro__lead-cell:where(.intro--layout-sheet .intro__breadcrumb ~ .intro__layout *) {
			grid-row: 2;
		}
		.intro__heading-cell:where(.intro--layout-sheet *) {
			grid-column: 1 / -1;
		}
		.intro__heading:where(.intro--layout-sheet .intro__layout:has(.intro__eyebrow, .intro__lead) *) {
			padding-block-start: var(--so-space-md);
			border-block-start: 1px solid color-mix(in srgb, currentColor 40%, transparent);
		}
		.intro__heading:where(.intro--layout-sheet *) {
			font-family: var(--so-text-display-family);
			font-size: var(--so-text-display-size);
			line-height: var(--so-text-display-line-height);
			font-weight: var(--so-text-display-weight);
			letter-spacing: var(--so-text-display-tracking);
		}
		/* The breadcrumb takes the row above both. */
		.intro__breadcrumb {
			grid-column: 1 / -1;
		}
	}
</style>
