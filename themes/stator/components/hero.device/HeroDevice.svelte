<script>
	/**
	 * Device hero, for a mobile app: an eyebrow, a heading, supporting copy and the app's store buttons, beside one or
	 * two portrait screens set in a plain CSS-drawn phone (a neutral bezel, no maker's name, notch or logo) on a quiet
	 * stage. The top of the app stays in view even when the stage cuts the bottom of a screen.
	 *
	 * Only stores that have a link are drawn: one button gives a balanced hero, none gives the copy and the phone alone
	 * (the note under the buttons goes with them). In the editor's Edit mode every store with a label stays, so a new
	 * one can be found and given its link. The buttons are the theme's own and never copy a store's badge; a site that
	 * needs official badge artwork supplies it itself.
	 *
	 * Each screen keeps its own proportions within the range of a phone (9:16 until it loads, or with no picture).
	 * The second screen shows only where the stage is wide enough for both at a readable
	 * size; anywhere narrower the first is shown alone, rather than two shrunk into a mosaic. With no picture at all the
	 * published hero is the copy alone (the empty phone stays in the editor's Edit mode, to be filled); with only the
	 * second, it is the one shown.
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
	const intro = $derived(has(eyebrow) || has(heading) || has(lead));
	const copy = $derived(intro || shown.length > 0);
	// The screens shown: in Edit both slots as set (an empty one is a phone to fill); published, the pictures there are.
	// The first phone shows with its picture, or empty in Edit to be filled; the second whenever it has one, standing
	// alone in the first's place when the first is not shown.
	const first = $derived(has(image) || !!so_editing);
	const second = $derived(has(imageSecondary));
	const pair = $derived(first && second);
	const cropped = $derived(variant_tone === 'stage' && (first || second) && !has(caption));
	const sizes = $derived(variant_tone === 'stage' && variant_layout !== 'centered' && copy ? '(min-width: 1024px) 340px, 280px' : '280px');
</script>

<section
	class={['device', 'so-section', `device--tone-${variant_tone}`, `device--layout-${copy ? variant_layout : 'centered'}`, cropped && 'device--cropped', !first && !second && 'device--bare', so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['device__container', so_o?.container]}>
		{#if copy}
			<div class={['device__content', so_o?.content]}>
				{#if intro}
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
							{#each stores ?? [] as store (store.id)}
								{#if shown.includes(store)}
									<li class="device__item">
										<SoLink link={store.link} appearance="secondary" class={['device__store', so_o?.store, so_oi?.[store.id]?.store]} data-platform={store.platform}>
											<SoIcon name="download" class="device__icon" />
											<span data-so-text={so_text?.('stores.label', store.id)} class="device__store-label">{store.label}</span>
										</SoLink>
									</li>
								{/if}
							{/each}
						</ul>
						{#if has(storesNote)}<p data-so-text={so_text?.('storesNote')} class={['device__note', so_o?.storesNote]}>{storesNote}</p>{/if}
					</div>
				{/if}
			</div>
		{/if}

		{#if first || second}
			<figure class={['device__figure', so_o?.figure]}>
				<div class={['device__stage', so_o?.stage]}>
					<div class={['device__phones', so_o?.phones]}>
						{#if first}
							<div class={['device__phone', so_o?.phone]}>
								<SoImage {image} eager={so_eager} {sizes} class={['device__screen', so_o?.screen]} />
							</div>
						{/if}
						{#if second}
							<div class={['device__phone', pair && 'device__phone--second', so_o?.phoneSecondary]}>
								<SoImage image={imageSecondary} eager={so_eager && !first} {sizes} class={['device__screen', so_o?.screenSecondary]} />
							</div>
						{/if}
					</div>
				</div>
				{#if has(caption)}<figcaption data-so-text={so_text?.('caption')} class={['device__caption', so_o?.caption]}>{caption}</figcaption>{/if}
			</figure>
		{/if}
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

	/* Stage: the whole opening is Stator's stage, a field of colour with fine rings, and the phones rise out of its
	   foot. It sets the colours drawn on it, as the base stylesheet does for the tones it names. */
	:where(.device--tone-stage) {
		background-color: var(--so-color-stage, var(--so-color-brand));
		background-image: repeating-radial-gradient(
			circle at 78% 110%,
			transparent 0 calc(var(--so-space-stage-ring, 72px) - 1.5px),
			var(--so-color-stage-line, transparent) calc(var(--so-space-stage-ring, 72px) - 1px) var(--so-space-stage-ring, 72px)
		);
		color: var(--so-color-on-stage, var(--so-color-on-brand));
		--so-surface-ink: var(--so-color-stage-action, var(--so-color-on-brand));
		--so-surface-ink-text: var(--so-color-on-stage-action, var(--so-color-brand-strong));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-color-stage-action, var(--so-color-on-brand)) 88%, var(--so-color-stage, var(--so-color-brand)));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 60%, transparent);
	}

	/* The top inset is the screenshot hero's, so every hero's eyebrow starts at the same height. */
	.device {
		align-content: center;
		padding-block-start: min(var(--so-space-section), var(--so-space-3xl));
		padding-block-end: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
	}

	/* The copy's share of twelve columns beside the devices, from desktop up (a split, docs/SVELTE.md). */
	.device__container {
		--device-split: 5;
		display: flex;
		flex-direction: column;
		row-gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	@media (min-width: 1024px) {
		:where(.device:not(.device--layout-centered, .device--bare)) .device__container {
			--device-columns: max(2, var(--so-grid-columns));
			--device-span: round(max(1, min(var(--device-columns) - 1, var(--device-columns) * var(--device-split) / 12)), 1);
			--device-line: calc(var(--device-span) + 1);
			display: grid;
			grid-template-columns: repeat(var(--device-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: center;
		}
		:where(.device:not(.device--layout-centered, .device--bare)) .device__content {
			grid-row: 1;
			grid-column: 1 / var(--device-line);
		}
		:where(.device:not(.device--layout-centered, .device--bare)) .device__figure {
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
	:where(.device--bare) .device__content {
		max-width: 40rem;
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
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		line-height: var(--so-text-display-line-height);
		font-weight: var(--so-text-display-weight);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform);
		max-width: 14em;
	}

	.device__lead {
		margin-block-start: var(--so-space-xs);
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
		--so-btn-bg: var(--so-color-text);
		--so-btn-bg-hover: color-mix(in srgb, var(--so-color-text) 86%, var(--so-color-background));
		--so-btn-fg: var(--so-color-background);
		flex: 1 1 auto;
		min-height: 52px;
		justify-content: flex-start;
		gap: var(--so-space-sm);
		padding-inline: var(--so-space-md);
		border-color: var(--so-color-text);
		box-shadow: none;
	}
	:where(.device--tone-inverse .device__item) :global(.device__store) {
		--so-btn-bg: var(--so-color-on-inverse);
		--so-btn-bg-hover: color-mix(in srgb, var(--so-color-on-inverse) 86%, var(--so-color-inverse));
		--so-btn-fg: var(--so-color-inverse);
		border-color: var(--so-color-on-inverse);
	}
	:where(.device--tone-stage .device__item) :global(.device__store) {
		--so-btn-bg: var(--so-surface-ink);
		--so-btn-bg-hover: var(--so-surface-ink-hover);
		--so-btn-fg: var(--so-surface-ink-text);
		border-color: transparent;
	}
	/* On a phone a store button is the row's width, its icon and label centred as the other heroes' buttons are. */
	@media (max-width: 479.98px) {
		:where(.device__item) :global(.device__store) {
			justify-content: center;
		}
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
		gap: var(--so-space-md);
		width: 100%;
	}

	/* A slim dark edge clips each screen to the inside of the phone's corners. */
	.device__phone {
		--device-bezel: calc(var(--so-space-2xs) * 1.5);
		container-type: inline-size;
		flex: 0 1 auto;
		width: 17rem;
		min-width: 0;
		overflow: clip;
		border: var(--device-bezel) solid var(--so-color-inverse);
		border-radius: var(--so-radius-device, 2.75rem);
		background: var(--so-color-inverse);
		/* A faint ring in the ground's ink: lost against a dark bezel on a light stage, it keeps the silhouette on a dark
		   style's stage. */
		box-shadow: 0 0 0 1px color-mix(in srgb, var(--so-color-text) 14%, transparent), var(--so-shadow-sm);
	}
	:where(.device--tone-inverse) .device__phone {
		border-color: color-mix(in srgb, var(--so-color-on-inverse) 28%, var(--so-color-inverse));
		background: color-mix(in srgb, var(--so-color-on-inverse) 28%, var(--so-color-inverse));
	}
	/* Keep a phone screenshot whole. Crop a landscape picture or a very long scrolling capture to a phone. */
	:where(.device__phone) :global(.device__screen) {
		width: 100%;
		aspect-ratio: auto 9 / 16;
		min-height: 150cqi;
		max-height: 240cqi;
		object-fit: cover;
		object-position: top;
		border: 0;
	}
	/* The second screen sits a step lower, so the pair reads as two views and not a stack. */
	:where(.device__phones) .device__phone--second {
		margin-block-start: var(--so-space-2xl);
	}
	/* Two phones need the room for two at 15rem (and the gap); with less the stage shows the first alone, at 17.5rem. */
	.device__stage {
		container-type: inline-size;
	}
	@container (max-width: 33rem) {
		.device__phone--second {
			display: none;
		}
		.device__phone {
			width: 17.5rem;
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
		width: 100%;
		margin-inline: auto;
		text-align: center;
	}

	:where(.device--tone-stage) .device__eyebrow,
	:where(.device--tone-stage) .device__lead,
	:where(.device--tone-stage) .device__note,
	:where(.device--tone-stage) .device__caption {
		color: color-mix(in srgb, var(--so-color-on-stage, var(--so-color-on-brand)) 84%, var(--so-color-stage, var(--so-color-brand)));
	}

	/* On the stage the phones need no panel of their own: larger, standing on the foot of the opening, which crops them. */
	:where(.device--tone-stage) .device__stage {
		padding: 0;
		border-radius: 0;
		background: none;
	}
	:where(.device--tone-stage) .device__phone {
		width: min(17.5rem, 100%);
		border-color: color-mix(in srgb, var(--so-color-inverse) 92%, black);
		background: color-mix(in srgb, var(--so-color-inverse) 92%, black);
		box-shadow: var(--so-shadow-frame, var(--so-shadow-lg));
	}
	.device:where(.device--cropped) {
		padding-block-end: 0;
		overflow: clip;
	}
	:where(.device--cropped) .device__figure {
		max-height: 27rem;
	}
	@media (min-width: 1024px) {
		.device:where(.device--cropped:not(.device--layout-centered)) {
			padding-block-start: 0;
		}
		:where(.device--cropped:not(.device--layout-centered)) .device__container {
			min-height: 46rem;
		}
		:where(.device--cropped:not(.device--layout-centered)) .device__content {
			padding-block: var(--so-space-xl);
		}
		:where(.device--tone-stage:not(.device--layout-centered)) .device__phone {
			width: min(21.25rem, 100%);
		}
		/* Only the phones can run past the foot. The copy sets the height if it needs more room.
		   With a caption, show the full figure in normal flow. */
		:where(.device--cropped:not(.device--layout-centered)) .device__figure {
			contain: size;
			align-self: stretch;
			justify-content: safe center;
			max-height: none;
			padding-block-start: var(--so-space-xl);
		}
		:where(.device--cropped:not(.device--layout-centered)) .device__stage {
			flex: none;
		}
		:where(.device--cropped .device__phones) .device__phone--second {
			margin-block-start: calc(var(--so-space-2xl) * 4);
		}
	}
</style>
