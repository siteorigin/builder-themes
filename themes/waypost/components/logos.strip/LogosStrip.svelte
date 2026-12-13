<script>
	/**
	 * A ruled strip of local partners, memberships or stockists, for an owner who really has them. A short label hangs
	 * from the rule at the start, and the logos sit in hairline-divided cells beside it, every one in the same grey at the
	 * same height so no single brand shouts. A logo without a picture shows its name as a wordmark in the display face.
	 * Wrapping row lays the cells out in rows; One row keeps them on a single line that scrolls on a narrow screen.
	 * Nothing moves.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Local partners we send guests to',
		logos,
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

	const single = $derived(variant_layout === 'row');
	const names = $derived((logos ?? []).filter((logo) => has(logo.logo) || has(logo.name)));
</script>

<section
	class={['logos', 'so-section', `logos--tone-${variant_tone}`, `logos--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['logos__inner', so_o?.container]}>
		{#if has(heading)}
			<div class={['logos__label-column', so_o?.labelColumn]}>
				<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>
			</div>
		{/if}
		{#if names.length > 0}
			<ul class={['logos__row', !has(heading) && 'logos__row--alone', so_o?.row]} tabindex={single ? 0 : undefined} aria-label={single && has(heading) ? heading : undefined}>
				{#each logos ?? [] as logo (logo.id)}
					{#if names.includes(logo)}
						<li class={['logos__item', so_o?.cell, so_oi?.[logo.id]?.cell]}>
							{#if has(logo.logo)}
								<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 160px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
							{:else}
								<span data-so-text={so_text?.('logos.name', logo.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.logos {
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		align-content: center;
	}
	:where(.logos--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--logos-rule: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--logos-hair: var(--so-color-border);
		--logos-muted: var(--so-color-muted);
		--logos-filter: grayscale(1);
	}
	:where(.logos--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--logos-rule: color-mix(in srgb, var(--so-color-text) 55%, transparent);
		--logos-hair: color-mix(in srgb, var(--so-color-text) 22%, transparent);
		--logos-muted: var(--so-color-muted);
		--logos-filter: grayscale(1);
	}
	:where(.logos--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--logos-rule: color-mix(in srgb, var(--so-color-on-inverse) 55%, transparent);
		--logos-hair: color-mix(in srgb, var(--so-color-on-inverse) 24%, transparent);
		--logos-muted: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
		/* A logo on the dark ground is one flat light shape, so none depends on its own colours. */
		--logos-filter: grayscale(1) brightness(0) invert(1);
	}

	.logos__inner {
		--logos-split: 3;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--logos-rule);
	}
	.logos__label-column {
		min-inline-size: 0;
	}
	.logos__heading {
		max-width: 22em;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--logos-muted);
	}

	/* Cells divided by hairlines: each carries a rule at its start edge and its foot, and the list clips the first edge. */
	.logos__row {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		margin: 0;
		padding: 0;
		list-style: none;
		overflow: clip;
		min-width: 0;
	}
	.logos__item {
		display: flex;
		align-items: center;
		min-height: 5rem;
		margin-inline-start: -1px;
		padding: var(--so-space-sm) var(--so-space-md);
		border-inline-start: 1px solid var(--logos-hair);
		border-block-end: 1px solid var(--logos-hair);
		min-width: 0;
	}
	:where(.logos__item) :global(.logos__image) {
		display: block;
		width: auto;
		max-width: 100%;
		height: 2.5rem;
		object-fit: contain;
		object-position: start center;
		filter: var(--logos-filter);
		opacity: 0.85;
	}
	.logos__wordmark {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
	}

	/* One row: a single line of cells that scrolls inside the strip on a narrow screen. */
	:where(.logos--layout-row) .logos__row {
		display: flex;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-snap-type: x proximity;
		border-block-end: 1px solid var(--logos-hair);
	}
	:where(.logos--layout-row) .logos__item {
		flex: 1 0 11rem;
		border-block-end: 0;
		scroll-snap-align: start;
	}

	@media (min-width: 768px) {
		.logos__row {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.logos__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--logos-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.logos__row {
			grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		}
		/* No label: the cells take the whole width. */
		.logos__row--alone {
			grid-column: 1 / -1;
		}
	}
</style>
