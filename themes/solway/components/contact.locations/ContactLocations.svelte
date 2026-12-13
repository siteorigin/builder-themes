<script>
	/**
	 * One entry per place, including the way in. The name, access notes and ways to get there stay together
	 * whether the visitor sees a pair of rooms, a directory or a single address on a phone.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Where to find us',
		headingLevel = 'h2',
		lead = '',
		items,
		showImages = true,
		crop = 'landscape',
		showIcons = true,
		variant_tone = 'default',
		variant_layout = 'rows',
		variant_intro = 'stacked',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		so_eager = false,
		class: className = ''
	} = $props();

	const shown = $derived((items ?? []).filter((item) => has(item.name) || has(item.address) || so_editing));
	// Avoid half a page of blank paper when one neighbour has a picture and the other does not.
	// The affected pair takes full rows. Any other pairs can still sit side by side.
	const pairs = $derived(variant_layout === 'pair' ? shown.filter((item, index) => {
		const other = shown[index % 2 ? index - 1 : index + 1];
		return other && (!showImages || has(item.image) === has(other.image));
	}) : []);
	// With no section heading, keep its level for the items. Reserve Heading 1 for the page title.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + (has(heading) || headingLevel === 'h1' ? 1 : 0), 6)}`);
	const CLOCK_RANGE =
		/((?<![\p{N}:.])\p{Nd}{1,2}(?:[:.]\p{Nd}{2})?(?:[ \u00a0\u202f]?[AaPp]\.?[Mm]\.?)?(?:[ \t\u00a0\u202f]*[–—-][ \t\u00a0\u202f]*|[ \t\u00a0\u202f]+to[ \t\u00a0\u202f]+)\p{Nd}{1,2}(?:[:.]\p{Nd}{2})?(?:[ \u00a0\u202f]?[AaPp]\.?[Mm]\.?)?(?![\p{L}\p{N}:]))/u;
</script>

{#if shown.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['locations', 'so-section', `locations--tone-${variant_tone}`, `locations--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['locations__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['locations__intro', variant_intro === 'headline' && 'locations__intro--headline', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['locations__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['locations__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['locations__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<ul class={['locations__list', so_o?.list]} role="list" data-pair={pairs.length > 0 || undefined}>
				{#each items as item (item.id)}
					{#if shown.includes(item)}
						{@const directions = has(item.directionsLabel) && has(item.directionsLink)}
						{@const contact = has(item.contactLabel) && has(item.contactLink)}
						<li data-row={!pairs.includes(item) || undefined} class={['locations__location', so_o?.location, so_oi?.[item.id]?.location]}>
							<div class={['locations__place', so_o?.place, so_oi?.[item.id]?.place]}>
								{#if has(item.name)}
									<svelte:element this={itemHeading} data-so-text={so_text?.('items.name', item.id)}
										class={['locations__name', so_o?.name, so_oi?.[item.id]?.name]}>{item.name}</svelte:element>
								{/if}
								{#if has(item.address)}
									<p data-so-text={so_text?.('items.address', item.id)} class={['locations__address', so_o?.address, so_oi?.[item.id]?.address]}>{item.address}</p>
								{/if}
								{#if has(item.arrival)}
									<p data-so-text={so_text?.('items.arrival', item.id)} class={['locations__arrival', so_o?.arrival, so_oi?.[item.id]?.arrival]}>{item.arrival}</p>
								{/if}
							</div>
							{#if has(item.hours) || has(item.access)}
								<div class={['locations__details', so_o?.details, so_oi?.[item.id]?.details]}>
									{#if has(item.hours)}
										<p class="locations__line">
											{#if showIcons}<SoIcon name="clock" class="locations__glyph" />{/if}
											<span data-so-text={so_text?.('items.hours', item.id)} class={['locations__hours', so_o?.hours, so_oi?.[item.id]?.hours]}>{#each String(item.hours).split(CLOCK_RANGE) as part, n (n)}{#if n % 2}<bdo dir="ltr" class="locations__time">{part}</bdo>{:else}{part}{/if}{/each}</span>
										</p>
									{/if}
									{#if has(item.access)}
										<p class="locations__line">
											{#if showIcons}<SoIcon name="accessibility" class="locations__glyph" />{/if}
											<span data-so-text={so_text?.('items.access', item.id)} class={['locations__access', so_o?.access, so_oi?.[item.id]?.access]}>{item.access}</span>
										</p>
									{/if}
								</div>
							{/if}
							{#if showImages && has(item.image)}
								<div data-crop={crop} class={['locations__frame', so_o?.frame, so_oi?.[item.id]?.frame]}>
									<SoImage image={item.image} eager={so_eager && shown[0] === item} sizes="auto, (min-width: 1024px) 50vw, 100vw" class={['locations__image', so_o?.image, so_oi?.[item.id]?.image]} />
								</div>
							{/if}
							{#if directions || contact}
								<div class={['locations__actions', so_o?.actions, so_oi?.[item.id]?.actions]}>
									{#if directions}
										<SoLink data-so-text={so_text?.('items.directionsLabel', item.id)} link={item.directionsLink} appearance="text" class={['locations__directions', so_o?.directions, so_oi?.[item.id]?.directions]}>{item.directionsLabel}</SoLink>
									{/if}
									{#if contact}
										<SoLink data-so-text={so_text?.('items.contactLabel', item.id)} link={item.contactLink} appearance="text" class={['locations__contact', so_o?.contact, so_oi?.[item.id]?.contact]}>{item.contactLabel}</SoLink>
									{/if}
								</div>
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
	.locations {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
		align-content: center;
	}
	.locations:where(.locations--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.locations:where(.locations--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.locations__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.locations__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
	}
	:where(.locations--tone-inverse) .locations__eyebrow {
		color: var(--so-color-accent);
	}
	.locations__heading {
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
		max-width: var(--so-container-reading);
		text-wrap: balance;
	}
	:where(.locations__intro--headline) .locations__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-transform: var(--so-text-h1-transform, none);
	}
	.locations__lead {
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		margin-block-start: var(--so-space-xs);
		max-width: 27em;
		color: var(--so-color-muted);
	}
	:where(.locations--tone-inverse) .locations__lead {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.locations:where(.locations--tone-opening) {
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	:where(.locations--tone-opening) .locations__eyebrow {
		color: var(--so-color-opening-label, var(--so-color-brand));
	}
	:where(.locations--tone-opening) .locations__lead {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}

	.locations__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xl);
		max-width: var(--so-container-content);
		margin-inline: auto;
		container-type: inline-size;
	}
	.locations__list {
		--locations-picture: 32;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
	}
	.locations__location {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
		padding-block: var(--so-space-lg);
		min-width: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 22%, transparent);
	}
	.locations__place,
	.locations__details {
		display: flex;
		flex-direction: column;
		min-width: 0;
		gap: var(--so-space-xs);
	}
	.locations__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
		max-width: 27em;
	}
	.locations__address,
	.locations__hours,
	.locations__access,
	.locations__arrival {
		white-space: pre-line;
		max-width: 27em;
	}
	.locations__arrival {
		color: var(--so-color-muted);
	}
	:where(.locations--tone-opening) .locations__arrival {
		color: var(--so-color-on-opening-muted, var(--so-color-muted));
	}
	:where(.locations--tone-inverse) .locations__arrival {
		color: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
	}
	.locations__line {
		display: flex;
		align-items: start;
		gap: var(--so-space-xs);
	}
	:where(.locations__line) :global(.locations__glyph) {
		flex: none;
		width: 1.2em;
		height: 1.2em;
		margin-block-start: 0.2em;
		color: var(--so-surface-ink, var(--so-color-brand));
	}
	.locations__time {
		display: inline-block;
		max-width: 100%;
		vertical-align: bottom;
	}
	.locations__frame {
		order: 1;
		width: 100%;
		aspect-ratio: 3 / 2;
		overflow: hidden;
		border-radius: var(--so-radius-lg);
	}
	.locations__frame:where([data-crop='square']) {
		aspect-ratio: 1;
	}
	:where(.locations__frame) :global(.locations__image) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	:where(.locations__frame[data-crop='whole']) :global(.locations__image) {
		object-fit: contain;
	}
	.locations__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-xs) var(--so-space-lg);
		align-items: center;
	}
	:where(.locations__actions) :global(.locations__contact),
	:where(.locations__actions) :global(.locations__directions) {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
	}

	/* Keep two sites together when comparing. An unpaired last site takes a full row. */
	@container (min-width: 44rem) {
		.locations__intro:where(.locations__intro--headline:has(.locations__heading):has(.locations__lead)) {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: first baseline;
		}
		:where(.locations__intro--headline) .locations__eyebrow {
			grid-column: 1 / -1;
		}
		:where(.locations__intro--headline:has(.locations__heading)) .locations__lead {
			margin-block-start: 0;
		}
		.locations__list:where([data-pair]) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.locations__location:where([data-row]) {
			display: grid;
			grid-column: 1 / -1;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: start;
		}
		.locations__location:where([data-row]:has(.locations__frame)) {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) calc(var(--locations-picture) * 1%);
		}
		:where(.locations__location[data-row]) .locations__frame {
			grid-column: 3;
			grid-row: 1;
		}
		:where(.locations__location[data-row]:has(.locations__actions)) .locations__frame {
			grid-row: 1 / span 2;
		}
		:where(.locations__location[data-row]) .locations__actions {
			grid-column: 1 / 3;
		}
		.locations__place:where(:not(:has(+ .locations__details))) {
			grid-column: 1 / 3;
		}
		:where(.locations__location:not([data-row])) .locations__frame {
			margin-block-start: auto;
		}
		:where(.locations--layout-directory) .locations__location {
			padding-block: var(--so-space-md);
		}
	}
</style>
