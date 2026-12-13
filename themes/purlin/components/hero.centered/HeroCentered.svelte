<script>
	/**
	 * Text-only hero: an eyebrow, a heading, supporting copy, up to two actions and a short note under them, with
	 * no picture. Purlin sets it start-aligned, and its layout option centres it.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Harbour Bay',
		heading = 'A plumber for the small jobs',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Tell us where the leak is and which suburb you’re in. We’ll call to arrange a visit.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = 'Monday to Friday, 7:30 to 17:00',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const primary = $derived(has(primaryLabel) && (has(primaryLink?.href) || so_editing));
	const secondary = $derived(has(secondaryLabel) && (has(secondaryLink?.href) || so_editing));
	const hasActions = $derived(primary || secondary);
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note));
</script>

<section
	class={['hero', 'so-section', !so_editing && !hasContent && !so_px?.root && !so_o?.root && 'hero--empty', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, so_px?.root && 'so-px', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	<div class={['hero__container', so_o?.container]}>
		{#if hasContent}
			<div class={['hero__content', so_o?.content]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element
						this={headingLevel}
						data-so-text={so_text?.('heading')}
						data-appear={headingEntrance === 'words' ? 'words' : undefined}
						class={['hero__heading', so_o?.heading]}
					>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
				{#if hasActions}
					<div class={['hero__actions', so_o?.actions]}>
						{#if primary}
							<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__action', so_o?.action]}>{primaryLabel}</SoLink>
						{/if}
						{#if secondary}
							<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__action', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
						{/if}
					</div>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's text-only hero: the same language as the split hero (marked eyebrow, Archivo display, start-aligned)
	 * for a page that opens on words alone. It sits at the start edge in a reading-friendly measure and only centres
	 * when its Layout option says so. The brand and dark tones paint the section; the base stylesheet sets the ink for
	 * buttons and links on them.
	 */
	:where(.hero--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.hero--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.hero--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.hero--tone-brand) {
		background-color: var(--so-color-sign, var(--so-color-brand));
		color: var(--so-color-on-sign, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-sign-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-sign-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 88%, var(--so-surface-ink-text));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 72%, transparent);
		--so-eyebrow-mark: var(--so-color-sign-mark, var(--so-color-accent));
	}

	.hero:where(.hero--empty) { display: none; }
	.hero { position: relative; padding-block: var(--so-space-2xl) var(--so-space-section); align-content: center; }
	.hero__container {
		position: relative;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.hero__content { display: grid; gap: var(--so-space-md); max-width: 52rem; min-width: 0; }
	.hero__eyebrow {
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		font-stretch: var(--so-container-label-lettering, normal);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.hero__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.hero__heading {
		--hero-size: 100;
		font-family: var(--so-text-display-family);
		font-size: calc(var(--so-text-display-size) * var(--hero-size) / 100);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.hero__lead {
		max-width: 36em;
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse, .hero--tone-brand) .hero__lead { color: color-mix(in srgb, currentColor 84%, transparent); }
	.hero__actions { display: flex; flex-wrap: wrap; gap: var(--so-space-sm); margin-block-start: var(--so-space-sm); }
	.hero__note {
		max-width: 36em;
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.hero--tone-inverse, .hero--tone-brand) .hero__note { color: color-mix(in srgb, currentColor 78%, transparent); }

	/* Centred: the same stack, on the middle of the page. */
	:where(.hero--layout-centered) .hero__content { justify-items: center; margin-inline: auto; text-align: center; }
	:where(.hero--layout-centered) .hero__eyebrow { justify-content: center; }
	:where(.hero--layout-centered) .hero__lead, :where(.hero--layout-centered) .hero__note { margin-inline: auto; }
	:where(.hero--layout-centered) .hero__actions { justify-content: center; }

	@media (max-width: 599.98px) {
		.hero__actions { flex-direction: column; align-items: stretch; justify-self: stretch; }
		:where(.hero__actions) :global(.so-btn) { width: 100%; }
	}
	@media (min-width: 1024px) {
		.hero { padding-block: var(--so-space-3xl); }
	}
	@media (forced-colors: active) { .hero__eyebrow::before { background: Highlight; } }
</style>
