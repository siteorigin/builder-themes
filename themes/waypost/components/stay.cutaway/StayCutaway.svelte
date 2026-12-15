<script>
	/**
	 * A whole place to stay with its front wall taken off: one wide cut-out drawing of the house, and under each room its
	 * name and what is in it. A room's share of the drawing sets its column, so every label stands under its own room. On a
	 * phone the house keeps its size and the visitor goes through it sideways, a room at a time. The words that follow are
	 * never part of that scroll. With a single room, a tall picture or very narrow rooms, keep the drawing whole and list the rooms.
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
		walkLabel = 'Rooms',
		variant_tone = 'panel',
		variant_layout = 'walk',
		so_text,
		so_editing,
		so_oi,
		so_eager = false,
		so_o = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const named = $derived((Array.isArray(rooms) ? rooms : []).filter((room) => has(room?.name)));
	const primaryShown = $derived(has(primaryLabel) && (has(primaryLink) || so_editing));
	const secondaryShown = $derived(has(secondaryLabel) && (has(secondaryLink) || so_editing));
	const copied = $derived(has(lead) || primaryShown || secondaryShown || has(note));
	const housed = $derived(has(image) || named.length > 0);

	// Keep the labels in register with a wide drawing. A sliver of a room would leave no room for its name.
	const shares = $derived(named.map((room) => Math.min(100, Math.max(5, Number(room.width) || 25))));
	const total = $derived(shares.reduce((sum, share) => sum + share, 0));
	const narrowest = $derived(total ? Math.min(...shares) / total : 0);
	const wide = $derived(image?.width && image?.height ? image.width >= image.height * 1.75 : true);
	const aligned = $derived(variant_layout === 'walk' && has(image) && wide && named.length > 1 && narrowest >= 0.12);
	const columns = $derived(shares.map((share) => `minmax(0, ${share}fr)`).join(' '));

	let walk = $state(null);
	let across = $state(0);
	let house = $state(0);
	let along = $state(0);
	// Until the drawing is measured (and in a page drawn without scripting) the phone layout alone makes it wider than
	// its frame, so the way on to the second room is offered from the start and the stylesheet keeps it to phones.
	const measured = $derived(house > 0);
	const walked = $derived(aligned && house > across + 1);
	const offered = $derived(aligned && (walked || !measured));
	const end = $derived(Math.max(0, house - across));
	// In every language the walls are measured from the drawing's left, as the owner entered them.
	const walls = $derived.by(() => {
		let wall = 0;
		return shares.map((share) => {
			const start = (wall / total) * house;
			wall += share;
			return start;
		});
	});
	const back = $derived(measured && along >= end - 8);
	const next = $derived(back ? 0 : measured ? walls.findIndex((wall) => wall > along + 8) : 1);
	const onward = () => {
		// Keep the same button in the tab order when the final room is reached.
		const target = next < 0 || next === walls.length - 1 ? end : Math.min(walls[next], end);
		walk?.scrollTo({ left: target, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
	};
</script>

{#if has(heading) || copied || housed || so_editing}
	<section class={['cutaway', 'so-section', `cutaway--tone-${variant_tone}`, so_o?.root, className]} id={so_id}>
		<div class={['cutaway__inner', has(heading) && copied && 'cutaway__inner--both', so_o?.container]}>
			{#if has(heading)}
				<div class={['cutaway__title', so_o?.title]}>
					<svelte:element this={headingLevel} class={['cutaway__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
				</div>
			{/if}
			{#if housed}
				<div class={['cutaway__frame', aligned && 'cutaway__frame--drawn']}>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
					<div
						id={uid}
						class={['cutaway__walk', aligned && 'cutaway__walk--drawn', along > 8 && 'cutaway__walk--moved', back && 'cutaway__walk--end']}
						bind:this={walk}
						bind:clientWidth={across}
						onscroll={() => (along = Math.max(0, walk?.scrollLeft ?? 0))}
						role={walked ? 'region' : undefined}
						aria-label={walked ? (has(heading) ? heading : has(walkLabel) ? walkLabel : image.alt || 'Rooms') : undefined}
						tabindex={walked ? 0 : undefined}
					>
						<div class="cutaway__house" bind:clientWidth={house} style:--cutaway-min={aligned ? `${8 / narrowest}rem` : undefined}>
							{#if has(image)}
								<SoImage {image} eager={so_eager} sizes={aligned ? '(min-width: 768px) 100vw, 250vw' : '100vw'} class={['cutaway__picture', so_o?.picture]} />
							{/if}
							{#if named.length}
								<ul class={['cutaway__rooms', !aligned && 'cutaway__rooms--list', so_o?.rooms]} role="list" style:--cutaway-columns={columns}>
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
					{#if offered}
						<SoLink appearance="plain" so_control class={['cutaway__next', !measured && 'cutaway__next--early', back && 'cutaway__next--back']} aria-controls={uid} onclick={onward}>
							<span class="cutaway__target" dir="auto">{named[next < 0 ? named.length - 1 : next].name}</span>
							<SoIcon name={back ? 'arrow-left' : 'arrow-right'} />
						</SoLink>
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
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.cutaway {
		--cutaway-muted: var(--so-color-muted);
		padding-block: var(--so-space-lg) var(--so-space-xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.cutaway:where(.cutaway--tone-muted) {
		background: var(--so-color-surface-alt);
	}
	.cutaway:where(.cutaway--tone-inverse) {
		--cutaway-muted: var(--so-color-on-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	.cutaway:where(.cutaway--tone-panel) {
		--cutaway-muted: var(--so-color-panel-muted, var(--so-color-muted));
		--so-surface-ink: var(--so-color-panel-action, var(--so-color-brand));
		--so-surface-ink-text: var(--so-color-panel-action-text, var(--so-color-on-brand));
		--so-surface-ink-secondary: currentColor;
		--so-surface-ink-secondary-edge: color-mix(in srgb, currentColor 64%, transparent);
		--so-surface-ink-hover: color-mix(in srgb, var(--so-surface-ink) 86%, var(--so-color-panel-text, var(--so-color-text)));
		background: var(--so-color-panel, var(--so-color-surface));
		color: var(--so-color-panel-text, var(--so-color-text));
	}
	.cutaway__inner {
		--cutaway-split: 7;
		--cutaway-walk: 224;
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
	}
	.cutaway__copy {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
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
		color: var(--cutaway-muted);
	}
	.cutaway__house {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		row-gap: var(--so-space-sm);
		min-inline-size: 0;
	}
	:where(.cutaway) :global(.cutaway__picture) {
		display: block;
		inline-size: 100%;
		block-size: auto;
	}
	:where(.cutaway__walk:not(.cutaway__walk--drawn)) :global(.cutaway__picture) {
		max-block-size: 40rem;
		object-fit: contain;
	}
	.cutaway__rooms {
		display: grid;
		gap: var(--so-space-md);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.cutaway__rooms:where(.cutaway__rooms--list) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
	}
	.cutaway__room:where(.cutaway__rooms--list *) {
		border-block-start: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		padding-block-start: var(--so-space-sm);
	}
	.cutaway__room {
		grid-template-columns: minmax(0, 1fr);
		display: grid;
		align-content: start;
		row-gap: var(--so-space-xs);
		min-inline-size: 0;
	}
	.cutaway__name {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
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
	.cutaway__room:where(.cutaway__walk--drawn *:dir(rtl)) {
		direction: rtl;
	}
	.cutaway__room:where(.cutaway__walk--drawn *) {
		padding-inline: var(--so-space-sm);
	}
	.cutaway__frame {
		position: relative;
		min-inline-size: 0;
	}
	/* Only the drawing moves. Its direction follows its walls. A room's words keep the page's direction. */
	.cutaway__frame:where(.cutaway__frame--drawn) {
		--cutaway-edge: 0px;
		direction: ltr;
	}
	.cutaway__walk:where(.cutaway__walk--drawn) {
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scrollbar-width: thin;
	}
	.cutaway__walk:where(.cutaway__walk--drawn:focus-visible) {
		outline: 2px solid currentColor;
		outline-offset: -2px;
	}
	.cutaway__house:where(.cutaway__walk--drawn > *) {
		min-inline-size: var(--cutaway-min);
	}
	/* The room name is repeated below in full. Keep its shortcut clear of the rest of the drawing. */
	:where(.cutaway__frame) :global(.cutaway__next) {
		position: absolute;
		inset-block-start: min(22vw, 22%);
		inset-inline-end: var(--cutaway-edge);
		display: flex;
		align-items: center;
		gap: var(--so-space-xs);
		max-inline-size: 66%;
		min-block-size: 48px;
		padding-inline: var(--so-space-md) var(--so-space-sm);
		background: var(--so-surface-ink, var(--so-color-brand));
		color: var(--so-surface-ink-text, var(--so-color-on-brand));
		font-family: var(--so-text-button-family);
		font-size: var(--so-text-button-size);
		font-weight: var(--so-text-button-weight);
	}
	:where(.cutaway__frame) :global(.cutaway__next--back) {
		inset-inline-start: var(--cutaway-edge);
		inset-inline-end: auto;
		flex-direction: row-reverse;
		padding-inline: var(--so-space-sm) var(--so-space-md);
	}
	:where(.cutaway__frame) :global(.cutaway__next:where(:focus-visible)) {
		outline: 2px solid currentColor;
		outline-offset: -4px;
	}
	.cutaway__target {
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
	}
	@media (max-width: 767.98px) {
		.cutaway__frame:where(.cutaway__frame--drawn) {
			--cutaway-edge: calc(-1 * var(--so-container-gutter));
		}
		.cutaway__walk:where(.cutaway__walk--drawn) {
			margin-inline: var(--cutaway-edge);
			scrollbar-width: none;
		}
		.cutaway__house:where(.cutaway__walk--drawn > *) {
			inline-size: calc(var(--cutaway-walk) * 1vw);
			padding-inline: var(--so-space-xs);
		}
		.cutaway__text:where(.cutaway__walk--drawn *) {
			font-family: var(--so-text-small-family);
			font-size: var(--so-text-small-size);
			line-height: var(--so-text-small-line-height);
		}
		/* The drawing and the rooms' words fade at an edge with more house beyond it, so it reads as going on, not cut off.
		   The start edge fades only within a room's own padding: the room the way on brings to that edge stays clear. */
		.cutaway__walk:where(.cutaway__walk--drawn:not(:focus-visible)) {
			--cutaway-start: black;
			--cutaway-end: transparent;
			mask-image: linear-gradient(to right, var(--cutaway-start), black var(--so-space-xs), black calc(100% - var(--so-space-2xl)), var(--cutaway-end));
		}
		.cutaway__walk:where(.cutaway__walk--moved) {
			--cutaway-start: transparent;
		}
		.cutaway__walk:where(.cutaway__walk--end) {
			--cutaway-end: black;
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
	@media (min-width: 768px) {
		/* Wider screens usually take the whole house: the way on waits until the drawing is measured and found wider. */
		:where(.cutaway__frame) :global(.cutaway__next--early) {
			display: none;
		}
	}
	/* The printed page and a visit without scripting both need the far wall in view. */
	:where(:global(html:not(.so-js))) .cutaway__house {
		min-inline-size: 0;
		inline-size: 100%;
	}
	:where(:global(html:not(.so-js))) .cutaway__rooms {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
		gap: var(--so-space-sm);
		direction: inherit;
	}
	:where(:global(html:not(.so-js))) .cutaway__walk {
		mask-image: none;
	}
	:where(:global(html:not(.so-js)) .cutaway__frame) :global(.cutaway__next) {
		display: none;
	}
	@media print {
		.cutaway__house {
			min-inline-size: 0;
			inline-size: 100%;
		}
		.cutaway__rooms {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
			gap: var(--so-space-sm);
		}
		.cutaway__walk {
			mask-image: none;
		}
		:where(.cutaway__frame) :global(.cutaway__next) {
			display: none;
		}
	}
</style>
