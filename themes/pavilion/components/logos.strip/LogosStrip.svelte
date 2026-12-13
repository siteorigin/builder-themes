<script>
	/**
	 * Logo strip, in Pavilion's language, and quiet: a short label beside a hairline-ruled row of names or logos, every
	 * logo one height and grey by default, a logo without a picture shown as its name in plain type. It is optional by design:
	 * a site places it only with names its owner has leave to show, and with no logos it draws nothing at all (the
	 * editor still shows its label, so there is something to select and fill).
	 *
	 * Pavilion never moves a strip of its own accord, so Ticker is a held-still layout: the same row on a white panel.
	 * Its Speed and Direction have nothing to move, and are kept for the contract.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Where we meet',
		logos,
		speed = 'standard',
		direction = 'start',
		variant_tone = 'default',
		variant_layout = 'wrap',
		variant_treatment = 'mono',
		so_text,
		so_oi,
		so_editing,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/** A logo shows its picture, else its name; one with neither is left out of the published row. */
	const filled = (logo) => has(logo.logo) || has(logo.name);
	const shown = $derived((logos ?? []).some(filled) || !!so_editing);
	/** A label longer than two lines of its narrow column would read as a column of small bold text beside the row, so it
	 * goes above the row instead. */
	const longLabel = $derived(has(heading) && String(heading).trim().length > 36);
</script>

{#if shown}
	<section
		class={['logos', 'so-section', `logos--tone-${variant_tone}`, `logos--layout-${variant_layout}`, `logos--treatment-${variant_treatment}`, longLabel && 'logos--long-label', so_o?.root, className]}
		id={so_id}
		data-appear={so_appear}
		data-appear-stagger={so_stagger}
	>
		<div class={['logos__inner', so_o?.container]}>
			{#if has(heading)}<p data-so-text={so_text?.('heading')} class={['logos__heading', so_o?.heading]}>{heading}</p>{/if}
			{#if has(logos)}
				<ul role="list" class={['logos__row', 'so-surface', so_o?.row]}>
					{#each logos as logo (logo.id)}
						{#if filled(logo) || so_editing}
							{@const named = has(logo.name) || (has(logo.logo?.alt) && !logo.logo?.decorative)}
							<li class={['logos__item', so_o?.tile, so_oi?.[logo.id]?.tile]}>
								<SoLink appearance="plain" link={named ? logo.link : null} aria-label={has(logo.link) && has(logo.logo) && has(logo.name) ? logo.name : undefined} class="logos__mark">
									{#if has(logo.logo)}
										<SoImage image={logo.logo} fallbackAlt={logo.name} sizes="auto, 160px" class={['logos__image', so_o?.logo, so_oi?.[logo.id]?.logo]} />
									{:else}
										<span data-so-text={so_text?.('logos.name', logo.id)} class={['logos__wordmark', so_o?.wordmark, so_oi?.[logo.id]?.wordmark]}>{logo.name}</span>
									{/if}
								</SoLink>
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
		padding-block: var(--so-space-2xl);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		/* A minimum height set on the section leaves room; the content sits in the middle of it. */
		align-content: center;
	}
	.logos:where(.logos--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.logos:where(.logos--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	/* The label, then the row, between two hairlines; the label beside the row from tablets up. */
	.logos__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block: var(--so-space-lg);
		border-block: 1px solid var(--so-color-border);
	}
	:where(.logos--tone-inverse) .logos__inner {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, transparent);
	}
	.logos__heading {
		max-width: 20em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--so-color-muted);
	}
	:where(.logos--tone-inverse) .logos__heading {
		color: var(--so-color-on-inverse);
		opacity: 0.82;
	}

	.logos__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-md) var(--so-space-xl);
		min-width: 0;
	}
	.logos__item {
		display: flex;
		align-items: center;
		min-width: 0;
		min-height: 44px;
	}

	/* Keep even a long venue name inside its cell, including when its destination is cleared. */
	:where(.logos__item) :global(.logos__mark) {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 44px;
		min-width: min(100%, 44px);
		max-width: 100%;
	}
	:where(.logos__item) :global(a.logos__mark) {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	/* One height for every logo, whatever its proportions or colours. */
	:where(.logos__item) :global(.logos__image) {
		width: auto;
		height: 32px;
		min-height: 0;
		max-width: min(100%, 120px);
		object-fit: contain;
		filter: grayscale(1) contrast(1.15) opacity(0.7);
	}
	/* A name with no picture, in plain heading type. */
	.logos__wordmark {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: 1.2;
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		/* The muted ink, quieter than the text and still readable on every ground (4.5:1 and over). */
		color: var(--so-color-muted);
		min-width: 0;
		overflow-wrap: anywhere;
	}
	:where(.logos--tone-inverse) .logos__wordmark {
		color: var(--so-color-on-inverse);
		opacity: 0.78;
	}

	/* Ticker, held still: the row on a white panel, its logos spread across it. */
	:where(.logos--layout-ticker) .logos__row {
		justify-content: space-between;
		padding: var(--so-space-md) var(--so-space-lg);
		background: var(--so-color-surface);
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
	}
	:where(.logos--layout-ticker) .logos__inner {
		border-block: 0;
		padding-block: 0;
	}
	:where(.logos--layout-ticker) .logos__item {
		color: var(--so-color-text);
	}
	:where(.logos--layout-ticker) .logos__wordmark {
		color: var(--so-color-muted);
		opacity: 1;
	}

	@media (min-width: 768px) {
		.logos__inner {
			flex-direction: row;
			align-items: center;
			gap: var(--so-space-xl);
		}
		.logos__heading {
			flex: 0 0 12em;
		}
		.logos__row {
			flex: 1 1 0;
		}
		:where(.logos--layout-ticker) .logos__inner {
			flex-direction: column;
			align-items: stretch;
			gap: var(--so-space-md);
		}
		:where(.logos--layout-ticker) .logos__heading {
			flex: none;
		}
		/* A long label sits above the row, on the row's start edge, at a reading measure. */
		:where(.logos--long-label) .logos__inner {
			flex-direction: column;
			align-items: stretch;
			gap: var(--so-space-md);
		}
		:where(.logos--long-label) .logos__heading {
			flex: none;
			max-width: 36em;
		}
	}
	@media (min-width: 1024px) {
		.logos {
			padding-block: var(--so-space-3xl);
		}
	}

	/* A joined strip: every name has its own cell, the same height, on shared hairlines. */
	.logos__inner:where(:not(.logos--layout-ticker *)) {
		padding-block: 0;
		border-block: 0;
	}
	.logos__row:where(:not(.logos--layout-ticker *)) {
		align-items: stretch;
		gap: 1px;
		overflow: hidden;
		border: var(--so-border-default);
		border-radius: var(--so-radius-md);
		/* The hairlines are the row's ground between the cells; padding round the cells is the panel's own white. */
		background: linear-gradient(var(--so-color-border), var(--so-color-border)) content-box, var(--so-color-surface);
	}
	.logos__item:where(:not(.logos--layout-ticker *)) {
		flex: 1 1 9rem;
		justify-content: center;
		min-height: 5.5rem;
		padding: var(--so-space-md);
		background: var(--so-color-surface);
		color: var(--so-color-text);
		text-align: center;
	}
	.logos__wordmark:where(:not(.logos--layout-ticker *)) {
		color: var(--so-color-text);
		opacity: 1;
	}
	:where(.logos--treatment-colour .logos__item) :global(.logos__image) {
		filter: none;
	}
</style>
