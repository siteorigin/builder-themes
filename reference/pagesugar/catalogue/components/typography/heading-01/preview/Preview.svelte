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
		text?: string;
		[prop: string]: unknown;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * Fixtures hold the heading's text rather than a snippet, so this wrapper supplies the
	 * children. It also plays the page around the heading: a section with a following paragraph,
	 * a specimen list with a rail naming each step, a narrow card column, or a retoned band.
	 */
	const scene = $derived(fixture.props as Record<string, unknown> & { rows?: Row[] });
	/** Fields that describe the scene, not the component. */
	const SCENE_KEYS = new Set([
		'text',
		'badge',
		'context',
		'rows',
		'column',
		'scene',
		'dir',
		'lang'
	]);
	const ROW_KEYS = new Set(['label', 'note', 'text']);
	const without = (source: Record<string, unknown>, keys: Set<string>) =>
		Object.fromEntries(Object.entries(source).filter(([key]) => !keys.has(key)));
	const shared = $derived(without(scene, SCENE_KEYS));
	const rowProps = (row: Row) => ({ ...shared, ...without(row, ROW_KEYS) });
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);
</script>

<div class="band" data-fixture={fixture.id} data-scene={scene.scene ?? 'plain'} {dir} {lang}>
	<div class="stage" data-column={scene.column ?? 'wide'}>
		{#if scene.rows}
			<ul class="specimen" lang="en">
				{#each scene.rows as row (row.label)}
					<li class="row">
						<p class="rail">
							<span class="rail-label">{row.label}</span>
							{#if row.note}<span class="rail-note">{row.note}</span>{/if}
						</p>
						<Subject {...rowProps(row)}>{row.text ?? scene.text}</Subject>
					</li>
				{/each}
			</ul>
		{:else}
			<div class="intro" data-split={scene.context && !scene.badge ? '' : undefined}>
				<Subject {...shared}>
					{scene.text}{#if scene.badge}<span class="badge">{scene.badge}</span>{/if}
				</Subject>
				{#if scene.context}
					<p class="context">{scene.context}</p>
				{/if}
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
		--heading-ink: #7c2d12;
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

	/* A 320 px card column, kept on the page's left edge. */
	.stage[data-column='narrow'] .intro {
		max-width: 20rem;
	}

	/* Display headings keep a short measure; ch is measured in the heading's own font. */
	.stage[data-column='wide'] .intro :global(:is(h1, h2, h3)) {
		max-width: 18ch;
	}

	/* A section introduction: the heading leads on the left, the paragraph answers on the right. */
	@media (min-width: 1024px) {
		.intro[data-split] {
			display: grid;
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			align-items: end;
			column-gap: 4rem;
		}

		.intro[data-split] .context {
			margin: 0;
		}

		/* In the split the column bounds the heading, so it can use the width it is given. */
		.stage[data-column='wide'] .intro[data-split] :global(:is(h1, h2, h3)) {
			max-width: none;
		}
	}

	.context {
		max-width: 36rem;
		margin: 1rem 0 0;
		font-size: 1.125rem;
		line-height: 1.55;
		text-wrap: pretty;
		color: #52525b;
	}

	.band[data-scene='dark'] .context {
		color: #a1a1aa;
	}

	.band[data-scene='cream'] .context {
		color: color-mix(in srgb, currentColor 82%, transparent);
	}

	.badge {
		display: inline-block;
		margin-inline-start: 0.5rem;
		border: 1px solid rgb(0 0 0 / 0.1);
		border-radius: 9999px;
		padding: 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1.25rem;
		letter-spacing: 0;
		vertical-align: 0.3em;
		color: #52525b;
	}

	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* Rows are grouped by space alone; a rule between them would separate nothing new. */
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
		text-wrap: pretty;
		color: #71717a;
	}

	/* The balance comparison keeps its heading column at 320 px beside the rail. */
	@media (min-width: 768px) {
		.stage[data-column='narrow'] .specimen {
			max-width: calc(20rem + 12rem);
		}
	}

	@media (max-width: 767px) {
		.stage[data-column='narrow'] .specimen {
			max-width: 20rem;
		}
	}
</style>
