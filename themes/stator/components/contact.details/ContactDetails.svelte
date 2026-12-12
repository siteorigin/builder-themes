<script>
	/**
	 * Contact details: an eyebrow, a heading, supporting copy and an optional action in a rail at the start, then the
	 * ways to get in touch as ruled rows, each with its icon, a mono label and its value, the value a link where it
	 * has one (an email address, a phone number, a map).
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Ways to reach us',
		headingLevel = 'h2',
		lead = 'Pick the address that matches your question and the right person reads it.',
		items,
		actionLabel = '',
		actionLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead) || has(actionLabel)}
			<div class={['contact__content', so_o?.content]}>
				{#if has(eyebrow) || has(heading) || has(lead)}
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
		{#if has(items)}
			<ul class={['contact__list', so_o?.list]}>
				{#each items as item (item.id)}
					<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
						<div class="contact__icon-cell">
							<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>
						</div>
						<span data-so-text={so_text?.('items.label', item.id)} class="contact__label">{item.label}</span>
						<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class="contact__value">{item.value}</SoLink>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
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
		align-content: center;
		padding-block: var(--so-space-section);
	}
	.contact__inner {
		--contact-split: 4;
		display: grid;
		gap: var(--so-space-2xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.contact__intro {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-sm);
	}
	.contact__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__eyebrow {
		color: var(--so-color-accent);
	}
	.contact__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.contact__lead {
		max-width: 30em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	/*
	 * A ledger of ways to reach the team: the copy and the one action in a rail at the start, the methods as ruled
	 * rows on the right, each a small icon and a mono label beside the value, which is the link.
	 */
	:where(.contact) {
		--contact-muted: var(--so-color-muted);
		--contact-rule: color-mix(in srgb, currentColor 16%, transparent);
	}
	:where(.contact--tone-inverse) {
		--contact-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
	}
	.contact__content {
		display: grid;
		align-content: start;
		justify-items: start;
		gap: var(--so-space-lg);
	}
	.contact__list {
		display: grid;
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.contact__method {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-sm);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--contact-rule);
	}
	.contact__icon-cell {
		align-self: center;
	}
	.contact__icon {
		display: grid;
		place-items: center;
		container-type: inline-size;
		width: 1.25rem;
		min-height: 0;
		aspect-ratio: 1;
		color: var(--contact-muted);
	}
	:where(.contact__icon) > :global(.so-icon) {
		inline-size: calc(1.25em + 100cqi - 1.25rem);
		block-size: calc(1.25em + 100cqi - 1.25rem);
	}
	.contact__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--contact-muted);
	}
	:where(.contact__method) :global(.contact__value) {
		grid-column: 2;
		min-width: 0;
		font-family: var(--so-text-h3-family);
		font-size: max(var(--so-text-h3-size) * 1.15, var(--so-text-h2-size) * 0.5);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		color: inherit;
	}
	/* A linked value is a 44px target: it pads out and the row's own padding takes it back. */
	:where(.contact__method) :global(a.contact__value) {
		padding-block: var(--so-space-sm);
		margin-block: calc(var(--so-space-sm) * -1);
	}
	/* Only a value that goes somewhere answers the pointer. */
	@media (hover: hover) {
		:where(.contact__method) :global(a.contact__value):where(:hover) {
			color: var(--so-surface-ink, var(--so-color-brand));
		}
	}
	@media (min-width: 768px) {
		.contact__method {
			grid-template-columns: auto 9rem minmax(0, 1fr);
			column-gap: var(--so-space-md);
			padding-block: var(--so-space-lg);
		}
		:where(.contact__method) :global(.contact__value) {
			grid-column: 3;
			grid-row: 1;
		}
	}
	@media (min-width: 1024px) {
		.contact__inner {
			--contact-columns: max(2, var(--so-grid-columns));
			--contact-rail: round(max(1, min(var(--contact-columns) - 1, var(--contact-columns) * var(--contact-split) / 12)), 1);
			grid-template-columns: repeat(var(--contact-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.contact__content {
			grid-column: 1 / span var(--contact-rail);
		}
		.contact__list {
			grid-column: calc(var(--contact-rail) + 1) / -1;
		}
		.contact__content:where(:only-child) {
			grid-column: 1 / -1;
		}
		.contact__list:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
	/* A small phone: an address takes the row's whole width, under its label, so it keeps to one line. */
	@media (max-width: 479.98px) {
		:where(.contact__method) :global(.contact__value) {
			grid-column: 1 / -1;
			font-size: var(--so-text-body-size);
		}
	}

	/* Product stage: the section opens a page on the theme's stage colour. */
	:where(.contact--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 90% 120%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
		--contact-muted: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	.contact__eyebrow:where(.contact--tone-stage *), .contact__lead:where(.contact--tone-stage *) {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}
	/* Opening a page, the heading is the page's title, at the size every other page's title takes. */
	.contact__heading:where(h1) {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
	}
	/* Directory: the words across the top, then every address as large as its line allows, one to a row. */
	.contact__inner:where(.contact--layout-directory *) {
		grid-template-columns: minmax(0, 1fr);
	}
	.contact__content:where(.contact--layout-directory *),
	.contact__list:where(.contact--layout-directory *) {
		grid-column: 1 / -1;
	}
	.contact__list:where(.contact--layout-directory *) {
		container-type: inline-size;
	}
	.contact__method:where(.contact--layout-directory *) {
		grid-template-columns: auto minmax(0, 1fr);
		row-gap: var(--so-space-sm);
		padding-block: var(--so-space-xl);
	}
	:where(.contact--layout-directory .contact__method) :global(.contact__value) {
		justify-self: start;
		grid-column: 1 / -1;
		grid-row: 2;
		font-family: var(--so-text-h1-family);
		font-size: clamp(var(--so-text-body-size), 5.2cqi, var(--so-text-display-size));
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		overflow-wrap: anywhere;
	}
	@media (min-width: 1024px) {
		.contact__intro:where(.contact--layout-directory *) {
			max-width: var(--so-container-reading);
		}
	}
	/* Every linked address is a finger tall. */
	:where(.contact__method) :global(a.contact__value) {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}
</style>
