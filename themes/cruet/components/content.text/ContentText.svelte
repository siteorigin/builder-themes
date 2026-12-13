<script>
	/**
	 * Text section, Cruet's way: a printed column. The head (eyebrow and heading) sits in a rail, the
	 * text beside it in a reading column on a dotted rule, its first paragraph set as a standfirst. The stacked layout
	 * puts the head above a single column. The `statement` layout says one thing as large as the page allows, with the
	 * rest under it. Any can use the colour of a service strip. The move: the ruled rail and the standfirst.
	 */
	import { has } from '../runtime/util.js';
	import SoRichText from '../runtime/RichText.svelte';

	let {
		eyebrow = 'Our kitchen',
		heading = 'A small kitchen with one long table',
		headingLevel = 'h2',
		byline = '',
		body = [],
		standfirst = true,
		so_editing = false,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const hasIntro = $derived(has(eyebrow) || has(heading) || has(byline));
</script>

<section
	class={['text', 'so-section', `text--tone-${variant_tone}`, `text--layout-${variant_layout}`, so_o?.root, className]}
	hidden={!so_editing && !hasIntro && !has(body)}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['text__inner', 'so-container', so_o?.container]}>
		{#if hasIntro}
			<div class={['text__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['text__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['text__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(byline)}<p data-so-text={so_text?.('byline')} class={['text__byline', so_o?.byline]}>{byline}</p>{/if}
			</div>
		{/if}
		{#if has(body)}
			<div data-opening={standfirst ? 'lead' : 'body'} class={['text__content', so_o?.content]}>
				<SoRichText data-so-text={so_text?.('body')} value={body} class={['text__body', so_o?.body]} />
			</div>
		{/if}
	</div>
</section>

<style>
	.text:where(.text--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.text:where(.text--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.text:where(.text--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.text {
		align-content: center;
		padding-block: var(--so-space-section);
	}

	/* The head: eyebrow and heading, unruled (the masthead rule is kept for a page's key heads). */
	.text__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.text__eyebrow {
		margin: 0;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.text__heading {
		margin: 0;
		max-inline-size: 22em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
	}

	.text__byline {
		margin: 0;
		max-inline-size: 38em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}

	/* Use the site's reading measure even when there's no heading, as on an imported page. */
	.text__inner {
		--text-split: 4;
		--text-measure: 100;
		--text-width: calc(var(--so-container-reading) * var(--text-measure) / 100);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
	}
	.text__content {
		min-inline-size: 0;
	}
	@media (min-width: 768px) {
		:where(.text--layout-default) .text__inner:where(:has(> :nth-child(2))) {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--text-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
		}
		:where(.text--layout-default .text__intro) + .text__content {
			padding-inline-start: var(--so-space-xl);
			border-inline-start: 1px dotted color-mix(in srgb, currentColor 40%, transparent);
		}
	}
	:where(.text--layout-stacked, .text--layout-column) .text__intro {
		max-inline-size: var(--text-width);
	}
	:where(.text--layout-column) .text__intro,
	:where(.text--layout-column) .text__content {
		inline-size: 100%;
		max-inline-size: var(--text-width);
		margin-inline: auto;
	}

	/* The reading column is rendered by the rich text runtime. Style only a direct opening paragraph as a lead. */
	:where(.text__content) > :global(.text__body) {
		max-inline-size: var(--text-width);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
	}
	:where(.text__content[data-opening='lead']) > :global(.text__body > :where(p:first-child)) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.text__content) :global(:is(h3, h4):where(:not(:first-child))) {
		margin-block-start: var(--so-space-xl);
	}
	:where(.text__content) :global(.so-rich--check),
	:where(.text__content) :global(.so-rich--bullet),
	:where(.text__content) :global(.so-rich--number) {
		gap: var(--so-space-xs);
	}
	:where(.text--tone-inverse .text__content) :global(blockquote) {
		border-color: var(--so-color-accent);
	}

	.text:where(.text--tone-service) {
		background-color: var(--so-color-service, var(--so-color-brand));
		color: var(--so-color-on-service, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-on-service, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-service, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 62%, transparent);
	}
	:where(.text--layout-statement) .text__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}
	:where(.text--layout-statement) .text__eyebrow {
		color: inherit;
	}
	:where(.text--layout-statement) .text__heading {
		max-inline-size: 13em;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:where(.text--layout-statement) .text__content {
		max-inline-size: calc(var(--text-width) * 0.92);
		padding: 0;
		border: 0;
	}
	:where(.text--layout-statement .text__content) > :global(.text__body) {
		font-family: var(--so-text-lead-family);
		font-weight: var(--so-text-lead-weight);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
</style>
