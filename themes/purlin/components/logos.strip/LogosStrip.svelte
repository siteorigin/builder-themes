<script>
	/**
	 * Logo strip, plain: a short label over a list of names or logos; a logo without an image shows its name as a
	 * wordmark. Its layout (a wrapping row or a ticker) is a modifier class, and with Ticker so are its speed and
	 * direction. It keeps the contract and carries no design: redesign it in the theme's own language.
	 *
	 * The plain list holds still. A redesign that moves the ticker adds the motion only once scripts run and the visitor
	 * has not asked for less of it, keeps it still in the editor's Edit mode (so_editing), gives it a button that pauses
	 * and plays it (WCAG 2.2.2), and hides any copy of the row that closes the loop from assistive technology (inert).
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Names we work with',
		logos,
		speed = 'standard',
		direction = 'start',
		variant_tone = 'default',
		variant_layout = 'wrap',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const ticker = $derived(variant_layout === 'ticker');
</script>

<section
	class={[
		'logos',
		'so-section',
		`logos--tone-${variant_tone}`,
		`logos--layout-${variant_layout}`,
		ticker && `logos--speed-${speed}`,
		ticker && `logos--direction-${direction}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['logos__inner', so_o?.container]}>
		{#if has(heading)}<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>{/if}
		{#if has(logos)}
			<ul class={['logos__row', so_o?.row]}>
				{#each logos as logo (logo.id)}
					<li class="logos__item">
						{#if has(logo.logo)}
							<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 100vw" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
						{:else}
							<span data-so-text={so_text?.('logos.name', logo.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	/*
	 * Purlin's names strip: who we work with or buy from, quietly. A small marked label over a hairline-ruled band of
	 * wordmarks or logos in a wrapping row. It looks right with one entry or six, and the ticker layout is the same still row.
	 */
	:where(.logos--tone-default) { background-color: var(--so-color-background); color: var(--so-color-text); }
	:where(.logos--tone-muted) { background-color: var(--so-color-surface-alt); color: var(--so-color-text); }
	:where(.logos--tone-inverse) { background-color: var(--so-color-inverse); color: var(--so-color-on-inverse); }
	:where(.logos) {
		--logos-rule: var(--so-color-border);
		--logos-quiet: var(--so-color-muted);
		--logos-field: var(--so-color-surface);
	}
	.logos {
		align-content: center;
		padding-block: var(--so-space-section);
	}
	:where(.logos--tone-inverse) {
		--logos-rule: color-mix(in srgb, currentColor 26%, transparent);
		--logos-quiet: color-mix(in srgb, currentColor 80%, transparent);
		--logos-field: color-mix(in srgb, currentColor 8%, transparent);
	}
	.logos__inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-xl);
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.logos__eyebrow {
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
	.logos__eyebrow::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.logos__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		font-weight: var(--so-text-h2-weight);
		line-height: var(--so-text-h2-line-height);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		font-stretch: var(--so-container-display-lettering, normal);
		text-wrap: balance;
	}
	.logos__lead { max-width: 34em; font-size: var(--so-text-lead-size); line-height: var(--so-text-lead-line-height); letter-spacing: var(--so-text-lead-tracking); color: var(--logos-quiet); text-wrap: pretty; }

	/* Names we work with or buy from, as a quiet ruled band: a small label, then the wordmarks or logos across, still. The
	   ticker layout is the same row: nothing here moves. */
	.logos__inner { gap: var(--so-space-md); }
	.logos__heading {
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
		color: var(--logos-quiet);
	}
	.logos__heading::before { content: ''; flex: none; width: 0.6em; height: 0.6em; background: var(--so-eyebrow-mark, var(--so-color-accent)); }
	.logos__row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--so-space-md) var(--so-space-xl); margin: 0; padding: var(--so-space-lg) 0; list-style: none; border-block: 1px solid var(--logos-rule); }
	.logos__item { display: flex; align-items: center; min-width: 0; min-height: 2.5rem; }
	:where(.logos__item) :global(.logos__image) { display: block; width: auto; max-width: 9rem; height: 2.5rem; object-fit: contain; object-position: start; }
	:where(.logos__item) :global(.so-img--placeholder) { width: 6rem; min-height: 0; aspect-ratio: 3 / 2; border-radius: var(--so-radius-sm); }
	.logos__wordmark { font-family: var(--so-text-h3-family); font-size: var(--so-text-h3-size); font-weight: var(--so-text-h2-weight); line-height: 1.1; letter-spacing: var(--so-text-h3-tracking); color: var(--logos-quiet); overflow-wrap: anywhere; }
	@media (forced-colors: active) { .logos__eyebrow::before { background: Highlight; } }
</style>
