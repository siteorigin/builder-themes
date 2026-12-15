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
	 * beneath it; with no picture the row follows the words. A home shows its status (Under offer) in place of its price
	 * while it asks to, so a list connected to a collection keeps each home's price and status on its entry alone.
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
		variant_tone = 'muted',
		so_text,
		so_editing,
		so_oi,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	/** What a home's plate says beside its name: its status while it asks to show it, else its price. */
	const label = (home) => String((home?.showStatus ? home.status : home?.price) ?? '');
	const named = $derived((Array.isArray(homes) ? homes : []).filter((home) => has(home?.name)));
	const pictured = $derived(has(image));
	/** A home stands on the picture once both its distances are set. */
	const placed = (home) => !home.away && Number(home.across) > 0 && Number(home.down) > 0;
	const aspect = $derived(image?.width > 0 && image?.height > 0 ? image.width / image.height : 2.2);
	// A portrait or a square has no horizontal room for the posts. Leave the names in the key.
	const standing = $derived(pictured && aspect >= 1.5 && homesStand !== 'row' ? named.filter(placed) : []);
	const away = $derived(named.filter((home) => !standing.includes(home)));
	const plain = $derived(!standing.length);
	const primaryShown = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondaryShown = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const worded = $derived(has(heading) || has(lead) || primaryShown || secondaryShown);
	const percent = (n) => Math.min(100, Math.max(0, Number(n) || 0));
	// Leave the water out of a narrow window only if every post will still be in view.
	const zoom = $derived(!plain && standing.every((home) => percent(home.across) > 32));
	// The narrow layout gives each plate its own line. Keep it even on a wide screen
	// for crowded or outlying pins, and for names or prices that need more room.
	const spaced = $derived(aspect <= 2.5 && standing.every((home, i) => {
		const x = percent(home.across);
		const y = percent(home.down);
		return x >= 9 && x <= 91 && y >= 22 && home.name.length <= 20 && label(home).length <= 14
			&& standing.slice(0, i).every((other) =>
				Math.abs(x - percent(other.across)) >= 13 || Math.abs(y - percent(other.down)) >= 20
			);
	}));
	const inSky = $derived(!plain && spaced && worded && String(heading ?? '').length <= 46 && String(lead ?? '').length <= 80
		&& (!primaryShown || primaryLabel.length <= 28) && (!secondaryShown || secondaryLabel.length <= 28)
		&& standing.every((home) => percent(home.across) > 65 || percent(home.down) >= 50));

	// Work down from the highest roof. Leave at least one post's length below each
	// plate, even if its own row or a row above it grows to hold a wrapped name.
	const rows = $derived([...standing].sort((a, b) => percent(a.down) - percent(b.down)));
	const below = (home) => (100 - percent(home.down)) / 100;
	const reserve = $derived(rows.map((home, index) =>
		`var(--town-height) * ${below(home)} - ${rows.length - index - 1} * (44px + var(--so-space-xs))`
	).join(', '));
</script>

