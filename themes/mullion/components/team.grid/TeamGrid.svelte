<script>
	/**
	 * Portraits with labels or a ruled list of contributors. A short team sits beside its introduction.
	 * A single portrait takes the space of a pair, the words beside it when there is room.
	 */
	import { has } from '../runtime/util.js';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		eyebrow = 'Studio',
		heading = 'The people behind the work',
		headingLevel = 'h2',
		lead = 'The people at the first meeting are the ones who see the work through.',
		people,
		showPortraits = true,
		pictureShape = 'portrait',
		variant_layout = 'default',
		variant_tone = 'default',
		so_text,
		so_eager = false,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	/**
	 * A picture cut to a slot is drawn larger than the slot: a panorama in a square one, three times as wide. So the
	 * width asked for is the whole picture's as it is drawn, from its own shape and the slot's (width over height).
	 */
	const cropped = (image, slot, sizes) => {
		const over = Number(image?.width) / Number(image?.height) / slot;
		return over > 1 ? sizes.replace(/^auto, /, '').replace(/[\d.]+(?=(?:px|vw|rem)(?:,|$))/g, (length) => String(Math.round(Number(length) * over))) : sizes;
	};

	const sizes = $derived(variant_layout === 'list' ? 'auto, 152px' : people?.length === 1
		? 'auto, (min-width: 768px) 45vw, 100vw'
		: 'auto, (min-width: 1024px) 33vw, (min-width: 400px) 50vw, 100vw');
	const opening = $derived(so_eager && people?.find((person) => has(person.portrait)));
	const ratio = $derived(pictureShape === 'square' ? 1 : 4 / 5);

	// One level below the section, as the Builder writes it in the page outline.
	const itemHeading = $derived(`h${Math.min(Number(/^h([1-6])$/.exec(headingLevel)?.[1] ?? 2) + 1, 6)}`);
</script>

