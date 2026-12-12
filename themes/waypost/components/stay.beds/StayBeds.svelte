<script>
	/**
	 * Who sleeps where, with the beds themselves as the answer. Each room's beds are a drawing made from the foot of the
	 * bed, all at one scale and all standing on one floor line, so a double looks like a double beside a single. The
	 * room's name and what to know about it stand under its own bed, and then the room as photographed. On a phone the
	 * first two rooms keep the floor between them, and every room after that puts its words beside its bed.
	 */
	import { has } from '../runtime/util.js';
	import SoAction from '../runtime/Action.svelte';
	import SoImage from '../runtime/Image.svelte';

	let {
		heading = 'Who’s sleeping where?',
		headingLevel = 'h1',
		lead = 'Five people, in three bedrooms.',
		rooms = [],
		note = '',
		so_text,
		so_eager = false,
		so_o = undefined,
		so_oi = undefined,
		so_id = undefined,
		class: className = ''
	} = $props();

	const uid = $props.id();
	const shown = $derived((rooms ?? []).filter((room) => has(room.title) || has(room.drawing) || has(room.photo)));
	const size = (room) => Math.max(1, Number(room?.size) || 100);
	const widest = $derived(Math.max(1, ...shown.map(size)));
	const share = (room) => `minmax(0, ${size(room)}fr)`;
	/** Up to four rooms share one floor, each as wide as its beds. More than that stand three to a row in equal places. */
	const columns = $derived(shown.length > 4 ? 'repeat(3, minmax(0, 1fr))' : shown.map(share).join(' '));
	const pairColumns = $derived(shown.slice(0, 2).map(share).join(' '));
	const pair = $derived(size(shown[0]) + (shown[1] ? size(shown[1]) : size(shown[0])));
	const drawn = $derived(shown.some((room) => has(room.drawing)));
	const photographed = $derived(shown.some((room) => has(room.photo)));
	const roomHeading = $derived(has(heading) ? `h${Math.min(6, Number(headingLevel.slice(1)) + 1)}` : headingLevel);
	const wide = (room) => Math.round((size(room) / (shown.length > 4 ? 3 * widest : shown.reduce((sum, item) => sum + size(item), 0))) * 1200);
</script>

