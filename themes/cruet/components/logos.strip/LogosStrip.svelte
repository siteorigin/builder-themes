<script>
	/**
	 * Logo strip, Cruet's ruled row of names: a short label in a rail beside the suppliers, makers or places the kitchen
	 * works with, between two dotted hairlines. A name without a picture is set as a wordmark in the display face; the
	 * names run on one line of type parted by small olive diamonds and wrap like text. With no names the strip is not
	 * drawn at all, label included. It is still: Cruet has no ticker, so nothing moves.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Suppliers we cook with',
		logos,
		showNames = false,
		variant_layout = 'wrap',
		so_editing = false,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	// An unnamed logo may still be useful. A link needs words to describe its destination.
	const filled = (logo) => so_editing || has(logo?.name) || has(logo?.logo);
	const named = (logo) => has(logo.name) || (has(logo.logo) && !logo.logo.decorative && has(logo.logo.alt));
	const visible = $derived((logos ?? []).some(filled));
</script>

{#if visible || so_editing}
	<section
		class={['logos', 'so-section', `logos--tone-${variant_tone}`, `logos--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['logos__inner', has(heading) && variant_layout === 'wrap' && 'logos__inner--split', so_o?.container]}>
			{#if has(heading)}
				<div class={['logos__label', so_o?.labelColumn]}>
					<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>
				</div>
			{/if}
			<ul class={['logos__row', so_o?.row]} role="list">
				{#each logos ?? [] as logo (logo.id)}
					{#if filled(logo)}
						<li class="logos__item">
							<SoLink card="span" link={named(logo) ? logo.link : null} class="logos__supplier">
								{#if has(logo.logo)}
									<SoImage image={logo.logo} fallbackAlt={logo.name} aria-hidden={has(logo.name) ? 'true' : undefined}
										sizes="auto, 9rem" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
								{/if}
								{#if has(logo.name) || so_editing}
									<span data-so-text={so_text?.('logos.name', logo.id)}
										class={['logos__wordmark', has(logo.logo) && !showNames && 'so-visually-hidden', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>
										{logo.name}
									</span>
								{/if}
							</SoLink>
						</li>
					{/if}
				{/each}
			</ul>
		</div>
	</section>
{/if}

<style>
	/* Each tone paints its ground and the colours of the strip's hairlines and olive marks. */
	:where(.logos--tone-default) {
		--logos-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--logos-mark: var(--so-color-olive, var(--so-color-muted));
		--logos-name: var(--so-color-muted);
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.logos--tone-muted) {
		--logos-rule: color-mix(in srgb, var(--so-color-text) 38%, var(--so-color-border));
		--logos-mark: var(--so-color-olive, var(--so-color-muted));
		--logos-name: var(--so-color-muted);
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.logos--tone-inverse) {
		--logos-rule: color-mix(in srgb, var(--so-color-on-inverse) 40%, transparent);
		--logos-mark: var(--so-color-accent);
		--logos-name: color-mix(in srgb, var(--so-color-on-inverse) 82%, var(--so-color-inverse));
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* A compact band: the one strip a page can lose without noticing (DESIGN 3.3). */
	.logos {
		container-type: inline-size;
		min-inline-size: 0;
		align-content: center;
		padding-block: var(--so-space-xl);
	}
	.logos__inner {
		--logos-split: 3;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	/* The ruled band: a dotted hairline above and below the label and the names. */
	.logos__inner::before,
	.logos__inner::after {
		content: '';
		block-size: 0;
		border-block-start: 1px dotted var(--logos-rule);
	}
	.logos__inner::before {
		margin-block-end: var(--so-space-xs);
	}
	.logos__inner::after {
		order: 3;
		margin-block-start: var(--so-space-xs);
	}
	.logos__heading {
		margin: 0;
		color: var(--logos-name);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}

	/* Each diamond sits in the gap before its name. When the line wraps it falls just
	   outside the row, with room inside the clip for the focus ring on the first link. */
	.logos__row {
		--logos-gap: 9;
		--logos-space: max(var(--so-space-lg), calc(var(--logos-gap) * 0.25rem));
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--logos-space);
		min-inline-size: 0;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	:where(.logos--layout-wrap) .logos__row {
		overflow: clip;
		overflow-clip-margin: 6px;
	}
	.logos__item {
		position: relative;
		min-inline-size: 0;
		max-inline-size: 100%;
	}
	:where(.logos--layout-wrap) .logos__item:where(:not(:first-child))::before {
		content: '';
		position: absolute;
		inset-block-start: calc(50% - var(--so-space-xs) / 2);
		inset-inline-start: calc((var(--logos-space) + var(--so-space-xs)) / -2);
		inline-size: var(--so-space-xs);
		block-size: var(--so-space-xs);
		rotate: 45deg;
		background: var(--logos-mark);
	}
	:where(.logos__item) :global(.logos__supplier) {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-xs);
		max-inline-size: 100%;
		vertical-align: middle;
		color: var(--logos-name);
	}
	:where(.logos__item) :global(a.logos__supplier) {
		min-block-size: 44px;
		min-inline-size: 44px;
		text-decoration: underline;
		text-underline-offset: 0.2em;
		text-decoration-thickness: 1px;
	}
	@media (hover: hover) {
		:where(.logos__item) :global(a.logos__supplier:where(:hover)) {
			text-decoration-thickness: 2px;
		}
	}
	:where(.logos--layout-centered) .logos__inner,
	:where(.logos--layout-grid) .logos__inner {
		text-align: center;
	}
	:where(.logos--layout-centered) .logos__row {
		justify-content: center;
	}
	:where(.logos--layout-grid) .logos__row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 8rem), 1fr));
		row-gap: var(--so-space-lg);
	}
	@container (width < 30rem) {
		:where(.logos--layout-wrap) .logos__row {
			display: grid;
			grid-template-columns: minmax(0, 1fr);
		}
		:where(.logos--layout-wrap) .logos__item::before {
			content: none;
		}
	}
	.logos__wordmark {
		color: var(--logos-name);
		font-family: var(--so-text-menu-item-family, var(--so-text-h3-family));
		font-size: var(--so-text-menu-item-size, var(--so-text-h3-size));
		line-height: var(--so-text-menu-item-line-height, var(--so-text-h3-line-height));
		font-weight: var(--so-text-menu-item-weight, var(--so-text-h3-weight));
		letter-spacing: var(--so-text-menu-item-tracking, var(--so-text-h3-tracking));
		text-transform: var(--so-text-menu-item-transform, var(--so-text-h3-transform));
	}
	/* The runtime image is its own element, reached from the item at one class of weight. */
	:where(.logos__item) :global(.logos__image) {
		display: inline-block;
		width: auto;
		height: calc(var(--so-space-xl) + var(--so-space-xs));
		max-width: min(9rem, 100%);
		vertical-align: middle;
		object-fit: contain;
	}

	/* From tablet the label stands in a rail at the start, its share of what the gutter leaves, the names beside it. */
	@container (min-width: 48rem) {
		.logos__inner--split {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--logos-split) / 12) minmax(0, 1fr);
			align-items: center;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-sm);
		}
		.logos__inner--split::before,
		.logos__inner--split::after {
			grid-column: 1 / -1;
		}
		:where(.logos__inner--split) .logos__label {
			grid-column: 1;
			grid-row: 2;
			min-width: 0;
		}
		:where(.logos__inner--split) .logos__row {
			grid-column: 2;
			grid-row: 2;
		}
		.logos__inner--split::after {
			grid-row: 3;
		}
	}
</style>
