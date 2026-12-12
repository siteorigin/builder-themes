<script>
	/**
	 * The marks of the bodies a practice belongs to, as the owner supplies them: a short label and a row of logos or,
	 * where a mark has no picture, its name set as a quiet wordmark. The row holds still and wraps; there is no moving
	 * ticker. With nothing to show the section renders nothing at all, label included.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Memberships and affiliations',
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

	const marks = $derived(Array.isArray(logos) ? logos.filter((logo) => has(logo.logo) || has(logo.name)) : []);
</script>

{#if marks.length > 0}
	<section
		class={['logos', 'so-section', `logos--tone-${variant_tone}`, `logos--layout-${variant_layout}`, so_o?.root, className]}
		id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
	>
		<div class={['logos__inner', so_o?.container]}>
			{#if has(heading)}<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>{/if}
			<ul class={['logos__row', so_o?.row]}>
				{#each logos ?? [] as logo (logo.id)}
					{#if marks.includes(logo)}
						<li class="logos__item">
							{#if has(logo.logo)}
								<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 100vw" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
							{:else}
								<span data-so-text={so_text?.('logos.name', logo.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		</div>
	</section>
{/if}

<style>
	/* A slimmer section than most: a label and a row, with less air above and below. */
	.logos {
		align-content: center;
		padding-block: calc(var(--so-space-section) * 0.5);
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
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.logos__heading {
		color: var(--so-color-muted);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	:where(.logos--tone-inverse) .logos__heading {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The row wraps, each mark at one height, quietly: a picture's own colours are kept, a wordmark is set in the
	   display face in the muted tone. */
	.logos__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-lg) var(--so-space-2xl);
	}
	.logos__item {
		display: flex;
		align-items: center;
		min-width: 0;
	}
	:where(.logos__item) :global(.logos__image) {
		width: auto;
		max-width: 10rem;
		height: 2.5rem;
		object-fit: contain;
	}
	.logos__wordmark {
		color: var(--so-color-muted);
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-lead-line-height);
	}
	:where(.logos--tone-inverse) .logos__wordmark {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}

	/* The Inline layout: from desktop the label sits beside the row instead of above it. */
	@media (min-width: 1024px) {
		:where(.logos--layout-inline) .logos__inner {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-2xl);
		}
		:where(.logos--layout-inline) .logos__heading {
			flex: none;
			max-width: 12rem;
		}
	}
</style>
