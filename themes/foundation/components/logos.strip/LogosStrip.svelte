<script>
	/**
	 * Logo strip: client, partner or stockist logos under a short label, every one in the same grey at the same optical
	 * size, so no single brand shouts. A logo without an image shows its name as a wordmark.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Cafés, clinics and homes we have designed for',
		logos = [],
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

<section class={['logos', 'so-section', `logos--tone-${variant_tone}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class="logos__inner">
		{#if has(heading)}<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>{/if}
		{#if has(logos)}
			<ul class={['logos__row', so_o?.row]}>
				{#each logos as logo (logo.id)}
					<li class="logos__item">
						{#if has(logo.logo)}
							<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, (min-width: 1024px) 120px, (min-width: 768px) 108px, 96px" class="logos__image" />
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
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.logos:where(.logos--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.logos:where(.logos--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.logos__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.logos__heading {
		max-width: 36em;
		margin-inline: auto;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-align: center;
		color: var(--so-color-muted);
	}
	:where(.logos--tone-inverse) .logos__heading {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Two to a row on a phone, three on a tablet, then one centred row that wraps. */
	.logos__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--so-space-lg) 0;
	}
	.logos__item {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 50%;
		min-width: 0;
		min-height: 44px;
		padding-inline: var(--so-space-2xs);
	}

	/* One height and one grey for every logo, whatever its proportions or colours. */
	:where(.logos__item) :global(.logos__image) {
		width: auto;
		height: 32px;
		min-height: 0;
		max-width: 96px;
		object-fit: contain;
		filter: grayscale(1) contrast(1.15) opacity(0.7);
	}
	:where(.logos--tone-inverse .logos__item) :global(.logos__image) {
		filter: brightness(0) invert(1) opacity(0.72);
	}

	.logos__wordmark {
		font-family: var(--so-font-display);
		font-size: calc(var(--so-text-h3-size) * 1.1);
		line-height: 1.2;
		font-weight: 500;
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		text-align: center;
		color: var(--so-color-muted);
	}
	:where(.logos--tone-inverse) .logos__wordmark {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	@media (min-width: 768px) and (max-width: 1023.98px) {
		.logos__row {
			max-width: 640px;
			margin-inline: auto;
		}
		.logos__item {
			width: 33.333%;
		}
		:where(.logos__item) :global(.logos__image) {
			height: 36px;
			max-width: 108px;
		}
	}

	@media (min-width: 1024px) {
		.logos {
			padding-block: var(--so-space-3xl);
		}
		.logos__inner {
			gap: var(--so-space-xl);
		}
		.logos__row {
			max-width: 1000px;
			margin-inline: auto;
			gap: var(--so-space-xl) var(--so-space-2xl);
		}
		.logos__item {
			width: auto;
			padding-inline: 0;
		}
		:where(.logos__item) :global(.logos__image) {
			height: 40px;
			max-width: 120px;
		}
		.logos__wordmark {
			font-size: calc(var(--so-text-h3-size) * 1.25);
		}
	}
</style>
