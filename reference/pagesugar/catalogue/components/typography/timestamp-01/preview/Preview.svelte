<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	/** The component's own props, shared by a scene and overridden per row. */
	type TimestampSpec = Record<string, unknown> & { value?: string };

	interface Row extends TimestampSpec {
		actor?: string;
		action?: string;
		rail?: string;
		railNote?: string;
	}

	interface Scene {
		scene?: 'feed' | 'specimen' | 'card';
		title?: string;
		intro?: string;
		note?: string;
		prefix?: string;
		dir?: string;
		lang?: string;
		timestamp?: TimestampSpec;
		rows?: Row[];
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * A timestamp is an inline primitive, so this wrapper plays the surfaces it sits in: an
	 * activity feed whose times form the trailing column, a specimen list naming each case, and
	 * a board card with a due line.
	 */
	const scene = $derived(fixture.props as Scene);
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);

	/** Scene-wide props, then the row's own, without the scene's presentation fields. */
	const propsFor = (row: Row = {}) => {
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
		const { actor, action, rail, railNote, ...own } = row;
		return { ...scene.timestamp, ...own };
	};
</script>

<div class="band" data-fixture={fixture.id} {dir} {lang}>
	<div class="stage">
		{#if scene.scene === 'feed' && scene.rows}
			<section class="feed" aria-label={scene.title}>
				<div class="feed-intro">
					<h2 class="feed-title">{scene.title}</h2>
					{#if scene.intro}<p class="feed-text">{scene.intro}</p>{/if}
				</div>
				<ol class="feed-rows">
					{#each scene.rows as row, index (index)}
						<li class="feed-row">
							<p class="feed-event">
								<span class="feed-actor">{row.actor}</span>
								{row.action}
							</p>
							<p class="feed-time"><Subject {...propsFor(row)} /></p>
						</li>
					{/each}
				</ol>
			</section>
		{:else if scene.scene === 'specimen' && scene.rows}
			<ul class="specimen">
				{#each scene.rows as row, index (index)}
					<li class="specimen-row">
						<p class="rail" lang="en">
							<span class="rail-label">{row.rail}</span>
							{#if row.railNote}<span class="rail-note">{row.railNote}</span>{/if}
						</p>
						<p class="specimen-value"><Subject {...propsFor(row)} /></p>
					</li>
				{/each}
			</ul>
		{:else if scene.scene === 'card'}
			<article class="card">
				<h3 class="card-title">{scene.title}</h3>
				{#if scene.note}<p class="card-note">{scene.note}</p>{/if}
				<p class="card-due">{scene.prefix} <Subject {...propsFor()} /></p>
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
		max-width: 72rem;
		margin: 0 auto;
		padding: 4rem 1rem;
	}

	@media (min-width: 640px) {
		.stage {
			padding: 6rem 2rem;
		}
	}

	/*
	 * A rail and a panel: the feed's title and a sentence on the left, one bordered list of
	 * hairline-divided events on the right, each time in a trailing column on the event's
	 * first baseline.
	 */
	.feed {
		display: grid;
		gap: 1.5rem;
	}

	@media (min-width: 1024px) {
		.feed {
			grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
			gap: 4rem;
		}
	}

	.feed-title {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	.feed-text {
		margin: 0.75rem 0 0;
		max-width: 22rem;
		font-size: 0.875rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	.feed-rows {
		margin: 0;
		padding: 0;
		list-style: none;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
	}

	.feed-row {
		display: grid;
		gap: 0.25rem;
		padding: 1rem 1.25rem;
	}

	@media (min-width: 640px) {
		.feed-row {
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: baseline;
			gap: 1.5rem;
		}
	}

	.feed-row + .feed-row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.feed-event {
		margin: 0;
		font-size: 0.9375rem;
		line-height: 1.5rem;
		text-wrap: pretty;
		color: #52525b;
	}

	.feed-actor {
		font-weight: 600;
		color: #09090b;
	}

	.feed-time {
		margin: 0;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #71717a;
	}

	@media (min-width: 640px) {
		.feed-time {
			text-align: end;
		}
	}

	.band[dir='rtl'] .feed-title,
	.band[dir='rtl'] .card-title {
		letter-spacing: 0;
	}

	/* Japanese breaks at phrase boundaries where the browser can find them. */
	.band:lang(ja) :is(.feed-text, .feed-event) {
		line-break: strict;
	}

	@supports (word-break: auto-phrase) {
		.band:lang(ja) :is(.feed-text, .feed-event) {
			word-break: auto-phrase;
		}
	}

	/* Specimen rows: a rail naming the case, the timestamp beside it on one baseline. */
	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
		max-width: 36rem;
	}

	.specimen-row {
		display: grid;
		grid-template-columns: 10rem minmax(0, 1fr);
		align-items: baseline;
		gap: 1.5rem;
		padding-block: 0.75rem;
	}

	.specimen-row + .specimen-row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.rail {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.35;
	}

	.rail-label {
		font-weight: 500;
	}

	.rail-note {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		color: #71717a;
	}

	.specimen-value {
		margin: 0;
		font-size: 0.9375rem;
		line-height: 1.5;
	}

	/* A narrow board card with a due line. */
	.card {
		box-sizing: border-box;
		padding: 1rem;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
	}

	@media (min-width: 640px) {
		.card {
			max-width: 18rem;
		}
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
		font-size: 0.875rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	.card-due {
		margin: 0.75rem 0 0;
		font-size: 0.8125rem;
		line-height: 1.35;
		color: #71717a;
	}
</style>
