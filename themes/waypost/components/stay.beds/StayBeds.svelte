<script>
	/**
	 * Who sleeps where, with the beds themselves as the answer. Each room's beds are a drawing made from the foot of the
	 * bed, all at one scale and all standing on one floor line, so a double looks like a double beside a single. The
	 * room's name and what to know about it stand under its own bed, and then the room as photographed. On a phone the
	 * first two rooms keep the floor between them, and every room after that puts its words beside its bed.
	 */
	import { has } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoLink from '../runtime/Link.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Who’s sleeping where?',
		headingLevel = 'h1',
		lead = 'Five people, in three bedrooms.',
		rooms = [],
		note = '',
		photoOrder = 'end',
		openPhotos = true,
		fitPhotos = false,
		variant_layout = 'floor',
		variant_tone = 'default',
		so_text,
		so_editing,
		so_eager = false,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const linked = (room) => has(room?.linkLabel) && (has(room.link) || so_editing);
	const worded = (room) => has(room?.floor) || has(room?.title) || has(room?.beds) || has(room?.text) || linked(room);
	const shown = $derived((Array.isArray(rooms) ? rooms : []).filter((room) => worded(room) || has(room?.drawing) || has(room?.photo)));
	const size = (room) => Math.min(500, Math.max(40, Number(room?.size) || 150));
	const widths = $derived(shown.map(size));
	const widest = $derived(Math.max(1, ...widths));
	const share = (width) => `minmax(0, ${width}fr)`;
	const drawn = $derived(shown.some((room) => has(room.drawing)));
	const photographed = $derived(shown.some((room) => has(room.photo)));
	// Incomplete rows would leave holes above the names or under them. Give those rooms their own line.
	const complete = $derived(shown.every((room) => has(room.drawing) && (!photographed || has(room.photo))));
	const pair = $derived((widths[0] ?? 0) + (widths[1] ?? 0));
	const comparable = $derived(Math.min(...widths) >= 0.4 * widest && widest <= pair);
	const floor = $derived(variant_layout === 'floor' && drawn && complete && comparable && (shown.length > 1 || photographed));
	const ledger = $derived(variant_layout === 'floor' && !drawn && !photographed);
	const photoFirst = (index) => variant_layout === 'rooms' && (photoOrder === 'start' || (photoOrder === 'alternate' && index % 2 === 1));

	// The first pair sets the scale on phones. Above four rooms, use three equal places and scale each bed within its place.
	const columns = $derived(shown.length > 4 ? 'repeat(3, minmax(0, 1fr))' : widths.map(share).join(' '));
	const pairColumns = $derived(widths.slice(0, 2).map(share).join(' '));
	const floorWidth = $derived(shown.length > 4 ? 3 * widest : widths.reduce((sum, width) => sum + width, 0));
	const wide = (room) => Math.round((size(room) / floorWidth) * 1200);
	const roomHeading = $derived(has(heading) ? `h${Math.min(6, Number(headingLevel.slice(1)) + 1)}` : headingLevel);
</script>

