<script>
	/**
	 * A whole place to stay with its front wall taken off: one wide cut-out drawing of the house, and under each room its
	 * name and what is in it. A room's share of the drawing sets its column, so every label stands under its own room. On a
	 * phone the house keeps its size and the visitor goes through it sideways, a room at a time; the words that follow are
	 * never part of that scroll. With no drawing the rooms are a plain list.
	 */
	import { has } from '../runtime/util.js';
	import SoIcon from '../runtime/Icon.svelte';
	import SoImage from '../runtime/Image.svelte';
	import SoLink from '../runtime/Link.svelte';

	let {
		heading = 'Sleeps five, and two dogs',
		headingLevel = 'h1',
		lead = '',
		primaryLabel = '',
		primaryLink = null,
		secondaryLabel = '',
		secondaryLink = null,
		note = '',
		image = { src: null, alt: '' },
		rooms = [],
		so_text,
		so_oi,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const named = $derived((Array.isArray(rooms) ? rooms : []).filter((room) => has(room?.name)));
	const primaryShown = $derived(has(primaryLabel) && has(primaryLink));
	const secondaryShown = $derived(has(secondaryLabel) && has(secondaryLink));
	const copied = $derived(has(lead) || primaryShown || secondaryShown || has(note));
	const housed = $derived(has(image) || named.length > 0);
	/** Each room's column is its share of the drawing. */
	const columns = $derived(named.map((room) => `minmax(0, ${Math.min(100, Math.max(5, Number(room.width) || 25))}fr)`).join(' '));
	let across = $state(0);
	let house = $state(0);
	/** Only a house wider than the window is scrolled, and then the keyboard can scroll it too. */
	const walked = $derived(house > across + 1);
	let walk = $state(null);
	let along = $state(0);
	const left = $derived(walked && along < house - across - 8);
	/** The near wall of each room, and the first room whose wall is still to come as the house goes by. */
	const walls = $derived.by(() => {
		const share = (room) => Math.min(100, Math.max(5, Number(room.width) || 25));
		const sum = named.reduce((total, room) => total + share(room), 0);
		let wall = 0;
		return named.map((room) => {
			const start = (wall / sum) * house;
			wall += share(room);
			return start;
		});
	});
	const next = $derived(left ? walls.findIndex((wall) => wall > along + 8) : -1);
	const onward = () => {
		// The button goes once the last room is in view, so the keyboard is handed on to the house.
		if (next === walls.length - 1) walk?.focus({ preventScroll: true });
		walk?.scrollTo({ left: walls[next], behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	};
</script>

{#if has(heading) || copied || housed}
	<section class={['cutaway', 'so-section', so_o?.root, className]} id={so_id}>
		<div class={['cutaway__inner', has(heading) && copied && 'cutaway__inner--both', so_o?.container]}>
			{#if has(heading)}
				<div class={['cutaway__title', so_o?.title]}>
					<svelte:element this={headingLevel} class={['cutaway__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				</div>
			{/if}
			{#if housed}
				<div class={['cutaway__frame', has(image) && 'cutaway__frame--drawn']}>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<div class={['cutaway__walk', has(image) && 'cutaway__walk--drawn']} bind:this={walk} bind:clientWidth={across} onscroll={() => (along = walk?.scrollLeft ?? 0)} role={walked ? 'region' : undefined} aria-label={walked && has(heading) ? heading : undefined} tabindex={walked ? 0 : undefined}>
						<div class="cutaway__house" bind:clientWidth={house}>
							{#if has(image)}<SoImage {image} eager={so_eager} sizes="(min-width: 768px) 100vw, 250vw" class={['cutaway__picture', so_o?.picture]} />{/if}
							{#if named.length}
								<ul class={['cutaway__rooms', so_o?.rooms]} role="list" style:--cutaway-columns={columns}>
									{#each rooms ?? [] as room (room.id)}
										{#if named.includes(room)}
											<li class={['cutaway__room', so_o?.room, so_oi?.[room.id]?.room]}>
												<p class={['cutaway__name', so_o?.roomName]} data-so-text={so_text?.('rooms.name', room.id)}>{room.name}</p>
												{#if has(room.text)}<p class={['cutaway__text', so_o?.roomText]} data-so-text={so_text?.('rooms.text', room.id)}>{room.text}</p>{/if}
											</li>
										{/if}
									{/each}
								</ul>
							{/if}
						</div>
					</div>
					{#if next > 0}
						<SoLink appearance="plain" so_control class="cutaway__next" onclick={onward}>{named[next].name}<SoIcon name="arrow-right" /></SoLink>
					{/if}
				</div>
			{/if}
			{#if copied}
				<div class={['cutaway__copy', so_o?.copy]}>
					{#if has(lead)}<p class={['cutaway__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
					{#if primaryShown || secondaryShown}
						<div class={['cutaway__actions', so_o?.actions]}>
							{#if primaryShown}<SoLink link={primaryLink} appearance="primary" class={['cutaway__action', so_o?.action]} data-so-text={so_text?.('primaryLabel')}>{primaryLabel}</SoLink>{/if}
							{#if secondaryShown}<SoLink link={secondaryLink} appearance={primaryShown ? 'secondary' : 'primary'} class={['cutaway__action', so_o?.secondaryAction]} data-so-text={so_text?.('secondaryLabel')}>{secondaryLabel}</SoLink>{/if}
						</div>
					{/if}
					{#if has(note)}<p class={['cutaway__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p>{/if}
				</div>
			{/if}
		</div>
	</section>
{/if}

<style>
	.cutaway {
		--so-surface-ink: var(--so-color-panel-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-panel-action-text, var(--so-color-on-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
		padding-block: var(--so-space-lg) var(--so-space-xl);
		background: var(--so-color-panel, var(--so-color-surface));
		color: var(--so-color-panel-text, var(--so-color-text));
	}
	.cutaway__inner {
		--cutaway-split: 7;
		--cutaway-gap: var(--so-space-xl);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-lg);
		inline-size: calc(100% - 2 * var(--so-container-gutter));
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}
	.cutaway__title,
	.cutaway__copy {
		min-inline-size: 0;
	}
	.cutaway__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-transform: var(--so-text-display-transform, none);
		text-wrap: balance;
		overflow-wrap: break-word;
	}
	.cutaway__copy {
		display: grid;
		align-content: end;
		row-gap: var(--so-space-md);
	}
	.cutaway__lead {
		max-inline-size: 32em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}
	.cutaway__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--so-space-sm);
	}
	.cutaway__note {
		max-inline-size: 34em;
		font-family: var(--so-text-small-family);
		font-size: var(--so-text-small-size);
		font-weight: var(--so-text-small-weight);
		line-height: var(--so-text-small-line-height);
		color: var(--so-color-panel-muted, var(--so-color-muted));
	}
	.cutaway__house {
		display: grid;
		row-gap: var(--so-space-sm);
		min-inline-size: 0;
	}
	:where(.cutaway) :global(.cutaway__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
	}
	.cutaway__rooms {
		display: grid;
		gap: var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.cutaway__room {
		display: grid;
		align-content: start;
		row-gap: var(--so-space-2xs);
		min-inline-size: 0;
	}
	.cutaway__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		overflow-wrap: break-word;
	}
	.cutaway__text {
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		font-weight: var(--so-text-body-weight);
		line-height: var(--so-text-body-line-height);
		text-wrap: pretty;
	}
	/* With the drawing, a room's words stand under that room: no gap between the columns, or they would drift from it. */
	.cutaway__rooms:where(.cutaway__walk--drawn *) {
		grid-template-columns: var(--cutaway-columns);
		gap: 0;
		/* The drawing is the same way round in every language, so its rooms are named from its left. */
		direction: ltr;
	}
	.cutaway__room:where([dir='rtl'] .cutaway__walk--drawn *) {
		direction: rtl;
	}
	.cutaway__room:where(.cutaway__walk--drawn *) {
		padding-inline: var(--so-space-sm) var(--so-space-sm);
	}
	.cutaway__frame {
		position: relative;
		min-inline-size: 0;
	}
	/* The next room by name at the window's edge, so nobody takes the first room for the whole house. */
	:where(.cutaway__frame) :global(.cutaway__next) {
		position: absolute;
		inset-block-start: 22vw;
		inset-inline-end: calc(-1 * var(--so-container-gutter));
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		min-block-size: 48px;
		padding-inline: var(--so-space-md) var(--so-space-sm);
		background: var(--so-surface-ink);
		color: var(--so-surface-ink-text);
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
	}
	/* On a phone the house is a little over two windows wide: the first room, then a slice of the next with its whole name
	   under it, whose words keep to a narrow column so they are read in the slice too. */
	@media (max-width: 767.98px) {
		.cutaway__walk:where(.cutaway__walk--drawn) {
			margin-inline: calc(-1 * var(--so-container-gutter));
			overflow-x: auto;
			overscroll-behavior-x: contain;
			scrollbar-width: none;
		}
		.cutaway__walk:where(.cutaway__walk--drawn:focus-visible) {
			outline: 2px solid currentColor;
			outline-offset: -2px;
		}
		.cutaway__house:where(.cutaway__walk--drawn > *) {
			inline-size: 224vw;
			padding-inline: var(--so-space-2xs);
		}
		.cutaway__text:where(.cutaway__walk--drawn *) {
			font-family: var(--so-text-small-family);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
		.cutaway__text:where(.cutaway__walk--drawn .cutaway__room:not(:first-child) *) {
			max-inline-size: 6.5em;
		}
		:where(.cutaway__actions) > :global(*) {
			flex: 1 1 auto;
			min-block-size: 48px;
		}
	}
	@media (min-width: 768px) {
		.cutaway__inner:where(.cutaway__inner--both) {
			grid-template-columns: minmax(0, calc((100% - var(--cutaway-gap)) * var(--cutaway-split) / 12)) minmax(0, 1fr);
			column-gap: var(--cutaway-gap);
		}
		.cutaway__frame:where(.cutaway__inner--both > *) {
			grid-column: 1 / -1;
			grid-row: 2;
		}
		.cutaway__copy:where(.cutaway__inner--both > *) {
			grid-column: 2;
			grid-row: 1;
		}
	}
</style>
