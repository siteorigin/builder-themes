<script>
	/**
	 * Where it hurts: the places a practice treats, set down a drawn spine in the order of the body, each word as large as a
	 * heading and each a link to the help for it. The vertebrae widen towards the lower back and the column sways as a
	 * spine does; the words follow it. Under it, the reasons that are not one place (after an operation, pain that has
	 * lasted) as plain links. On a phone the same spine runs down the edge of the screen. A place with no name is left
	 * out, and with none at all so is the section; the editor's Edit (so_editing) keeps them, to be filled.
	 */
	import { has } from '../runtime/util.js';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Where does it hurt?',
		headingLevel = 'h2',
		lead = 'Tell us where you notice it most and what it stops you doing.',
		places,
		othersLabel = 'Other reasons people come',
		others,
		variant_tone = 'default',
		variant_layout = 'default',
		so_text,
		so_editing,
		so_oi,
		so_o = undefined,
		so_id = undefined,
		so_appear = undefined,
		so_stagger = undefined,
		class: className = ''
	} = $props();

	const named = (list) => (Array.isArray(list) ? list : []).filter((item) => so_editing || has(item?.name));
	const shown = $derived(named(places));
	const intro = $derived(has(heading) || has(lead));
	const rest = $derived(named(others));
	/** The sway of a spine from the neck down: in at the neck, out at the shoulders, in at the waist, out at the hips. */
	const sway = (i) => (shown.length < 3 ? 0 : Math.round(Math.sin((i / (shown.length - 1)) * Math.PI * 2 - 0.5) * 100) / 100);
	/** How wide each vertebra is: narrow at the neck, widest at the lower back, narrow again below the hip. */
	const width = (i) => Math.round((0.6 + 0.4 * Math.sin(Math.min(1, (i + 1) / Math.max(2, shown.length * 0.8)) * Math.PI * 0.62)) * 100) / 100;
</script>

