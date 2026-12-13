<script>
	/**
	 * Logo strip, Mullion's credit line: a short label in the start rail and, beside it, the names or marks the owner
	 * gives, set as plain text or in one flat ink (a picture is drawn in greyscale), never in boxes and never counted.
	 * The wrapping row lets them flow; the ruled layout sets each on its own hairline, like a contact sheet. A mark with
	 * no picture shows its name as a wordmark. There is no ticker: the page stays still.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Worked with',
		logos = [],
		so_editing,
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
	// A blank entry has no credit to show. Keep the heading available while editing the list.
	const populated = $derived(Array.isArray(logos) && logos.some((entry) => has(entry?.name) || has(entry?.logo)));
</script>

{#if populated || so_editing === true}
<section
	class={[
		'logos',
		'so-section',
		`logos--tone-${variant_tone}`,
		`logos--layout-${variant_layout}`,
		so_o?.root,
		className
	]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['logos__inner', so_o?.container]}>
		{#if has(heading)}
			<div class={['logos__label', so_o?.headingRail]}>
				<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>
			</div>
		{/if}
		{#if has(logos)}
			<ul role="list" class={['logos__row', so_o?.row]}>
				{#each logos as logo (logo.id)}
					{#if has(logo.logo) || has(logo.name) || so_editing === true}
						<li class="logos__item">
							{#if has(logo.logo)}
								<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 18rem" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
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
{/if}

<style>
	.logos {
		container-type: inline-size;
		/* Its small pictures are never mounted, whatever the look does with photographs. */
		--so-space-mount: 0px;
		--so-color-mount: transparent;
		--logos-rule: color-mix(in srgb, currentColor 20%, transparent);
		--logos-muted: var(--so-color-muted);
		/* Compact by design: a credit line is a quiet interval between larger sections. */
		padding-block: var(--so-space-3xl);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.logos:where(.logos--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.logos:where(.logos--tone-inverse) {
		--logos-muted: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The Container part, hung from a hairline: the label above the names on a phone, in the first columns of the site
	   grid beside them from desktop up. The label's share of twelve columns is its split. */
	.logos__inner {
		--logos-split: 3;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block-start: var(--so-space-md);
		border-block-start: 1px solid var(--logos-rule);
	}
	.logos__label {
		min-width: 0;
	}
	.logos__heading {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--logos-muted);
	}

	/* The Logo row part: names and marks flowing on one baseline, as far apart as they need to be. */
	.logos__row {
		--logos-scale: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-lg) var(--so-space-xl);
		min-width: 0;
	}
	.logos__item {
		display: flex;
		align-items: center;
		min-width: 0;
	}
	/* A mark is one flat ink: greyscale. It is never clickable, so it has no hover. A mark that is dark on a clear ground
	   needs a light version from the owner on the dark tone; a filter that guessed would turn a solid ground white. */
	:where(.logos__item) :global(.logos__image) {
		width: auto;
		max-width: min(100%, 9rem * var(--logos-scale));
		height: calc(var(--so-space-xl) * var(--logos-scale));
		object-fit: contain;
		filter: grayscale(1);
	}
	.logos__wordmark {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		color: inherit;
		overflow-wrap: anywhere;
	}

	/* The ruled layout: each name on a hairline of its own, in as many columns as fit. */
	:where(.logos--layout-ruled) .logos__row {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 11rem), 1fr));
		gap: 0 var(--so-grid-gutter);
	}
	:where(.logos--layout-ruled) .logos__item {
		min-height: var(--so-space-3xl);
		padding-block: var(--so-space-xs);
		border-block-end: 1px solid var(--logos-rule);
	}

	@container (min-width: 58rem) {
		.logos__inner {
			--logos-columns: max(2, var(--so-grid-columns));
			--logos-rail: round(max(1, min(var(--logos-columns) - 1, var(--logos-columns) * var(--logos-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--logos-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.logos__label {
			grid-column: 1 / span var(--logos-rail);
		}
		.logos__row {
			grid-column: calc(var(--logos-rail) + 1) / -1;
		}
		/* A row with no label beside it starts at the first column. */
		:where(.logos__inner:not(:has(.logos__label))) .logos__row {
			grid-column: 1 / -1;
		}
	}
</style>
