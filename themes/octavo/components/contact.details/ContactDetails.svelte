<script>
	/**
	 * Contact details, Octavo's way. The move: a dense ruled list with a strong first column. Each way to get in touch
	 * is a row held by hairlines under one strong rule: a small icon and a muted label at the start, the value (a link
	 * where it has one) beside it. On a wide section the heading and its line sit in a rail beside the list; narrower,
	 * the list runs beneath, and on a phone each value sits under its label.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Reach the editors',
		headingLevel = 'h2',
		lead = 'Email is quickest, and every message is read.',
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
	<div class={['contact__inner', (has(eyebrow) || has(heading) || has(lead) || has(actionLabel)) && 'contact__inner--rail', so_o?.container]}>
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
	.contact {
		align-content: center;
		container-type: inline-size;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	.contact:where(.contact--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.contact:where(.contact--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.contact__inner {
		--contact-split: 3;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	/* The rail's words (and its action) under the rail's ink rule, as every headed band's are. */
	.contact__content {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--so-space-lg);
		min-width: 0;
		padding-block-start: var(--so-space-sm);
		border-block-start: 1px solid currentColor;
	}
	.contact__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		max-width: 30em;
	}
	.contact__eyebrow {
		margin: 0 0 calc(var(--so-space-2xs) * -1);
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
		margin: 0;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform);
	}
	.contact__lead {
		margin: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__lead {
		color: var(--so-color-on-inverse);
	}

	/* The list: one strong rule above, a hairline under every row. */
	.contact__list {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		margin: 0;
		padding: 0;
		list-style: none;
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.contact__method {
		display: grid;
		grid-template-columns: 1.25rem minmax(0, 1fr);
		column-gap: var(--so-space-sm);
		row-gap: var(--so-space-2xs);
		align-items: start;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.contact__icon {
		grid-column: 1;
		display: grid;
		place-items: center;
		block-size: calc(var(--so-text-small-size) * var(--so-text-small-line-height));
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__icon {
		color: var(--so-color-on-inverse);
	}
	.contact__label {
		grid-column: 2;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		color: var(--so-color-muted);
	}
	:where(.contact--tone-inverse) .contact__label {
		color: var(--so-color-on-inverse);
	}
	/* The value is SoLink's element (a link where it has a destination, plain text where it has none). */
	:where(.contact__method) :global(.contact__value) {
		grid-column: 2;
		min-width: 0;
		padding-block: var(--so-space-2xs);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
	}
	:where(.contact__method) :global(a.contact__value) {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		color: var(--so-surface-ink, var(--so-color-brand));
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-underline-offset: 0.22em;
	}

	/* From a tablet-wide section up: label and value share a row, the label in a fixed start column. */
	@container (min-width: 34rem) {
		.contact__method {
			grid-template-columns: 1.25rem 9rem minmax(0, 1fr);
			align-items: center;
		}
		.contact__label {
			grid-column: 2;
		}
		:where(.contact__method) :global(.contact__value) {
			grid-column: 3;
		}
		.contact__icon {
			block-size: auto;
		}
	}
	/*
	 * The section grid every headed band shares, from a section 56 rem wide inside its gutters: the site's columns and
	 * gutter, the heading in the rail (a quarter of the columns) and the ways to get in touch from the next column line,
	 * the seam the story lists, text, questions and the form below start on too.
	 */
	@container (min-width: 56rem) {
		.contact__inner:where(.contact__inner--rail) {
			--contact-columns: max(2, var(--so-grid-columns));
			--contact-rail: round(max(1, min(var(--contact-columns) - 1, var(--contact-columns) * var(--contact-split) / 12)), 1);
			display: grid;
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
	}
</style>
