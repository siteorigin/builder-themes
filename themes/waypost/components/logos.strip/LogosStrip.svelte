<script>
	/**
	 * A ruled strip of local partners, memberships or stockists, for an owner who really has them. A short label hangs
	 * from the rule at the start and a wordmark stands in for a missing picture. The cells wrap or stay in a single
	 * row that the visitor can scroll. The strip never moves by itself.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Local partners we send guests to',
		logos,
		imageStyle = 'mono',
		showNames = false,
		centered,
		showRules = true,
		variant_tone = 'default',
		variant_layout = 'wrap',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const single = $derived(variant_layout === 'row');
	const names = $derived((Array.isArray(logos) ? logos : []).filter((logo) => has(logo?.logo) || has(logo?.name)));
	const scrollable = $derived(single && names.length > 1);
	const labelId = $props.id();
</script>

{#if names.length || has(heading) || so_editing}
	<section
		class={[
			'logos', 'so-section', `logos--tone-${variant_tone}`, `logos--layout-${variant_layout}`,
			`logos--images-${imageStyle}`, (centered ?? showNames) && 'logos--center', !showRules && 'logos--unruled',
			so_o?.root, className
		]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['logos__inner', so_o?.container]}>
			{#if has(heading)}
				<div class={['logos__label-column', so_o?.labelColumn]}>
					<p id={labelId} data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>
				</div>
			{/if}
			{#if names.length > 0}
				<ul class={['logos__row', !has(heading) && 'logos__row--alone', so_o?.row]} role="list" tabindex={scrollable ? 0 : undefined} aria-labelledby={has(heading) ? labelId : undefined}>
					{#each logos ?? [] as logo (logo.id)}
						{#if names.includes(logo)}
							{@const pictured = has(logo.logo)}
							{@const named = has(logo.name)}
							{@const accessible = named || (!logo.logo?.decorative && has(logo.logo?.alt))}
							<li class={['logos__item', so_o?.cell, so_oi?.[logo.id]?.cell]}>
								<SoLink card="div" class="logos__mark" link={accessible ? logo.link : undefined}>
									{#if pictured}
										<SoImage
											image={logo.logo}
											fallbackAlt={showNames && named ? '' : logo.name}
											aria-hidden={showNames && named ? 'true' : undefined}
											sizes="auto, 200px"
											class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]}
										/>
									{/if}
									{#if named && (!pictured || showNames)}
										<span data-so-text={so_text?.('logos.name', logo.id)} class={['logos__wordmark', pictured && 'logos__wordmark--caption', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
									{/if}
								</SoLink>
							</li>
						{/if}
					{/each}
				</ul>
			{/if}
		</div>
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.logos {
		overflow-wrap: anywhere;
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
		/* Invert the greys so a logo with a white background keeps
		   its lettering, as well as a transparent mark its outline. */
		--logos-filter: grayscale(1) invert(1) brightness(1.35);
		--logos-opacity: 1;
	}

	.logos:where(.logos--images-original, .logos--images-paper) {
		--logos-filter: none;
		--logos-opacity: 1;
	}
	.logos:where(.logos--unruled) {
		--logos-hair: transparent;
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
		--logos-height: 2.5;
		--logos-measure: 9;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--logos-measure) * 1rem), 1fr));
		margin: 0;
		padding: 0;
		list-style: none;
		overflow: clip;
		min-width: 0;
	}
	.logos__item {
		position: relative;
		display: flex;
		align-items: center;
		min-height: 5rem;
		margin-inline-start: -1px;
		padding: var(--so-space-sm) var(--so-space-md);
		border-inline-start: 1px solid var(--logos-hair);
		border-block-end: 1px solid var(--logos-hair);
		min-width: 0;
	}
	:where(.logos__item) :global(.logos__mark) {
		display: flex;
		flex-direction: column;
		align-items: start;
		justify-content: center;
		gap: var(--so-space-xs);
		min-block-size: 44px;
		min-inline-size: 0;
		width: 100%;
	}
	:where(.logos--center) :global(.logos__mark) {
		align-items: center;
		text-align: center;
	}
	/* A linked mark takes the whole cell. Keep its ring inside the
	   scrollport, including the first and last marks. */
	:where(.logos__item) :global(.logos__mark:where([href])::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.logos__item) :global(.logos__mark:where(:focus-visible)) {
		outline: none;
	}
	:where(.logos__item) :global(.logos__mark:where(:focus-visible)::after) {
		outline: 2px solid currentColor;
		outline-offset: -3px;
	}
	@media (hover: hover) {
		:where(.logos__item) :global(.logos__mark:where([href]:hover)::after) {
			border-block-end: 2px solid currentColor;
		}
	}
	:where(.logos__item) :global(.logos__image) {
		display: block;
		width: auto;
		max-width: 100%;
		height: calc(var(--logos-height) * 1rem);
		object-fit: contain;
		filter: var(--logos-filter);
		opacity: var(--logos-opacity, 0.85);
	}
	:where(.logos--images-paper) :global(.logos__image) {
		background: var(--so-color-sky-light, var(--so-color-surface));
		padding: var(--so-space-2xs);
	}
	.logos__wordmark {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
	}

	:where(:global(.logos__mark[href])) .logos__wordmark {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-decoration-color: color-mix(in srgb, currentColor 45%, transparent);
		text-underline-offset: 0.2em;
	}
	.logos__wordmark:where(.logos__wordmark--caption) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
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
		flex: 1 0 min(100%, (var(--logos-measure) + 2) * 1rem);
		border-block-end: 0;
		scroll-snap-align: start;
	}

	@media (min-width: 1024px) {
		.logos:where(.logos--images-original, .logos--images-paper) {
		--logos-filter: none;
		--logos-opacity: 1;
	}
	.logos:where(.logos--unruled) {
		--logos-hair: transparent;
	}

	.logos__inner {
			display: grid;
			grid-template-columns: minmax(0, calc((100% - var(--so-grid-gutter)) * var(--logos-split) / 12)) minmax(0, 1fr);
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.logos__label-column:where(:only-child) {
			grid-column: 1 / -1;
		}
		/* No label: the cells take the whole width. */
		.logos__row--alone {
			grid-column: 1 / -1;
		}
	}

	@media print {
		.logos__row:where(.logos--layout-row *) {
			display: grid;
			overflow: visible;
		}
	}
</style>