<section class={['team', 'so-section', `team--tone-${variant_tone}`, `team--layout-${variant_layout}`, so_o?.root, className]} id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}>
	<div class={['team__inner', so_o?.container]}>
		{#if has(eyebrow) || has(heading) || has(lead)}
			<div class={['team__intro', so_o?.intro]}>
				{#if has(eyebrow)}<p data-so-text={so_text?.('eyebrow')} class={['team__eyebrow', so_o?.eyebrow]}>{eyebrow}</p>{/if}
				{#if has(heading)}
					<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['team__heading', so_o?.heading]}>{heading}</svelte:element>
				{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['team__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if has(people)}
			<ul class={['team__grid', so_o?.grid]} role="list">
				{#each people as person (person.id)}
					<li class={['team__member', so_o?.card, so_oi?.[person.id]?.card]}>
						{#if showPortraits && has(person.portrait)}
							{@const width = person === opening ? sizes.replace(/^auto, /, '') : sizes}
							<div class={['team__frame', pictureShape === 'square' && 'team__frame--square', pictureShape === 'whole' && 'team__frame--whole']}>
								<SoImage
									image={person.portrait}
									eager={person === opening}
									sizes={pictureShape === 'whole' ? width : cropped(person.portrait, ratio, width)}
									class={['team__portrait', so_o?.portrait, so_oi?.[person.id]?.portrait]}
								/>
							</div>
						{/if}
						<div class="team__copy">
							<div class="team__label">
								{#if has(person.name)}
									<svelte:element this={itemHeading} class={['team__name', so_o?.name, so_oi?.[person.id]?.name]}>
										<SoLink data-so-text={so_text?.('people.name', person.id)} link={person.link} appearance="plain" class="team__link">{person.name}</SoLink>
									</svelte:element>
								{/if}
								{#if has(person.role)}
									<p data-so-text={so_text?.('people.role', person.id)} class={['team__role', so_o?.role, so_oi?.[person.id]?.role]}>{person.role}</p>
								{/if}
							</div>
							{#if has(person.bio)}<p data-so-text={so_text?.('people.bio', person.id)} class={['team__bio', so_o?.bio, so_oi?.[person.id]?.bio]}>{person.bio}</p>{/if}
						</div>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</section>

<style>
	.team {
		container: team / inline-size;
		padding-block: var(--nested-band, var(--so-space-section));
		padding-inline: var(--nested-band, var(--so-container-gutter));
		/* A minimum height taller than the content centres it in the band; with none set, this does nothing. */
		align-content: center;
		--team-quiet: var(--so-color-muted);
		--team-line: var(--so-color-border);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	:global(:where(html:not([data-so-editing]))) .team:where(:not(:has(> .team__inner > :global(*)))) {
		display: none;
	}
	.team:where(.team--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.team:where(.team--tone-inverse) {
		--team-quiet: color-mix(in srgb, var(--so-color-on-inverse) 72%, var(--so-color-inverse));
		--team-line: color-mix(in srgb, var(--so-color-on-inverse) 22%, transparent);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.team__inner {
		--team-split: 4;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}

	.team__intro {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-xs);
		min-width: 0;
	}
	.team__eyebrow {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		line-height: var(--so-text-eyebrow-line-height);
		font-weight: var(--so-text-eyebrow-weight);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--team-quiet);
	}
	.team__heading {
		max-width: 16em;
		font-family: var(--so-text-h2-family);
		font-size: var(--so-text-h2-size);
		line-height: var(--so-text-h2-line-height);
		font-weight: var(--so-text-h2-weight);
		letter-spacing: var(--so-text-h2-tracking);
		text-transform: var(--so-text-h2-transform, none);
	}
	.team__lead {
		max-width: 32em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
		font-weight: var(--so-text-lead-weight);
		letter-spacing: var(--so-text-lead-tracking);
		color: var(--team-quiet);
	}

	.team__grid {
		--team-thumb: 96;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--so-space-2xl) var(--so-grid-gutter);
	}
	.team__member {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
		min-width: 0;
	}
	.team__frame {
		min-width: 0;
		overflow: clip;
		border-radius: var(--so-radius-picture, var(--so-radius-sm));
	}
	:where(.team__frame) :global(.team__portrait) {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 5;
		border-radius: inherit;
		object-fit: cover;
		object-position: 50% 30%;
	}
	:where(.team__frame--square) :global(.team__portrait) {
		aspect-ratio: 1;
	}
	:where(.team__frame--whole) :global(.team__portrait) {
		aspect-ratio: auto;
		max-height: 34rem;
		object-fit: contain;
	}
	.team__copy,
	.team__label {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-2xs);
		min-width: 0;
	}
	.team__name {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		font-weight: var(--so-text-eyebrow-weight);
	}
	/* A name that links stretches its link over the whole person, portrait included, so the target is large. */
	:where(.team__member) :global(.team__link:where(a)) {
		display: block;
		align-content: center;
		min-height: 44px;
		min-width: min(44px, 100%);
		max-width: 100%;
		width: fit-content;
		text-decoration: none;
		color: inherit;
	}
	:where(.team__member) :global(.team__link:where(a))::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	@media (hover: hover) {
		:where(.team__member) :global(.team__link:where(a:hover)) {
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
	}
	.team__role {
		color: var(--team-quiet);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}
	.team__bio {
		max-width: 26em;
		margin-block-start: var(--so-space-xs);
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		line-height: var(--so-text-small-line-height);
		font-weight: var(--so-text-small-weight);
		letter-spacing: var(--so-text-small-tracking);
	}

	/* The list keeps its line even when a name or biography needs several lines. */
	.team__grid:where(.team--layout-list *) {
		row-gap: 0;
		border-block-end: 1px solid var(--team-line);
	}
	.team__member:where(.team--layout-list *) {
		flex-direction: row;
		align-items: center;
		padding-block: var(--so-space-sm);
		border-block-start: 1px solid var(--team-line);
	}
	.team__frame:where(.team--layout-list *) {
		flex: 0 0 min(33%, calc(var(--team-thumb) * 1px));
	}
	.team__copy:where(.team--layout-list *) {
		flex: 1 1 0;
	}
	.team__bio:where(.team--layout-list *) {
		margin-block-start: 0;
	}

	@container team (min-width: 19rem) {
		.team__grid:where(.team--layout-default *) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@container team (min-width: 42rem) {
		.team__grid:where(.team--layout-default *):where(:has(.team__member:nth-child(3))) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		/* Line up the names across a list with gaps in the portraits. */
		.team__member:where(.team--layout-list .team__grid:has(.team__frame) *) {
			display: grid;
			grid-template-columns: min(33%, calc(var(--team-thumb) * 1px)) minmax(0, 1fr);
		}
		.team__copy:where(.team--layout-list *) {
			grid-column: 2;
			display: grid;
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			align-items: baseline;
			column-gap: var(--so-grid-gutter);
		}
		.team__label:where(:only-child) {
			grid-column: 1 / -1;
		}
		.team__member:where(.team--layout-default *):where(:only-child) {
			flex-direction: row;
			align-items: end;
			gap: var(--so-space-lg);
		}
		.team__frame:where(.team--layout-default .team__member:only-child *) {
			flex: 0 0 min(50%, 26rem);
		}
	}
	@container team (min-width: 60rem) {
		.team__grid:where(.team--layout-default *):where(:has(.team__member:nth-child(4))) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		/* Keep the introduction on the site's grid beside a small team or a list. */
		.team__inner:where(:has(.team__intro):has(.team__member:last-child:nth-child(-n + 3)), .team--layout-list *:has(.team__intro):has(.team__grid)) {
			--team-columns: max(2, var(--so-grid-columns));
			--team-rail: round(max(1, min(var(--team-columns) - 1, var(--team-columns) * var(--team-split) / 12)), 1);
			display: grid;
			grid-template-columns: repeat(var(--team-columns), minmax(0, 1fr));
			column-gap: var(--so-grid-gutter);
			align-items: start;
		}
		.team__intro {
			grid-column: 1 / span var(--team-rail);
		}
		.team__grid {
			grid-column: calc(var(--team-rail) + 1) / -1;
		}
	}
	.team__grid:where(:has(.team__member:only-child)) {
		grid-template-columns: minmax(0, 1fr);
	}
</style>
