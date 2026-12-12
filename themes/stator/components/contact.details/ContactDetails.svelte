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
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, so_o?.root, className]}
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
						<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>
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
	.contact__icon {
		display: grid;
		place-items: center;
		align-self: center;
		width: 1.25rem;
		height: 1.25rem;
		color: var(--contact-muted);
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
</style>
