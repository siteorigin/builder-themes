<script>
	/**
	 * Call to action, Solway's closing appointment invitation: the page's opening again, smaller. One panel in the opening
	 * ground holds the words, and the visit card, the practical details, the one primary action and the honest alternative
	 * (a phone number or an email address, so someone who would rather talk is not sent through a form), crosses its foot
	 * onto the page. The other tones repaint the panel; the card stays paper. Words, then details and Centred keep everything
	 * on the panel. Four more have no panel: Quiet (the link is a sentence), Strip (the action runs the width of a band),
	 * Phone (the number itself, large) and Question (a question at full size and one button). The panel is as plain as it needs to be: with no details it is a
	 * single column of words and a button, and with only details they take the whole panel. An action waits for both its
	 * words and its link, and a panel with nothing to show is left out of the page; the editor's Edit (so_editing) keeps
	 * it, to be filled.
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
		variant_tone = 'opening',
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
	// The visit card gathers the details and the action beside the words; the other layouts keep them on the panel itself.
	const carded = $derived(variant_layout === 'default' && hasMain && hasDetails);
	// The alternative's icon says what it does: a call, a message, or just onwards.
	const altIcon = $derived(String(altLink?.href ?? '').startsWith('tel:') ? 'phone' : String(altLink?.href ?? '').startsWith('mailto:') ? 'mail' : 'arrow-right');
	/** An email address: a mailto: link, or one word with an @ in it. */
	const emailish = (value, link) => String(link?.href ?? '').startsWith('mailto:') || /^[^\s@]+@[^\s@]+$/.test(String(value ?? '').trim());
</script>

