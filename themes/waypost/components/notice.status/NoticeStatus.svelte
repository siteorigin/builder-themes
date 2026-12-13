<script>
	/**
	 * Status note: one slim band between hairlines for a plain statement about availability, prices or a change, with
	 * where the information comes from said in words (the kind: the owner, the booking provider, or an illustration).
	 * It starts at the content edge and is never a coloured alert box: a small square mark, hollow, solid or dashed by
	 * kind, sits beside the label so the source is not told by shape alone. The freshness line and the link show only
	 * when they are supplied, and a link without a label is not drawn. The figure emphasis is for a price under a
	 * status: the figure is set as a heading with its basis beside it (in the freshness line's place), the source line
	 * is left out, and the basis is never drawn without the figure. The decision emphasis is the line a detail page
	 * decides on: the status beside its mark, the price with its basis, and the one action (the link, drawn as the
	 * primary button) with its honest note under it, in three columns from tablet and stacked on a phone. Each part is
	 * drawn only when supplied, so a home with no price shows its status and the action alone. There the mark says what
	 * the status means, as a listing's card does: solid when the place can be had, half filled while it is pending (under
	 * offer), an outline with the line muted once it is closed (sold, let), and no mark for a stage that says neither
	 * (under construction). Left on `auto`, the status's own words decide it, by the same reading as Listing cards.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		kind = 'owner',
		label = 'Availability',
		text = 'Rooms for the autumn are open for requests. We reply within one working day.',
		updated = '',
		linkLabel = '',
		link = null,
		note = '',
		statusKind = 'auto',
		variant_tone = 'default',
		variant_emphasis = 'statement',
		so_text,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const SOURCES = { owner: 'Set by us', provider: 'From the booking provider', illustrative: 'Illustrative' };
	const source = $derived(SOURCES[kind] ?? SOURCES.owner);
	// A figure (a price) carries its basis beside it and no source line: the basis goes with the figure, and neither is
	// drawn without the figure. A figure note with neither a label nor a figure is not drawn.
	const figure = $derived(variant_emphasis === 'figure');
	const decision = $derived(variant_emphasis === 'decision');
	/**
	 * What a decision line's status says: open, pending, closed or a stage (no mark). Left on `auto`, English words decide
	 * it as Listing cards reads them: "Under offer" and "Sold STC" are pending (read before "Sold", which closes), only
	 * "Available", "For sale" or "To let" on its own opens, and any other words claim nothing and show with no mark.
	 */
	const CLOSED = /^(?:(?:sold|withdrawn|fully booked|unavailable|not available|no availability)\b|let$)/i;
	const PENDING = /^(?:(?:under offer|sold subject to contract|sold stc|sstc|let agreed)\b|(?:reserved|pending)$)/i;
	const OPEN = /^(available|for sale|to let)$/i;
	const status = $derived.by(() => {
		if (['open', 'pending', 'closed', 'stage'].includes(statusKind)) return statusKind;
		const words = String(label ?? '').trim();
		return PENDING.test(words) ? 'pending' : CLOSED.test(words) ? 'closed' : OPEN.test(words) ? 'open' : 'stage';
	});
	const linked = $derived(has(linkLabel) && (has(link) || so_editing));
	const shown = $derived(
		has(label) || has(text) || (!figure && linked) || (!figure && !decision && has(updated))
	);
</script>

