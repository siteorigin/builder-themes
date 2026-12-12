<script>
	/**
	 * Call to action, Solway's appointment panel: one panel holding the next step. On the left (above, on a phone) the
	 * words and the one primary action, with an optional quiet link; on the right the practical details a visitor checks
	 * before they ask (hours, place, how long a call takes) and the honest alternative, a phone number or an email
	 * address, so someone who would rather talk is not sent through a form. The soft tone's panel is the only surface in
	 * the theme that rests on a shadow; the brand and dark tones are calm solid grounds, never a gradient band. The panel
	 * is as plain as it needs to be: with no details it is a single column of words and a button, and with only details
	 * they take the whole panel. An action waits for both its words and its link, and a panel with nothing to show is
	 * left out of the page; the editor's Edit (so_editing) keeps it, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Introductory call',
		heading = 'Arrange a short introductory call',
		headingLevel = 'h2',
		lead = 'A quick call to say what you are looking for and ask anything you like. There is no obligation to book sessions.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		facts,
		altNote = 'Prefer to talk?',
		altLabel = '',
		altLink = null,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const shownFacts = $derived((Array.isArray(facts) ? facts : []).filter((fact) => has(fact?.label)));
	const hasCopy = $derived(has(eyebrow) || has(heading) || has(lead));
	// An action needs both its words and somewhere to go: a label whose link is not set yet is not an action.
	const primary = $derived(has(primaryLabel) && has(primaryLink));
	const secondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(primary || secondary);
	// The alternative needs somewhere to go: a label with no link would be a dead end, so it waits for both.
	const hasAlt = $derived(has(altLabel) && has(altLink));
	const hasDetails = $derived(shownFacts.length > 0 || hasAlt);
	const hasMain = $derived(hasCopy || hasActions);
	// The alternative's icon says what it does: a call, a message, or just onwards.
	const altIcon = $derived(String(altLink?.href ?? '').startsWith('tel:') ? 'phone' : String(altLink?.href ?? '').startsWith('mailto:') ? 'mail' : 'arrow-right');
	/** An email address: a mailto: link, or one word with an @ in it. */
	const emailish = (value, link) => String(link?.href ?? '').startsWith('mailto:') || /^[^\s@]+@[^\s@]+$/.test(String(value ?? '').trim());
</script>