<!-- An email address may break after its @ and nowhere else; the text stays the same to copy or hear. -->
{#snippet address(value, link)}{#if emailish(value, link)}{#each String(value).split(/(?<=@)/) as part, i (i)}{#if i}<wbr />{/if}{part}{/each}{:else}{value}{/if}{/snippet}

{#snippet buttons()}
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
{/snippet}

<!-- A panel with nothing to show is left out of the page; in Edit it stays to be filled. -->
{#if hasMain || hasDetails || so_editing}
<section
	class={['cta', 'so-section', `cta--tone-${variant_tone}`, `cta--layout-${variant_layout}`, !hasDetails && 'cta--plain', carded && 'cta--carded', hasDetails && !hasMain && 'cta--details-only', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['cta__inner', so_o?.container]}>
		<div class={['cta__panel', so_px?.panel && 'so-px', so_o?.panel]}>
			{#if so_px?.panel}<span class="so-px-layer" aria-hidden="true"></span>{/if}
			{#if hasMain}
				<div class={['cta__main', so_o?.content, variant_layout === 'phone' && so_o?.phoneCopy]}>
					{#if hasCopy}
						<div class="cta__copy">
							{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['cta__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
							{#if has(heading)}
								<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['cta__heading', so_o?.heading]}>{heading}</svelte:element>
							{/if}
							{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['cta__lead', so_o?.lead]}>{lead}</p>{/if}
						</div>
					{/if}
					{#if !carded}{@render buttons()}{/if}
				</div>
			{/if}
			{#if hasDetails}
				<div class={['cta__details', carded && 'so-surface', so_o?.details, variant_layout === 'phone' && so_o?.phoneDetails]}>
					{#if shownFacts.length}
						<ul role="list" class={['cta__facts', so_o?.facts]}>
							{#each facts ?? [] as fact (fact.id)}
								{#if shownFacts.includes(fact)}
									<li class={['cta__fact', so_o?.fact, so_oi?.[fact.id]?.fact]}>
										{#if has(fact.icon)}<SoIcon name={fact.icon} class={['cta__fact-icon', so_o?.factIcon]} />{/if}
										<span data-so-text={so_text?.('facts.label', fact.id)}><bdi>{@render address(fact.label)}</bdi></span>
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
					{#if carded}{@render buttons()}{/if}
					{#if hasAlt}
						<p class={['cta__alt', so_o?.alt]}>
							{#if has(altNote)}<span data-so-text={so_text?.('altNote')} class="cta__alt-note">{altNote}</span>{/if}
							<SoLink data-so-text={so_text?.('altLabel')} link={altLink} appearance="plain" class="cta__alt-link">
								<SoIcon name={altIcon} class={['cta__alt-icon', altIcon === 'arrow-right' && 'cta__alt-icon--arrow']} />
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

	/* The panel: the page's opening ground, flat. The other tones repaint it. */
	.cta__panel {
		--cta-phone-split: 7;
		--cta-card-drop-scale: 1;
		--cta-copy-track-shift: 0;
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		padding: var(--so-space-lg);
		border-radius: var(--so-radius-lg);
		background: var(--so-color-opening, color-mix(in srgb, var(--so-color-brand) 16%, var(--so-color-surface-alt)));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.cta--tone-default) .cta__panel {
		border: 1px solid var(--so-color-border);
		background: var(--so-color-surface);
		color: var(--so-color-text);
	}
	:where(.cta--tone-muted) .cta__panel {
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.cta--tone-brand) .cta__panel {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	:where(.cta--tone-inverse) .cta__panel {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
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
	:where(.cta--tone-opening) .cta__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.cta--tone-inverse) .cta__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.cta--tone-brand) .cta__eyebrow {
		color: var(--so-color-on-brand);
	}
	.cta__heading {
		max-width: 20em;
		text-wrap: balance;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.cta__lead {
		max-width: 27em;
		text-wrap: pretty;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		color: var(--so-color-muted);
	}
	.cta__lead:where(:dir(rtl)) {
		max-width: 22em;
	}
	:where(.cta--tone-opening) .cta__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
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
		min-width: 0;
		overflow-wrap: anywhere;
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-sm);
		padding-block: var(--so-space-sm);
		font-weight: var(--so-text-eyebrow-weight);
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
	:where(.cta--tone-brand, .cta--tone-opening) :global(.cta__fact-icon) {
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
	:where(.cta--tone-brand, .cta--tone-inverse, .cta--tone-opening) .cta__alt {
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
	:where(.cta--tone-brand, .cta--tone-inverse, .cta--tone-opening) :global(.cta__alt-link) {
		color: inherit;
	}
	:where(.cta__alt) :global(.cta__alt-icon) {
		flex: none;
		width: 1.25em;
		height: 1lh;
		margin: 0;
		vertical-align: baseline;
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

	/* The four plain-spoken layouts have no panel: the invitation is set on the page or on a band as wide as the window, and
	   the one thing this practice wants pressed is set large. The details follow in a line of plain words. */
	.cta__panel:where(:is(.cta--layout-quiet, .cta--layout-strip, .cta--layout-phone, .cta--layout-question) .cta__panel) {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: none;
	}
	.cta__details:where(:is(.cta--layout-quiet, .cta--layout-strip, .cta--layout-phone, .cta--layout-question) .cta__details) {
		padding: 0;
		border: 0;
	}
	.cta__fact:where(:is(.cta--layout-quiet, .cta--layout-strip, .cta--layout-phone, .cta--layout-question) .cta__fact) {
		padding-block: var(--so-space-2xs);
		border: 0;
	}
	@media (min-width: 640px) {
		.cta__facts:where(:is(.cta--layout-quiet, .cta--layout-strip, .cta--layout-phone, .cta--layout-question) .cta__facts) {
			flex-flow: row wrap;
			column-gap: var(--so-space-xl);
		}
	}
	/* With no panel the tone paints the band behind the whole invitation. */
	.cta:where(:is(.cta--layout-quiet, .cta--layout-strip, .cta--layout-phone, .cta--layout-question).cta--tone-opening) {
		background: var(--so-color-opening, color-mix(in srgb, var(--so-color-brand) 16%, var(--so-color-surface-alt)));
	}
	.cta:where(:is(.cta--layout-quiet, .cta--layout-strip, .cta--layout-phone, .cta--layout-question).cta--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.cta:where(:is(.cta--layout-quiet, .cta--layout-strip, .cta--layout-phone, .cta--layout-question).cta--tone-brand) {
		background: var(--so-color-brand);
	}
	.cta:where(:is(.cta--layout-quiet, .cta--layout-strip, .cta--layout-phone, .cta--layout-question).cta--tone-inverse) {
		background: var(--so-color-inverse);
	}

	/* Quiet: no button. The invitation is one line of the heading's face, and the link is a sentence of the same size. */
	.cta__main:where(.cta--layout-quiet .cta__main) {
		gap: var(--so-space-md);
	}
	:is(.cta__eyebrow, .cta__lead):where(.cta--layout-quiet:is(.cta--tone-default, .cta--tone-muted) *) {
		color: var(--so-color-muted);
	}
	:where(.cta--layout-quiet .cta__actions) :global(.cta__action) {
		--so-btn-bg-hover: transparent;
		display: inline-flex;
		align-self: start;
		min-width: 44px;
		width: fit-content;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		box-shadow: none;
		color: var(--so-surface-ink, var(--so-color-brand));
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: 1.4;
		font-style: italic;
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-align: start;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
		white-space: normal;
	}
	@media (hover: hover) {
		:where(.cta--layout-quiet .cta__actions) :global(.cta__action:where(:hover)) {
			background: none;
			text-decoration-thickness: 2px;
		}
	}

	/* Strip: the action is the band. Its words run the width at the headline's size, an arrow at the far edge. */
	.cta__heading:where(.cta--layout-strip *) {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: 0;
	}
	.cta__lead:where(.cta--layout-strip *) {
		margin-block-start: var(--so-space-2xs);
	}
	:where(.cta--layout-strip .cta__actions) :global(.cta__action) {
		--so-btn-bg-hover: transparent;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--so-space-lg);
		width: 100%;
		padding: var(--so-space-lg) 0;
		border: 0;
		border-block: 2px solid currentColor;
		border-radius: 0;
		background: none;
		box-shadow: none;
		color: inherit;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: 1.1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-align: start;
		white-space: normal;
	}
	:where(.cta--layout-strip.cta--tone-inverse .cta__actions) :global(.cta__action) {
		color: var(--so-color-inverse-highlight, var(--so-color-on-inverse));
	}
	:where(.cta--layout-strip .cta__actions) :global(.cta__action)::after {
		content: '';
		flex: none;
		width: 0.62em;
		height: 0.62em;
		margin-inline-end: 0.15em;
		border-block-start: 0.09em solid currentColor;
		border-inline-end: 0.09em solid currentColor;
		rotate: 45deg;
		transition: translate 200ms ease;
	}
	:where(.cta--layout-strip .cta__actions) :global(.cta__action:where(:dir(rtl)))::after {
		rotate: -45deg;
	}
	@media (hover: hover) {
		:where(.cta--layout-strip .cta__actions) :global(.cta__action:where(:hover))::after {
			translate: 0.12em 0;
		}
		:where(.cta--layout-strip .cta__actions) :global(.cta__action:where(:hover:dir(rtl)))::after {
			translate: -0.12em 0;
		}
	}

	:where(.cta__alt) :global(.cta__alt-icon--arrow:where(:dir(rtl))) {
		scale: -1 1;
	}

	/* Phone: the number is the invitation, as large as a shopfront's; the form is the way in for those who would rather write. */
	.cta__details:where(.cta--layout-phone .cta__details) {
		order: -1;
		flex-direction: column-reverse;
		gap: var(--so-space-md);
	}
	.cta__alt:where(.cta--layout-phone .cta__alt) {
		flex-direction: column;
		align-items: start;
		padding: 0;
	}
	:where(.cta--layout-phone .cta__alt) :global(.cta__alt-link) {
		gap: 0.3em;
		padding: 0;
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 1.25);
		line-height: 1.15;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		font-variant-numeric: lining-nums;
		text-decoration: underline transparent;
		text-decoration-thickness: 3px;
		text-underline-offset: 0.14em;
	}
	@media (hover: hover) {
		:where(.cta--layout-phone .cta__alt) :global(.cta__alt-link:where(:hover)) {
			text-decoration-color: currentColor;
		}
	}
	:where(.cta--layout-phone .cta__alt) :global(.cta__alt-icon) {
		width: 0.7em;
	}
	.cta__alt-note:where(.cta--layout-phone *) {
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-phone .cta__panel) {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--cta-phone-split) / 12) minmax(0, 1fr);
			align-items: end;
		}
		.cta__details:where(.cta--layout-phone .cta__details) {
			grid-column: 1;
		}
		.cta__main:where(.cta--layout-phone .cta__main) {
			grid-column: 2;
		}
		.cta__main:where(.cta--layout-phone.cta--plain .cta__main) {
			grid-column: 1 / -1;
		}
	}

	/* Question: asked at the top of the page's voice, the answer one press away. */
	.cta__heading:where(.cta--layout-question *) {
		max-width: none;
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * 1.4);
		line-height: 1;
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.cta__main:where(.cta--layout-question .cta__main) {
		gap: var(--so-space-xl);
	}
	.cta__details:where(.cta--layout-question .cta__details) {
		flex-flow: row wrap;
		align-items: center;
		column-gap: var(--so-space-xl);
	}
	@media (max-width: 639.98px) {
		.cta__heading:where(.cta--layout-question *),
		:where(.cta--layout-phone .cta__alt) :global(.cta__alt-link) {
			font-size: calc(var(--so-text-display-size) * 1.1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:where(.cta--layout-strip .cta__actions) :global(.cta__action)::after {
			transition: none;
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
	/* The visit card, as the page's opening has it: paper, a fine edge and the theme's one resting shadow, hanging below
	   the panel's foot. Its inks are the light ground's whatever the panel's tone. */
	.cta__panel:where(.cta--carded .cta__panel) {
		--cta-hang: calc(var(--so-space-2xl) * var(--cta-card-drop-scale));
		margin-block-end: var(--cta-hang);
	}
	.cta__details:where(.cta--carded .cta__details) {
		position: relative;
		margin-block-end: calc(-1 * var(--cta-hang) - var(--so-space-lg));
		padding: var(--so-space-card-inset, var(--so-space-lg));
		border: var(--so-border-card, var(--so-border-default));
		border-radius: var(--so-radius-lg);
		background: var(--so-color-card, var(--so-color-surface));
		color: var(--so-color-text);
		box-shadow: var(--so-shadow-card, var(--so-shadow-md));
	}
	/* On a phone the card is wider than the words, so a full action keeps to one line. */
	@media (max-width: 479.98px) {
		.cta__details:where(.cta--carded .cta__details) {
			margin-inline: calc(-1 * var(--so-space-sm));
		}
	}
	.cta__fact:where(.cta--carded .cta__fact:first-child) {
		padding-block-start: 0;
	}
	:where(.cta--carded .cta__details) :global(.cta__action) {
		width: 100%;
		min-height: 3.25rem;
		padding-inline: 1em;
	}
	:where(.cta--carded .cta__details) :global(:is(.cta__fact-icon, .cta__alt-link)) {
		color: var(--so-color-brand);
	}
	.cta__alt:where(.cta--carded .cta__alt) {
		color: var(--so-color-muted);
	}
	/* Centred, the card lies across the panel's foot, its facts, action and alternative in one row. */
	@media (min-width: 1024px) {
		.cta__panel:where(.cta--layout-centered.cta--carded .cta__panel) {
			--cta-hang: calc(var(--so-space-xl) * var(--cta-card-drop-scale));
			gap: var(--so-space-2xl);
			padding-block: var(--so-space-3xl) var(--so-space-xl);
		}
		.cta__details:where(.cta--layout-centered.cta--carded .cta__details) {
			flex-flow: row wrap;
			align-items: center;
			justify-content: space-between;
			gap: var(--so-space-md) var(--so-space-xl);
			margin-block-end: calc(-1 * var(--cta-hang) - var(--so-space-xl));
		}
		.cta__fact:where(.cta--layout-centered.cta--carded .cta__fact),
		.cta__alt:where(.cta--layout-centered.cta--carded .cta__alt) {
			padding-block: 0;
		}
		.cta__actions:where(.cta--layout-centered.cta--carded .cta__actions) {
			width: auto;
		}
		:where(.cta--layout-centered.cta--carded .cta__details) :global(.cta__action) {
			width: fit-content;
		}

		.cta__panel:where(.cta--layout-default.cta--carded .cta__panel) {
			--cta-hang: calc(var(--so-space-3xl) * var(--cta-card-drop-scale));
			align-items: end;
		}
		.cta__main:where(.cta--layout-default.cta--carded .cta__main) {
			align-self: center;
		}
		.cta__details:where(.cta--layout-default.cta--carded .cta__details) {
			grid-column: span round(max(1, min(var(--so-grid-columns) - 1, var(--so-grid-columns) * (5 - var(--cta-copy-track-shift)) / 12)), 1) / -1;
			margin-block-end: calc(-1 * var(--cta-hang) - var(--so-space-2xl));
		}
		.cta__main:where(.cta--layout-default.cta--carded .cta__main) {
			grid-column: 1 / span round(max(1, min(var(--so-grid-columns) - 1, var(--so-grid-columns) * (6 + var(--cta-copy-track-shift)) / 12)), 1);
		}
	}
</style>
