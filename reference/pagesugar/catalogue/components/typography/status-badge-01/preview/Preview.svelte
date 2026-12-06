<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	/** One badge as a fixture describes it: the component's own props. */
	interface BadgeSpec {
		status?: string;
		indicator?: string;
		pulse?: boolean;
		fallbackLabel?: string;
	}

	interface Row extends BadgeSpec {
		name?: string;
		note?: string;
		rail?: string;
		railNote?: string;
		order?: string;
		items?: string;
		total?: string;
	}

	interface Scene extends BadgeSpec {
		scene?: string;
		title?: string;
		intro?: string;
		rows?: Row[];
		statuses?: Record<string, unknown>;
		prefix?: string;
		columns?: Record<string, string>;
		grayscale?: boolean;
		name?: string;
		note?: string;
		dir?: string;
		lang?: string;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * A status badge is a primitive, so this wrapper plays the surface it lives on: a service
	 * status panel, an order table, a tone matrix, a specimen list or a narrow card. Rows carry
	 * the badge's props; the scene supplies the shared map, prefix and indicator.
	 */
	const scene = $derived(fixture.props as Scene);
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);

	const badgeProps = (spec: BadgeSpec) => ({
		status: spec.status ?? '',
		statuses: scene.statuses,
		prefix: scene.prefix,
		indicator: spec.indicator ?? scene.indicator,
		pulse: spec.pulse,
		fallbackLabel: spec.fallbackLabel
	});
</script>

