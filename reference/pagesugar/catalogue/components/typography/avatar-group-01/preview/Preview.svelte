<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	interface Row {
		rail: string;
		railNote?: string;
		size?: string;
		overlap?: boolean;
	}

	interface Scene {
		kind?: 'header' | 'plain' | 'proof' | 'event' | 'specimen';
		eyebrow?: string;
		title?: string;
		note?: string;
		rows?: Row[];
		surface?: string;
		dir?: string;
		lang?: string;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * An avatar group is a primitive, so this wrapper plays the surface around it: a board
	 * header, a plain row, a course or class card, or a specimen list naming each size. The
	 * fixture's own props go straight to the component; only `scene` belongs to the wrapper.
	 */
	const scene = $derived((fixture.props.scene ?? {}) as Scene);
	const groupProps = $derived.by(() => {
		const rest: Record<string, unknown> = { ...fixture.props };
		delete rest.scene;
		// The hidden count is spoken in the fixture's language, not the English default.
		if (scene.lang === 'ar') {
			const format = new Intl.NumberFormat(String(rest.locale ?? 'ar'));
			rest.overflowLabel = (hidden: number) => `${format.format(hidden)} آخرون`;
		}
		return rest;
	});
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const surfaceStyle = $derived(
		scene.surface
			? `--scene-surface: ${scene.surface}; --avatar-group-ring: ${scene.surface}; --avatar-group-fill: #ece5d8;`
			: undefined
	);
</script>

<div class="band" data-fixture={fixture.id} {dir} lang={scene.lang}>
	<div class="stage">
		{#if scene.kind === 'specimen' && scene.rows}
			<ul class="specimen">
				{#each scene.rows as row (row.rail)}
					<li class="specimen-row">
						<p class="rail" lang="en">
							<span class="rail-label">{row.rail}</span>
							{#if row.railNote}<span class="rail-note">{row.railNote}</span>{/if}
						</p>
						<div>
							<Subject {...groupProps} size={row.size} overlap={row.overlap ?? true} />
						</div>
					</li>
				{/each}
			</ul>
		{:else if scene.kind === 'proof' || scene.kind === 'event'}
			<article class="card" style={surfaceStyle}>
				{#if scene.eyebrow}<p class="eyebrow">{scene.eyebrow}</p>{/if}
				<h2 class="card-title">{scene.title}</h2>
				{#if scene.note}<p class="card-note">{scene.note}</p>{/if}
				<div class="card-group"><Subject {...groupProps} /></div>
			</article>
		{:else}
			<section class={['panel', scene.kind === 'header' && 'panel--header']}>
				<div class="panel-text">
					{#if scene.eyebrow}<p class="eyebrow">{scene.eyebrow}</p>{/if}
					<h2 class="panel-title">{scene.title}</h2>
					{#if scene.note}<p class="panel-note">{scene.note}</p>{/if}
				</div>
				<div class="panel-group"><Subject {...groupProps} /></div>
			</section>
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

	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #71717a;
	}

	/* A board header: the title block at the start, the group at the end of the same row. */
	.panel {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem 3rem;
		padding: 1.25rem 1.5rem;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
		background: #ffffff;
	}

	.panel--header {
		padding: 1.5rem;
		box-shadow:
			0 1px 2px rgb(0 0 0 / 0.05),
			0 12px 40px rgb(0 0 0 / 0.08);
	}

	.panel-text {
		flex: 1 1 18rem;
		min-width: 0;
	}

	.panel-title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}

	.panel--header .panel-title {
		font-size: 1.5rem;
		line-height: 1.2;
		letter-spacing: -0.02em;
	}

	.panel-note {
		margin: 0.5rem 0 0;
		max-width: 30em;
		font-size: 0.875rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	.panel-group {
		flex: 0 1 auto;
		min-width: 0;
	}

	/* A course or class card: the group sits under the copy as its proof of who is coming. */
	.card {
		box-sizing: border-box;
		max-width: 28rem;
		padding: 1.5rem;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 1rem;
		background: var(--scene-surface, #ffffff);
	}

	.card-title {
		margin: 0;
		font-size: 1.25rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}

	.card-note {
		margin: 0.75rem 0 0;
		font-size: 0.9375rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	.card-group {
		margin-top: 1.5rem;
	}

	[dir='rtl'] :is(.eyebrow, .panel-title, .card-title) {
		letter-spacing: 0;
		text-transform: none;
	}

	/* Specimen rows: a rail naming the case, the group beside it. */
	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.specimen-row {
		display: grid;
		grid-template-columns: 7rem minmax(0, 1fr);
		align-items: center;
		gap: 1.5rem;
		padding-block: 1rem;
	}

	@media (max-width: 479px) {
		.specimen-row {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.75rem;
		}
	}

	.specimen-row + .specimen-row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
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
</style>