{#if shown.length || rest.length || so_editing || (headingLevel === 'h1' && has(heading))}
<section
	class={['places', 'so-section', `places--tone-${variant_tone}`, so_o?.root, className]}
	id={so_id} data-appear={so_appear} data-appear-stagger={so_stagger}
>
	<div class={['places__inner', variant_layout !== 'stack' && shown.length && (intro || rest.length) && 'places__inner--pair', so_o?.container]}>
		{#if intro}
			<div class={['places__intro', so_o?.intro]}>
				{#if has(heading)}<svelte:element this={headingLevel} data-so-text={so_text?.('heading')} class={['places__heading', so_o?.heading]}>{heading}</svelte:element>{/if}
				{#if has(lead)}<p data-so-text={so_text?.('lead')} class={['places__lead', so_o?.lead]}>{lead}</p>{/if}
			</div>
		{/if}
		{#if shown.length}
			<!-- role="list": the reset's list-style: none would otherwise cost the list its count in Safari. -->
			<ul role="list" class={['places__spine', shown.some((place) => String(place.name ?? '').length > 13) && 'places__spine--long', so_o?.spine]}>
				{#each places ?? [] as place (place.id)}
					{#if shown.includes(place)}
						{@const i = shown.indexOf(place)}
						<li class="places__place" style:--sway={sway(i)} style:--bone={width(i)}>
							<SoLink link={place.link} appearance="plain" class={['places__link', so_o?.placeRow, so_oi?.[place.id]?.placeRow]}>
								<svg class="places__bone" viewBox="0 0 100 64" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M44 5Q42 1 48 2Q72 8 94 2Q100 1 99 6Q93 32 99 58Q100 63 94 62Q72 56 48 62Q42 63 44 58Q48 48 46 41Q30 42 13 60Q5 66 4 57Q8 34 32 24Q42 20 46 22Q48 14 44 5Z" /></svg>
								<span data-so-text={so_text?.('places.name', place.id)} class={['places__name', so_o?.placeName, so_oi?.[place.id]?.placeName]}>{place.name}</span>
								{#if has(place.detail)}<span data-so-text={so_text?.('places.detail', place.id)} class={['places__detail', so_o?.placeDetail, so_oi?.[place.id]?.placeDetail]}>{place.detail}</span>{/if}
							</SoLink>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		{#if rest.length}
			<div class="places__others">
				{#if has(othersLabel)}<p data-so-text={so_text?.('othersLabel')} class={['places__others-label', so_o?.othersLabel]}>{othersLabel}</p>{/if}
				<ul role="list" class="places__others-list">
					{#each others ?? [] as other (other.id)}
						{#if rest.includes(other)}
							<li class="places__other">
								<SoLink link={other.link} appearance="plain" class={['places__other-link', so_o?.otherRow, so_oi?.[other.id]?.otherRow]}>
									<span data-so-text={so_text?.('others.name', other.id)} class={['places__other-name', so_o?.otherName, so_oi?.[other.id]?.otherName]}>{other.name}</span>
									{#if has(other.detail)}<span data-so-text={so_text?.('others.detail', other.id)} class={['places__detail', so_o?.placeDetail, so_oi?.[other.id]?.placeDetail]}>{other.detail}</span>{/if}
								</SoLink>
							</li>
						{/if}
					{/each}
				</ul>
			</div>
		{/if}
	</div>
</section>
{/if}

<style>
	.places {
		--places-bone: var(--so-color-opening, var(--so-color-accent));
		--places-quiet: var(--so-color-muted);
		align-content: center;
		padding-block: var(--so-space-section);
		padding-inline: var(--so-container-gutter);
		background: var(--so-color-background);
		color: var(--so-color-text);
	}
	.places:where(.places--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.places:where(.places--tone-opening) {
		--places-bone: var(--so-color-opening-figure, var(--so-color-brand));
		--places-quiet: var(--so-color-on-opening-muted, var(--so-color-muted));
		background: var(--so-color-opening, var(--so-color-surface-alt));
		color: var(--so-color-on-opening, var(--so-color-text));
	}
	.places:where(.places--tone-inverse) {
		--places-bone: color-mix(in srgb, var(--so-color-opening, var(--so-color-accent)) 60%, var(--so-color-on-inverse));
		--places-quiet: color-mix(in srgb, var(--so-color-on-inverse) 84%, var(--so-color-inverse));
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.places__inner {
		--places-split: 4;
		container: places / inline-size;
		display: grid;
		gap: var(--so-space-xl);
		width: 100%;
		max-width: var(--so-container-content);
		margin-inline: auto;
	}
	.places__inner:where(.places__inner--pair) {
		grid-template-columns: calc((100% - var(--so-grid-gutter)) * var(--places-split) / 12) minmax(0, 1fr);
		column-gap: var(--so-grid-gutter);
	}
	.places__inner > * {
		grid-column: 1 / -1;
		min-width: 0;
	}
	.places__intro {
		display: grid;
		gap: var(--so-space-sm);
		align-content: start;
	}
	.places__heading {
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: var(--so-text-h1-line-height);
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		text-wrap: balance;
	}
	.places__lead {
		max-width: 26em;
		color: var(--places-quiet);
		font-size: var(--so-text-lead-size);
		line-height: var(--so-text-lead-line-height);
	}

	/* The spine: each place carries its own vertebra, so the column is as long as the list and never drawn apart from it. */
	.places__spine {
		--places-sway-scale: 1;
		container-type: inline-size;
		--spine-step: var(--so-space-sm);
		--spine-bone: 4.5rem;
		--spine-close: 0.375rem;
		display: grid;
		padding-inline: calc(var(--spine-step) * var(--places-sway-scale));
	}
	.places__place {
		transform: translateX(calc(var(--sway) * var(--places-sway-scale) * var(--spine-step)));
	}
	.places__place:where(:dir(rtl)) {
		transform: translateX(calc(var(--sway) * var(--places-sway-scale) * var(--spine-step) * -1));
	}
	:where(.places__place) :global(.places__link) {
		display: grid;
		grid-template-columns: var(--spine-bone) minmax(0, 1fr);
		column-gap: var(--so-space-md);
		align-items: center;
		padding-block: var(--so-space-sm);
		color: inherit;
		text-decoration: none;
	}
	/* One vertebra seen from the side: a waisted body, and the process behind it sweeping down. */
	.places__bone {
		grid-row: 1 / span 2;
		justify-self: end;
		align-self: center;
		width: calc(var(--spine-bone) * var(--bone));
		height: calc(100% + var(--spine-close) * 2);
		min-height: 2.75rem;
		/* A long description must not stretch a rotated bone across its own label. */
		max-height: calc(var(--spine-bone) * 1.45);
		margin-block: calc(-1 * var(--spine-close));
		fill: var(--places-bone);
		rotate: calc(var(--sway) * var(--places-sway-scale) * -7deg);
		transition: scale 200ms ease;
	}
	.places__bone:where(:dir(rtl)) {
		transform: scaleX(-1);
	}
	.places__name {
		grid-column: 2;
		font-family: var(--so-text-h1-family);
		font-size: var(--so-text-h1-size);
		line-height: 1.1;
		font-weight: var(--so-text-h1-weight);
		letter-spacing: var(--so-text-h1-tracking);
		overflow-wrap: break-word;
		hyphens: auto;
		text-decoration: underline transparent;
		text-decoration-thickness: max(1px, 0.04em);
		text-underline-offset: 0.14em;
		transition: text-decoration-color 200ms ease;
	}
	.places__detail {
		grid-column: 2;
		max-width: 27em;
		color: var(--places-quiet);
	}
	/* A quiet line distinguishes links from plain entries on touch screens, too. */
	.places__name:where(:global(a.places__link) *),
	.places__other-name:where(:global(a.places__other-link) *) {
		text-decoration-line: underline;
		text-decoration-color: color-mix(in srgb, currentColor 48%, transparent);
	}
	:where(.places__place) :global(a.places__link:where(:focus-visible)),
	:where(.places__other) :global(a.places__other-link:where(:focus-visible)) {
		outline: 2px solid var(--so-surface-ink, var(--so-color-focus));
		outline-offset: 3px;
	}
	.places__name:where(:global(a.places__link:focus-visible) *) {
		text-decoration-color: currentColor;
	}
	@media (hover: hover) {
		.places__name:where(:global(a.places__link:hover) *) {
			text-decoration-color: currentColor;
		}
		.places__bone:where(:global(a.places__link:hover) *) {
			scale: 1.12;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.places__bone,
		.places__name {
			transition: none;
		}
	}

	.places__others {
		display: grid;
		gap: var(--so-space-sm);
		align-content: end;
	}
	.places__others-label {
		color: var(--places-quiet);
	}
	.places__others-list {
		display: grid;
	}
	.places__other {
		border-block-start: 1px solid color-mix(in srgb, currentColor 20%, transparent);
	}
	:where(.places__other) :global(.places__other-link) {
		display: grid;
		gap: var(--so-space-xs);
		padding-block: var(--so-space-md);
		color: inherit;
		text-decoration: none;
	}
	.places__detail:where(.places__other *) {
		grid-column: 1;
	}
	.places__other-name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		line-height: var(--so-text-h3-line-height);
		font-weight: var(--so-text-h3-weight);
		text-underline-offset: 0.2em;
	}
	@media (hover: hover) {
		.places__other-name:where(:global(a.places__other-link:hover) *) {
			text-decoration-color: currentColor;
		}
	}

	/* With room, the question stays at the side with the other reasons under it, and the spine takes the height. */
	@container places (min-width: 56rem) {
		:where(.places__inner--pair) .places__spine {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		:where(.places__inner--pair) .places__intro,
		:where(.places__inner--pair) .places__others {
			grid-column: 1;
		}
		.places__spine {
			--spine-step: var(--so-space-2xl);
			--spine-bone: 10.5rem;
			--spine-close: 0rem;
		}
		:where(.places__place) :global(.places__link) {
			column-gap: var(--so-space-2xl);
			padding-block: var(--so-space-xs);
		}
		.places__name {
			align-self: end;
			/* As large as the spine leaves room for: a one-word place such as Shoulder stays whole in a narrow spine. */
			font-size: clamp(var(--so-text-h3-size), (100cqi - var(--spine-bone) - var(--so-space-2xl)) / 4.4, var(--so-text-display-size) * 1.2);
			line-height: 1.04;
		}
		.places__name:where(.places__spine--long *) {
			font-size: var(--so-text-h1-size);
		}
		.places__detail {
			align-self: start;
		}
	}
</style>
