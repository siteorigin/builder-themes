<script>
	/**
	 * Device hero, for a mobile app: an eyebrow, a heading, supporting copy and the app's store buttons, beside one or
	 * two portrait screens set in a plain CSS-drawn phone (a neutral bezel, no maker's name, notch or logo) on a quiet
	 * stage. Screens are shown at 9:16, filled from their top edge so the top of the app is what shows.
	 *
	 * Only stores that have a link are drawn: one button gives a balanced hero, none gives the copy and the phone alone
	 * (the note under the buttons goes with them). In the editor's Edit mode every store with a label stays, so a new
	 * one can be found and given its link. The buttons are the theme's own and never copy a store's badge; a site that
	 * needs official badge artwork supplies it itself.
	 *
	 * On a phone-width screen the second screen is left out and the first is shown at a readable size, rather than two
	 * shrunk into a mosaic.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Mobile app',
		heading = 'Your team’s tasks, in your pocket',
		headingLevel = 'h1',
		lead = 'See what is due, pick up a task and mark it done from your phone, wherever the work happens.',
		stores = [],
		storesNote = 'Requires iOS 16 or Android 10.',
		image = { src: null, alt: '' },
		imageSecondary = { src: null, alt: '' },
		caption = '',
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		so_editing = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const shown = $derived((stores ?? []).filter((s) => has(s.label) && (so_editing || has(s.link))));
	const second = $derived(has(imageSecondary));
</script>

<section
	class={['device', 'so-section', `device--tone-${variant_tone}`, `device--layout-${variant_layout}`, second && 'device--two', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['device__container', so_o?.container]}>
		<div class={['device__content', so_o?.content]}>
			{#if has(eyebrow) || has(heading) || has(lead)}
				<div class={['device__intro', so_o?.intro]}>
					{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['device__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
					{#if has(heading)}
						<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['device__heading', so_o?.heading]}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['device__lead', so_o?.lead]}>{lead}</p>{/if}
				</div>
			{/if}
			{#if shown.length}
				<div class={['device__get', so_o?.get]}>
					<ul class={['device__stores', so_o?.stores]}>
						{#each shown as store (store.id)}
							<li class="device__item">
								<SoLink link={store.link} appearance="secondary" class={['device__store', so_o?.store, so_oi?.[store.id]?.store]} data-platform={store.platform}>
									<SoIcon name="download" class="device__icon" />
									<span data-so-text={so_text?.('stores.label', store.id)} class="device__store-label">{store.label}</span>
								</SoLink>
							</li>
						{/each}
					</ul>
					{#if has(storesNote)}<p data-so-text={so_text?.('storesNote')} class={['device__note', so_o?.storesNote]}>{storesNote}</p>{/if}
				</div>
			{/if}
		</div>

		<figure class={['device__figure', so_o?.figure]}>
			<div class={['device__stage', so_o?.stage]}>
				<div class={['device__phones', so_o?.phones]}>
					<div class={['device__phone', so_o?.phone]}>
						<SoImage {image} eager={so_eager} sizes="(min-width: 1024px) 240px, 60vw" class={['device__screen', so_o?.screen]} />
					</div>
					{#if second}
						<div class={['device__phone', 'device__phone--second', so_o?.phoneSecondary]}>
							<SoImage image={imageSecondary} sizes="(min-width: 1024px) 240px, 40vw" class={['device__screen', so_o?.screenSecondary]} />
						</div>
					{/if}
				</div>
			</div>
			{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['device__caption', so_o?.caption]}>{caption}</figcaption>{/if}
		</figure>
	</div>
</section>

<style>
	:where(.device--tone-default) {
		background-color: var(--so-color-background);
		color: var(--so-color-text);
	}
	:where(.device--tone-muted) {
		background-color: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	:where(.device--tone-inverse) {
		background-color: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}

	.device {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}

	/* The copy's share of twelve columns beside the devices, from desktop up (a split, docs/SVELTE.md). */
	.device__container {
		--device-split: 6;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-2xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	@media (min-width: 1024px) {
		:where(.device:not(.device--layout-centered)) .device__container {
			--device-columns: max(2, var(--so-grid-columns));
			--device-span: round(max(1, min(var(--device-columns) - 1, var(--device-columns) * var(--device-split) / 12)), 1);
			--device-line: calc(var(--device-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--device-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: center;
		}
		:where(.device:not(.device--layout-centered)) .device__content {
			grid-row: 1;
			grid-column: 1 / var(--device-line);
		}
		:where(.device:not(.device--layout-centered)) .device__figure {
			grid-row: 1;
			grid-column: var(--device-line) / -1;
		}
	}

	.device__content {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		min-width: 0;
	}
	:where(.device--layout-centered) .device__content {
		align-items: center;
		max-width: 48rem;
		margin-inline: auto;
		text-align: center;
	}

	.device__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	:where(.device--layout-centered) .device__intro {
		align-items: center;
	}

	.device__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform);
		color: var(--so-color-muted);
	}
	:where(.device--tone-inverse) .device__eyebrow {
		color: var(--so-color-accent);
	}

	.device__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform);
		max-width: 14em;
	}

	.device__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--so-color-muted);
		max-width: 30em;
	}
	:where(.device--tone-inverse) .device__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 78%, var(--so-color-inverse));
	}

	/* The store buttons and their note: one group. Equal buttons share a row up to a cap and stack on a phone. */
	.device__get {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
	}
	.device__stores {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
	}
	:where(.device--layout-centered) .device__stores {
		justify-content: center;
	}
	.device__item {
		display: flex;
		flex: 1 1 12rem;
		max-width: 15rem;
		min-width: 0;
	}
	@media (max-width: 479.98px) {
		.device__item {
			max-width: none;
		}
	}
	:where(.device__item) :global(.device__store) {
		--so-btn-bg: var(--so-color-inverse);
		--so-btn-bg-hover: var(--so-btn-bg);
		--so-btn-fg: var(--so-color-on-inverse);
		flex: 1 1 auto;
		min-height: 52px;
		justify-content: flex-start;
		gap: var(--so-space-sm);
		padding-inline: var(--so-space-md);
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 20%, var(--so-color-inverse));
		box-shadow: none;
	}
	:where(.device--tone-inverse .device__item) :global(.device__store) {
		--so-btn-bg: var(--so-color-on-inverse);
		--so-btn-fg: var(--so-color-inverse);
		border-color: var(--so-color-on-inverse);
	}
	:where(.device__item) :global(.device__icon) {
		flex: none;
	}
	.device__store-label {
		min-width: 0;
		overflow-wrap: anywhere;
		text-align: start;
	}
	.device__note {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.device--tone-inverse) .device__note {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
	}

	/* The devices sit on a quiet stage: a shade of the alternate ground, never a hue swing. */
	.device__figure {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.device__stage {
		display: flex;
		justify-content: center;
		padding-block: var(--so-space-xl);
		padding-inline: var(--so-space-md);
		border-radius: var(--so-radius-lg);
		background: color-mix(in srgb, var(--so-color-surface-alt) 70%, var(--so-color-background));
	}
	:where(.device--tone-muted) .device__stage {
		background: color-mix(in srgb, var(--so-color-surface-alt) 60%, var(--so-color-surface));
	}
	:where(.device--tone-inverse) .device__stage {
		background: color-mix(in srgb, var(--so-color-on-inverse) 6%, var(--so-color-inverse));
	}
	.device__phones {
		display: flex;
		align-items: flex-start;
		justify-content: center;
		gap: var(--so-space-lg);
		width: 100%;
	}

	/* A neutral phone: a thick dark edge and generous corners, with the screen clipped to the inner curve. */
	.device__phone {
		--device-bezel: var(--so-space-xs);
		flex: 0 1 15rem;
		min-width: 0;
		overflow: clip;
		border: var(--device-bezel) solid var(--so-color-inverse);
		border-radius: calc(var(--so-radius-lg) * 3);
		background: var(--so-color-inverse);
		box-shadow: var(--so-shadow-md);
	}
	:where(.device--tone-inverse) .device__phone {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, var(--so-color-inverse));
		background: color-mix(in srgb, var(--so-color-on-inverse) 28%, var(--so-color-inverse));
	}
	/* Portrait at 9:16, so a taller screenshot is cropped only at its foot, filled from the top of the picture so the top of the app is what shows. */
	:where(.device__phone) :global(.device__screen) {
		width: 100%;
		aspect-ratio: 9 / 16;
		object-fit: cover;
		object-position: top;
		border: 0;
	}
	/* The second screen sits a step lower, so the pair reads as two views and not a stack. */
	:where(.device__phones) .device__phone--second {
		margin-block-start: var(--so-space-2xl);
	}
	@media (max-width: 639.98px) {
		.device__phone--second {
			display: none;
		}
		.device__phone {
			flex-basis: 16rem;
		}
	}

	.device__caption {
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-muted);
	}
	:where(.device--tone-inverse) .device__caption {
		color: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
	}
	:where(.device--layout-centered) .device__caption {
		text-align: center;
	}
</style>
