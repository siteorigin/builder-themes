<script>
	/**
	 * Story: one told by the people who did the work. Its opening is two leaves side by side: a narrow one in the
	 * opening's action colour with who is telling it, when, and the way to what it is about, and a wide one with the title as large as
	 * it goes. The picture crosses both. Under it every heading in the text stands in the margin, large, with its
	 * paragraphs beside it, so the story can be followed down the margin alone.
	 *
	 * The text is the entry's own. Text with no headings runs in the wide column with the margin left clear. On a phone the
	 * title leaf is first and each heading stands over its text.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		backLabel = '',
		backLink = null,
		byLabel = 'Told by',
		author = '',
		date = '',
		heading = 'How the repair workshop decides what to fix',
		headingLevel = 'h2',
		lead = '',
		image = null,
		caption = '',
		body = [],
		aboutLabel = '',
		aboutLink = null,
		variant_tone = 'opening',
		variant_layout = 'margin',
		so_text,
		so_editing,
		so_eager = false,
		so_px = undefined,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasBack = $derived(has(backLabel) && has(backLink));
	const hasTitle = $derived(hasBack || has(heading) || has(lead));
	const hasAbout = $derived(has(aboutLabel));
	const hasTeller = $derived(has(author) || has(date) || hasAbout);
	const pictured = $derived(!!image?.src);
	const shown = $derived(hasTitle || hasTeller || has(body) || pictured || !!so_editing);
</script>

{#if shown}
<section
	class={['story', 'so-section', `story--tone-${variant_tone}`, `story--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if hasTitle || hasTeller || so_editing}
		<header class={['story__opening', pictured && 'story__opening--pictured']}>
			<div class={['story__leaves', hasTeller && hasTitle && 'story__leaves--two', so_o?.container]}>
				{#if hasTitle || so_editing}
					<div class={['story__title', so_o?.titleLeaf]}>
						{#if hasBack}<SoLink data-so-text={so_text?.('backLabel')} link={backLink} appearance="plain" class={['story__back', so_o?.back]}>{backLabel}</SoLink>{/if}
						{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['story__heading', String(heading).length > 46 && 'story__heading--long', so_o?.heading]}>{heading}</svelte:element>{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['story__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if hasTeller}
					<div class={['story__teller', so_o?.teller]}>
						{#if has(author)}
							<p class="story__by">
								{#if has(byLabel)}<span data-so-text={so_text?.('byLabel')} class="story__by-label">{byLabel}</span>{' '}{/if}
								<span data-so-text={so_text?.('author')} class={['story__author', so_o?.author]}>{author}</span>
							</p>
						{/if}
						{#if has(date) || hasAbout}
							<div class="story__foot">
								{#if has(date)}<p data-so-text={so_text?.('date')} class={['story__date', so_o?.date]}>{date}</p>{/if}
								{#if hasAbout}{#if has(aboutLink)}<SoLink data-so-text={so_text?.('aboutLabel')} link={aboutLink} appearance="plain" class={['story__about', so_o?.about]}>{aboutLabel}</SoLink>{:else}<p data-so-text={so_text?.('aboutLabel')} class={['story__about', so_o?.about]}>{aboutLabel}</p>{/if}{/if}
							</div>
						{/if}
					</div>
				{/if}
			</div>
		</header>
	{/if}
	{#if pictured}
		<figure class="story__picture">
			<div class={['story__figure', so_o?.figure]}>
				<SoImage {image} eager={so_eager} sizes="(min-width: 1240px) 1190px, 100vw" frame={so_px?.media} class={['story__media', so_o?.media]} />
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['story__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	{/if}
	{#if has(body)}
		<div class="story__pages"><SoRichText data-so-text={so_text?.('body')} value={body} class={['story__body', so_o?.body]} /></div>
	{/if}
</section>
{/if}

<style>
	.story {
		align-content: center;
		overflow-wrap: anywhere;
		--story-photo-overlap: 100;
		--story-margin-share: 4;
		--story-foot: calc(clamp(5rem, 14vw, 13rem) * var(--story-photo-overlap) / 100);
		padding-block-end: var(--so-space-section);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.story__opening {
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.story--tone-page, .story--tone-muted) .story__opening {
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.story:where(.story--tone-muted),
	:where(.story--tone-muted) .story__opening {
		background: var(--so-color-surface-alt);
	}
	.story__opening:where(.story__opening--pictured) {
		padding-block-end: var(--story-foot);
	}
	.story__leaves {
		--story-teller-share: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.story__leaves:where(.story__opening--pictured *) {
		padding-block-end: var(--so-space-lg);
	}
	.story__title {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		padding-block: var(--so-space-md) var(--so-space-lg);
		min-width: 0;
	}
	:where(.story__title) :global(.story__back) {
		display: inline-block;
		align-content: center;
		align-self: start;
		margin-block-end: auto;
		min-width: min(100%, 44px);
		max-width: 100%;
		min-height: 44px;
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-eyebrow-weight);
		color: var(--so-color-board-link, var(--so-color-brand));
	}
	/* A box of its own, so the hover underline stays on the words. */
	:where(.story__title) :global(.story__back)::before {
		display: inline-block;
		margin-inline-end: var(--so-space-xs);
		content: '←';
		content: '←' / '';
	}
	:where(.story__title) :global(.story__back:where(:dir(rtl)))::before {
		content: '→';
		content: '→' / '';
	}
	.story__heading {
		font-family: var(--so-text-display-family);
		font-size: calc(1.1 * var(--so-text-display-size));
		line-height: 1.02;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.story__lead {
		max-width: min(100%, 30em);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	/* Who is telling it: the narrow leaf, in the colour of the opening's action, hung from the top of the page. */
	.story__teller {
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--so-space-md);
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-board, var(--so-radius-lg));
		background: var(--so-color-board-action, var(--so-color-brand));
		color: var(--so-color-on-board-action, var(--so-color-on-brand));
	}
	:where(.story--tone-page, .story--tone-muted) .story__teller {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	:where(.story--tone-page, .story--tone-muted) :global(.story__back) {
		color: var(--so-color-brand);
	}
	.story__by-label,
	.story__author {
		display: block;
	}
	.story__by-label,
	.story__date {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	.story__author {
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-h2-family);
		/* A name stays whole in a narrow card, so it is held to the card's width */
		font-size: min(var(--so-text-h2-size), 20cqi);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.story__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-xs) var(--so-space-md);
	}
	:where(.story__foot) :global(.story__about) {
		display: inline-flex;
		align-items: center;
		min-width: min(100%, 44px);
		max-width: 100%;
		min-height: 44px;
		font-weight: var(--so-text-eyebrow-weight);
	}
	:where(.story__foot) :global(a.story__about) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	:where(.story__title) :global(.story__back:where(:focus-visible)),
	:where(.story__foot) :global(.story__about:where(:focus-visible)) {
		outline-color: currentColor;
	}

	.story__picture {
		position: relative;
		width: calc(100% - 2 * var(--so-container-gutter));
		max-width: var(--so-container-content);
		margin: calc(-1 * var(--story-foot)) auto 0;
	}
	.story__picture:where(:first-child) {
		margin-block-start: var(--so-space-xl);
	}
	.story__figure {
		display: grid;
		grid-template: minmax(0, 1fr) / minmax(0, 1fr);
		aspect-ratio: 3 / 2;
		margin-inline: auto;
		overflow: hidden;
		border-radius: var(--so-radius-board, var(--so-radius-lg));
	}
	:where(.story__figure) :global(.story__media) {
		contain: size;
		min-width: 0;
		min-height: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.story__caption {
		max-width: var(--so-container-reading);
		margin-block-start: var(--so-space-xs);
		margin-inline: auto;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	/* The pages: a margin for the headings and a column for the writing. */
	.story__pages {
		padding-block-start: var(--so-space-xl);
		padding-inline: var(--so-container-gutter);
	}
	:where(.story__pages) :global(.story__body) {
		max-width: var(--so-container-content);
		margin-inline: auto;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.story__pages) :global(.story__body > :is(h2, h3, h4)) {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		color: var(--so-color-brand);
		text-wrap: balance;
	}

	@media (min-width: 768px) {
		.story__leaves:where(.story__opening--pictured *) {
			padding-block-end: 0;
		}
		.story__leaves:where(.story__leaves--two) {
			/* The thousandth keeps a third of the row from rounding down under its pixel. */
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--story-teller-share) / 12 + 0.001px) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		.story__title {
			justify-content: flex-end;
			min-height: clamp(20rem, 32vw, 27rem);
			padding-block: var(--so-space-lg) var(--so-space-xl);
		}
		.story__title:where(.story__leaves--two *) {
			grid-column: 2;
		}
		.story__teller {
			grid-area: 1 / 1;
			margin-block-end: var(--so-space-xl);
			border-start-start-radius: 0;
			border-start-end-radius: 0;
		}
		.story__foot {
			flex-direction: column;
			align-items: start;
		}
		.story__figure {
			aspect-ratio: 5 / 2;
		}
		:where(.story--layout-margin) .story__caption {
			margin-inline-start: calc((100% - var(--so-space-2xl)) * var(--story-margin-share) / 12 + var(--so-space-2xl));
		}
		.story__pages {
			padding-block-start: var(--so-space-2xl);
		}
		:where(.story--layout-margin .story__pages) :global(.story__body) {
			display: grid;
			/* The thousandth keeps a third of the row from rounding down under its pixel. */
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--story-margin-share) / 12 + 0.001px) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		:where(.story--layout-margin .story__pages) :global(.story__body > *) {
			grid-column: 2;
			max-width: var(--so-container-reading);
		}
		/* A heading starts a row of its own in the margin, level with the first line it heads. */
		:where(.story--layout-margin .story__pages) :global(.story__body > :is(h2, h3, h4)) {
			grid-column: 1;
			margin-block-start: var(--so-space-2xl);
			line-height: 1.05;
		}
		:where(.story--layout-margin .story__pages) :global(.story__body > :is(h2, h3, h4) + *) {
			margin-block-start: var(--so-space-2xl);
		}
		:where(.story--layout-margin .story__pages) :global(.story__body > :is(h2, h3, h4):where(:first-child)),
		:where(.story--layout-margin .story__pages) :global(.story__body > :is(h2, h3, h4):where(:first-child) + *) {
			margin-block-start: 0;
		}
		:where(.story--layout-reading .story__pages) :global(.story__body) {
			max-width: var(--so-container-reading);
		}
	}
	@media (min-width: 1024px) {
		.story__heading {
			font-size: calc(1.3 * var(--so-text-display-size));
		}
		.story__heading:where(.story__heading--long) {
			font-size: calc(1.05 * var(--so-text-display-size));
		}
	}
</style>
