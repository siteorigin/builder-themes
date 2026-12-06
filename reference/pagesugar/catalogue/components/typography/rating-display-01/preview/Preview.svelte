<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	/** One row of a list or specimen: its name and note, plus any props it changes. */
	interface Row {
		name: string;
		note?: string;
		[prop: string]: unknown;
	}

	interface Scene {
		scene?: string;
		title?: string;
		note?: string;
		listTitle?: string;
		rows?: Row[];
		column?: string;
		dir?: string;
		lang?: string;
		[prop: string]: unknown;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * A rating is a primitive, so this wrapper plays the surface around it: a review summary
	 * beside a list of rated items, a specimen list with a rail naming each case, a shelf of
	 * product cards, or one rating under a title. Fixture fields that describe the scene are
	 * stripped before the rest reach the component.
	 */
	const scene = $derived(fixture.props as Scene);
	const SCENE_KEYS = new Set([
		'scene',
		'title',
		'note',
		'listTitle',
		'rows',
		'column',
		'dir',
		'lang'
	]);
	const ROW_KEYS = new Set(['name', 'note']);
	const without = (source: Record<string, unknown>, keys: Set<string>) =>
		Object.fromEntries(Object.entries(source).filter(([key]) => !keys.has(key)));
	const shared = $derived(without(scene, SCENE_KEYS));
	const rowProps = (row: Row) => ({ ...shared, ...without(row, ROW_KEYS) });
	/** Rows that rate their own item take only the locale and wording from the scene. */
	const ownProps = (row: Row) => ({
		locale: scene.locale,
		labels: scene.labels,
		...without(row, ROW_KEYS)
	});
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);
</script>

<div class="band" data-fixture={fixture.id} data-scene={scene.scene ?? 'plain'} {dir} {lang}>
	<div class="stage" data-column={scene.column ?? 'wide'}>
		{#if scene.scene === 'summary' && scene.rows}
			<div class="summary">
				<section class="summary-lead" aria-label={scene.title}>
					<h2 class="summary-title">{scene.title}</h2>
					<div class="summary-rating"><Subject {...shared} size="lg" /></div>
					{#if scene.note}<p class="summary-note">{scene.note}</p>{/if}
				</section>
				<section class="list" aria-label={scene.listTitle}>
					<h3 class="list-title">{scene.listTitle}</h3>
					<ul class="list-rows">
						{#each scene.rows as row (row.name)}
							<li class="list-row">
								<p class="item">
									<span class="item-name">{row.name}</span>
									{#if row.note}<span class="item-note">{row.note}</span>{/if}
								</p>
								<Subject {...ownProps(row)} size="sm" />
							</li>
						{/each}
					</ul>
				</section>
			</div>
		{:else if scene.scene === 'cards' && scene.rows}
			<section aria-label={scene.title}>
				{#if scene.title}<h2 class="list-title">{scene.title}</h2>{/if}
				<ul class="cards">
					{#each scene.rows as row (row.name)}
						<li class="card">
							<span class="card-media" aria-hidden="true"></span>
							<p class="item">
								<span class="item-name">{row.name}</span>
								{#if row.note}<span class="item-note">{row.note}</span>{/if}
							</p>
							<Subject {...ownProps(row)} />
						</li>
					{/each}
				</ul>
			</section>
		{:else if scene.rows}
			<ul class="specimen">
				{#each scene.rows as row, index (index)}
					<li class="row">
						<p class="rail" lang="en">
							<span class="rail-label">{row.name}</span>
							{#if row.note}<span class="rail-note">{row.note}</span>{/if}
						</p>
						<div><Subject {...rowProps(row)} /></div>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="plain">
				{#if scene.title}<h2 class="summary-title">{scene.title}</h2>{/if}
				<div class="summary-rating"><Subject {...shared} /></div>
				{#if scene.note}<p class="summary-note">{scene.note}</p>{/if}
			</div>
		{/if}
		<p class="illustrative" lang="en" dir="ltr">
			Illustrative ratings, written for this preview. Pass the numbers your review source gives you.
		</p>
	</div>
</div>

<style>
	/* Scoped CSS so the scene does not depend on the preview stylesheet scanning this file. */
	.band {
		color: #09090b;
	}

	.band[data-scene='dark'] {
		background: #09090b;
		color: #fafafa;
	}

	.band[data-scene='cards'] {
		background: #fbf7f0;
		color: #3b2a20;
	}

	.stage {
		box-sizing: border-box;
		max-width: 72rem;
		margin: 0 auto;
		padding: 4rem 1rem;
	}

	@media (min-width: 640px) {
		.stage {
			padding: 6rem 2rem;
		}
	}

	.stage[data-column='narrow'] {
		max-width: 22rem;
		margin-inline: 0;
	}

	/* The review summary on the start side, the rated items as a hairline list beside it. */
	.summary {
		display: grid;
		gap: 3rem;
	}

	/* The two column heads share a first baseline, though they differ in size. */
	@media (min-width: 1024px) {
		.summary {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			align-items: first baseline;
			gap: 4rem;
		}
	}

	.summary-title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}

	.summary-rating {
		margin-top: 1.5rem;
	}

	.summary-note {
		max-width: 26rem;
		margin: 1.5rem 0 0;
		font-size: 0.875rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	.band[data-scene='dark'] .summary-note {
		color: #a1a1aa;
	}

	[dir='rtl'] :is(.summary-title, .list-title) {
		letter-spacing: 0;
	}

	.list-title {
		margin: 0 0 1rem;
		font-size: 0.875rem;
		font-weight: 600;
		line-height: 1.35;
	}

	.list-rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* No rules: the space between rows already groups each name with its rating. */
	.list-row {
		display: grid;
		gap: 0.5rem;
		padding-block: 1rem;
	}

	.list-row:first-child {
		padding-top: 0;
	}

	/*
	 * Name and note on the start side; every row's rating starts on one shared column edge
	 * (subgrid), so a "No reviews yet" lines up with the stars above it.
	 */
	@media (min-width: 640px) {
		.list-rows {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: 1.5rem;
		}

		.list-row {
			grid-column: 1 / -1;
			grid-template-columns: subgrid;
			align-items: baseline;
		}
	}

	.item {
		display: grid;
		gap: 0.25rem;
		min-width: 0;
		margin: 0;
	}

	.item-name {
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.5;
	}

	.item-note {
		font-size: 0.875rem;
		line-height: 1.4;
		color: color-mix(in srgb, currentColor 72%, transparent);
	}

	/* A shelf of product cards, as on a shop's listing page. */
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: 2rem 1.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.card {
		display: grid;
		gap: 0.75rem;
		align-content: start;
	}

	.card-media {
		aspect-ratio: 4 / 3;
		border-radius: 0.75rem;
		background: #efe6d8;
	}

	.illustrative {
		max-width: 30em;
		margin: 3rem 0 0;
		font-size: 0.75rem;
		line-height: 1rem;
		text-wrap: pretty;
		color: color-mix(in srgb, currentColor 72%, transparent);
	}

	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.row {
		display: grid;
		gap: 0.75rem;
		padding-block: 1.5rem;
	}

	@media (min-width: 768px) {
		.row {
			grid-template-columns: 10rem minmax(0, 1fr);
			align-items: baseline;
			gap: 2rem;
		}
	}

	.rail {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.35;
	}

	@media (min-width: 768px) {
		.rail {
			flex-direction: column;
		}
	}

	.rail-label {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-weight: 500;
	}

	.rail-note {
		color: #71717a;
	}
</style>