{#if has(heading) || has(lead) || shown.length || has(note) || so_editing}
	<section
		class={['beds', 'so-section', `beds--tone-${variant_tone}`, fitPhotos && 'beds--fit', floor && 'beds--drawn', so_o?.root, className]}
		id={so_id}
	>
		{#if has(heading) || has(lead)}
			<div class={['beds__intro', so_o?.intro]}>
				<div class="beds__words">
					{#if has(heading)}
						<svelte:element this={headingLevel} class={['beds__heading', so_o?.heading]} data-so-text={so_text?.('heading')}>{heading}</svelte:element>
					{/if}
					{#if has(lead)}<p class={['beds__lead', so_o?.lead]} data-so-text={so_text?.('lead')}>{lead}</p>{/if}
				</div>
			</div>
		{/if}

		{#if shown.length}
			<ul
				class={[
					'beds__rooms', floor ? 'beds__rooms--floor' : ledger ? 'beds__rooms--ledger' : 'beds__rooms--rows',
					shown.length === 1 && 'beds__rooms--one', so_o?.rooms
				]}
				role="list"
				style:--beds-columns={floor ? columns : undefined}
				style:--beds-pair={floor ? pairColumns : undefined}
			>
				{#each rooms ?? [] as room (room.id)}
					{@const index = shown.indexOf(room)}
					{#if index >= 0}
						<li
							class={[
								'beds__room',
								floor && index < 2 && 'beds__room--pair',
								floor && index > 1 && size(room) > 0.62 * pair && 'beds__room--wide',
								floor && shown.length > 4 && 'beds__room--equal',
								floor && shown.length > 4 && index > 2 && 'beds__room--later',
								has(room.drawing) && 'beds__room--drawn',
								has(room.photo) && 'beds__room--pictured',
								photoFirst(index) && 'beds__room--first',
								so_o?.room, so_oi?.[room.id]?.room
							]}
							style:--beds-own={floor && index > 1 ? `${share(size(room))} ${share(pair - size(room))}` : undefined}
							style:--beds-place={`${100 * size(room) / widest}%`}
						>
							{#if has(room.drawing)}
								<div class="beds__stand">
									<SoImage
										image={room.drawing} eager={so_eager && index < 2}
										sizes={floor ? `(min-width: 900px) ${wide(room)}px, 50vw` : '(min-width: 900px) 340px, 50vw'}
										class={['beds__drawing', so_o?.drawing, so_oi?.[room.id]?.drawing]}
									/>
								</div>
							{/if}
							{#if worded(room)}
								<div class={['beds__text', so_o?.text, so_oi?.[room.id]?.text]}>
									{#if has(room.floor)}<p class={['beds__floor', so_o?.floor, so_oi?.[room.id]?.floor]} data-so-text={so_text?.('rooms.floor', room.id)}>{room.floor}</p>{/if}
									{#if has(room.title)}
										<svelte:element this={roomHeading} class={['beds__title', so_o?.title, so_oi?.[room.id]?.title]} data-so-text={so_text?.('rooms.title', room.id)}>{room.title}</svelte:element>
									{/if}
									{#if has(room.beds)}<p class={['beds__beds', so_o?.beds, so_oi?.[room.id]?.beds]} data-so-text={so_text?.('rooms.beds', room.id)}>{room.beds}</p>{/if}
									{#if has(room.text)}<p class={['beds__detail', so_o?.detail, so_oi?.[room.id]?.detail]} data-so-text={so_text?.('rooms.text', room.id)}>{room.text}</p>{/if}
									{#if linked(room)}
										<SoLink appearance="text" link={room.link} class={['beds__link', so_o?.roomLink, so_oi?.[room.id]?.roomLink]} data-so-text={so_text?.('rooms.linkLabel', room.id)}>{room.linkLabel}</SoLink>
									{/if}
								</div>
							{/if}
							{#if has(room.photo)}
								<div class="beds__view">
									<SoAction mode={openPhotos ? 'image' : 'none'} image={room.photo} group={[uid, 'rooms']}>
										<figure class="beds__figure">
											<div class="beds__frame">
												<SoImage
													image={room.photo} eager={so_eager && index === 0 && !drawn}
													sizes={floor && shown.length > 1 ? `(min-width: 900px) ${Math.max(wide(room), 420)}px, 100vw` : '(min-width: 900px) 55vw, 100vw'}
													class={['beds__photo', so_o?.photo, so_oi?.[room.id]?.photo]}
												/>
											</div>
											{#if has(room.title)}<figcaption class="so-visually-hidden">{room.title}</figcaption>{/if}
										</figure>
									</SoAction>
								</div>
							{/if}
						</li>
					{/if}
				{/each}
			</ul>
		{/if}

		{#if has(note)}
			<div class="beds__foot"><p class={['beds__note', so_o?.note]} data-so-text={so_text?.('note')}>{note}</p></div>
		{/if}
	</section>
{:else if so_id}
	<span id={so_id}></span>
{/if}

<style>
	.beds {
		--beds-wall: var(--so-color-surface-alt);
		--beds-gap: var(--so-space-md);
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-block: 0 var(--so-space-2xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	.beds:where(.beds--tone-muted) {
		--beds-wall: var(--so-color-background);
		background: var(--so-color-surface-alt);
	}
	.beds:where(.beds--tone-inverse) {
		--beds-wall: var(--so-color-inverse);
		background: var(--so-color-inverse);
		color: var(--so-color-on-inverse);
	}
	:is(.beds__words, .beds__rooms, .beds__foot) {
		inline-size: calc(100% - 2 * var(--so-container-gutter));
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}

	/* The wall: the soft ground behind the words runs on behind the beds. */
	.beds__intro {
		padding-block: var(--so-space-xl) var(--so-space-lg);
		background: var(--beds-wall);
	}
	.beds__words {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-md);
	}
	.beds__heading {
		font-family: var(--so-text-display-family);
		font-size: var(--so-text-display-size);
		font-weight: var(--so-text-display-weight);
		line-height: var(--so-text-display-line-height);
		letter-spacing: var(--so-text-display-tracking);
		text-wrap: balance;
	}
	:is(.beds__lead, .beds__note) {
		max-inline-size: 38em;
		font-family: var(--so-text-lead-family);
		font-size: var(--so-text-lead-size);
		font-weight: var(--so-text-lead-weight);
		line-height: var(--so-text-lead-line-height);
		letter-spacing: var(--so-text-lead-tracking);
		text-wrap: pretty;
	}

	.beds__rooms {
		--beds-floor-depth: 100;
		--beds-photo-height: 100;
		/* How far the feet stand in front of the line where the wall meets the floor. */
		--beds-tread: calc(var(--so-space-lg) * var(--beds-floor-depth) / 100);
		position: relative;
		display: grid;
		container-type: inline-size;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--beds-gap);
		padding: 0;
		list-style: none;
	}
	.beds__rooms:where(.beds__rooms--floor) {
		grid-template-columns: var(--beds-pair);
	}
	.beds__rooms:where(.beds__rooms--ledger) {
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
	}
	.beds__rooms:where(.beds__rooms--floor:first-child) {
		margin-block-start: var(--so-space-xl);
	}
	.beds__rooms:where(.beds--drawn *)::before {
		content: '';
		position: absolute;
		grid-row: 1 / 2;
		grid-column: 1 / -1;
		inset-block: 0 var(--beds-tread);
		inset-inline: 0;
		background: var(--beds-wall);
		box-shadow: 0 0 0 100vmax var(--beds-wall);
		clip-path: inset(0 -100vmax);
	}
	.beds__rooms:where(.beds--drawn.beds--tone-inverse *)::before {
		border-block-end: 1px solid color-mix(in srgb, currentColor 28%, transparent);
	}
	.beds__room {
		position: relative;
		display: grid;
		min-inline-size: 0;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--beds-gap);
	}
	.beds__room:where(.beds__rooms--floor *) {
		grid-row: span 3;
		grid-column: 1 / -1;
		grid-template-columns: var(--beds-own);
		column-gap: inherit;
		grid-template-rows: auto auto;
		align-items: end;
		margin-block-start: var(--so-space-xl);
	}
	.beds__text:where(.beds__room--wide *) {
		grid-column: 1 / -1;
	}
	.beds__room--pair {
		grid-row: 1 / span 3;
		grid-column: auto;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: subgrid;
		align-items: start;
		margin-block-start: 0;
	}
	.beds__stand {
		align-self: end;
		min-inline-size: 0;
	}
	:where(.beds__stand) :global(.beds__drawing) {
		display: block;
		inline-size: 100%;
		block-size: auto;
		max-block-size: 30rem;
		object-fit: contain;
		object-position: center bottom;
	}
	.beds__text {
		min-inline-size: 0;
		padding-block-start: var(--so-space-md);
	}
	.beds__floor {
		font-family: var(--so-text-eyebrow-family);
		font-size: var(--so-text-eyebrow-size);
		font-weight: var(--so-text-eyebrow-weight);
		line-height: var(--so-text-eyebrow-line-height);
		letter-spacing: var(--so-text-eyebrow-tracking);
		text-transform: var(--so-text-eyebrow-transform, none);
		color: var(--so-color-brand);
		margin-block-end: var(--so-space-md);
	}
	.beds__floor:where(.beds--tone-inverse *) {
		color: var(--so-color-accent);
	}
	.beds__title {
		font-family: var(--so-text-h3-family);
		font-size: var(--so-text-h3-size);
		font-weight: var(--so-text-h3-weight);
		line-height: var(--so-text-h3-line-height);
		letter-spacing: var(--so-text-h3-tracking);
		text-wrap: balance;
	}
	:is(.beds__beds, .beds__detail) {
		max-inline-size: 30em;
		margin-block-start: var(--so-space-2xs);
		font-family: var(--so-text-body-family);
		font-size: var(--so-text-body-size);
		line-height: var(--so-text-body-line-height);
		letter-spacing: var(--so-text-body-tracking);
		text-wrap: pretty;
	}
	.beds__beds {
		font-weight: var(--so-text-button-weight);
	}
	.beds__detail {
		color: var(--so-color-muted);
	}
	.beds__detail:where(.beds--tone-inverse *) {
		color: var(--so-color-on-inverse);
	}
	:where(.beds__text) :global(.beds__link) {
		margin-block-start: var(--so-space-md);
	}
	.beds__view {
		grid-column: 1 / -1;
		min-inline-size: 0;
		padding-block-start: var(--so-space-md);
	}
	.beds__figure {
		margin: 0;
	}
	.beds__frame {
		overflow: clip;
	}
	:where(.beds__view) :global(.beds__photo) {
		display: block;
		inline-size: 100%;
		block-size: calc(9rem * var(--beds-photo-height) / 100);
		object-fit: cover;
	}
	:where(.beds__room:not(.beds__room--pair) .beds__view) :global(.beds__photo) {
		block-size: calc(15rem * var(--beds-photo-height) / 100);
	}
	:where(.beds--fit) :global(.beds__photo) {
		object-fit: contain;
	}
	.beds__foot {
		padding-block-start: var(--so-space-xl);
	}

	@media (min-width: 600px) {
		:where(.beds__room .beds__view) :global(.beds__photo) {
			block-size: calc(17rem * var(--beds-photo-height) / 100);
		}
	}
	@media (min-width: 900px) {
		.beds {
			--beds-gap: var(--so-space-xl);
		}
		.beds__rooms:where(.beds__rooms--floor) {
			grid-template-columns: var(--beds-columns);
		}
		.beds__room:where(.beds__rooms--floor *) {
			grid-row: auto / span 3;
			grid-column: auto;
			grid-template-columns: minmax(0, 1fr);
			grid-template-rows: subgrid;
			align-items: start;
			margin-block-start: 0;
		}
		.beds__room--later {
			margin-block-start: var(--so-space-2xl);
		}
		/* A single room: its photograph stands beside the bed, and ends with its last line. */
		.beds__room:where(.beds__rooms--floor.beds__rooms--one *) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--beds-gap);
		}
		:is(.beds__stand, .beds__text):where(.beds__rooms--floor.beds__rooms--one *) {
			grid-column: 1 / 2;
		}
		.beds__view:where(.beds__rooms--floor.beds__rooms--one *) {
			grid-row: 1 / 3;
			grid-column: 2 / 3;
		}
		:where(.beds__rooms--floor.beds__rooms--one .beds__view) :global(.beds__photo) {
			block-size: calc(24rem * var(--beds-photo-height) / 100);
		}
		.beds__stand:where(.beds__room--equal *) {
			inline-size: var(--beds-place);
		}
		.beds__view:where(.beds__rooms--floor *) {
			padding-block-start: var(--so-space-lg);
		}
	}

	/* A room per line, with a photograph beside its drawing and words when there is room. */
	.beds__room:where(.beds__rooms--rows *, .beds__rooms--ledger *) {
		margin-block-start: var(--so-space-xl);
		border-block-start: 1px solid color-mix(in srgb, currentColor 28%, transparent);
		padding-block-start: var(--so-space-lg);
		align-items: center;
	}
	.beds__room:where(.beds__rooms--rows .beds__room--drawn) {
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
	}
	.beds__stand:where(.beds__rooms--rows *) {
		align-self: center;
		inline-size: var(--beds-place);
		max-inline-size: 20rem;
	}
	.beds__text:where(.beds__rooms--rows *, .beds__rooms--ledger *) {
		padding-block-start: 0;
	}
	.beds__view:where(.beds__rooms--rows .beds__room:not(.beds__room--drawn) > :first-child) {
		padding-block-start: 0;
	}
	@container (min-width: 40rem) {
		.beds__room:where(.beds__rooms--rows .beds__room--pictured) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			row-gap: var(--so-space-md);
			align-content: center;
		}
		.beds__room:where(.beds__rooms--rows .beds__room--first.beds__room--pictured) {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		.beds__stand:where(.beds__rooms--rows .beds__room--pictured *) {
			align-self: end;
		}
		.beds__text:where(.beds__rooms--rows .beds__room--drawn.beds__room--pictured *) {
			align-self: start;
		}
		.beds__view:where(.beds__rooms--rows *) {
			grid-row: 1 / span 2;
			grid-column: 2;
			padding-block-start: 0;
		}
		.beds__view:where(.beds__rooms--rows .beds__room:not(.beds__room--drawn) *) {
			grid-row: 1;
		}
		.beds__view:where(.beds__rooms--rows .beds__room--first *) {
			grid-column: 1;
		}
		:where(.beds__rooms--rows) :global(.beds__photo) {
			block-size: calc(min(23rem, 45cqi) * var(--beds-photo-height) / 100);
		}
	}
	.beds__view:where(.beds__rooms--rows .beds__room > :only-child) {
		grid-column: 1 / -1;
	}
	/* Keep the drawings at one scale, but give each name a full line when the words get larger. */
	@container (width < 18rem) {
		.beds__room:where(.beds__rooms--floor *, .beds__rooms--rows *) {
			grid-template-columns: minmax(0, 1fr);
			grid-column: 1 / -1;
			grid-row: auto;
			grid-template-rows: auto;
		}
		.beds__stand {
			inline-size: var(--beds-place);
		}
		.beds__room:where(.beds__rooms--floor > :not(:first-child)) {
			margin-block-start: var(--so-space-xl);
		}
		.beds__text:where(.beds__rooms--rows .beds__room--drawn *) {
			padding-block-start: var(--so-space-md);
		}
		:where(.beds__view) :global(.beds__photo) {
			block-size: calc(70cqi * var(--beds-photo-height) / 100);
		}
	}
</style>