{#snippet badge(spec: BadgeSpec)}
	<Subject {...badgeProps(spec)} />
{/snippet}

<div class="band" data-fixture={fixture.id} {dir} {lang}>
	<div class="stage">
		{#if scene.scene === 'panel' && scene.rows}
			<section class="panel" aria-label={scene.title}>
				<div class="panel-intro">
					<h2 class="panel-title">{scene.title}</h2>
					{#if scene.intro}<p class="panel-text">{scene.intro}</p>{/if}
				</div>
				<ul class="panel-rows">
					{#each scene.rows as row (row.name)}
						<li class="panel-row">
							<p class="row-name">{row.name}</p>
							<div class="row-badge">{@render badge(row)}</div>
							{#if row.note}<p class="row-note">{row.note}</p>{/if}
						</li>
					{/each}
				</ul>
			</section>
		{:else if scene.scene === 'orders' && scene.rows && scene.columns}
			<section class="orders" aria-label={scene.title}>
				<h2 class="panel-title">{scene.title}</h2>
				{#if scene.intro}<p class="panel-text">{scene.intro}</p>{/if}
				<div class="table-frame">
					<table class="table">
						<thead>
							<tr>
								<th scope="col">{scene.columns.order}</th>
								<th scope="col" class="col-items">{scene.columns.items}</th>
								<th scope="col" class="col-total">{scene.columns.total}</th>
								<th scope="col">{scene.columns.status}</th>
							</tr>
						</thead>
						<tbody>
							{#each scene.rows as row (row.order)}
								<tr>
									<td class="col-order">{row.order}</td>
									<td class="col-items">{row.items}</td>
									<td class="col-total">{row.total}</td>
									<td>{@render badge(row)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
				</div>
			</section>
		{:else if scene.scene === 'matrix' && scene.rows}
			<table class="matrix" class:matrix--grayscale={scene.grayscale}>
				<thead>
					<tr>
						<th scope="col">tone</th>
						<th scope="col">indicator="icon"</th>
						<th scope="col">indicator="dot"</th>
					</tr>
				</thead>
				<tbody>
					{#each scene.rows as row (row.status)}
						<tr>
							<th scope="row">{row.rail}</th>
							<td>{@render badge({ ...row, indicator: 'icon' })}</td>
							<td>{@render badge({ ...row, indicator: 'dot' })}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else if scene.scene === 'specimen' && scene.rows}
			<ul class="specimen">
				{#each scene.rows as row, index (index)}
					<li class="specimen-row">
						<p class="rail" lang="en">
							<span class="rail-label">{row.rail}</span>
							{#if row.railNote}<span class="rail-note">{row.railNote}</span>{/if}
						</p>
						<div>{@render badge(row)}</div>
					</li>
				{/each}
			</ul>
		{:else if scene.scene === 'card'}
			<article class="card">
				<h3 class="card-title">{scene.name}</h3>
				<p class="card-note">{scene.note}</p>
				<div class="card-badge">{@render badge(scene)}</div>
			</article>
		{/if}
	</div>
</div>

<style>
	/* Scoped CSS so the scene does not depend on the preview stylesheet scanning this file. */
	.band {
		color: #09090b;
	}

	.stage {
		box-sizing: border-box;
		max-width: 48rem;
		margin: 0 auto;
		padding: 4rem 1rem;
	}

	@media (min-width: 640px) {
		.stage {
			padding: 6rem 2rem;
		}
	}

	.panel-title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.015em;
	}

	.panel-text {
		margin: 0.5rem 0 0;
		max-width: 30em;
		font-size: 0.875rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	[dir='rtl'] :is(.panel-title, .row-name, .card-title) {
		letter-spacing: 0;
	}

	/* A status panel: title and a sentence, then one bordered panel of hairline-divided rows. */
	.panel-rows {
		margin: 1.5rem 0 0;
		padding: 0;
		list-style: none;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
	}

	/*
	 * Name and badge share the first line; the status column has a fixed start, so the marks
	 * stack on one edge and the shapes scan as a column. The note sits under the name, and on a
	 * phone it runs the full row width rather than squeezing beside an empty badge column.
	 */
	.panel-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 7.5rem;
		align-items: start;
		gap: 0.25rem 1rem;
		padding: 1rem 1.25rem;
	}

	.panel-row + .panel-row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.row-name {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 600;
		line-height: 1.5rem;
		letter-spacing: -0.011em;
	}

	.row-note {
		grid-column: 1;
		margin: 0;
		max-width: 30em;
		font-size: 0.875rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	/* The badge is 24 px tall, the name's line box is 24 px: they share the first line. */
	.row-badge {
		display: flex;
		min-width: 0;
	}

	@media (max-width: 479px) {
		.row-note {
			grid-column: 1 / -1;
		}
	}

	/* An order table: flush, muted headers, tabular totals aligned to the end. */
	.table-frame {
		margin-top: 1.5rem;
		overflow-x: auto;
	}

	.table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
		line-height: 1.5;
	}

	.table th {
		padding: 0 1rem 0.5rem 0;
		font-size: 0.75rem;
		font-weight: 500;
		text-align: start;
		color: #71717a;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
	}

	.table td {
		padding: 0.75rem 1rem 0.75rem 0;
		border-bottom: 1px solid rgb(0 0 0 / 0.08);
		/* The badge carries its label's baseline, so it sits on the row's text line. */
		vertical-align: baseline;
		color: #52525b;
	}

	.table :is(th, td):last-child {
		padding-inline-end: 0;
	}

	[dir='rtl'] .table :is(th, td) {
		padding-right: 0;
		padding-left: 1rem;
	}

	[dir='rtl'] .table :is(th, td):last-child {
		padding-left: 0;
	}

	.table .col-order {
		font-weight: 500;
		color: #09090b;
		font-variant-numeric: tabular-nums;
	}

	/* Amounts are left-to-right numerals in every language: right-aligned so decimals line up. */
	.table .col-total {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}

	@media (max-width: 479px) {
		.table .col-items {
			display: none;
		}
	}

	/* The tone matrix: a flush table with muted headers. */
	.matrix {
		border-collapse: collapse;
		font-size: 0.75rem;
	}

	.matrix--grayscale {
		filter: grayscale(1);
	}

	.matrix th {
		padding: 0 1.5rem 0.75rem 0;
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-weight: 500;
		text-align: start;
		color: #71717a;
	}

	.matrix tbody th {
		padding: 0.5rem 1.5rem 0.5rem 0;
		color: #09090b;
	}

	.matrix td {
		padding: 0.5rem 1.5rem 0.5rem 0;
	}

	@media (max-width: 479px) {
		.matrix th,
		.matrix td {
			padding-inline-end: 0.75rem;
		}
	}

	/* Specimen rows: a rail naming the case, the badge beside it. */
	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.specimen-row {
		display: grid;
		grid-template-columns: 8rem minmax(0, 1fr);
		align-items: baseline;
		gap: 1.5rem;
		padding-block: 0.75rem;
	}

	.rail {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.35;
	}

	.rail-label {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-weight: 500;
	}

	.rail-note {
		color: #71717a;
	}

	/* A narrow contract card. */
	.card {
		box-sizing: border-box;
		width: 15rem;
		padding: 1rem;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
	}

	.card-title {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.5rem;
		letter-spacing: -0.011em;
	}

	.card-note {
		margin: 0.25rem 0 0;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #71717a;
	}

	.card-badge {
		margin-top: 0.75rem;
		display: flex;
	}
</style>