<!-- An email address may break after its @ and before each dot, never mid-word; the text stays the same to copy or hear. -->
{#snippet address(value, link)}{#if emailish(value, link)}{#each String(value).split(/(?<=@)|(?=\.)/) as part, i (i)}{#if i}<wbr />{/if}{part}{/each}{:else}{value}{/if}{/snippet}

<!-- A panel with nothing to show is left out of the page; in Edit it stays to be filled. -->
{#if hasMain || hasDetails || so_editing}
<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, !hasDetails && 'cta--plain', hasDetails && !hasMain && 'cta--details-only', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if hasMain}
				<div class={['cta__main', so_o?.content]}>
					{#if hasCopy}
						<div class="cta__copy">
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					{/if}
					{#if hasActions}
						<div class={['cta__actions', so_o?.actions]}>
							{#if primary}
								<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['cta__action', so_o?.action]}>{primaryLabel}</SoLink>
							{/if}
							{#if secondary}
								<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="text" class={['cta__link', so_o?.link]}>{secondaryLabel}</SoLink>
							{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if hasDetails}
				<div class={['cta__details', so_o?.details]}>
					{#if shownFacts.length}
						<ul class={['cta__facts', so_o?.facts]}>
							{#each facts ?? [] as fact (fact.id)}
								{#if shownFacts.includes(fact)}
									<li class={['cta__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
										{#if has(fact.icon)}<SoIcon name={fact.icon} class={['cta__fact-icon', so_o?.factIcon]} />{/if}
										<span data-so-text={so_text?.('facts.label', fact.id)}>{fact.label}</span>
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
					{#if hasAlt}
						<p class={['cta__alt', so_o?.alt]}>
							{#if has(altNote)}<span data-so-text={so_text?.('altNote')} class="cta__alt-note">{altNote}</span>{/if}
							<SoLink data-so-text={so_text?.('altLabel')} link={altLink} appearance="plain" class="cta__alt-link">
								<SoIcon name={altIcon} class="cta__alt-icon" />
								<!-- Isolated, so a number reads in its own order on a right-to-left page. -->
								<bdi>{@render address(altLabel, altLink)}</bdi>
							</SoLink>
						</p>
					{/if}
				</div>
			{/if}
		</div>
	</div>
</section>
{/if}

<style>
	.cta {
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.cta__inner {
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	/* The panel. Soft by default: a white surface on the page with the theme's one resting shadow and a hairline, so it
	   lifts without a hard edge. The other tones are flat grounds with no shadow. */
	.cta__panel {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		padding: var(--so-space-lg);
		border: 1px solid color-mix(in srgb, var(--so-color-border) 70%, transparent);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-md);
	}
	:where(.cta--tone-muted) .cta__panel {
		border-color: transparent;
		background: color-mix(in srgb, var(--so-color-brand) 7%, var(--so-color-surface-alt));
		box-shadow: none;
	}
	:where(.cta--tone-brand) .cta__panel {
		border-color: transparent;
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		box-shadow: none;
	}
	:where(.cta--tone-inverse) .cta__panel {
		border-color: transparent;
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		box-shadow: none;
	}

	.cta__main {
		display: flex;
		flex-direction: column;
		align-items: start;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.cta__copy {
		display: flex;
		flex-direction: column;
		align-items: start;
		min-width: 0;
	}
	.cta__eyebrow {
		margin-block-end: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.cta--tone-brand) .cta__eyebrow {
		color: var(--so-color-on-brand);
	}
	.cta__heading {
		max-width: 20em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.cta__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-sm);
		color: var(--so-color-muted);
	}
	:where(.cta--tone-brand, .cta--tone-inverse) .cta__lead {
		color: color-mix(in srgb, currentColor 88%, transparent);
	}

	/* The actions: stacked full width on a phone, a row from tablet up. The one primary button first, then the quiet link. */
	.cta__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-sm);
		width: 100%;
	}
	:where(.cta__actions) :global(.cta__action) {
		width: 100%;
	}
	/* The quiet link is a fingertip tall, its words on the box's middle however many lines they take. */
	:where(.cta__actions) :global(.cta__link) {
		align-self: flex-start;
		min-height: 2.75rem;
		padding-block: max(0px, calc((2.75rem - 1lh) / 2));
	}
	/* Stacked under the button, it gives the box's extra height back below its words, so the space down to the details'
	   hairline is the same as under a button alone. */
	@media (max-width: 639.98px) {
		:where(.cta__actions) :global(.cta__link:where(:last-child)) {
			margin-block-end: min(0px, calc((1lh - 2.75rem) / 2));
		}
	}

	/* The practical details: hairline rows, each an icon and its words, then the alternative under its own hairline. */
	.cta__details {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		min-width: 0;
		padding-block-start: var(--so-space-lg);
		border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
	}
	.cta__facts {
		display: flex;
		flex-direction: column;
		font-variant-numeric: tabular-nums;
	}
	.cta__fact {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-sm);
		font-weight: var(--so-text-h3-weight);
	}
	.cta__fact:where(.cta__fact + .cta__fact) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 12%, transparent);
	}
	:where(.cta__fact) :global(.cta__fact-icon) {
		flex: none;
		width: 1.35em;
		height: 1lh;
		color: var(--so-color-brand);
	}
	:where(.cta--tone-inverse) :global(.cta__fact-icon) {
		color: var(--so-color-accent);
	}
	:where(.cta--tone-brand) :global(.cta__fact-icon) {
		color: inherit;
	}
	.cta__alt {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: var(--so-space-sm);
		padding-block-start: var(--so-space-xs);
		color: var(--so-color-muted);
	}
	:where(.cta--tone-brand, .cta--tone-inverse) .cta__alt {
		color: color-mix(in srgb, currentColor 88%, transparent);
	}
	/* A fingertip tall, its words on the box's middle; the icon sits on the first line when the words wrap, as the
	   facts' icons do. */
	:where(.cta__alt) :global(.cta__alt-link) {
		display: inline-flex;
		align-items: start;
		gap: var(--so-space-xs);
		min-height: 2.75rem;
		padding-block: max(0px, calc((2.75rem - 1lh) / 2));
		color: var(--so-surface-ink, var(--so-color-brand));
		font-weight: var(--so-text-button-weight);
	}
	:where(.cta--tone-muted, .cta--tone-default) :global(.cta__alt-link) {
		color: var(--so-color-brand);
	}
	:where(.cta--tone-brand, .cta--tone-inverse) :global(.cta__alt-link) {
		color: inherit;
	}
	:where(.cta__alt-link) :global(.cta__alt-icon) {
		flex: none;
		height: 1lh;
	}

	@media (min-width: 640px) {
		.cta__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			column-gap: var(--so-space-lg);
		}
		:where(.cta__actions) :global(.cta__action) {
			width: fit-content;
		}
	}
	@media (min-width: 768px) {
		.cta__panel {
			padding: var(--so-space-xl);
		}
	}

	/* From desktop, side by side: the words across seven of twelve columns and the details across the last four, a
	   hairline down the gap between them. The site's grid sets both. */
	@media (min-width: 1024px) {
		.cta__panel {
			grid-template-columns: repeat(var(--so-grid-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: center;
			padding: var(--so-space-2xl);
		}
		.cta__main {
			grid-column: 1 / span round(max(1, min(var(--so-grid-columns) - 1, var(--so-grid-columns) * 7 / 12)), 1);
		}
		.cta__details {
			grid-column: span round(max(1, min(var(--so-grid-columns) - 1, var(--so-grid-columns) * 4 / 12)), 1) / -1;
			padding-block-start: 0;
			padding-inline-start: var(--so-space-xl);
			border-block-start: 0;
			border-inline-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		}
		/* With no details, the words keep a comfortable measure rather than spreading across the panel. */
		:where(.cta--plain) .cta__main {
			grid-column: 1 / -1;
		}
	}

	/* Stacked: the words, the button, then the details as a row of facts across the foot. */
	@media (min-width: 1024px) {
		:where(.cta--layout-start) .cta__panel {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			align-content: start;
		}
		:where(.cta--layout-start) .cta__details {
			padding-inline-start: 0;
			padding-block-start: var(--so-space-lg);
			border-inline-start: 0;
			border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
		}
		:where(.cta--layout-start) .cta__facts {
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: var(--so-space-xl);
		}
		.cta__fact:where(.cta--layout-start .cta__fact + .cta__fact) {
			border-block-start: 0;
		}
	}

	/* Centred: a short closing band, its lines centred as one column and its details a centred row beneath. */
	:where(.cta--layout-centered) .cta__main,
	:where(.cta--layout-centered) .cta__copy {
		align-items: center;
		text-align: center;
	}
	:where(.cta--layout-centered) .cta__actions {
		justify-content: center;
	}
	:where(.cta--layout-centered) :global(.cta__link) {
		align-self: center;
	}
	@media (min-width: 1024px) {
		:where(.cta--layout-centered) .cta__panel {
			display: flex;
			flex-direction: column;
			align-items: stretch;
			padding-block: var(--so-space-3xl);
		}
		:where(.cta--layout-centered) .cta__details {
			padding-inline-start: 0;
			padding-block-start: var(--so-space-lg);
			border-inline-start: 0;
			border-block-start: 1px solid color-mix(in srgb, currentColor 16%, transparent);
			align-items: center;
		}
		:where(.cta--layout-centered) .cta__facts {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: center;
			column-gap: var(--so-space-xl);
		}
		.cta__fact:where(.cta--layout-centered .cta__fact + .cta__fact) {
			border-block-start: 0;
		}
	}

	/* Only details: no words to divide them from, so no hairline, and they take the panel's whole width, the facts a
	   row from tablet up. */
	.cta__details:where(.cta--details-only .cta__details) {
		grid-column: 1 / -1;
		padding-block-start: 0;
		padding-inline-start: 0;
		border-block-start: 0;
		border-inline-start: 0;
	}
	@media (min-width: 768px) {
		:where(.cta--details-only) .cta__facts {
			flex-direction: row;
			flex-wrap: wrap;
			column-gap: var(--so-space-xl);
		}
		.cta__fact:where(.cta--details-only .cta__fact + .cta__fact) {
			border-block-start: 0;
		}
	}
</style>
