<script>
	/**
	 * A subject in depth and the related points in a ruled list. The lead can have a whole picture or simply hang
	 * from the ink rule. Its width and the list's share one split. In a spread, the picture sits beside its words
	 * and the list takes the line below. Leave either part empty and the other takes the whole measure.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Working together',
		heading = 'What to expect from your planner',
		headingLevel = 'h2',
		lead = 'Before choosing a firm, ask who will work with you, what you will receive and how much it will cost.',
		featuredTitle = 'Start with your own question',
		featuredText = 'Bring the decision you are weighing up. We will work through it together and write down which facts you still need before you decide.',
		featuredImage = null,
		featuredLink = null,
		featuredLinkLabel = '',
		items,
		showPictures = true,
		showNumbers = false,
		so_editing,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const linked = $derived(has(featuredLink) && has(featuredLinkLabel));
	const words = $derived(has(featuredTitle) || has(featuredText) || linked);
	const main = $derived(has(featuredImage) || words);
	const action = (item) => has(item.linkLabel) && has(item.link);
	const rows = $derived((items ?? []).filter((item) => has(item.title) || has(item.description) || action(item)));
	const numbers = $derived(new Map(rows.map((item, i) => [item.id, String(i + 1).padStart(2, '0')])));
	const empty = $derived(!so_editing && !hasIntro && !main && !rows.length);

	/** One level below the section's heading, or its level when the section shows none, so the outline skips none. */
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) ? 1 : 0), 6)}`);
	// A clock range in the text ("16:30–17:30", in any digits, a word written onto it or not) reads from its start time
	// whichever way the page runs: in right-to-left prose the Unicode bidi rules would otherwise show its end time first.
	const CLOCK_RANGE = /(?<![\p{N}:])(\p{Nd}{1,2}:\p{Nd}{2}[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*\p{Nd}{1,2}:\p{Nd}{2})(?![\p{N}:])/u;
</script>

{#snippet prose(copy)}{#if CLOCK_RANGE.test(copy)}{#each String(copy).split(CLOCK_RANGE) as part, i (i)}{#if i % 2}<bdo dir="ltr">{part}</bdo>{:else}{part}{/if}{/each}{:else}{copy}{/if}{/snippet}

<section
	class={['bento', !empty && 'so-section', !empty && `bento--tone-${variant_tone}`, `bento--layout-${variant_layout}`, so_o?.root, className]}
	hidden={empty} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['bento__inner', so_o?.container]}>
		{#if hasIntro}
			<div class={['bento__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['bento__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['bento__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['bento__lead', so_o?.lead]}>{@render prose(lead)}</p>{/if}
			</div>
		{/if}
		{#if main || rows.length}
			<div class={['bento__grid', main && rows.length > 0 && variant_layout !== 'spread' && 'bento__grid--split', so_o?.grid]}>
				{#if main}
					<div class={['bento__featured', so_o?.featured]}>
						{#if has(featuredImage)}
							<div class="bento__frame">
								<SoImage image={featuredImage} eager={so_eager} sizes="(min-width: 64rem) 720px, 100vw" class={['bento__featured-image', so_o?.featuredImage]} />
							</div>
						{/if}
						{#if words}
							<div class={['bento__body', so_o?.featuredBody]}>
								{#if has(featuredTitle)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('featuredTitle')} class={['bento__title', so_o?.featuredTitle]}>{featuredTitle}</svelte:element>
								{/if}
								{#if has(featuredText)}
									<p data-so-text={so_text?.('featuredText')} class={['bento__text', so_o?.featuredText]}>{@render prose(featuredText)}</p>
								{/if}
								{#if linked}
									<SoLink data-so-text={so_text?.('featuredLinkLabel')} link={featuredLink} appearance="text" class={['bento__link', so_o?.featuredLink]}>{featuredLinkLabel}</SoLink>
								{/if}
							</div>
						{/if}
					</div>
				{/if}
				{#if rows.length}
					<ul class={['bento__list', so_o?.list]}>
						{#each items as item (item.id)}
							{#if numbers.has(item.id)}
								<li class={['bento__card', so_o?.card, so_oi?.[item.id]?.card]}>
									<div class={['bento__body', so_o?.cardBody, so_oi?.[item.id]?.cardBody]}>
										{#if showNumbers}<span class={['bento__number', so_o?.number]} aria-hidden="true">{numbers.get(item.id)}</span>{/if}
										{#if has(item.title)}
											<svelte:element this={itemHeading} data-so-text={so_text?.('items.title', item.id)} class={['bento__title', so_o?.cardTitle, so_oi?.[item.id]?.cardTitle]}>{item.title}</svelte:element>
										{/if}
										{#if has(item.description)}
											<p data-so-text={so_text?.('items.description', item.id)} class={['bento__text', so_o?.cardText, so_oi?.[item.id]?.cardText]}>{@render prose(item.description)}</p>
										{/if}
										{#if action(item)}
											<SoLink data-so-text={so_text?.('items.linkLabel', item.id)} link={item.link} appearance="text" class={['bento__link', so_o?.cardLink, so_oi?.[item.id]?.cardLink]}>{item.linkLabel}</SoLink>
										{/if}
									</div>
									{#if showPictures && has(item.image)}
										<div class="bento__thumb">
											<SoImage image={item.image} sizes="112px" class={['bento__card-image', so_o?.cardImage, so_oi?.[item.id]?.cardImage]} />
										</div>
									{/if}
								</li>
							{/if}
						{/each}
					</ul>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.bento {
		container: feature / inline-size;
		overflow-wrap: anywhere;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.bento:where([hidden]) {
		display: none;
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.bento) {
		--bento-rule: var(--so-color-border);
		--bento-mark: var(--so-color-brand);
	}
	:where(.bento--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.bento--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.bento--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--bento-rule: color-mix(in srgb, currentColor 22%, transparent);
		--bento-mark: var(--so-color-accent);
	}

	.bento__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.bento__intro {
		max-width: 44rem;
	}
	.bento__eyebrow {
		color: var(--bento-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.bento__eyebrow) + .bento__heading {
		margin-block-start: var(--so-space-xs);
	}
	.bento__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.bento__lead {
		max-width: 34em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.bento__lead:where(:first-child) {
		margin-block-start: 0;
	}

	.bento__grid {
		--bento-featured-share: 7;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		row-gap: var(--so-space-xl);
	}
	.bento__featured {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-lg);
		align-content: start;
		min-width: 0;
	}
	:where(.bento__featured) .bento__body:where(:only-child) {
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid currentColor;
	}
	.bento__frame,
	.bento__thumb {
		overflow: hidden;
		border-radius: var(--so-radius-sm);
	}
	:where(.bento__frame) :global(.bento__featured-image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	.bento__body {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.bento__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	:where(.bento__featured) .bento__title {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.bento__text {
		max-width: 32em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	:where(.bento__body) :global(.bento__link) {
		position: static;
		margin-block-start: var(--so-space-xs);
	}
	:where(.bento__body) :global(.bento__link::before) {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	.bento__featured:where(:has(:global(.bento__link:focus-visible))),
	.bento__card:where(:has(:global(.bento__link:focus-visible))) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: var(--so-space-2xs);
	}
	:where(.bento__body) :global(.bento__link:where(:focus-visible)) {
		outline: none;
	}

	/* The related points stay together even with a lone line beside a tall picture. */
	.bento__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.bento__card {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--so-space-md);
		min-width: 0;
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--bento-rule);
	}
	.bento__card:where(:has(.bento__thumb)) {
		grid-template-columns: minmax(0, 1fr) min(6rem, 26%);
	}
	.bento__number {
		font-family: var(--so-text-small-family);
		font-weight: var(--so-text-eyebrow-weight);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-variant-numeric: tabular-nums;
		color: var(--bento-mark);
	}
	:where(.bento__thumb) :global(.bento__card-image) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 5;
		object-fit: cover;
	}
	@container feature (min-width: 48rem) {
		/* When the lead has the full width, give its picture and words a column each. */
		:where(.bento__grid:not(.bento__grid--split)) .bento__featured:where(:has(.bento__body):has(.bento__frame)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: center;
			column-gap: var(--so-grid-gutter);
		}
		:where(.bento__grid:not(.bento__grid--split)) .bento__list:where(:has(.bento__card:nth-child(2))) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	@container feature (min-width: 64rem) {
		.bento__grid:where(.bento__grid--split) {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		:where(.bento__grid--split) .bento__featured {
			grid-column: 1 / span var(--bento-featured-share);
			grid-row: 1;
		}
		:where(.bento__grid--split) .bento__list {
			grid-column: calc(var(--bento-featured-share) + 1) / -1;
			grid-row: 1;
		}
		:where(.bento--layout-featured-end .bento__grid--split) .bento__featured {
			grid-column: calc(13 - var(--bento-featured-share)) / -1;
		}
		:where(.bento--layout-featured-end .bento__grid--split) .bento__list {
			grid-column: 1 / span calc(12 - var(--bento-featured-share));
		}
	}
</style>
