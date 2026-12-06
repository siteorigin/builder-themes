<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	let { component: Subject, fixture }: Props = $props();

	interface Card {
		title: string;
		description: string;
		link?: { label: string; href: string };
		icon?: Snippet;
	}

	const rtl = $derived(fixture.id === 'rtl');
	const lang = $derived(rtl ? 'ar' : fixture.id === 'cjk' ? 'ja' : undefined);

	/*
	 * Icons are snippets, which JSON fixtures cannot carry, so the preview supplies one per fixture.
	 * The image, no-media, generic-link and minimal fixtures have none on purpose.
	 */
	const icons: Record<string, Snippet> = {
		'icon-card': timelineIcon,
		'long-title': summaryIcon,
		'with-badge': exportIcon,
		filled: lockIcon,
		bakery: clockIcon,
		rtl: timelineIcon,
		cjk: timelineIcon
	};

	/*
	 * A feature card lives in a grid cell. The default, the long title and the bakery show it in a
	 * row beside two neighbours, so the stretched height and the level links are visible; every
	 * other fixture shows the card alone at a single cell's width.
	 */
	const halcyon: Card[] = [
		{
			title: 'Boards for every project',
			description:
				'Cards carry an owner, a due date and a status. Move one to Review and the timeline and the weekly summary follow.',
			link: { label: 'Tour the board', href: '/features/boards' },
			icon: boardIcon
		},
		{
			title: 'Guest access for one board',
			description:
				'Invite a client to a single board. They see its cards and comments and nothing else in your workspace.',
			link: { label: 'Read about guests', href: '/features/guests' },
			icon: guestIcon
		}
	];

	const neighbours: Record<string, Card[]> = {
		'icon-card': halcyon,
		'long-title': halcyon,
		bakery: [
			{
				title: 'Celebration cakes',
				description:
					'Sponge, carrot or chocolate, from 6 to 12 portions. Give us three days’ notice and a name to pipe.',
				link: { label: 'See cake sizes', href: '/cakes' },
				icon: cakeIcon
			},
			{
				title: 'Wholesale for cafés',
				description:
					'Morning delivery within four miles of Market Street, six days a week. Standing orders change by 4 pm.',
				link: { label: 'Ask about wholesale', href: '/wholesale' },
				icon: vanIcon
			}
		]
	};

	const row = $derived(neighbours[fixture.id] ?? []);
</script>

{#snippet glyph(paths: string[])}
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		{#each paths as d (d)}<path {d} />{/each}
	</svg>
{/snippet}

{#snippet timelineIcon()}
	{@render glyph(['M4 5v14', 'M8 7h7', 'M11 12h8', 'M8 17h5'])}
{/snippet}
{#snippet boardIcon()}
	{@render glyph(['M4 5h4v14H4z', 'M10 5h4v9h-4z', 'M16 5h4v6h-4z'])}
{/snippet}
{#snippet guestIcon()}
	{@render glyph([
		'M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
		'M3 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5',
		'M18.5 8v6M15.5 11h6'
	])}
{/snippet}
{#snippet summaryIcon()}
	{@render glyph(['M5 4h14v16H5z', 'M8.5 8.5h7', 'M8.5 12h7', 'M8.5 15.5h4'])}
{/snippet}
{#snippet exportIcon()}
	{@render glyph(['M12 4v11', 'M7.5 10.5 12 15l4.5-4.5', 'M5 19h14'])}
{/snippet}
{#snippet lockIcon()}
	{@render glyph(['M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'])}
{/snippet}
{#snippet clockIcon()}
	{@render glyph(['M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16z', 'M12 8v4l2.5 2.5'])}
{/snippet}
{#snippet cakeIcon()}
	{@render glyph([
		'M5 20V12h14v8',
		'M3.5 20h17',
		'M5 15.5c1.2 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0',
		'M12 12V8.5',
		'M12 6c-.8-.6-.8-1.6 0-2.5.8.9.8 1.9 0 2.5z'
	])}
{/snippet}
{#snippet vanIcon()}
	{@render glyph([
		'M3 7h11v9H3z',
		'M14 10h4l3 3v3h-7',
		'M7 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
		'M17 18.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'
	])}
{/snippet}

<div class="scene" dir={rtl ? 'rtl' : undefined} {lang}>
	<ul class={row.length ? 'row' : 'row is-single'} role="list">
		<li><Subject {...fixture.props} icon={icons[fixture.id]} /></li>
		{#each row as card (card.title)}
			<li><Subject {...card} variant={fixture.props.variant} /></li>
		{/each}
	</ul>
</div>

<style>
	/* Scoped CSS: the preview stylesheet does not scan this file for utilities. */
	.scene {
		padding: 64px 16px;
	}
	.row {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: 24px;
		margin: 0 auto;
		padding: 0;
		max-width: 72rem;
		list-style: none;
	}
	.row.is-single {
		max-width: 24rem;
	}
	@media (min-width: 640px) {
		.scene {
			padding: 96px 24px;
		}
		.row:not(.is-single) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1024px) {
		.scene {
			padding: 96px 32px;
		}
		.row:not(.is-single) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
</style>