{#snippet plate(home)}
	<SoLink link={home.link} card="div" class="town__listing">
		<span class="town__name" dir="auto" data-so-text={so_text?.('homes.name', home.id)}>{home.name}</span>
		{#if home.showStatus}
			{#if has(home.status)}<span class={['town__price', so_o?.price]} dir="auto" data-so-text={so_text?.('homes.status', home.id)}>{home.status}</span>{/if}
		{:else if has(home.price)}<span class={['town__price', so_o?.price]} dir="auto" data-so-text={so_text?.('homes.price', home.id)}>{home.price}</span>{/if}
	</SoLink>
{/snippet}

{#if worded || pictured || named.length || so_editing}
	<section class={['town', 'so-section', `town--tone-${variant_tone}`, inSky && 'town--sky', plain && 'town--plain', so_o?.root, className]} id={so_id}>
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
				<div
					class={['town__view', zoom && 'town__view--zoom', spaced && !plain && 'town__view--spaced']}
					style:--town-ratio={aspect}
				>
					<SoImage {image} eager={so_eager} sizes={zoom ? '(max-width: 767px) 135vw, 100vw' : '100vw'} class={['town__picture', so_o?.picture]} />
					{#if standing.length}
						<ul class="town__homes" role="list" style:--town-count={rows.length} style:--town-reserve={`max(${reserve})`}>
							{#each homes ?? [] as home (home.id)}
								{#if standing.includes(home)}
									<li
										class={['town__home', percent(home.across) < (zoom ? 61 : 50) && 'town__home--start', so_o?.home, so_oi?.[home.id]?.home]}
										style:--town-x={`${percent(home.across)}%`}
										style:--town-y={`${percent(home.down)}%`}
										style:--town-row={rows.indexOf(home)}
										style:--town-below={below(home)}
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
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.town {
		padding-block: var(--so-space-lg) 0;
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.town:where(.town--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	/* The drawing multiplies against a light ground, even on a dark site. An ordinary photograph keeps the page colours. */
	.town:where(:not(.town--plain)) {
		--so-surface-ink: var(--so-color-sky-action, var(--so-color-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
		--so-surface-ink-text: var(--so-color-sky-action-text, var(--so-color-on-brand));
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 86%, var(--so-color-sky-text, var(--so-color-text)));
		background: var(--so-color-sky, var(--so-color-surface-alt));
		color: var(--so-color-sky-text, var(--so-color-text));
	}
	.town:where(.town--tone-default:not(.town--plain)) {
		background: var(--so-color-sky-light, var(--so-color-background));
	}
	.town__inner {
		container-type: inline-size;
		margin-inline: auto;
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
		overflow-wrap: anywhere;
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
	/* Coordinates on a picture are physical. Keep counting from the left in every language. */
	.town__view {
		--town-zoom: 1;
		--town-height: calc(100cqi * var(--town-zoom) / var(--town-ratio));
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		direction: ltr;
	}
	:where(.town__view) :global(.town__picture) {
		grid-area: 1 / 1;
		place-self: end;
		display: block;
		inline-size: calc(100% * var(--town-zoom));
		max-inline-size: none;
		block-size: auto;
		mix-blend-mode: multiply;
	}
	.town__homes {
		grid-area: 1 / 1;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		reading-flow: grid-rows;
		grid-template-rows: repeat(var(--town-count), max-content) minmax(calc(var(--town-reserve) + var(--so-space-xs)), 1fr);
		row-gap: var(--so-space-xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.town__home {
		--town-point: calc(100% - (100% - var(--town-x)) * var(--town-zoom));
		position: relative;
		grid-column: 1;
		grid-row: calc(var(--town-row) + 1) / -1;
		display: grid;
		grid-template-rows: subgrid;
		grid-template-columns: minmax(0, 1fr);
		padding-inline-end: max(0px, calc(100% - var(--town-point) - var(--so-space-xs)));
		pointer-events: none;
	}
	.town__home:where(.town__home--start) {
		padding-inline: max(0px, calc(var(--town-point) - var(--so-space-xs))) 0;
	}
	/* Each home spans from its own row to the waterline. Only the plate takes clicks.
	   The post joins its inner corner to a point measured up from the waterline. */
	.town__home::after {
		content: '';
		position: absolute;
		inset-inline-start: clamp(0px, var(--town-point) - 1px, 100% - 2px);
		inset-block: var(--so-space-xs) calc(var(--town-below) * var(--town-height));
		inline-size: 2px;
		background: var(--so-surface-ink);
		pointer-events: none;
	}
	.town__plate {
		position: relative;
		z-index: 1;
		grid-row: 1;
		pointer-events: auto;
		inline-size: fit-content;
		max-inline-size: min(100%, 24rem);
		margin-inline-start: auto;
		background: var(--so-surface-ink);
		color: var(--so-surface-ink-text);
	}
	.town__plate:where(.town__home--start *) {
		margin-inline: 0 auto;
	}
	:where(.town) :global(.town__listing) {
		display: grid;
		align-content: center;
		min-inline-size: 44px;
		min-block-size: 44px;
	}
	:where(.town__plate) :global(.town__listing) {
		padding: var(--so-space-xs);
	}
	.town__name {
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-button-weight);
	}
	:where(.town) :global(.town__listing:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: 3px;
	}
	:where(.town__plate) :global(.town__listing:where(:focus-visible)) {
		outline-offset: -4px;
	}
	@media (hover: hover) {
		:where(:global(.town__listing[href]:hover)) .town__name {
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
		align-items: center;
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
	:where(.town__other) :global(.town__listing) {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--so-space-sm);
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
		min-inline-size: 0;
		border-block-start: 1px solid color-mix(in srgb, currentColor 32%, transparent);
	}
	:where(.town--plain .town__other) :global(.town__listing) {
		justify-content: space-between;
		padding-block: var(--so-space-sm);
	}
	.town__other:where(.town--plain :first-child) {
		border-block-start: 0;
	}
	@container (max-width: 47.99rem) {
		.town__view:where(.town__view--zoom) {
			--town-zoom: 1.35;
		}
	}
	@media (min-width: 768px) {
		.town__note {
			margin-inline-start: auto;
		}
		.town__price:where(.town__other *) {
			font-size: var(--so-text-h3-size);
		}
		:where(.town--plain .town__view) :global(.town__picture) {
			aspect-ratio: 5 / 2;
		}
		.town__list:where(.town--plain *) {
			grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
			row-gap: var(--so-space-md);
		}
		:where(.town--plain .town__other) :global(.town__listing) {
			display: grid;
			justify-content: stretch;
			align-content: start;
			padding-block: 0;
			padding-inline: var(--so-space-md) var(--so-space-xs);
		}
		.town__other:where(.town--plain *) {
			border-block-start: 0;
			border-inline-start: 1px solid color-mix(in srgb, currentColor 32%, transparent);
		}
	}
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
	}
	/* Where the labels fit side by side, centre each one directly over its roof. */
	@container (min-width: 68rem) {
		.town__homes:where(.town__view--spaced *) {
			display: block;
		}
		.town__view:where(.town__view--spaced) {
			margin-block-start: var(--so-space-lg);
		}
		.town__home:where(.town__view--spaced *) {
			position: absolute;
			inset-block-start: var(--town-y);
			inset-inline-start: var(--town-x);
			grid-area: auto;
			grid-template: none;
			justify-items: center;
			padding: 0;
			translate: -50% -100%;
		}
		.town__home:where(.town__view--spaced *)::after {
			position: static;
			block-size: var(--so-space-lg);
		}
		.town__plate:where(.town__view--spaced *) {
			margin-inline: 0;
			inline-size: max-content;
			max-inline-size: min(11rem, 12.5cqi);
		}
		.town__price:where(.town__view--spaced *) {
			font-size: min(var(--so-text-h3-size), 2cqi);
		}
	}
	/* A mirrored title would stand over the roofs, so RTL keeps the words above. */
	@media (min-width: 68rem) {
		.town:where(.town--sky:dir(ltr)) {
			padding-block-start: 0;
		}
	}
	@container (min-width: 68rem) {
		.town__words:where(.town--sky:dir(ltr) *) {
			z-index: 1;
			grid-area: 1 / 1;
			place-self: start;
			inline-size: calc(100% * var(--town-split) / 12);
			padding-block-start: var(--so-space-xl);
			padding-inline: max(var(--so-container-gutter), calc((100cqw - var(--so-container-content)) / 2)) 0;
			margin-block-end: calc(23cqi + var(--so-space-xl));
		}
		.town__view:where(.town--sky:dir(ltr) *) {
			grid-area: 1 / 1;
			align-self: end;
			margin-block-start: 7cqi;
		}
		.town__heading:where(.town--sky:dir(ltr) .town__words > *) {
			font-size: min(var(--so-text-display-size), 5.4cqi);
		}
	}
</style>
