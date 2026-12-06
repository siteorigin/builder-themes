<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	interface Shape {
		d: string;
		fill?: string;
	}

	interface Row {
		rail: string;
		note?: string;
		context: 'button' | 'item' | 'status' | 'alone' | 'set' | 'heading' | 'lead';
		text?: string;
		icon?: Record<string, unknown>;
		icons?: Record<string, unknown>[];
		shapes?: Shape[];
		trailing?: boolean;
		tone?: 'warning';
	}

	interface Scene {
		title?: string;
		rows: Row[];
		scene?: 'cream' | 'dark';
		column?: 'narrow';
		dir?: string;
		lang?: string;
	}

	let { component: Icon, fixture }: Props = $props();

	/*
	 * Fixtures hold icon props plus the text around them, so this wrapper plays the page: a
	 * specimen list whose rail names each accessibility decision, and on the right the icon where
	 * it is used (a button, a list item, a status line, a heading).
	 */
	const scene = $derived(fixture.props as unknown as Scene);
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
</script>

{#snippet glyph(row: Row)}
	{#if row.shapes}
		<Icon {...row.icon}>
			{#each row.shapes as shape (shape.d)}
				<path d={shape.d} fill={shape.fill} stroke={shape.fill ? 'none' : undefined} />
			{/each}
		</Icon>
	{:else}
		<Icon {...row.icon} />
	{/if}
{/snippet}

<div class="band" data-fixture={fixture.id} data-scene={scene.scene ?? 'plain'}>
	<div class="stage" data-column={scene.column ?? 'wide'}>
		{#if scene.title}<h2 class="title">{scene.title}</h2>{/if}
		<ul class="specimen">
			{#each scene.rows as row, i (i)}
				<li class="row" data-context={row.context}>
					<p class="rail">
						<code class="rail-label">{row.rail}</code>
						{#if row.note}<span class="rail-note">{row.note}</span>{/if}
					</p>
					<div class="use" {dir} lang={scene.lang}>
						{#if row.context === 'button'}
							<button type="button" class="button">
								{#if !row.trailing}{@render glyph(row)}{/if}
								<span>{row.text}</span>
								{#if row.trailing}{@render glyph(row)}{/if}
							</button>
						{:else if row.context === 'item'}
							<p class="item">
								<span class="mark">{@render glyph(row)}</span>
								<span class="item-text">{row.text}</span>
							</p>
						{:else if row.context === 'status'}
							<p class="status">{@render glyph(row)} {row.text}</p>
						{:else if row.context === 'alone'}
							<p class="milestone" data-tone={row.tone}>
								<span>{row.text}</span>
								{@render glyph(row)}
							</p>
						{:else if row.context === 'set'}
							<p class="set">
								{#each row.icons ?? [] as icon, j (j)}
									<Icon {...icon} />
								{/each}
							</p>
						{:else if row.context === 'heading'}
							<h2 class="heading">{@render glyph(row)} {row.text}</h2>
						{:else if row.context === 'lead'}
							<p class="lead">{row.text}&#8288;&nbsp;{@render glyph(row)}</p>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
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
		color: #5b3a1e;
	}

	.stage {
		box-sizing: border-box;
		max-width: 56rem;
		margin: 0 auto;
		padding: 4rem 1rem;
	}

	@media (min-width: 640px) {
		.stage {
			padding: 6rem 2rem;
		}
	}

	/* The specimen's title: an app-scale section title, 24 px above the list it introduces. */
	.title {
		margin: 0 0 1.5rem;
		max-width: 20em;
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
		border-block: 1px solid rgb(0 0 0 / 0.08);
	}

	.band[data-scene='dark'] .specimen,
	.band[data-scene='dark'] .row + .row {
		border-color: rgb(255 255 255 / 0.1);
	}

	.row {
		display: grid;
		gap: 0.75rem;
		padding-block: 1.5rem;
	}

	.row + .row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	@media (min-width: 768px) {
		.row {
			grid-template-columns: 14rem minmax(0, 1fr);
			/* The rail's first line and the example's first line share a baseline. */
			align-items: baseline;
			gap: 1.5rem;
		}

		/* A row of icons has no text baseline, so it centres on the rail instead. */
		.row[data-context='set'] {
			align-items: center;
		}
	}

	.rail {
		display: grid;
		gap: 0.25rem;
		margin: 0;
		font-size: 0.75rem;
		line-height: 1.35;
	}

	.rail-label {
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
		font-size: 0.75rem;
		font-weight: 500;
	}

	.rail-note {
		text-wrap: pretty;
		color: color-mix(in srgb, currentColor 64%, transparent);
	}

	/* The brown on cream needs more of the ink to clear 4.5:1 at 12 px. */
	.band[data-scene='cream'] .rail-note {
		color: color-mix(in srgb, currentColor 78%, transparent);
	}

	.use {
		min-width: 0;
	}

	.stage[data-column='narrow'] .use {
		max-width: 20rem;
	}

	/* A secondary button: 40 px, hairline boundary, 16 px icon 8 px from its label. */
	.button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		min-height: 2.5rem;
		padding-inline: 1rem;
		/* Mixed for a 3:1 boundary against white, the cream page and the dark band alike. */
		border: 1px solid color-mix(in srgb, currentColor 44%, transparent);
		border-radius: 0.5rem;
		background: transparent;
		color: inherit;
		font: inherit;
		font-size: 0.875rem;
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 150ms cubic-bezier(0.2, 0, 0, 1),
			transform 80ms cubic-bezier(0.2, 0, 0, 1);
	}

	.button:active {
		transform: translateY(1px);
	}

	.band[data-scene='cream'] .button {
		border-color: color-mix(in srgb, currentColor 58%, transparent);
	}

	/* A coarse pointer gets the 44 px target. */
	@media (pointer: coarse) {
		.button {
			min-height: 2.75rem;
		}
	}

	@media (hover: hover) {
		.button:hover {
			background: color-mix(in srgb, currentColor 6%, transparent);
		}
	}

	.button:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		.button {
			transition: none;
		}

		.button:active {
			transform: none;
		}
	}

	/* A list item: the mark sits in a box one line tall, so it stays level with the first line. */
	.item {
		display: flex;
		gap: 0.75rem;
		margin: 0;
		max-width: 30em;
		font-size: 1rem;
		line-height: 1.5;
		text-wrap: pretty;
	}

	/* One line of the item's text tall (24 px), so the 18 px mark centres on the first line. */
	.mark {
		display: flex;
		align-items: center;
		height: 1.5rem;
		font-size: 1.125rem;
	}

	.item-text {
		min-width: 0;
		overflow-wrap: anywhere;
	}

	.status {
		margin: 0;
		font-size: 0.875rem;
		line-height: 1.35;
		font-variant-numeric: tabular-nums;
		color: color-mix(in srgb, currentColor 64%, transparent);
	}

	.milestone {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
	}

	/* Amber marks a warning and nothing else; other meaningful icons take the text colour. */
	.milestone[data-tone='warning'] {
		--warning: #b45309;
	}

	.band[data-scene='dark'] .milestone[data-tone='warning'] {
		--warning: #fbbf24;
	}

	.milestone[data-tone='warning'] :global(svg) {
		color: var(--warning);
	}

	/*
	 * Six 32 px tracks, one per drawing, so the same glyph sits in the same column at every size
	 * and the rows compare vertically. 312 px in all, inside the 328 px column at 360.
	 */
	.set {
		display: grid;
		grid-template-columns: repeat(6, 2rem);
		justify-items: center;
		align-items: center;
		gap: 1.5rem;
		margin: 0;
	}

	.heading {
		margin: 0;
		font-size: 2.25rem;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.022em;
		text-wrap: balance;
	}

	@media (min-width: 1024px) {
		.heading {
			font-size: 3rem;
		}
	}

	.lead {
		margin: 0;
		max-width: 36rem;
		font-size: 1.125rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: color-mix(in srgb, currentColor 72%, transparent);
	}

	.use[dir='rtl'] {
		letter-spacing: 0;
	}
</style>
