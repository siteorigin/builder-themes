<script>
	/**
	 * Contact details: the strong move is one ruled definition list (label left, value right, a hairline between rows)
	 * hung from a single ink rule in the wide column, beside the heading rail. Every value that has somewhere to go is an
	 * underlined, tappable link; an address or opening hours are plain words. An optional note sits under the list.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Contact',
		heading = 'How to reach us',
		headingLevel = 'h2',
		lead = 'Write or call. Tell us a little about your business and what you want help with.',
		items,
		note = '',
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasRail = $derived(hasIntro || has(actionLabel));
</script>

<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', !hasRail && 'contact__inner--bare', so_o?.container]}>
		{#if hasRail}
			<div class={['contact__content', so_o?.content]}>
				{#if hasIntro}
					<div class={['contact__intro', so_o?.intro]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="contact__eyebrow">{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
					</div>
				{/if}
				{#if has(actionLabel)}
					<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
				{/if}
			</div>
		{/if}
		{#if has(items) || has(note)}
			<div class={['contact__body', so_o?.body]}>
				{#if has(items)}
					<dl class={['contact__list', so_o?.list]}>
						{#each items as item (item.id)}
							<div class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
								<dt class="contact__term">
									{#if has(item.icon)}<span class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]} aria-hidden="true"><SoIcon name={item.icon} /></span>{/if}
									<span data-so-text={so_text?.('items.label', item.id)} class="contact__label">{item.label}</span>
								</dt>
								<dd class="contact__definition">
									<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="link" class="contact__value">{item.value}</SoLink>
								</dd>
							</div>
						{/each}
					</dl>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['contact__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/* Each tone paints its ground from the core tokens, at no specificity. */
	:where(.contact--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.contact--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.contact--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.contact {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		/* With a minimum height taller than the content, the content sits in the middle. */
		align-content: center;
	}
	.contact__inner {
		--contact-split: 4;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The rail: the intro and its action, flush to the start edge. */
	.contact__content {
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
	}
	.contact__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 34rem;
	}
	/* A small gold square before the label: a mark, never the label's colour. */
	.contact__eyebrow {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.contact__eyebrow::before {
		content: '';
		flex: none;
		width: var(--so-space-xs);
		height: var(--so-space-xs);
		/* Level with the first line, however many lines the eyebrow takes. */
		margin-block: calc((1lh - var(--so-space-xs)) / 2);
		background: var(--so-color-accent);
	}
	:where(.contact--tone-inverse) .contact__eyebrow {
		/* On a dark ground the words take the ground's own ink; gold stays the square's alone. */
		color: inherit;
	}
	.contact__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.contact__lead {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* The list hangs from one ink rule; each row below it is a hairline. */
	.contact__body {
		min-width: 0;
	}
	.contact__list {
		margin: 0;
		border-block-start: 1px solid currentColor;
		font-variant-numeric: tabular-nums;
	}
	.contact__method {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.contact__term {
		margin: 0;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__term {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}
	.contact__icon {
		display: inline-block;
		margin-inline-end: var(--so-space-xs);
		vertical-align: -0.2em;
		color: inherit;
	}
	.contact__definition {
		min-width: 0;
		margin: 0;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: pretty;
	}
	/* A link is as tall as a fingertip on touch screens, its box reaching into the row's padding. */
	@media (pointer: coarse), (max-width: 1023.98px) {
		:where(.contact__definition) :global(a.contact__value) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
			margin-block: calc(var(--so-space-xs) * -1);
		}
	}
	.contact__note {
		max-width: 34rem;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 80%, var(--so-color-inverse));
	}

	/* From a small tablet, label and value share a row. */
	@media (min-width: 640px) {
		.contact__method {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			column-gap: var(--so-space-lg);
			align-items: baseline;
		}
	}
	/* From desktop the rail starts at four of twelve columns, with the list beside it. */
	@media (min-width: 1024px) {
		.contact__inner {
			grid-template-columns: calc((100% - var(--so-space-2xl)) * var(--contact-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
		/* A list with no rail keeps a reading measure rather than spanning the page. */
		.contact__inner:where(.contact__inner--bare) {
			grid-template-columns: minmax(0, var(--so-container-reading));
		}
	}
</style>
