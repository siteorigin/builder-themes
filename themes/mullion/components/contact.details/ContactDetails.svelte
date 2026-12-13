<script>
	/**
	 * Contact details as a ruled list of ways to get in touch: the heading, a line and one action in a rail at the start
	 * once the section is wide enough, beside rows on hairlines, each with a small icon, a label and its value, which is
	 * the link where the method has one. No cards, no boxes around the icons. It lays itself out by its own width, so in
	 * a narrow column of a split (beside an enquiry form) it stacks: the heading, then each label over its value.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoRichText from '../runtime/RichText.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Start a conversation',
		headingLevel = 'h2',
		lead = 'Email is best. I reply within two working days, and I am happy to talk a project through before you commit to anything.',
		items = [],
		showIcons = true,
		directions = [],
		actionLabel = 'Email the studio',
		actionLink = { href: 'mailto:hello@example.com' },
		variant_layout = 'default',
		variant_tone = 'default',
		so_editing,
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasMethod = $derived(items.some((item) => has(item.label) || has(item.value)));
	const visible = $derived(hasIntro || (has(actionLabel) && has(actionLink)) || hasMethod || has(directions));
	// A value that is one email address, in the parts a narrow card may break it between: its name with the "@", then
	// each part of its domain from its dot on. Null for any other value.
	function emailParts(value) {
		const address = typeof value === 'string' ? value.trim() : '';
		if (!/^[^\s@]+@[^\s@]+\.[^\s@.]+$/.test(address)) return null;
		const at = address.indexOf('@') + 1;
		return [address.slice(0, at), ...address.slice(at).split(/(?=\.)/)];
	}
</script>

<!-- Prefer breaks after the “@” and before dots, and keep telephone prefixes with their numbers in either direction.
     Explicit breaks add nothing to the text a visitor copies. -->
{#snippet value(copy)}{@const parts = emailParts(copy)}{#if parts}<bdi dir="ltr">{#each parts as part, i (i)}{#if i}<wbr />{/if}{part}{/each}</bdi>{:else if /^\s*\+?[\d\s().–-]+$/.test(copy)}<bdi dir="ltr">{copy}</bdi>{:else}{copy}{/if}{/snippet}

<section hidden={!visible && !so_editing} class={['contact', 'so-section', `contact--layout-${variant_layout}`, `contact--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['contact__measure', so_o?.measure]}>
		<div class={['contact__inner', so_o?.container]}>
			{#if hasIntro || has(actionLabel)}
				<div class={['contact__content', so_o?.content]}>
					{#if hasIntro}
						<div class={['contact__intro', so_o?.intro]}>
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['contact__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element data-so-text={so_text?.('heading')} this={headingLevel} class={['contact__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['contact__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					{/if}
					{#if has(actionLabel)}
						<SoLink data-so-text={so_text?.('actionLabel')} link={actionLink} appearance="primary" class={['contact__action', so_o?.action]}>{actionLabel}</SoLink>
					{/if}
				</div>
			{/if}
			{#if hasMethod || has(directions)}
				<div class={['contact__details', so_o?.details]}>
					{#if hasMethod}
						<ul class={['contact__list', so_o?.list]}>
							{#each items as item (item.id)}
								{#if has(item.label) || has(item.value)}
									<li class={['contact__method', so_o?.method, so_oi?.[item.id]?.method]}>
										{#if showIcons && has(item.icon)}
											<div class={['contact__icon', so_o?.icon, so_oi?.[item.id]?.icon]}><SoIcon name={item.icon} /></div>
										{/if}
										<div class={['contact__text', so_o?.methodText, so_oi?.[item.id]?.methodText]}>
											{#if has(item.label)}
												<span data-so-text={so_text?.('items.label', item.id)} class={['contact__label', so_o?.label, so_oi?.[item.id]?.label]}>{item.label}</span>
											{/if}
											{#if has(item.value)}
												<SoLink data-so-text={so_text?.('items.value', item.id)} link={item.link} appearance="plain" class={['contact__value', so_o?.value, so_oi?.[item.id]?.value]}>{@render value(item.value)}</SoLink>
											{/if}
										</div>
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
					{#if has(directions)}
						<SoRichText data-so-text={so_text?.('directions')} value={directions} class={['contact__directions', so_o?.directions]} />
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>

<style>
	.contact {
		/* The hairline and the muted ink, retoned for a dark ground below. */
		--contact-rule: var(--so-color-border);
		--contact-muted: var(--so-color-muted);
		/* In a column of Mullion's split the split owns the band, and sets --nested-band to 0 so this section adds none. */
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.contact:where(.contact--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.contact:where(.contact--tone-inverse) {
		--contact-rule: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--contact-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* Stacked, the heading sits close over its rows (a column of a split, a phone); the rail beside them is wider. */
	.contact__measure {
		container: contact / inline-size;
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.contact__inner {
		--contact-split: 5;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
	}

	/* The heading, its line and the one action: a rail at the start from desktop up. */
	.contact__content {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.contact__content:where(:not(:has(.contact__intro, :global(.contact__action)))) {
		display: none;
	}
	.contact__intro {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.contact__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--contact-muted);
	}
	/* Stacked (a column of a split, a phone) the heading is a step quieter, a label for the rows under it; beside them
	   in the rail it is a section heading. */
	.contact__heading {
		text-wrap: balance;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	.contact__lead {
		max-width: 26em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--contact-muted);
	}

	.contact__details {
		display: flex;
		flex-direction: column;
		min-width: 0;
		row-gap: var(--so-space-lg);
	}
	:where(.contact__details) :global(.contact__directions) {
		max-width: 40em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
	}
	/* One hairline above every way in, and one under the last. */
	/* The Method label width: how many twelfths of a row's words the label takes beside its value. */
	.contact__list {
		--contact-label-split: 4;
		container: methods / inline-size;
		display: block;
		min-width: 0;
		border-block-end: 1px solid var(--contact-rule);
	}
	.contact__method {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: start;
		column-gap: var(--so-space-md);
		/* One row of its own: this is the space between the label and its value, which the words inherit. */
		row-gap: var(--so-space-2xs);
		padding-block: var(--so-space-md);
		border-block-start: 1px solid var(--contact-rule);
	}
	.contact__method:where(:not(:has(.contact__icon))) {
		grid-template-columns: minmax(0, 1fr);
	}
	/* A small icon, muted, one line of text tall so it sits level with it; no box around it. */
	.contact__icon {
		display: flex;
		align-items: center;
		height: 1lh;
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		color: var(--contact-muted);
	}
	.contact__text {
		display: flex;
		flex-direction: column;
		row-gap: inherit;
		min-width: 0;
	}
	.contact__label {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-small-tracking);
		opacity: 0.78;
	}
	/* The value is the link where the method has one: padded so its target is a fingertip tall, and underlined at rest
	   with a fine line, so an address reads as something to press. A value with nowhere to go (a place) keeps to its
	   text when stacked, so the rows stay close. */
	:where(.contact__text) :global(.contact__value) {
		min-width: 0;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
	}
	:where(.contact__text) :global(.contact__value:where(a)) {
		min-height: 44px;
		padding-block: max(0px, calc((max(44px, 2.75rem) - 1lh) / 2));
		text-decoration: underline;
		text-decoration-thickness: max(1px, 0.0625em);
		text-decoration-color: color-mix(in srgb, currentColor 40%, transparent);
		text-underline-offset: 0.25em;
	}
	@media (hover: hover) {
		:where(.contact__text) :global(.contact__value:where(a:hover)) {
			text-decoration-color: currentColor;
		}
	}

	@container methods (min-width: 30rem) {
		/* Side by side, every value takes a target's height, so the rows keep one rhythm. */
		:where(.contact__text) :global(.contact__value) {
			padding-block: max(0px, calc((max(44px, 2.75rem) - 1lh) / 2));
		}
		/* Label and value share a baseline, so the icon drops to the value's line. */
		:where(.contact--layout-default) .contact__icon {
			margin-block-start: max(0px, calc((max(44px, 2.75rem) - 1lh) / 2));
		}
		:where(.contact--layout-default) .contact__text:where(:has(.contact__label):has(:global(.contact__value))) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--contact-label-split) / 12) minmax(0, 1fr);
			align-items: baseline;
			column-gap: var(--so-grid-gutter);
		}
	}

	/* Wide enough, the rail takes four of twelve columns and the rows the later seven. */
	@container contact (min-width: 56rem) {
		.contact__heading {
			font-family: var(--so-text-h2-family);
			font-size: var(--so-text-h2-size);
			line-height: var(--so-text-h2-line-height);
			font-weight: var(--so-text-h2-weight);
			letter-spacing: var(--so-text-h2-tracking);
			text-transform: var(--so-text-h2-transform, none);
		}
		:where(.contact--layout-default) .contact__inner {
			display: grid;
			--contact-columns: max(2, var(--so-grid-columns));
			--contact-span: round(max(1, min(var(--contact-columns) - 1, var(--contact-columns) * var(--contact-split) / 12)), 1);
			grid-template-columns: repeat(var(--contact-columns), minmax(0, 1fr));
			align-items: start;
			column-gap: var(--so-grid-gutter);
		}
		:where(.contact--layout-default) .contact__content {
			grid-column: 1 / span var(--contact-span);
			/* Keep the last track clear inside the rail while it has at least four. The divider stays on the gutter. */
			--contact-inset: clamp(0, var(--contact-span) - 3, 1);
			padding-inline-end: calc((100% + var(--so-grid-gutter)) * var(--contact-inset) / var(--contact-span));
		}
		:where(.contact--layout-default) .contact__details {
			grid-column: calc(var(--contact-span) + 1) / -1;
		}

		/* Use the full width when only one side has anything to show. */
		:where(.contact__inner:not(:has(.contact__intro, :global(.contact__action)))) .contact__details,
		.contact__content:where(:only-child) {
			grid-column: 1 / -1;
			padding-inline-end: 0;
		}
	}

	/* A short directory below the title. Favour complete rows for sets of three and four. */
	@container contact (min-width: 34rem) {
		:where(.contact--layout-columns) .contact__list:where(:has(> :nth-child(2))) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			border-block-end: 0;
		}
	}
	@container contact (min-width: 54rem) {
		:where(.contact--layout-columns) .contact__list:where(:has(> :last-child:nth-child(3n))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	@container contact (min-width: 68rem) {
		:where(.contact--layout-columns) .contact__list:where(:has(> :last-child:nth-child(4n))) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
</style>
