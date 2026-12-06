<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	interface Metric {
		rail?: string;
		railNote?: string;
		[prop: string]: unknown;
	}

	interface Scene {
		scene?: 'row' | 'specimen';
		title?: string;
		intro?: string;
		metrics?: Metric[];
		surface?: 'dark' | 'cream';
		column?: 'narrow' | 'wide';
		dir?: string;
		lang?: string;
		[prop: string]: unknown;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * A metric is a primitive, so this wrapper plays the surface around it: a stat row under a
	 * short heading, as on a case study or a dashboard, or a specimen list with a rail naming
	 * each state. Scene fields are stripped; the rest are shared props every metric receives.
	 */
	const scene = $derived(fixture.props as Scene);
	const SCENE_KEYS = new Set([
		'scene',
		'title',
		'intro',
		'metrics',
		'surface',
		'column',
		'dir',
		'lang'
	]);
	const ROW_KEYS = new Set(['rail', 'railNote']);
	const without = (source: Record<string, unknown>, keys: Set<string>) =>
		Object.fromEntries(Object.entries(source).filter(([key]) => !keys.has(key)));
	const shared = $derived(without(scene, SCENE_KEYS));
	const metricProps = (metric: Metric) => ({ ...shared, ...without(metric, ROW_KEYS) });
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);
	const metrics = $derived(scene.metrics ?? []);
</script>

<div class="band" data-fixture={fixture.id} data-surface={scene.surface} {dir} {lang}>
	<div class="stage" data-column={scene.column ?? 'wide'}>
		{#if scene.scene === 'specimen'}
			<ul class="specimen">
				{#each metrics as metric, index (index)}
					<li class="specimen-row">
						<p class="rail" lang="en" dir="ltr">
							<span class="rail-label">{metric.rail}</span>
							{#if metric.railNote}<span class="rail-note">{metric.railNote}</span>{/if}
						</p>
						<div class="specimen-subject"><Subject {...metricProps(metric)} /></div>
					</li>
				{/each}
			</ul>
		{:else}
			<section class="report" aria-labelledby={scene.title ? `${fixture.id}-title` : undefined}>
				{#if scene.title}
					<header class="report-head">
						<h2 class="report-title" id="{fixture.id}-title">{scene.title}</h2>
						{#if scene.intro}<p class="report-intro">{scene.intro}</p>{/if}
					</header>
				{/if}
				<ul class="row" data-count={metrics.length}>
					{#each metrics as metric, index (index)}
						<li class="cell"><Subject {...metricProps(metric)} /></li>
					{/each}
				</ul>
			</section>
		{/if}
	</div>
</div>

<style>
	/* Scoped CSS so the scene does not depend on the preview stylesheet scanning this file. */
	.band {
		--scene-hairline: rgb(0 0 0 / 0.1);
		--scene-muted: #52525b;
		color: #09090b;
	}

	.band[data-surface='dark'] {
		--scene-hairline: rgb(255 255 255 / 0.1);
		--scene-muted: #a1a1aa;
		/* Lighter good and bad tones, as a consumer would set them on a dark band. */
		--metric-display-positive: #6ee7b7;
		--metric-display-negative: #fca5a5;
		background: #09090b;
		color: #fafafa;
	}

	.band[data-surface='cream'] {
		--scene-hairline: rgb(59 42 32 / 0.14);
		--scene-muted: #6b5546;
		--metric-display-positive: #166534;
		--metric-display-negative: #9f1239;
		background: #fbf7f0;
		color: #2b1d14;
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
	}

	.report-head {
		max-width: 36rem;
		margin-bottom: 3rem;
	}

	.report-title {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	.report-intro {
		max-width: 30em;
		margin: 0.75rem 0 0;
		font-size: 1rem;
		line-height: 1.5;
		color: var(--scene-muted);
		text-wrap: pretty;
	}

	[dir='rtl'] .report-title {
		letter-spacing: 0;
	}

	.report-title:lang(ja) {
		line-break: strict;
	}

	@supports (word-break: auto-phrase) {
		.report-title:lang(ja) {
			word-break: auto-phrase;
		}
	}

	/*
	 * The row: one hairline above, cells divided by hairlines on the inline start. Phones stack the
	 * cells with a hairline between each; wider screens put them side by side. Each cell and the
	 * metric inside it take four shared row tracks (value, label, change, source) through subgrid,
	 * so a label that wraps in one cell keeps the changes and footnotes level across the row.
	 */
	.row {
		display: grid;
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--scene-hairline);
	}

	.cell {
		display: grid;
		grid-row: span 4;
		grid-template-rows: subgrid;
		row-gap: 0;
		min-width: 0;
		padding-block: 2rem;
	}

	.cell > :global(.metric-display) {
		display: grid;
		grid-row: span 4;
		grid-template-rows: subgrid;
		row-gap: 0;
		align-content: start;
	}

	.cell + .cell {
		border-top: 1px solid var(--scene-hairline);
	}

	@media (min-width: 768px) {
		.row {
			grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		}

		.cell {
			padding-inline: 2rem;
			padding-block: 2rem 0;
		}

		.cell:first-child {
			padding-inline-start: 0;
		}

		.cell + .cell {
			border-top: 0;
			border-inline-start: 1px solid var(--scene-hairline);
		}
	}

	/*
	 * Four metrics wrap two by two at tablet width: the second pair starts on its own edge, under
	 * a hairline of its own, so the grid reads as two rows rather than a broken divider.
	 */
	@media (min-width: 768px) and (max-width: 1023px) {
		.row[data-count='4'] {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.row[data-count='4'] .cell:nth-child(n + 3) {
			margin-top: 2rem;
			border-top: 1px solid var(--scene-hairline);
		}

		.row[data-count='4'] .cell:nth-child(3) {
			padding-inline-start: 0;
			border-inline-start: 0;
		}
	}

	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.specimen-row {
		display: grid;
		gap: 1rem;
		padding-block: 2rem;
		border-bottom: 1px solid var(--scene-hairline);
	}

	.specimen-row:first-child {
		padding-top: 0;
	}

	.specimen-row:last-child {
		border-bottom: 0;
	}

	@media (min-width: 768px) {
		.specimen-row {
			grid-template-columns: 11rem minmax(0, 1fr);
			gap: 2rem;
		}
	}

	.specimen-subject {
		min-width: 0;
		max-width: 28rem;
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
			padding-top: 0.5rem;
		}
	}

	.rail-label {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-weight: 500;
	}

	.rail-note {
		color: var(--scene-muted);
	}
</style>
