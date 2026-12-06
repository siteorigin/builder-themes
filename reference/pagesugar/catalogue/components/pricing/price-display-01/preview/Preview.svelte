<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	interface Row {
		label: string;
		note?: string;
		[prop: string]: unknown;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * The price is a primitive, so this wrapper plays the surface around it: a plan's label and
	 * note, a specimen list with a rail naming each row, or a shop's price list. Fixture fields
	 * that describe the scene are stripped before the rest reach the component.
	 */
	const scene = $derived(fixture.props as Record<string, unknown> & { rows?: Row[] });
	const SCENE_KEYS = new Set(['label', 'note', 'title', 'rows', 'column', 'scene', 'dir', 'lang']);
	const ROW_KEYS = new Set(['label', 'note']);
	const without = (source: Record<string, unknown>, keys: Set<string>) =>
		Object.fromEntries(Object.entries(source).filter(([key]) => !keys.has(key)));
	const shared = $derived(without(scene, SCENE_KEYS));
	const rowProps = (row: Row) => ({ ...shared, ...without(row, ROW_KEYS) });
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);
</script>

<div class="band" data-fixture={fixture.id} data-scene={scene.scene ?? 'plain'} {dir} {lang}>
	<div class="stage" data-column={scene.column ?? 'wide'}>
		{#if scene.rows && scene.title}
			<section class="list" aria-labelledby="price-list-title">
				<h2 class="list-title" id="price-list-title">{scene.title}</h2>
				<ul class="list-rows">
					{#each scene.rows as row (row.label)}
						<li class="list-row">
							<p class="item">
								<span class="item-name">{row.label}</span>
								{#if row.note}<span class="item-note">{row.note}</span>{/if}
							</p>
							<Subject {...rowProps(row)} />
						</li>
					{/each}
				</ul>
			</section>
		{:else if scene.rows}
			<ul class="specimen">
				{#each scene.rows as row, index (index)}
					<li class="row">
						<p class="rail" lang="en">
							<span class="rail-label">{row.label}</span>
							{#if row.note}<span class="rail-note">{row.note}</span>{/if}
						</p>
						<div><Subject {...rowProps(row)} /></div>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="plan">
				<div class="plan-price">
					{#if scene.label}<p class="plan-label">{scene.label}</p>{/if}
					<Subject {...shared} />
				</div>
				{#if scene.note}<p class="plan-note">{scene.note}</p>{/if}
			</div>
		{/if}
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

	.band[data-scene='cream'] {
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

	.stage[data-column='narrow'] .plan {
		max-width: 20rem;
	}

	/* On a wide page the note answers the price from beside it instead of stranding a column. */
	@media (min-width: 1024px) {
		.stage[data-column='wide'] .plan {
			display: grid;
			grid-template-columns: auto minmax(0, 24rem);
			justify-content: start;
			align-items: last baseline;
			column-gap: 4rem;
		}

		.stage[data-column='wide'] .plan-note {
			margin: 0;
		}
	}

	.plan-label {
		margin: 0 0 1rem;
		font-size: 1.125rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.015em;
	}

	.plan-note {
		max-width: 26rem;
		margin: 1.5rem 0 0;
		font-size: 1rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	.band[data-scene='dark'] .plan-note {
		color: #a1a1aa;
	}

	[dir='rtl'] .plan-label {
		letter-spacing: 0;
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
		color: #09090b;
	}

	.rail-note {
		color: #71717a;
	}

	.list {
		max-width: 36rem;
	}

	.list-title {
		margin: 0 0 1.5rem;
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
	}

	.list-rows {
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid rgb(59 42 32 / 0.12);
	}

	/* Name and note on the start side, the price on the end side, sharing the first baseline. */
	.list-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: baseline;
		gap: 1.5rem;
		padding-block: 1rem;
		border-bottom: 1px solid rgb(59 42 32 / 0.12);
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
</style>
