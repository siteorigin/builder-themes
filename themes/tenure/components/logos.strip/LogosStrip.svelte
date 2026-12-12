<script>
	/**
	 * A register of memberships: a small label in the margin, and the bodies the firm belongs to set as a ruled list
	 * under an ink rule, each name in the serif or its mark at one height, with hairlines between. The single-line
	 * layout keeps them on one ruled line that scrolls sideways when it runs out of room; nothing in this theme moves
	 * by itself, so the ticker's speed and direction are kept for other themes and read by none of this one's styles.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Memberships and registrations',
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
		{#if has(heading)}<div class={['logos__rail', so_o?.headingRail]}><p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p></div>{/if}
		{#if has(logos)}
			<ul class={['logos__row', so_o?.row]}>
				{#each logos as logo (logo.id)}
					<li class={['logos__item', so_o?.logoItem]}>
						{#if has(logo.logo)}
							<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="160px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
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
	.logos {
		display: grid;
		align-content: center;
		padding-block: var(--so-space-2xl);
	}
	/* The colours the parts draw with, at no specificity, so each tone below sets its own. */
	:where(.logos) {
		--logos-mark: var(--so-color-brand);
		--logos-rule: var(--so-color-border);
	}
	:where(.logos--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.logos--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.logos--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--logos-mark: var(--so-color-accent);
		--logos-rule: color-mix(in srgb, currentColor 22%, transparent);
	}

	.logos__inner {
		--logos-heading-share: 3;
		display: grid;
		gap: var(--so-space-md);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.logos__heading {
		color: var(--logos-mark);
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
	}

	/* The register: an ink rule at its head, each entry a cell closed by a hairline. */
	.logos__row {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
		column-gap: var(--so-grid-gutter);
		min-width: 0;
		border-block-start: 1px solid currentColor;
	}
	.logos__item {
		display: flex;
		align-items: center;
		min-width: 0;
		min-height: 4.5rem;
		padding-block: var(--so-space-md);
		border-block-end: 1px solid var(--logos-rule);
	}
	.logos__wordmark {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: anywhere;
	}
	:where(.logos__item) :global(.logos__image) {
		width: auto;
		max-width: 10rem;
		height: 2.5rem;
		object-fit: contain;
		object-position: 0 50%;
	}

	/* One ruled line, entries parted by upright hairlines; it scrolls sideways rather than wrapping. */
	:where(.logos--layout-ticker) .logos__row {
		display: flex;
		overflow-x: auto;
		scrollbar-width: thin;
		border-block-end: 1px solid var(--logos-rule);
	}
	:where(.logos--layout-ticker) .logos__item {
		flex: none;
		padding-inline: var(--so-space-lg);
		border-block-end: 0;
		border-inline-start: 1px solid var(--logos-rule);
	}
	:where(.logos--layout-ticker) .logos__item:where(:first-child) {
		padding-inline-start: 0;
		border-inline-start: 0;
	}
	:where(.logos--layout-ticker) .logos__wordmark {
		white-space: nowrap;
	}

	@media (min-width: 1024px) {
		.logos__inner {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
		}
		.logos__rail {
			grid-column: 1 / span var(--logos-heading-share);
		}
		.logos__heading {
			padding-block-start: var(--so-space-md);
		}
		.logos__row {
			grid-column: calc(var(--logos-heading-share) + 1) / -1;
		}
		:where(.logos__inner) > .logos__row:where(:only-child) {
			grid-column: 1 / -1;
		}
	}
</style>
