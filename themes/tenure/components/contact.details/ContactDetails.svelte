<script>
	/**
	 * Contact details as a ledger: the heading, a sentence and an optional action in a start rail, and beside them a
	 * definition list hung from a one-pixel ink rule, each way of getting in touch a row with its label above its value
	 * (beside it where the list is wide enough) and a hairline between rows. A telephone number or an email address is
	 * set large in the serif, since on a phone it is the thing a visitor came to tap. Addresses keep their line breaks.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Speak to a planner',
		headingLevel = 'h2',
		lead = 'Call or write to arrange a first conversation. We reply within one working day, and the first meeting is on us.',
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

	/** A telephone number or an email address: the values a visitor taps, set large. */
	const direct = (link) => typeof link?.href === 'string' && /^(tel|mailto):/i.test(link.href);
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || has(actionLabel));
</script>

<section
	class={['contact', 'so-section', `contact--tone-${variant_tone}`, `contact--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id}
	data-appear={so_appear}
	data-appear-stagger={so_stagger}
>
	<div class={['contact__inner', so_o?.container]}>
		{#if hasContent}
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
			<dl class={['contact__list', so_o?.list]}>
				{#each items as item (item.id)}
					<div class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
						<dt class="contact__term">
							{#if has(item.icon)}<span class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></span>{/if}
							<span data-so-text={so_text?.('items.label', item.id)} class="contact__label">{item.label}</span>
						</dt>
						<dd class={['contact__detail', direct(item.link) && 'contact__detail--direct']}>
							<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class="contact__value">{item.value}</SoLink>
						</dd>
					</div>
				{/each}
			</dl>
		{/if}
	</div>
</section>

<style>
	:where(.contact) {
		--contact-rule: var(--so-color-border);
		--contact-edge: var(--so-color-text);
		--contact-mark: var(--so-color-brand);
		--contact-quiet: var(--so-color-muted);
	}
	.contact {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.contact--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	/* The light sheet: the plaque's two colours exchanged, so a page in a dark look has a bright leaf to read from. The
	   section's own colours are set again here, and everything drawn in it follows. */
	:where(.contact--tone-sheet) {
		--so-color-background: var(--so-color-on-inverse);
		--so-color-surface: var(--so-color-on-inverse);
		--so-color-surface-alt: color-mix(in srgb, var(--so-color-inverse) 8%, var(--so-color-on-inverse));
		--so-color-text: var(--so-color-inverse);
		--so-color-muted: color-mix(in srgb, var(--so-color-inverse) 80%, var(--so-color-on-inverse));
		--so-color-brand: var(--so-color-inverse);
		--so-color-brand-strong: color-mix(in srgb, var(--so-color-inverse) 86%, var(--so-color-on-inverse));
		--so-color-on-brand: var(--so-color-on-inverse);
		--so-color-border: color-mix(in srgb, var(--so-color-inverse) 26%, var(--so-color-on-inverse));
		--so-color-focus: var(--so-color-inverse);
		--so-color-error: var(--so-color-inverse);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.contact--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.contact--tone-inverse) {
		--contact-rule: color-mix(in srgb, currentColor 22%, transparent);
		--contact-edge: currentColor;
		--contact-mark: var(--so-color-accent);
		--contact-quiet: color-mix(in srgb, currentColor 80%, transparent);
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.contact__inner {
		--contact-split: 5;
		display: grid;
		gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.contact__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	.contact__content:where(:not(:has(> *))) {
		display: none;
	}
	.contact__intro {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
	}
	.contact__eyebrow {
		margin-block-end: var(--so-space-xs);
		color: var(--contact-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	.contact__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.contact__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}

	.contact__lead:where(:first-child) {
		margin-block-start: 0;
	}

	/* The ledger: an ink rule above, a hairline between rows, label over value until the list is wide. */
	.contact__list {
		container-type: inline-size;
		display: grid;
		min-width: 0;
		margin: 0;
		border-block-start: 1px solid var(--contact-edge);
	}
	.contact__method {
		display: grid;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
	}
	:where(.contact__method + *).contact__method {
		border-block-start: 1px solid var(--contact-rule);
	}
	.contact__term {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--contact-quiet);
	}
	.contact__icon {
		display: inline-flex;
		margin-inline-end: var(--so-space-xs);
		vertical-align: -0.2em;
		color: var(--contact-mark);
		font-size: var(--so-text-body-size);
	}
	.contact__detail {
		min-width: 0;
		margin: 0;
		white-space: pre-line;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.contact__detail--direct {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	/* A fingertip-sized target around a value of one line, without moving the row. */
	:where(.contact__detail) :global(a.contact__value) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		margin-block: calc((1lh - 2.75rem) / 2);
		color: var(--so-surface-ink, var(--so-color-brand));
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 70%, transparent);
	}
	:where(.contact__detail--direct) :global(.contact__value) {
		direction: ltr;
		unicode-bidi: isolate;
	}
	@media (hover: hover) {
		:where(.contact__detail) :global(a.contact__value:where(:hover)) {
			text-decoration-color: currentColor;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		:where(.contact__detail) :global(a.contact__value) {
			transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
		}
	}

	@container (min-width: 30rem) {
		.contact__method {
			grid-template-columns: minmax(8rem, 1fr) minmax(0, 2.4fr);
			align-items: baseline;
			column-gap: var(--so-space-xl);
		}
	}

	/* Desktop: the introduction in a start rail, the ledger beside it. */
	@media (min-width: 1024px) {
		.contact__inner {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--contact-split) / 12) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.contact__inner:where(:not(:has(.contact__content > *)), :not(:has(.contact__list))) {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* Columns: the introduction over the ways to get in touch, each in a column of its own under the ink rule. */
	@media (min-width: 1024px) {
		.contact__inner:where(.contact--layout-columns .contact__inner) {
			grid-template-columns: minmax(0, 1fr);
		}
		.contact__list:where(.contact--layout-columns .contact__list) {
			grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.contact__method:where(.contact--layout-columns .contact__method) {
			grid-template-columns: minmax(0, 1fr);
			align-content: start;
			border-block-start: 0;
		}
		.contact__detail--direct:where(.contact--layout-columns .contact__detail--direct) {
			font-size: calc(var(--so-text-h3-size) * 0.86);
		}
	}
</style>
