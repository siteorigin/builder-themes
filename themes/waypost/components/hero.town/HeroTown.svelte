<script>
	/**
	 * A whole town in one picture, with a price standing on each home for sale in it. The picture has a plain white sky
	 * and is laid on the page's light ground so that only the town is seen: the title stands in its sky. Each home is a
	 * plate on a thin post whose foot is a point of the picture (percentages of its width and height), and is a link to
	 * that home. A home that is not in the picture (a village over the hill) is named in a line at the foot instead. On a
	 * phone the title comes first and each plate has a row of its own in the sky, on a longer post.
	 *
	 * An ordinary photograph has no sky to stand in and no homes to point at. So when no home has a place on the picture
	 * (or `homesStand` is `row`), the picture is shown as it is, under the words, with every home and its price in a row
	 * beneath it; with no picture the row follows the words.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Homes by the harbour and hill',
		headingLevel = 'h1',
		lead = '',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		image = { src: null, alt: '' },
		homes = [],
		homesStand = 'picture',
		awayLabel = '',
		note = '',
		so_text,
		so_oi,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const named = $derived((Array.isArray(homes) ? homes : []).filter((home) => has(home?.name)));
	const pictured = $derived(has(image));
	/** A home stands on the picture once both its distances are set. */
	const placed = (home) => !home.away && Number(home.across) > 0 && Number(home.down) > 0;
	const standing = $derived(pictured && homesStand !== 'row' ? named.filter(placed) : []);
	const away = $derived(named.filter((home) => !standing.includes(home)));
	const plain = $derived(!standing.length);
	const primaryShown = $derived(has(primaryLabel) && has(primaryLink));
	const secondaryShown = $derived(has(secondaryLabel) && has(secondaryLink));
	const worded = $derived(has(heading) || has(lead) || primaryShown || secondaryShown);
	/** Words too long for the sky stand above the picture at every width, as they do on a phone. */
	const inSky = $derived(!plain && worded && String(heading ?? '').length <= 46 && String(lead ?? '').length <= 80);
	/**
	 * On a phone the plates would cover each other, so each has a row of its own: the highest home in the top row, and a
	 * post from there down to its roof. The picture is 135 of the window's width there, from its right, and 2.2 to 1.
	 */
	const percent = (value, other) => parseFloat(at(value, other));
	const rows = $derived([...standing].sort((a, b) => percent(a.down, 50) - percent(b.down, 50)).map((home) => home.id));
	const headroom = $derived(`max(0px, ${standing.map((home) => `${(rows.indexOf(home.id) + 1) * 3.5 + 1.25}rem - ${(percent(home.down, 50) * 0.6136).toFixed(2)}vw`).join(', ') || '0px'})`);
	const at = (value, other) => `${Math.min(100, Math.max(0, Number.isFinite(Number(value)) ? Number(value) : other))}%`;
</script>

