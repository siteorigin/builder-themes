<script>
	/**
	 * Ruled names: a quiet line of names between two hairlines.
	 *
	 * The strong move: nothing is drawn but the names, set in sans between a hairline above and below under a small label,
	 * so the strip reads like a masthead's list of contributors, not a wall of logos. A name with a picture shows it as a
	 * single-tone mark of the same height. The Ticker layout is a still row in Octavo (no motion; speed and direction
	 * are kept for the contract and do nothing here).
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Publications we read',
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
	/* Each tone paints its ground and sets the rule, muted-text and kicker colours the rest of the block reads. */
	:where(.logos--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
		--logos-rule: var(--so-color-border);
		--logos-muted: var(--so-color-muted);
		--logos-kicker: var(--so-color-brand);
	}
	:where(.logos--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
		--logos-rule: var(--so-color-border);
		--logos-muted: var(--so-color-muted);
		--logos-kicker: var(--so-color-brand);
	}
	:where(.logos--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--logos-rule: color-mix(in srgb, currentColor 30%, transparent);
		--logos-muted: color-mix(in srgb, var(--so-color-on-inverse) 74%, var(--so-color-inverse));
		--logos-kicker: var(--so-color-accent);
	}

	/* Compact on purpose: a strip, not a section. */
	.logos {
		align-content: center;
		padding-block: var(--so-space-xl);
	}
	.logos__inner {
		display: grid;
		row-gap: var(--so-space-sm);
		width: 100%;
		max-width: calc(var(--so-container-content) + 2 * var(--so-container-gutter));
		margin-inline: auto;
		padding-inline: var(--so-container-gutter);
	}
	.logos__heading {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--logos-muted);
	}

	.logos__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-sm) var(--so-space-xl);
		padding-block: var(--so-space-md);
		border-block: 1px solid var(--logos-rule);
	}
	.logos__item {
		min-width: 0;
	}
	.logos__wordmark {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		display: block;
		text-transform: var(--so-text-h3-transform);
		color: var(--logos-muted);
	}

	/* A mark is one tone and one height, so no logo outweighs the others. */
	:where(.logos__item) :global(.logos__image) {
		width: auto;
		height: 1.75rem;
		max-width: 9rem;
		object-fit: contain;
		filter: grayscale(1);
	}
</style>
