<script>
	/**
	 * Nearby places as a ruled list with owner-supplied distances. Each row is a kind label (Walk, Food, Beach), the
	 * place's name (a link when it has one), a line or two of text, and its distance at the end edge in tabular numerals,
	 * exactly as the owner wrote it. `rows` sets the heading in a rail beside one wide list; `columns` puts the list in
	 * two columns under the heading. A row without a distance simply has none.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = '',
		heading = 'Around Alder House',
		headingLevel = 'h2',
		lead = 'A few places we send guests to, from a riverside walk to the village market.',
		items,
		note = 'Distances are supplied by the owner and are approximate.',
		variant_layout = 'rows',
		variant_tone = 'default',
		so_text,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const hasIntro = $derived(has(eyebrow) || has(heading) || has(lead));
	const places = $derived((items ?? []).filter((item) => has(item.name)));
	/** Each place's name sits one level below the section's heading (Heading 6 at most), so the outline skips none. */
	const placeHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section
	class={['guide', 'so-section', `guide--tone-${variant_tone}`, `guide--layout-${variant_layout}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class="guide__inner">
		{#if hasIntro}
			<div class={['guide__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['guide__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['guide__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['guide__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if places.length > 0 || has(note)}
			<div class="guide__main">
				{#if places.length > 0}
					<ul class={['guide__list', so_o?.list]}>
						{#each places as place (place.id)}
							<li class={['guide__item', so_o?.item, so_oi?.[place.id]?.item]}>
								{#if has(place.kind)}<p data-so-text={so_text?.('items.kind', place.id)} class={['guide__kind', so_o?.kind]}>{place.kind}</p>{/if}
								<svelte:element this={placeHeading} class={['guide__name', so_o?.name, so_oi?.[place.id]?.name]}>
									{#if has(place.link)}
										<SoLink link={place.link} appearance="plain" class="guide__link"><span data-so-text={so_text?.('items.name', place.id)}>{place.name}</span></SoLink>
									{:else}
										<span data-so-text={so_text?.('items.name', place.id)}>{place.name}</span>
									{/if}
								</svelte:element>
								{#if has(place.distance)}<p data-so-text={so_text?.('items.distance', place.id)} class={['guide__distance', so_o?.distance, so_oi?.[place.id]?.distance]}>{place.distance}</p>{/if}
								{#if has(place.text)}<p data-so-text={so_text?.('items.text', place.id)} class={['guide__text', so_o?.text]}>{place.text}</p>{/if}
							</li>
						{/each}
					</ul>
				{/if}
				{#if has(note)}<p data-so-text={so_text?.('note')} class={['guide__note', so_o?.note]}>{note}</p>{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.guide {
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		align-content: center;
		background: var(--so-color-background);
		color: var(--so-color-text);
		--guide-rule: var(--so-color-border);
		--guide-muted: var(--so-color-muted);
		--guide-accent: var(--so-color-brand);
	}
	.guide:where(.guide--tone-muted) {
		background: var(--so-color-surface-alt);
		--guide-rule: color-mix(in srgb, var(--so-color-text) 26%, transparent);
	}
	.guide:where(.guide--tone-inverse) {
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
		--guide-rule: color-mix(in srgb, var(--so-color-on-inverse) 30%, transparent);
		--guide-muted: color-mix(in srgb, var(--so-color-on-inverse) 76%, var(--so-color-inverse));
		--guide-accent: var(--so-color-accent);
	}

	.guide__inner {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.guide__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
	}
	.guide__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--guide-accent);
	}
	.guide__heading {
		max-width: 16ch;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.guide__lead {
		max-width: 30em;
		margin-block-start: var(--so-space-md);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		text-transform: var(--so-text-lead-transform, none);
		color: var(--guide-muted);
	}

	.guide__main {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-lg);
		min-width: 0;
	}
	.guide__list {
		margin: 0;
		padding: 0;
		list-style: none;
		border-block-start: 1px solid var(--guide-rule);
	}

	/* A row on a phone: the kind and the distance on one line, then the name and the text. */
	.guide__item {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) fit-content(50%);
		grid-template-areas: 'kind distance' 'name name' 'text text';
		column-gap: var(--so-space-md);
		row-gap: var(--so-space-xs);
		padding-block: var(--so-space-lg);
		border-block-end: 1px solid var(--guide-rule);
	}
	.guide__kind {
		grid-area: kind;
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--guide-muted);
	}
	.guide__name {
		grid-area: name;
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		letter-spacing: var(--so-text-h3-tracking);
		text-transform: var(--so-text-h3-transform, none);
	}
	/* The name's link is a block at least 44 px tall and its overlay covers the row, so the whole row is the target. */
	:where(.guide__name) :global(.guide__link) {
		display: block;
		min-height: 44px;
		align-content: center;
	}
	:where(.guide__name) :global(.guide__link)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	.guide__distance {
		grid-area: distance;
		text-align: end;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--guide-accent);
	}
	.guide__text {
		grid-area: text;
		max-width: 34em;
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		font-weight: var(--so-text-body-weight);
		letter-spacing: var(--so-text-body-tracking);
		color: var(--guide-muted);
	}
	.guide__note {
		max-width: 40em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
		color: var(--guide-muted);
	}

	@media (hover: hover) {
		:where(.guide__item:hover) :global(.guide__link) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
			text-decoration-thickness: 1px;
		}
	}

	@media (min-width: 768px) {
		/* Columns: two columns of rows, each ruled across the top. */
		:where(.guide--layout-columns) .guide__list {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: var(--so-space-2xl);
			border-block-start: 0;
		}
		/* Each column's rows are ruled across the top, so no rule bridges the gap between the columns. */
		:where(.guide--layout-columns) .guide__item {
			border-block-start: 1px solid var(--guide-rule);
			border-block-end: 0;
		}
		/* Rows: the kind in a column of its own, the name and text beside it, the distance at the end edge. */
		:where(.guide--layout-rows) .guide__item {
			grid-template-columns: 7rem minmax(0, 1fr) fit-content(30%);
			grid-template-areas: 'kind name distance' '. text .';
			align-items: baseline;
			column-gap: var(--so-space-lg);
		}
	}
	@media (min-width: 1024px) {
		:where(.guide--layout-rows) .guide__inner {
			display: grid;
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
			column-gap: var(--so-space-2xl);
			align-items: start;
		}
	}
</style>