{#if has(heading) || has(lead) || shown.length || has(note)}
	<section class={['beds', 'so-section', drawn && 'beds--drawn', so_o?.root, className]} id={so_id}>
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
				class={['beds__rooms', shown.length === 1 && 'beds__rooms--one', so_o?.rooms]}
				role="list"
				style:--beds-columns={columns}
				style:--beds-pair={pairColumns}
			>
				{#each rooms as room (room.id)}
					{#if shown.includes(room)}
						<li
							class={['beds__room', shown.indexOf(room) < 2 && 'beds__room--pair', shown.length > 4 && shown.indexOf(room) > 2 && 'beds__room--later']}
							style:--beds-own={`${(size(room) / pair) * 100}%`}
							style:--beds-place={shown.length > 4 ? `${(size(room) / widest) * 100}%` : '100%'}
						>
							{#if drawn}
								<div class="beds__stand">
									{#if has(room.drawing)}
										<SoImage image={room.drawing} eager={so_eager} sizes={`(min-width: 900px) ${wide(room)}px, 50vw`} class={['beds__drawing', so_o?.drawing, so_oi?.[room.id]?.drawing]} />
									{/if}
								</div>
							{/if}
							<div class={['beds__text', so_o?.text]}>
								{#if has(room.title)}
									<svelte:element this={roomHeading} class={['beds__title', so_o?.title, so_oi?.[room.id]?.title]} data-so-text={so_text?.('rooms.title', room.id)}>{room.title}</svelte:element>
								{/if}
								{#if has(room.beds)}<p class={['beds__beds', so_o?.beds]} data-so-text={so_text?.('rooms.beds', room.id)}>{room.beds}</p>{/if}
								{#if has(room.text)}<p class={['beds__detail', so_o?.detail]} data-so-text={so_text?.('rooms.text', room.id)}>{room.text}</p>{/if}
							</div>
							{#if photographed}
								<div class="beds__view">
									{#if has(room.photo)}
										<SoAction mode="image" image={room.photo} group={[uid, 'rooms']}>
											<SoImage image={room.photo} sizes={`(min-width: 900px) ${Math.max(wide(room), 420)}px, 100vw`} class={['beds__photo', so_o?.photo, so_oi?.[room.id]?.photo]} />
										</SoAction>
									{/if}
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
{/if}

<style>
	.beds {
		--beds-gap: var(--so-space-md);
		display: flex;
		flex-direction: column;
		justify-content: center;
		padding-block: 0 var(--so-space-2xl);
		background: var(--so-color-background);
		color: var(--so-color-text);
		overflow-wrap: anywhere;
	}
	:is(.beds__words, .beds__rooms, .beds__foot) {
		inline-size: calc(100% - 2 * var(--so-container-gutter));
		max-inline-size: var(--so-container-content);
		margin-inline: auto;
	}

	/* The wall: the soft ground behind the words runs on behind the beds. */
	.beds__intro {
		padding-block: var(--so-space-xl) var(--so-space-lg);
		background: var(--so-color-surface-alt);
	}
	.beds__words {
		display: flex;
		flex-direction: column;
		gap: var(--so-space-sm);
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
		grid-template-columns: var(--beds-pair);
		column-gap: var(--beds-gap);
		padding: 0;
		list-style: none;
	}
	.beds__rooms:where(.beds--drawn *)::before {
		content: '';
		position: absolute;
		grid-row: 1 / 2;
		grid-column: 1 / -1;
		inset-block: 0 var(--beds-tread);
		inset-inline: 0;
		background: var(--so-color-surface-alt);
		box-shadow: 0 0 0 100vmax var(--so-color-surface-alt);
		clip-path: inset(0 -100vmax);
	}
	.beds__room {
		position: relative;
		display: grid;
		grid-row: span 3;
		grid-column: 1 / -1;
		grid-template-columns: minmax(0, var(--beds-own)) minmax(0, 1fr);
		grid-template-rows: auto auto;
		column-gap: var(--beds-gap);
		align-items: end;
		margin-block-start: var(--so-space-xl);
	}
	.beds__room:where(:not(.beds--drawn *)) {
		grid-template-columns: minmax(0, 1fr);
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
	}
	.beds__text {
		min-inline-size: 0;
		padding-block-start: var(--so-space-md);
	}
	.beds__text:where(.beds__room--pair:not(.beds--drawn *) *) {
		padding-block-start: var(--so-space-xl);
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
	.beds__view {
		grid-column: 1 / -1;
		min-inline-size: 0;
		padding-block-start: var(--so-space-md);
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
		.beds__rooms {
			grid-template-columns: var(--beds-columns);
		}
		.beds__room {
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
		.beds__text:where(:not(.beds--drawn *)) {
			padding-block-start: var(--so-space-xl);
		}
		/* A single room: its photograph stands beside the bed, and ends with its last line. */
		.beds__room:where(.beds__rooms--one *) {
			grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
			column-gap: var(--beds-gap);
		}
		:is(.beds__stand, .beds__text):where(.beds__rooms--one *) {
			grid-column: 1 / 2;
		}
		.beds__view:where(.beds__rooms--one *) {
			grid-row: 1 / 3;
			grid-column: 2 / 3;
		}
		:where(.beds__rooms--one .beds__view) :global(.beds__photo) {
			block-size: calc(24rem * var(--beds-photo-height) / 100);
		}
		.beds__stand {
			inline-size: var(--beds-place);
		}
		.beds__view:where(.beds__room *) {
			padding-block-start: var(--so-space-lg);
		}
	}
</style>
