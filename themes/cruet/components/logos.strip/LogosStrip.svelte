<script>
	/**
	 * Logo strip, Cruet's ruled row of names: a short label in a rail beside the suppliers, makers or places the kitchen
	 * works with, between two dotted hairlines. A name without a picture is set as a wordmark in the display face; the
	 * names run on one line of type parted by small olive diamonds and wrap like text. With no names the strip is not
	 * drawn at all, label included. It is still: Cruet has no ticker, so nothing moves.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Suppliers we cook with',
		logos,
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();
</script>

{#if has(logos)}
	<section
		class={['logos', 'so-section', `logos--tone-${variant_tone}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['logos__inner', so_o?.container]}>
			{#if has(heading)}
				<div class={['logos__label', so_o?.labelColumn]}>
					<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>
				</div>
			{/if}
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
		color: var(--logos-name);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}

	/* The names run as one line of type, wrapping like text, each parted from the next by a small olive diamond. */
	.logos__row {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		min-width: 0;
	}
	.logos__item {
		display: inline-block;
		max-width: 100%;
	}
	:where(.logos__item:not(:last-child))::after {
		content: '';
		display: inline-block;
		inline-size: var(--so-space-xs);
		block-size: var(--so-space-xs);
		margin-inline: var(--so-space-md);
		vertical-align: middle;
		transform: rotate(45deg);
		background: var(--logos-mark);
	}
	/* On a phone the names are a list, one to a line, with no mark left hanging at a line's end. */
	@media (max-width: 479.98px) {
		.logos__row {
			display: grid;
			gap: var(--so-space-xs);
		}
		:where(.logos__item:not(:last-child))::after {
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
		max-width: 9rem;
		vertical-align: middle;
		object-fit: contain;
	}

	/* From tablet the label stands in a rail at the start, its share of what the gutter leaves, the names beside it. */
	@media (min-width: 768px) {
		.logos__inner {
			display: grid;
			grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--logos-split) / 12) minmax(0, 1fr);
			align-items: center;
			column-gap: var(--so-grid-gutter);
			row-gap: var(--so-space-sm);
		}
		.logos__inner::before,
		.logos__inner::after {
			grid-column: 1 / -1;
		}
		.logos__label {
			grid-column: 1;
			grid-row: 2;
			min-width: 0;
		}
		.logos__row {
			grid-column: 2;
			grid-row: 2;
		}
		.logos__inner::after {
			grid-row: 3;
		}
	}
</style>