{#snippet plate(home)}
	{#if has(home.link)}
		<SoLink link={home.link} appearance="plain" class="town__name" data-so-text={so_text?.('homes.name', home.id)}>{home.name}</SoLink>
	{:else}
		<span class="town__name" data-so-text={so_text?.('homes.name', home.id)}>{home.name}</span>
	{/if}
	{#if has(home.price)}<span class={['town__price', so_o?.price]} data-so-text={so_text?.('homes.price', home.id)}>{home.price}</span>{/if}
{/snippet}

{#if worded || pictured || named.length}
	<section class={['town', 'so-section', inSky && 'town--sky', plain && 'town--plain', so_o?.root, className]} id={so_id}>
		<div class={['town__inner', so_o?.container]}>
			{#if worded}
				<div class={['town__words', has(heading) && (has(lead) || primaryShown || secondaryShown) && 'town__words--both', so_o?.words]}>
					{#if has(heading)}
						<svelte:element this={headingLevel} class={['town__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p class={['town__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
					{#if primaryShown || secondaryShown}
						<div class={['town__actions', so_o?.actions]}>
							{#if primaryShown}<SoLink link={primaryLink} appearance="primary" class={['town__action', so_o?.action]} data-so-text={so_text?.('primaryLabel')}>{primaryLabel}</SoLink>{/if}
							{#if secondaryShown}<SoLink link={secondaryLink} appearance={primaryShown ? 'text' : 'primary'} class={['town__action', so_o?.secondaryAction]} data-so-text={so_text?.('secondaryLabel')}>{secondaryLabel}</SoLink>{/if}
						</div>
					{/if}
				</div>
			{/if}
			{#if pictured}
				<div class="town__view" style:--town-headroom={headroom}>
					<SoImage {image} eager={so_eager} sizes="100vw" class={['town__picture', so_o?.picture]} />
					{#if standing.length}
						<ul class="town__homes" role="list">
							{#each homes ?? [] as home (home.id)}
								{#if standing.includes(home)}
									<li
										class={['town__home', percent(home.across, 50) < 50 && 'town__home--start', so_o?.home, so_oi?.[home.id]?.home]}
										style:--town-x={at(home.across, 50)}
										style:--town-y={at(home.down, 50)}
										style:--town-row={rows.indexOf(home.id)}
										style:--town-below={(100 - percent(home.down, 50)).toFixed(2)}
									>
										<div class={['town__plate', so_o?.plate]}>{@render plate(home)}</div>
									</li>
								{/if}
							{/each}
						</ul>
					{/if}
				</div>
			{/if}
		</div>
		{#if away.length || has(note)}
			<div class={['town__foot', so_o?.foot]}>
				{#if away.length}
					{#if has(awayLabel) && !plain}<p class={['town__away', so_o?.awayLabel]} data-so-text={so_text?.('awayLabel')}>{awayLabel}</p>{/if}
					<ul class="town__list" role="list">
						{#each homes ?? [] as home (home.id)}
							{#if away.includes(home)}
								<li class={['town__other', so_o?.home, so_oi?.[home.id]?.home]}>{@render plate(home)}</li>
							{/if}
						{/each}
					</ul>
				{/if}
				{#if has(note)}<p class={['town__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
			</div>
		{/if}
	</section>
{/if}

<style>
	.town {
		padding-block: var(--so-space-lg) 0;
		background: var(--so-color-surface-alt);
		color: var(--so-color-text);
	}
	.town__inner {
		--town-split: 6;
		overflow-x: clip;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-md);
	}
	.town__words {
		display: grid;
		justify-items: start;
		align-content: start;
		row-gap: var(--so-space-sm);
		min-inline-size: 0;
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
	}
	.town__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.town__lead {
		max-inline-size: 24em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.town__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--so-space-xs) var(--so-space-lg);
	}
	/* The picture is the same way round in every language, so its points are counted from its left. */
	.town__view {
		position: relative;
		min-inline-size: 0;
		direction: ltr;
	}
	/* White on the ground is the ground: only the town is left of the picture. */
	:where(.town__view) :global(.town__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		mix-blend-mode: multiply;
	}
	.town__homes {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	/* The foot of the post is the point of the picture. */
	.town__home {
		position: absolute;
		inset-block-start: var(--town-y);
		inset-inline-start: var(--town-x);
		display: grid;
		justify-items: center;
		translate: -50% -100%;
	}
	.town__home::after {
		content: '';
		inline-size: 2px;
		block-size: var(--so-space-md);
		background: var(--so-color-brand);
	}
	.town__home:where(:focus-within) {
		z-index: 1;
	}
	.town__plate {
		position: relative;
		display: grid;
		padding: var(--so-space-2xs) var(--so-space-xs);
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
		inline-size: max-content;
		max-inline-size: 11rem;
	}
	:where(.town) :global(.town__name) {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	:where(.town__plate, .town__other) :global(.town__name:where([href])::after) {
		content: '';
		position: absolute;
		inset: 0;
	}
	:where(.town__plate, .town__other) :global(.town__name:where([href]:focus-visible)) {
		outline: none;
	}
	:where(.town__plate, .town__other) :global(.town__name:where([href]:focus-visible)::after) {
		outline: 2px solid currentColor;
		outline-offset: -4px;
	}
	@media (hover: hover) {
		.town__home:where(:hover) {
			z-index: 1;
		}
		:where(.town__plate, .town__other) :global(.town__name:where([href]:hover)) {
			text-decoration: underline;
			text-decoration-thickness: 1px;
			text-underline-offset: 0.16em;
		}
	}
	.town__price {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.town__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--so-space-sm) var(--so-space-xl);
		padding-block: var(--so-space-md);
		padding-inline: max(var(--so-container-gutter), calc((100% - var(--so-container-content)) / 2));
		background: var(--so-color-brand);
		color: var(--so-color-on-brand);
	}
	.town__away {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
	}
	.town__list {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm) var(--so-space-xl);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.town__other {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-sm);
		min-block-size: 1.75rem;
	}
	.town__note {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
	}
	/* A photograph is shown as it is, with the homes in one ruled row under it. */
	:where(.town--plain .town__view) :global(.town__picture) {
		aspect-ratio: 3 / 2;
		object-fit: cover;
		mix-blend-mode: normal;
	}
	.town__words:where(.town--plain .town__inner > :last-child) {
		padding-block-end: var(--so-space-lg);
	}
	.town__list:where(.town--plain *) {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 0;
		inline-size: 100%;
	}
	.town__other:where(.town--plain *) {
		justify-content: space-between;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid color-mix(in srgb, currentColor 32%, transparent);
	}
	.town__other:where(.town--plain :first-child) {
		border-block-start: 0;
	}
	/* On a phone the picture is larger than the window and keeps its right: the town, without its empty water. */
	@media (max-width: 767.98px) {
		.town__view:where(.town:not(.town--plain) *) {
			inline-size: 135%;
			margin-inline-start: -35%;
			margin-block-start: var(--so-space-md);
		}
		.town__view:where(.town:not(.town--plain) *) {
			padding-block-start: var(--town-headroom);
		}
		:where(.town:not(.town--plain) .town__view) :global(.town__picture) {
			aspect-ratio: 2.2;
			object-fit: cover;
			object-position: 50% 100%;
		}
		/* From its row down to its roof; the plate flies from the post into the sky, or away from the window's edge. */
		.town__home {
			inset-block: calc(var(--town-row) * 3.5rem) calc(var(--town-below) * 0.6136vw);
			grid-template-rows: auto minmax(0, 1fr);
			justify-items: end;
			translate: -100% 0;
		}
		.town__home:where(.town__home--start) {
			justify-items: start;
			translate: none;
		}
		.town__home::after {
			block-size: auto;
		}
		.town__plate {
			max-inline-size: none;
			z-index: 1;
			white-space: nowrap;
		}
	}
	@media (min-width: 768px) {
		.town__note {
			margin-inline-start: auto;
		}
		.town__price {
			font-size: var(--so-text-h3-size);
		}
		.town__plate {
			padding: var(--so-space-xs) var(--so-space-sm);
		}
		.town__home::after {
			block-size: var(--so-space-lg);
		}
	}
	@media (min-width: 768px) {
		:where(.town--plain .town__view) :global(.town__picture) {
			aspect-ratio: 5 / 2;
		}
		.town__list:where(.town--plain *) {
			grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
			row-gap: var(--so-space-md);
		}
		.town__other:where(.town--plain *) {
			display: grid;
			justify-content: stretch;
			align-content: start;
			padding-block: 0;
			padding-inline: var(--so-space-md) var(--so-space-xs);
			border-block-start: 0;
			border-inline-start: 1px solid color-mix(in srgb, currentColor 32%, transparent);
		}
	}
	/* From a desktop the title stands in the picture's own sky. */
	@media (min-width: 1024px) {
		/* Above a photograph the title and the action share the row, so the homes still come on the first screen. */
		.town__words:where(.town--plain .town__words--both) {
			grid-template-columns: minmax(0, calc((100% - var(--so-space-xl)) * var(--town-split) / 12)) minmax(0, 1fr);
			grid-template-rows: auto 1fr;
			column-gap: var(--so-space-xl);
		}
		.town__heading:where(.town--plain .town__words--both > *) {
			grid-row: 1 / span 2;
		}
		:is(.town__lead, .town__actions):where(.town--plain .town__words--both > *) {
			grid-column: 2;
		}
		.town:where(.town--sky) {
			padding-block-start: 0;
		}
		.town__inner:where(.town--sky *) {
			grid-template-rows: minmax(0, 1fr);
		}
		.town__words:where(.town--sky *) {
			z-index: 1;
			grid-area: 1 / 1;
			justify-self: start;
			inline-size: calc(100% * var(--town-split) / 12);
			padding-block-start: var(--so-space-xl);
			padding-inline: max(var(--so-container-gutter), calc((100cqw - var(--so-container-content)) / 2)) 0;
		}
		.town__inner:where(.town--sky *) {
			container-type: inline-size;
		}
		/* A little sky above the picture's own, for the title and the highest plate. */
		.town__view:where(.town--sky *) {
			grid-area: 1 / 1;
			align-self: end;
			margin-block-start: 7cqi;
		}
		.town__heading:where(.town--sky .town__words > *) {
			font-size: min(var(--so-text-display-size), 5.4cqi);
		}
	}
</style>
