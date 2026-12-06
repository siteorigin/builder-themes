<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	interface Scene {
		title: string;
		intro?: string;
		/** Further meters listed after the fixture's own, in the same panel. */
		rows?: Record<string, unknown>[];
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * A meter is a primitive, so this wrapper plays the page around it: a usage panel in the
	 * settings split (section text on the left, one bordered panel of hairline rows on the
	 * right), or a single narrow column. The fixture's own props are the first meter; scene,
	 * dir and lang belong to the wrapper and are not passed on.
	 */
	const split = $derived.by(() => {
		const { scene, dir, lang, ...meter } = fixture.props as Record<string, unknown> & {
			scene?: Scene;
			dir?: string;
			lang?: string;
		};
		const direction: 'rtl' | undefined = dir === 'rtl' ? 'rtl' : undefined;
		return { scene, dir: direction, lang, meter };
	});

	const rows = $derived([split.meter, ...(split.scene?.rows ?? [])]);
</script>

<div class="band" data-fixture={fixture.id} dir={split.dir} lang={split.lang}>
	<div class="stage">
		{#if split.scene}
			<section class="panel" aria-labelledby="{fixture.id}-scene-title">
				<div class="panel-intro">
					<h2 class="panel-title" id="{fixture.id}-scene-title">{split.scene.title}</h2>
					{#if split.scene.intro}<p class="panel-text">{split.scene.intro}</p>{/if}
				</div>
				<ul class="panel-rows">
					{#each rows as row, index (index)}
						<li class="panel-row"><Subject {...row} /></li>
					{/each}
				</ul>
			</section>
		{:else}
			<div class="column"><Subject {...split.meter} /></div>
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
		max-width: 72rem;
		margin: 0 auto;
		padding: 4rem 1rem;
	}

	@media (min-width: 640px) {
		.stage {
			padding: 6rem 2rem;
		}
	}

	.panel {
		display: grid;
		gap: 1.5rem;
	}

	@media (min-width: 1024px) {
		.panel {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			gap: 4rem;
		}
	}

	.panel-title {
		margin: 0;
		font-size: 1.125rem;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: -0.015em;
		text-wrap: balance;
	}

	.panel-text {
		margin: 0.5rem 0 0;
		max-width: 22rem;
		font-size: 0.875rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	[dir='rtl'] .panel-title {
		letter-spacing: 0;
	}

	.panel-rows {
		margin: 0;
		padding: 0;
		list-style: none;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
	}

	.panel-row {
		padding: 1.25rem;
	}

	.panel-row + .panel-row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.column {
		max-width: 26rem;
	}
</style>