{#if shown && decision}
	<section class={['notice', 'so-section', `notice--tone-${variant_tone}`, 'notice--emphasis-decision', `notice--kind-${kind}`, `notice--status-${status}`, so_o?.root, className]} id={so_id} aria-label={has(label) ? label : undefined}>
		<div class={['notice__inner', so_o?.inner]}>
			{#if has(label)}
				<div class="notice__head">
					{#if status !== 'stage'}<span class={['notice__mark', so_o?.mark]} aria-hidden="true"></span>{/if}
					<p data-so-text={so_text?.('label')} class={['notice__label', so_o?.label]}>{label}</p>
				</div>
			{/if}
			{#if has(text)}
				<p class="notice__figure">
					<span data-so-text={so_text?.('text')} class={['notice__text', so_o?.text]}>{text}</span>
					{#if has(updated)}<span data-so-text={so_text?.('updated')} class={['notice__updated', so_o?.updated]}>{updated}</span>{/if}
				</p>
			{/if}
			{#if linked}
				<div class={['notice__act', so_o?.actionGroup]}>
					<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="primary" class={['notice__action', so_o?.link]}>{linkLabel}</SoLink>
					{#if has(note)}<p data-so-text={so_text?.('note')} class={['notice__note', so_o?.note]}>{note}</p>{/if}
				</div>
			{/if}
		</div>
	</section>
{:else if shown}
	<section class={['notice', 'so-section', `notice--tone-${variant_tone}`, `notice--emphasis-${variant_emphasis}`, `notice--kind-${kind}`, so_o?.root, className]} id={so_id} aria-label={has(label) ? label : figure ? undefined : source}>
		<div class={['notice__inner', so_o?.inner]}>
			{#if !figure || has(label)}
				<div class="notice__head">
					<span class={['notice__mark', so_o?.mark]} aria-hidden="true"></span>
					<div class="notice__titles">
						{#if has(label)}<p data-so-text={so_text?.('label')} class={['notice__label', so_o?.label]}>{label}</p>{/if}
						{#if !figure}<p class="notice__source">{source}</p>{/if}
					</div>
				</div>
			{/if}
			{#if figure}
				{#if has(text)}
					<p class="notice__figure">
						<span data-so-text={so_text?.('text')} class={['notice__text', so_o?.text]}>{text}</span>
						{#if has(updated)}<span data-so-text={so_text?.('updated')} class={['notice__updated', so_o?.updated]}>{updated}</span>{/if}
					</p>
				{/if}
			{:else if has(text)}<p data-so-text={so_text?.('text')} class={['notice__text', so_o?.text]}>{text}</p>{/if}
			{#if !figure && (has(updated) || linked)}
				<div class="notice__meta">
					{#if has(updated)}<p data-so-text={so_text?.('updated')} class={['notice__updated', so_o?.updated]}>{updated}</p>{/if}
					{#if linked}<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="plain" class={['notice__link', so_o?.link]}>{linkLabel}</SoLink>{/if}
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* The tone is the ground behind the note; the hairlines above and below are the text colour at a low strength. */
	.notice {
		align-content: center;
		--notice-ground: var(--so-color-background);
		--notice-line: var(--so-color-border);
		--notice-muted: var(--so-color-muted);
		padding-block: var(--so-space-md);
		padding-inline: var(--so-container-gutter);
		background: var(--notice-ground);
		color: var(--so-color-text);
	}
	.notice:where(.notice--tone-sand) {
		--notice-ground: var(--so-color-sand, var(--so-color-surface-alt));
		--notice-muted: var(--so-color-text);
		--notice-line: color-mix(in srgb, var(--so-color-text) 22%, transparent);
	}
	.notice:where(.notice--tone-muted) {
		--notice-ground: var(--so-color-surface-alt);
	}

	/* The band keeps to the content width; the hairlines belong to the band, not to the whole window. */
	.notice__inner {
		display: grid;
		gap: var(--so-space-xs) var(--so-space-lg);
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block: var(--so-space-md);
		border-block: 1px solid var(--notice-line);
	}

	.notice__head {
		display: flex;
		align-items: flex-start;
		gap: var(--so-space-xs);
	}
	.notice__titles {
		display: grid;
		gap: var(--so-space-2xs);
	}

	/* A square mark: solid when the owner maintains it, hollow from the provider, dashed for an illustration. */
	.notice__mark {
		flex: none;
		width: 0.75rem;
		height: 0.75rem;
		margin-block-start: 0.2em;
		border: 2px solid var(--so-color-brand);
		background: var(--so-color-brand);
	}
	:where(.notice--kind-provider) .notice__mark {
		background: transparent;
	}
	:where(.notice--kind-illustrative) .notice__mark {
		background: transparent;
		border-style: dashed;
	}

	.notice__label {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	.notice__source,
	.notice__updated {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--notice-muted);
	}
	.notice__updated {
		font-variant-numeric: tabular-nums;
	}
	.notice__text {
		max-width: 46em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
	}
	/* A figure (a price, a date) is the note's point, so it is set as a heading and given room from what is above. */
	/* A statement often stands last before the close, so it keeps a band's room under its own foot. */
	.notice:where(.notice--emphasis-statement) {
		padding-block-end: var(--so-space-2xl);
	}
	.notice:where(.notice--emphasis-figure) {
		padding-block-start: var(--so-space-lg);
	}
	.notice__figure {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-md);
	}
	:where(.notice--emphasis-figure) .notice__text {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.notice__meta {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-2xs) var(--so-space-lg);
	}
	:where(.notice__meta) :global(.notice__link) {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
		color: var(--so-color-brand);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		:where(.notice__meta) :global(.notice__link:where([href]:hover)) {
			text-decoration-thickness: 2px;
		}
	}

	@media (pointer: coarse) {
		:where(.notice__meta) :global(.notice__link) {
			display: inline-flex;
			align-items: center;
			min-height: 44px;
		}
	}

	/*
	 * Decision: the status, the figure and the action read as one ruled line under the facts it depends on, so it has
	 * no rule of its own above, only the one that closes it. On a phone the three stack; from tablet the figure takes
	 * the middle and the action the end edge, its note under it.
	 */
	.notice:where(.notice--emphasis-decision) {
		padding-block: var(--so-space-sm) var(--so-space-lg);
	}
	:where(.notice--emphasis-decision) .notice__inner {
		gap: var(--so-space-sm) var(--so-space-lg);
		padding-block: var(--so-space-md) var(--so-space-lg);
		border-block-start: 0;
	}
	:where(.notice--emphasis-decision) .notice__head {
		align-items: center;
	}
	:where(.notice--emphasis-decision) .notice__mark {
		margin-block-start: 0;
	}
	/*
	 * On a decision line the mark says what the status means, not where it came from: solid while it can be had, half
	 * filled while pending, an outline once closed. A closed line reads muted, as a sold card does in a listing.
	 */
	:where(.notice--status-open) .notice__mark {
		border-style: solid;
		background: var(--so-color-brand);
	}
	:where(.notice--status-pending) .notice__mark {
		border-style: solid;
		background: linear-gradient(135deg, var(--so-color-brand) 50%, transparent 50%);
	}
	:where(.notice--status-closed) .notice__mark {
		border-style: solid;
		border-color: var(--notice-muted);
		background: transparent;
	}
	:where(.notice--status-closed) .notice__label,
	:where(.notice--status-closed) .notice__text {
		color: var(--notice-muted);
	}
	/* With no figure to lead it, a closed status is the line's news, so it is read at the page's size. */
	:where(.notice--emphasis-decision.notice--status-closed) .notice__label {
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-button-weight);
		letter-spacing: normal;
		text-transform: none;
		color: var(--so-color-text);
	}
	:where(.notice--emphasis-decision) .notice__text {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.notice__act {
		display: grid;
		gap: var(--so-space-xs);
		justify-items: start;
	}
	:where(.notice__act) :global(.notice__action) {
		justify-content: center;
		text-align: center;
	}
	.notice__note {
		max-width: 22rem;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		color: var(--notice-muted);
	}

	@media (min-width: 768px) {
		.notice__inner {
			grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr);
			align-items: baseline;
		}
		.notice__meta,
		.notice__figure {
			grid-column: 2;
		}
		/* A figure with no label starts at the content edge rather than leave the label's column empty. */
		:where(.notice--emphasis-figure .notice__inner:not(:has(.notice__head))) .notice__figure {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 1100px) {
		.notice__inner:where(:has(.notice__meta)) {
			grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr) auto;
		}
		.notice__meta {
			grid-column: 3;
			justify-content: flex-end;
			text-align: end;
		}
	}

	/*
	 * After the general columns, so a decision line keeps its third column for the action from tablet. The status, the
	 * figure's first line and the button share one line: each starts at the top, the status is centred in the button's
	 * height and the figure's first line is set down to the same centre, so the note under the button, or a figure on
	 * two lines, never lifts the button above the others.
	 */
	@media (min-width: 768px) {
		:where(.notice--emphasis-decision) .notice__inner {
			--notice-act-height: 48px;
			grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr) auto;
			align-items: start;
		}
		:where(.notice--emphasis-decision) .notice__head {
			min-height: var(--notice-act-height);
		}
		:where(.notice--emphasis-decision) .notice__figure {
			grid-column: 2;
			/* The figure's own line, so 1lh is the height of its first line. */
			font-size: var(--so-text-h3-size);
			line-height: var(--so-text-h3-line-height);
			padding-block-start: max(0px, calc((var(--notice-act-height) - 1lh) / 2));
		}
		/* With no status the figure starts at the content edge rather than leave the status column empty. */
		:where(.notice--emphasis-decision .notice__inner:not(:has(.notice__head))) .notice__figure {
			grid-column: 1 / span 2;
		}
		:where(.notice--emphasis-decision) .notice__act {
			grid-column: 3;
			justify-items: end;
			text-align: end;
		}
	}
	/* On a tablet the note keeps to a narrower measure, so the figure's column keeps room for a price on one line. */
	@media (min-width: 768px) and (max-width: 1099.98px) {
		:where(.notice--emphasis-decision) .notice__note {
			max-width: 16rem;
		}
	}
</style>
