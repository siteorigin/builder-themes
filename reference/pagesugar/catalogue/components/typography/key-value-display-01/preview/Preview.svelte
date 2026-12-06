<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	interface Item {
		label: string;
		value?: string | number | null;
		href?: string;
		mono?: boolean;
		/** Preview only: render the value as a status mark through the value snippet. */
		status?: 'paid';
	}

	interface Scene {
		title?: string;
		meta?: string;
		empty?: string;
		column?: 'narrow' | 'default' | 'wide';
		dir?: string;
		lang?: string;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * The list is a primitive, so this wrapper plays the panel it usually sits in: a titled card
	 * on a page. Fixtures carry the panel copy under `scene`; everything else goes to the list.
	 */
	const scene = $derived((fixture.props.scene ?? {}) as Scene);
	const listProps = $derived.by(() => {
		const { scene: _scene, ...rest } = fixture.props;
		void _scene;
		return rest;
	});
	const items = $derived((fixture.props.items ?? []) as Item[]);
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
</script>

{#snippet status(item: Item, plain: Snippet<[Item]>)}
	{#if item.status}
		<span class="status"><span class="status-dot" aria-hidden="true"></span>{item.value}</span>
	{:else}
		{@render plain(item)}
	{/if}
{/snippet}

<div class="band" data-fixture={fixture.id} {dir} lang={scene.lang}>
	<div class="stage" data-column={scene.column ?? 'default'}>
		<section class="panel" aria-label={scene.title}>
			<header class="panel-head">
				<h2 class="panel-title">{scene.title}</h2>
				{#if scene.meta}<p class="panel-meta">{scene.meta}</p>{/if}
			</header>
			<div class="panel-body">
				<Subject {...listProps} value={status} />
				{#if items.length === 0 && scene.empty}
					<p class="panel-empty">{scene.empty}</p>
				{/if}
			</div>
		</section>
	</div>
</div>

<style>
	/* Scoped CSS so the scene does not depend on the preview stylesheet scanning this file. */
	.band {
		color: #18181b;
	}

	.stage {
		box-sizing: border-box;
		max-width: 36rem;
		margin: 0 auto;
		padding: 4rem 1rem;
	}

	.stage[data-column='narrow'] {
		max-width: 26rem;
	}

	.stage[data-column='wide'] {
		max-width: 60rem;
	}

	@media (min-width: 640px) {
		.stage {
			padding: 6rem 2rem;
		}
	}

	.panel {
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
		background: #ffffff;
	}

	.panel-head {
		padding: 1.25rem 1.25rem 0.75rem;
	}

	.panel-title {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.5;
		letter-spacing: -0.011em;
	}

	.panel-meta {
		margin: 0.25rem 0 0;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #52525b;
	}

	[dir='rtl'] .panel-title {
		letter-spacing: 0;
	}

	.panel-body {
		padding: 0 1.25rem 0.25rem;
	}

	.panel-empty {
		margin: 0;
		padding: 1.5rem 0;
		font-size: 0.875rem;
		line-height: 1.5;
		color: #52525b;
	}

	/* The value snippet's status mark: a dot on the value's first line, the word in ink. */
	.status {
		display: inline-flex;
		align-items: baseline;
		gap: 0.5rem;
	}

	.status-dot {
		align-self: center;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 9999px;
		background: #047857;
	}
</style>
