<script>
	/**
	 * Status note: one slim band between hairlines for a plain statement about availability, prices or a change, with
	 * where the information comes from said in words (the kind: the owner, the booking provider, or an illustration).
	 * It starts at the content edge and is never a coloured alert box: a small square mark, hollow, solid or dashed by
	 * kind, sits beside the label so the source is not told by shape alone. The freshness line and the link show only
	 * when they are supplied, and a link without a label is not drawn.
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
		variant_tone = 'default',
		so_text,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const SOURCES = { owner: 'Maintained by the owner', provider: 'From the booking provider', illustrative: 'Illustrative' };
	const source = $derived(SOURCES[kind] ?? SOURCES.owner);
	const shown = $derived(has(label) || has(text) || has(updated) || has(linkLabel));
</script>

{#if shown}
	<section class={['notice', 'so-section', `notice--tone-${variant_tone}`, `notice--kind-${kind}`, so_o?.root, className]} id={so_id} aria-label={has(label) ? label : source}>
		<div class={['notice__inner', so_o?.inner]}>
			<div class="notice__head">
				<span class={['notice__mark', so_o?.mark]} aria-hidden="true"></span>
				<div class="notice__titles">
					{#if has(label)}<p data-so-text={so_text?.('label')} class={['notice__label', so_o?.label]}>{label}</p>{/if}
					<p class="notice__source">{source}</p>
				</div>
			</div>
			{#if has(text)}<p data-so-text={so_text?.('text')} class={['notice__text', so_o?.text]}>{text}</p>{/if}
			{#if has(updated) || has(linkLabel)}
				<div class="notice__meta">
					{#if has(updated)}<p data-so-text={so_text?.('updated')} class={['notice__updated', so_o?.updated]}>{updated}</p>{/if}
					{#if has(linkLabel)}<SoLink data-so-text={so_text?.('linkLabel')} {link} appearance="plain" class={['notice__link', so_o?.link]}>{linkLabel}</SoLink>{/if}
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	/* The tone is the ground behind the note; the hairlines above and below are the text colour at a low strength. */
	.notice {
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

	@media (min-width: 768px) {
		.notice__inner {
			grid-template-columns: minmax(11rem, 14rem) minmax(0, 1fr);
			align-items: baseline;
		}
		.notice__meta {
			grid-column: 2;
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
</style>
