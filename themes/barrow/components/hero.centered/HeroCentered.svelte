<script>
	/** One shop sign between two pictures. On a phone the two meet above the title. */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'New in',
		heading = 'Layers for cooler days',
		headingLevel = 'h1',
		headingEntrance = 'none',
		lead = 'Shirts, overshirts and soft wool knits to wear together.',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		first = { src: null, alt: '' },
		last = { src: null, alt: '' },
		slot_products = undefined,
		variant_height = 'default',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_px = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const primary = $derived(has(primaryLabel) && has(primaryLink));
	const secondary = $derived(has(secondaryLabel) && has(secondaryLink));
	const hasActions = $derived(primary || secondary);
	const hasContent = $derived(has(eyebrow) || has(heading) || has(lead) || hasActions || has(note));
	const pictured = $derived(has(first) || has(last));
	const empty = $derived(!pictured && !hasContent && !slot_products);
</script>

<section
	class={['hero', 'so-section', `hero--tone-${variant_tone}`, `hero--layout-${variant_layout}`, `hero--height-${variant_height}`, pictured && 'hero--pictured', empty && 'hero--empty', so_px?.root && 'so-px', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	{#if so_px?.root}<span class="so-px-layer" aria-hidden="true"></span>{/if}
	{#if hasContent || pictured}
		<div class={['hero__stage', has(first) && 'hero__stage--first', has(last) && 'hero__stage--last', !hasContent && 'hero__stage--pictures', so_o?.stage]}>
			{#if has(first)}
				<div class="hero__frame hero__frame--first">
					<SoImage image={first} eager={so_eager} frame={so_px?.first} sizes="auto, (min-width: 54rem) 30vw, 100vw" class={['hero__photo', so_o?.first]} />
				</div>
			{/if}
			{#if hasContent}
				<div class={['hero__inner', so_o?.container]}>
					<div class={['hero__content', so_o?.content]}>
						{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['hero__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
						{#if has(heading)}
							<svelte:element
								data-so-text={so_text?.('heading')}
								this={headingLevel}
								class={['hero__heading', so_o?.heading]}
								data-appear={headingEntrance === 'words' ? 'words' : undefined}
							>{heading}</svelte:element>
						{/if}
						{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['hero__lead', so_o?.lead]}>{lead}</p>{/if}
						{#if hasActions}
							<div class={['hero__actions', so_o?.actions]}>
								{#if primary}
									<SoLink data-so-text={so_text?.('primaryLabel')} link={primaryLink} appearance="primary" class={['hero__primary', so_o?.action]}>{primaryLabel}</SoLink>
								{/if}
								{#if secondary}
									<SoLink data-so-text={so_text?.('secondaryLabel')} link={secondaryLink} appearance="secondary" class={['hero__secondary', so_o?.secondaryAction]}>{secondaryLabel}</SoLink>
								{/if}
							</div>
						{/if}
						{#if has(note)}<p data-so-text={so_text?.('note')} class={['hero__note', so_o?.note]}>{note}</p>{/if}
					</div>
				</div>
			{/if}
			{#if has(last)}
				<div class="hero__frame hero__frame--last">
					<SoImage image={last} eager={so_eager && !has(first)} frame={so_px?.last} sizes="auto, (min-width: 54rem) 30vw, 100vw" class={['hero__photo', so_o?.last]} />
				</div>
			{/if}
		</div>
	{/if}
	{#if slot_products}<div class="hero__products">{@render slot_products()}</div>{/if}
</section>

<style>
	.hero {
		container: sign / inline-size;
		min-width: 0;
		overflow-wrap: anywhere;
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.hero:where(.hero--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.hero:where(.hero--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.hero:where(.hero--tone-brand) {
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}

	:global(:where(html:not([data-so-editing]))) .hero--empty {
		display: none !important;
	}
	.hero__stage {
		--sign-share: 23;
		--sign-padding: var(--so-space-section);
		--sign-picture: clamp(10rem, 40cqi, 22rem);
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		min-width: 0;
	}
	:where(.hero--height-band) .hero__stage {
		--sign-padding: var(--so-space-opening, var(--so-space-xl));
		--sign-picture: clamp(8rem, 32cqi, 15rem);
	}
	:where(.hero--height-screen) .hero__stage {
		min-height: 100svh;
	}
	.hero__frame {
		position: relative;
		grid-column: 1 / -1;
		grid-row: 1;
		min-width: 0;
		min-height: var(--sign-picture);
		overflow: hidden;
		background: var(--so-color-picture-mat, var(--so-color-surface-alt));
	}
	:where(.hero__stage--first.hero__stage--last) .hero__frame--first {
		grid-column: 1;
	}
	:where(.hero__stage--first.hero__stage--last) .hero__frame--last {
		grid-column: 2;
	}
	:where(.hero__frame) :global(.hero__photo) {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.hero__inner {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 100%;
		min-width: 0;
		max-width: var(--so-container-content);
		margin-inline: auto;
		padding-block: var(--sign-padding);
		padding-inline: var(--so-container-gutter);
	}
	.hero__content {
		container: sign-copy / inline-size;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--so-space-xs);
		width: 100%;
		min-width: 0;
		text-align: center;
	}
	:where(.hero--layout-start) .hero__inner,
	:where(.hero--layout-start) .hero__content {
		align-items: start;
		text-align: start;
	}
	.hero__products {
		min-width: 0;
	}

	/* Reserve a slice only for pictures that exist. A cleared title leaves the photographs together. */
	@container sign (min-width: 54rem) {
		.hero__stage:where(:not(.hero__stage--pictures)) {
			--sign-start: 0%;
			--sign-end: 0%;
			--sign-picture: clamp(15rem, 28cqi, 28rem);
			grid-template-columns: var(--sign-start) minmax(0, 1fr) var(--sign-end);
		}
		.hero__stage--first:where(:not(.hero__stage--pictures)) {
			--sign-start: calc(var(--sign-share) * 1%);
		}
		.hero__stage--last:where(:not(.hero__stage--pictures)) {
			--sign-end: calc(var(--sign-share) * 1%);
		}
		:where(.hero--height-band) .hero__stage {
			--sign-picture: 12rem;
		}
		:where(.hero__stage:not(.hero__stage--pictures)) .hero__frame--first {
			grid-column: 1;
		}
		:where(.hero__stage:not(.hero__stage--pictures)) .hero__frame--last {
			grid-column: 3;
		}
		.hero__inner {
			grid-column: 2;
			grid-row: 1;
		}
	}

	.hero__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.hero--tone-inverse) .hero__eyebrow {
		color: var(--so-color-accent);
	}
	:where(.hero--tone-brand) .hero__eyebrow {
		color: var(--so-color-on-brand);
	}

	.hero__heading {
		max-width: min(100%, 16em);
		text-wrap: balance;
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
	}

	.hero__lead {
		max-width: min(100%, 32em);
		text-wrap: pretty;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--so-color-muted);
	}

	/* Stack the links as soon as the copy column becomes narrow, even inside a wide page. */
	.hero__actions {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--so-space-xs);
		width: 100%;
		margin-block-start: var(--so-space-md);
	}
	:where(.hero__actions) :global(.hero__primary),
	:where(.hero__actions) :global(.hero__secondary) {
		width: 100%;
		max-width: 100%;
	}

	.hero__note {
		margin-block-start: var(--so-space-md);
		max-width: min(100%, 34em);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		text-transform: var(--so-text-small-transform, none);
		color: var(--so-color-muted);
	}

	/* On a dark ground the quiet text keeps the ground's colour, softened; on brand it takes the brand's own. */
	:where(.hero--tone-inverse) .hero__lead,
	:where(.hero--tone-inverse) .hero__note {
		color: var(--so-color-on-inverse);
		opacity: 0.86;
	}
	:where(.hero--tone-brand) .hero__lead,
	:where(.hero--tone-brand) .hero__note {
		color: var(--so-color-on-brand);
	}

	@container sign-copy (min-width: 30rem) {
		.hero__actions {
			flex-direction: row;
			flex-wrap: wrap;
			align-items: center;
			justify-content: center;
		}
		:where(.hero--layout-start) .hero__actions {
			justify-content: start;
		}
		:where(.hero__actions) :global(.hero__primary),
		:where(.hero__actions) :global(.hero__secondary) {
			width: fit-content;
		}
	}

	@container sign-copy (max-width: 27rem) {
		:where(.hero--pictured) .hero__heading {
			font-size: var(--so-text-h1-size);
		}
	}
	.hero__actions:where(:first-child),
	.hero__note:where(:first-child) {
		margin-block-start: 0;
	}
</style>
