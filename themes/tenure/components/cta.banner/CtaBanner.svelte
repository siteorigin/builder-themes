<script>
	/**
	 * Start with a conversation: a closing band on linen or the brand colour, the whole width of the page, or a deep
	 * plaque standing on the section's foot, with an eyebrow, the heading, a line on what happens next and the actions, and beside them a contact ledger:
	 * an ink rule at its head, each row a small label above a large serif value (the telephone number, the email
	 * address, the hours), hairlines between. A visitor who would rather call sees the number at once.
	 *
	 * The tone paints the band; the panel carries the tone's class too, so its buttons and links take that ground's
	 * colours from the theme. The layout sets the ledger beside the words, or under them;
	 * compact is a lower plaque for a short page; letter is a sheet of the firm's paper, the ledger its letterhead and
	 * the portrait small in the margin, beside the name of whoever signs it.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		eyebrow = 'Start with a conversation',
		heading = 'Tell us where you are, and we will tell you honestly whether we can help',
		headingLevel = 'h2',
		lead = 'The first hour is with a partner, at our office or at your home. You will leave knowing what we would do and exactly how we would be paid.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		contacts,
		portrait = null,
		signName = '',
		signRole = '',
		variant_tone = 'muted',
		variant_layout = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
	const tone = $derived(variant_tone === 'default' ? 'brand' : variant_tone === 'inverse' || variant_tone === 'sheet' ? variant_tone : 'muted');
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	const hasActions = $derived(has(primaryLabel) || has(secondaryLabel));
	const hasSign = $derived(has(signName) || has(signRole));
	const rows = $derived((Array.isArray(contacts) ? contacts : []).filter((row) => has(row?.value)));
</script>

{#snippet face()}
	<figure class={['cta__portrait', so_o?.portrait, variant_layout === 'letter' && so_o?.letterPortrait]}>
		<SoImage image={portrait} sizes="(min-width: 768px) 33vw, 100vw" class="cta__portrait-image" />
	</figure>
{/snippet}

<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', `cta__panel--tone-${tone}`, has(rows) && 'cta__panel--ledger', has(portrait) && 'cta__panel--portrait', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if has(portrait)}
				{#if variant_layout === 'letter'}<div class={['cta__rail', so_o?.letterRail]}>{@render face()}</div>{:else}{@render face()}{/if}
			{/if}
			{#if hasCopy || hasSign || hasActions}
				<div class={['cta__copy', so_o?.content]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class="cta__eyebrow">{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
					{#if hasSign}
						<div class={['cta__sign', so_o?.sign]}>
							{#if has(signName)}<p data-so-text={so_text?.('signName')} class={['cta__sign-name', so_o?.signName]}>{signName}</p>{/if}
							{#if has(signRole)}<p data-so-text={so_text?.('signRole')} class="cta__sign-role">{signRole}</p>{/if}
						</div>
					{/if}
					{#if hasActions}
						<div class={['cta__actions', so_o?.actions]}>
							{#if has(primaryLabel)}
								<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
							{/if}
							{#if has(secondaryLabel)}
								<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if has(rows)}
				<dl class={['cta__ledger', so_o?.ledger]}>
					{#each contacts as row (row.id)}
						{#if has(row.value)}
							<div class={['cta__row', so_o?.ledgerRow, so_oi?.[row.id]?.ledgerRow]}>
								{#if has(row.label)}<dt data-so-text={so_text?.('contacts.label', row.id)} class="cta__label">{row.label}</dt>{/if}
								<dd class={['cta__value', so_o?.ledgerValue, so_oi?.[row.id]?.ledgerValue]}>
									{#if has(row.link)}
										<SoLink data-so-text={so_text?.('contacts.value', row.id)} link={row.link} appearance="plain" class="cta__value-link">{row.value}</SoLink>
									{:else}
										<span data-so-text={so_text?.('contacts.value', row.id)}>{row.value}</span>
									{/if}
								</dd>
							</div>
						{/if}
					{/each}
				</dl>
			{/if}
		</div>
	</div>
</section>

<style>
	/* Linen and the brand colour paint the whole band. */
	.cta {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		overflow-wrap: anywhere;
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.cta--tone-default) {
		background-color: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	:where(.cta--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	/* Deep, the panel is the plaque: it stands on the section's foot, on linen. Last on a page, it meets the footer, which
	   is the same material, and the two read as one piece rising out of the page's end. */
	.cta:where(.cta--tone-inverse) {
		padding-block-end: 0;
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-on-inverse);
	}

	/* The light sheet: the plaque's two colours exchanged. It lies on the page's tinted ground, clear of the footer, and
	   everything drawn on it follows its colours. */
	:where(.cta--tone-sheet) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.cta__panel--tone-sheet) {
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
	}

	.cta__inner {
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}

	.cta__panel {
		--cta-picture-share: 4;
		--cta-letter-share: 3;
		--cta-split: 7;
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
	}
	/* The colours the parts draw with, at no specificity, so each ground below sets its own. */
	:where(.cta__panel) {
		--cta-mark: var(--so-color-brand);
		--cta-rule: var(--so-color-border);
	}
	/* The paper hairline all but vanishes on linen: here it is mixed from the ink, as the figures strip's is. */
	:where(.cta__panel--tone-muted) {
		--cta-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.cta__panel--tone-brand) {
		--cta-mark: var(--so-color-on-brand);
		--cta-rule: color-mix(in srgb, currentColor 22%, transparent);
	}
	:where(.cta__panel--tone-inverse) {
		--cta-mark: var(--so-color-accent);
		--cta-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.cta__panel:where(.cta__panel--tone-inverse, .cta__panel--tone-sheet) {
		margin-inline: calc(-1 * (var(--so-container-gutter) - var(--so-space-sm)));
		padding: var(--so-space-plaque, var(--so-space-2xl));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		border-block-end: 1px solid var(--cta-rule);
	}
	.cta__panel:where(.cta__panel--tone-sheet) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		border-block-end: 0;
	}
	@media (min-width: 768px) {
		.cta__panel:where(.cta__panel--tone-inverse, .cta__panel--tone-sheet) {
			margin-inline: 0;
			padding-block: var(--so-space-3xl);
		}
	}

	.cta__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
	}
	.cta__eyebrow {
		color: var(--cta-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}
	:where(.cta__eyebrow) + .cta__heading {
		margin-block-start: var(--so-space-xs);
	}
	.cta__heading {
		max-width: 18em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
	}
	.cta__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
	}
	/* Who signs it: the name in the serif, the role small under it. */
	.cta__sign {
		display: flex;
		flex-direction: column;
		margin-block-start: var(--so-space-lg);
	}
	.cta__sign-name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
	}
	.cta__sign-role {
		color: var(--cta-mark);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.cta__actions {
		max-width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-xl);
		margin-block-start: var(--so-space-xl);
	}

	.cta__actions:where(:not(:has(> *))),
	.cta__copy:where(:not(:has(p, a, button, span))) {
		display: none;
	}
	:where(.cta__copy) > :is(.cta__lead, .cta__sign, .cta__actions):where(:first-child) {
		margin-block-start: 0;
	}

	/* The contact ledger: an ink rule at its head, label above value, hairlines between the rows. */
	.cta__ledger {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-self: start;
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.cta__row {
		display: grid;
		align-content: start;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--cta-rule);
	}
	.cta__label {
		color: var(--cta-mark);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		letter-spacing: var(--so-text-small-tracking);
	}
	.cta__value {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	:where(.cta__value) :global(.cta__value-link) {
		display: inline-block;
		min-height: 44px;
		min-width: 44px;
		max-width: 100%;
		/* Leave linked and unlinked rows on the same baseline. */
		padding-block: max(0px, calc((44px - 1lh) / 2));
		margin-block: min(0px, calc((1lh - 44px) / 2));
		color: inherit;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		text-decoration-color: color-mix(in srgb, currentColor 70%, transparent);
		transition: text-decoration-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}
	:where(.cta__value) :global(.cta__value-link:where([href^='tel:'], [href^='mailto:'])) {
		direction: ltr;
		unicode-bidi: isolate;
	}
	@media (hover: hover) {
		:where(.cta__value) :global(.cta__value-link:where(:hover)) {
			text-decoration-color: currentColor;
		}
	}

	@media (max-width: 767.98px) {
		.cta__actions {
			align-self: stretch;
			flex-direction: column;
			align-items: flex-start;
		}
		:where(.cta__actions) :global(.cta__action) {
			width: 100%;
		}
	}
	/* An email address is one long word: on a phone it is set in the reading face, where it fits its line whole. */
	@media (max-width: 479.98px) {
		:where(.cta__value) :global(.cta__value-link:where([href^='mailto:'])) {
			font-family: var(--so-font-body);
			font-size: var(--so-text-body-size);
			letter-spacing: 0;
		}
	}
	/* The ledger beside the words: the words start at seven of twelve columns, the ledger takes the rest. */
	@media (min-width: 1024px) {
		:where(.cta--layout-default) .cta__panel--ledger:where(:not(.cta__panel--portrait)) {
			--cta-columns: max(2, var(--so-grid-columns));
			--cta-span: round(max(1, min(var(--cta-columns) - 1, var(--cta-columns) * var(--cta-split) / 12)), 1);
			grid-template-columns: repeat(var(--cta-columns), minmax(0, 1fr));
		}
		:where(.cta--layout-default .cta__panel--ledger:not(.cta__panel--portrait)) .cta__copy {
			grid-column: 1 / span var(--cta-span);
			/* Leave the last track clear inside the wider rail, keeping the divider on the gutter. */
			--cta-inset: clamp(0, var(--cta-span) - 3, 1);
			padding-inline-end: calc((100% + var(--so-grid-gutter)) * var(--cta-inset) / var(--cta-span));
		}
		:where(.cta--layout-default .cta__panel--ledger:not(.cta__panel--portrait)) .cta__ledger {
			grid-column: calc(var(--cta-span) + 1) / -1;
		}
	}
	/* Under the words: the ledger's rows side by side under one rule. */
	@media (min-width: 768px) {
		:where(.cta--layout-start) .cta__ledger {
			grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
			column-gap: var(--so-grid-gutter);
		}
	}
	/* Compact: the same plaque, lower, for a page that is short itself. Its facts stand two to a row on a phone. */
	.cta:where(.cta--layout-compact) {
		padding-block-start: var(--so-space-2xl);
	}
	.cta__panel:where(.cta--layout-compact .cta__panel) {
		row-gap: var(--so-space-lg);
	}
	.cta__actions:where(.cta--layout-compact .cta__actions) {
		margin-block-start: var(--so-space-lg);
	}
	.cta__ledger:where(.cta--layout-compact .cta__ledger) {
		grid-template-columns: repeat(auto-fit, minmax(8rem, 1fr));
		column-gap: var(--so-grid-gutter);
	}
	.cta__row:where(.cta--layout-compact .cta__row) {
		border-block-end: 0;
	}
	@media (min-width: 768px) {
		.cta__panel:where(.cta--layout-compact .cta__panel--tone-inverse) {
			padding-block: var(--so-space-xl);
		}
	}
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-compact .cta__panel--ledger.cta__panel--portrait) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		.cta__panel:where(.cta--layout-compact .cta__panel--ledger:not(.cta__panel--portrait)) {
			--cta-columns: max(3, var(--so-grid-columns));
			--cta-span: round(max(1, min(var(--cta-columns) - 1, var(--cta-columns) * var(--cta-split) / 12)), 1);
			--cta-track: (100% - (var(--cta-columns) - 1) * var(--so-grid-gutter)) / var(--cta-columns);
			grid-template-columns: calc(var(--cta-track) - var(--so-grid-gutter) / 6) repeat(calc(var(--cta-columns) - 2), calc(var(--cta-track))) calc(var(--cta-track) + var(--so-grid-gutter) / 6);
		}
		.cta__copy:where(.cta--layout-compact .cta__panel--ledger:not(.cta__panel--portrait) .cta__copy) {
			grid-column: 1 / span var(--cta-span);
		}
		.cta__ledger:where(.cta--layout-compact .cta__panel:not(.cta__panel--portrait) .cta__ledger) {
			grid-column: calc(var(--cta-span) + 1) / -1;
		}
		.cta__ledger:where(.cta--layout-compact .cta__ledger) {
			align-self: center;
		}
	}
	/* With a portrait, the person the visitor would speak to fills the panel's start, edge to edge, and the words stand
	   beside them: the invitation comes from somebody. */
	.cta__portrait {
		position: relative;
		margin: 0;
		aspect-ratio: 5 / 4;
		overflow: hidden;
	}
	:where(.cta__portrait) :global(.cta__portrait-image) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 22%;
	}
	.cta__portrait:where(.cta__panel:is(.cta__panel--tone-inverse, .cta__panel--tone-sheet) .cta__portrait) {
		margin: calc(-1 * var(--so-space-plaque, var(--so-space-2xl)));
		margin-block-end: 0;
	}
	@media (min-width: 768px) {
		.cta__panel:where(.cta__panel--portrait) {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--cta-picture-share) / 12) minmax(0, 1fr);
			align-items: center;
		}
		.cta__portrait {
			align-self: stretch;
			aspect-ratio: auto;
			min-height: 20rem;
		}
		.cta__portrait:where(.cta__panel:is(.cta__panel--tone-inverse, .cta__panel--tone-sheet) .cta__portrait) {
			margin-block: calc(-1 * var(--so-space-3xl));
			margin-inline: calc(-1 * var(--so-space-plaque, var(--so-space-2xl))) 0;
		}
		/* A ledger as well: it runs under the words, beside the picture, its rows side by side. */
		.cta__portrait:where(.cta__panel--ledger .cta__portrait) {
			grid-row: 1 / span 2;
		}
		.cta__ledger:where(.cta__panel--portrait .cta__ledger) {
			display: flex;
			flex-wrap: wrap;
			column-gap: var(--so-grid-gutter);
		}
		/* Each fact takes the width its words need, so an address is never broken to make three equal columns. */
		.cta__row:where(.cta__panel--portrait .cta__row) {
			flex: 1 1 auto;
			max-width: 100%;
		}
		:where(.cta__panel--portrait .cta__value) :global(.cta__value-link:where([href^='mailto:'])) {
			font-family: var(--so-font-body);
			font-size: var(--so-text-body-size);
			letter-spacing: 0;
		}
	}

	/* On a tablet the picture keeps a portrait's proportion beside the words, and the ledger runs under both. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.cta__portrait:where(.cta__panel--ledger .cta__portrait) {
			grid-row: 1;
			align-self: start;
			min-height: 0;
			margin-block-end: 0;
			aspect-ratio: 4 / 5;
		}
		.cta__ledger:where(.cta__panel--portrait .cta__ledger) {
			grid-column: 1 / -1;
		}
	}

	/* The letter: on a phone it reads in its own order, who is writing, what they say, then how to reach them. From a
	   tablet up the ledger is the letterhead, in a line across the top of the sheet, and the words stand in from the
	   margin, where a small portrait shows who is writing. */
	.cta__panel:where(.cta--layout-letter .cta__panel) {
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-xl);
		align-items: start;
	}
	.cta__ledger:where(.cta--layout-letter .cta__ledger) {
		grid-template-columns: minmax(0, 1fr);
		padding-block-start: var(--so-space-md);
	}
	.cta__row:where(.cta--layout-letter .cta__row) {
		gap: 0;
		padding-block: var(--so-space-xs);
		border-block-end: 0;
	}
	.cta__value:where(.cta--layout-letter .cta__value) {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
	}
	.cta__portrait:where(.cta--layout-letter .cta__portrait) {
		grid-row: auto;
		align-self: start;
		width: 7rem;
		min-height: 0;
		margin: 0;
		aspect-ratio: 4 / 5;
	}
	@media (min-width: 768px) {
		.cta__panel:where(.cta--layout-letter .cta__panel) {
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--cta-letter-share) / 12) minmax(0, 1fr);
			row-gap: var(--so-space-2xl);
		}
		.cta__panel:where(.cta--layout-letter .cta__panel--tone-sheet) {
			padding-block: var(--so-space-xl) var(--so-space-3xl);
		}
		.cta__ledger:where(.cta--layout-letter .cta__ledger) {
			display: grid;
			order: -1;
			grid-column: 1 / -1;
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
			border-block-start: 0;
			border-block-end: 1px solid currentColor;
			padding-block: 0 var(--so-space-md);
			column-gap: var(--so-grid-gutter);
		}
		.cta__copy:where(.cta--layout-letter .cta__panel--portrait .cta__copy) {
			grid-column: 2;
		}
		/* With nobody's picture in the margin the words start at the sheet's own edge. */
		.cta__copy:where(.cta--layout-letter .cta__panel:not(.cta__panel--portrait) .cta__copy) {
			grid-column: 1 / -1;
		}
		.cta__portrait:where(.cta--layout-letter .cta__portrait) {
			width: min(100%, 11rem);
		}
	}
	/* On a tablet each fact in the letterhead takes the width its words need, so an address keeps to one line. */
	@media (min-width: 768px) and (max-width: 1023.98px) {
		.cta__ledger:where(.cta--layout-letter .cta__ledger) {
			display: flex;
			flex-wrap: wrap;
			justify-content: space-between;
			column-gap: var(--so-space-md);
		}
		.cta__row:where(.cta--layout-letter .cta__row) {
			flex: 0 1 auto;
		}
		.cta__portrait:where(.cta--layout-letter .cta__portrait) {
			grid-row: auto;
		}
	}
</style>
