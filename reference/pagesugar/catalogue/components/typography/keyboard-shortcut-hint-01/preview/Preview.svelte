<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	/** One hint as a fixture describes it: the component's own props. */
	interface HintSpec {
		keys?: string[];
		sequence?: boolean;
		size?: string;
		platform?: string;
	}

	interface Row extends HintSpec {
		action?: string;
		rail?: string;
		railNote?: string;
	}

	interface Scene extends HintSpec {
		scene?: string;
		title?: string;
		intro?: string;
		rows?: Row[];
		paragraphs?: (string | HintSpec)[][];
		label?: string;
		name?: string;
		note?: string;
		column?: string;
		thenLabel?: string;
		plusLabel?: string;
		dir?: string;
		lang?: string;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * A shortcut hint is a primitive, so this wrapper plays the surfaces it lives on: a panel of
	 * shortcut rows, a help article, a command menu trigger, a specimen list and a card.
	 */
	const scene = $derived(fixture.props as Scene);
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);

	const hintProps = (spec: HintSpec, size = 'md') => ({
		keys: spec.keys ?? [],
		sequence: spec.sequence,
		size: spec.size ?? size,
		platform: spec.platform ?? scene.platform,
		thenLabel: scene.thenLabel,
		plusLabel: scene.plusLabel
	});
</script>

{#snippet hint(spec: HintSpec, size?: string)}
	<Subject {...hintProps(spec, size)} />
{/snippet}

<div class="band" data-fixture={fixture.id} {dir} {lang}>
	<div class="stage">
		{#if scene.scene === 'panel' && scene.rows}
			<section class="panel" aria-label={scene.title}>
				<div>
					<h2 class="panel-title">{scene.title}</h2>
					{#if scene.intro}<p class="panel-text">{scene.intro}</p>{/if}
				</div>
				<dl class="panel-rows">
					{#each scene.rows as row (row.action)}
						<div class="panel-row">
							<dt class="row-action">{row.action}</dt>
							<dd class="row-keys">{@render hint(row)}</dd>
						</div>
					{/each}
				</dl>
			</section>
		{:else if scene.scene === 'prose' && scene.paragraphs}
			<article class="prose">
				<h2 class="prose-title">{scene.title}</h2>
				{#each scene.paragraphs as parts, index (index)}
					<p class="prose-text">
						{#each parts as part, at (at)}{#if typeof part === 'string'}{part}{:else}{@render hint(
									part,
									'sm'
								)}{/if}{/each}
					</p>
				{/each}
			</article>
		{:else if scene.scene === 'trigger'}
			<div class="triggers">
				<div class="bar">
					<button type="button" class="trigger">
						<svg class="trigger-icon" viewBox="0 0 16 16" aria-hidden="true">
							<circle cx="7" cy="7" r="4.25" />
							<path d="m10.25 10.25 3 3" />
						</svg>
						<span class="trigger-label">{scene.label}</span>
						{@render hint({ ...scene, platform: 'mac' }, 'sm')}
					</button>
				</div>
				<div class="bar bar--dark">
					<button type="button" class="trigger trigger--dark">
						<svg class="trigger-icon" viewBox="0 0 16 16" aria-hidden="true">
							<circle cx="7" cy="7" r="4.25" />
							<path d="m10.25 10.25 3 3" />
						</svg>
						<span class="trigger-label">{scene.label}</span>
						{@render hint(scene, 'sm')}
					</button>
				</div>
			</div>
		{:else if scene.scene === 'specimen' && scene.rows}
			<ul class="specimen">
				{#each scene.rows as row (row.rail)}
					<li class="specimen-row">
						<p class="rail" lang="en">
							<span class="rail-label">{row.rail}</span>
							{#if row.railNote}<span class="rail-note">{row.railNote}</span>{/if}
						</p>
						<div>{@render hint(row)}</div>
					</li>
				{/each}
			</ul>
		{:else if scene.scene === 'card'}
			<article class="card" data-column={scene.column ?? 'wide'}>
				<h3 class="card-title">{scene.name}</h3>
				<p class="card-note">{scene.note}</p>
				<div class="card-keys">{@render hint(scene)}</div>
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

	/* A settings-style split: title and a sentence on the left, one panel of rows on the right. */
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

	.panel-rows {
		margin: 0;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
	}

	/* The action and its keys share a baseline, so the caps sit level with the first line. */
	.panel-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.75rem 1rem;
	}

	.panel-row + .panel-row {
		border-top: 1px solid rgb(0 0 0 / 0.08);
	}

	.row-action {
		min-width: 0;
		font-size: 0.875rem;
		line-height: 1.5rem;
		text-wrap: pretty;
	}

	.row-keys {
		flex-shrink: 0;
		margin: 0;
	}

	[dir='rtl'] :is(.panel-title, .prose-title, .card-title) {
		letter-spacing: 0;
	}

	/* Japanese breaks at phrase boundaries where the browser can find them. */
	.band:lang(ja) :is(.panel-text, .row-action) {
		line-break: strict;
	}

	@supports (word-break: auto-phrase) {
		.band:lang(ja) :is(.panel-text, .row-action) {
			word-break: auto-phrase;
		}
	}

	/* A help article. */
	.prose {
		max-width: 30rem;
	}

	.prose-title {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	.prose-text {
		margin: 1rem 0 0;
		font-size: 1rem;
		line-height: 1.75;
		text-wrap: pretty;
		color: #52525b;
	}

	/* A search trigger in a light header and in a dark one. */
	.triggers {
		display: grid;
		gap: 1.5rem;
		max-width: 40rem;
	}

	.bar {
		padding: 1rem;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
	}

	/* The dark header retones the hint through its four public tokens. */
	.bar--dark {
		border-color: transparent;
		background: #09090b;
		--keyboard-shortcut-hint-surface: rgb(255 255 255 / 0.06);
		--keyboard-shortcut-hint-ink: #d4d4d8;
		--keyboard-shortcut-hint-muted: #a1a1aa;
		--keyboard-shortcut-hint-hairline: rgb(255 255 255 / 0.14);
	}

	.trigger {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		box-sizing: border-box;
		width: 100%;
		max-width: 20rem;
		height: 2.25rem;
		padding: 0 0.375rem 0 0.75rem;
		border: 1px solid rgb(0 0 0 / 0.12);
		border-radius: 0.5rem;
		background: #ffffff;
		font: inherit;
		font-size: 0.875rem;
		color: #71717a;
		cursor: pointer;
		transition: border-color 150ms cubic-bezier(0.2, 0, 0, 1);
	}

	@media (pointer: coarse) {
		.trigger {
			height: 2.75rem;
		}
	}

	.trigger--dark {
		border-color: rgb(255 255 255 / 0.12);
		background: #18181b;
		color: #a1a1aa;
	}

	@media (hover: hover) {
		.trigger:hover {
			border-color: rgb(0 0 0 / 0.24);
		}

		.trigger--dark:hover {
			border-color: rgb(255 255 255 / 0.24);
		}
	}

	.trigger:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}

	.trigger--dark:focus-visible {
		outline-color: #fafafa;
	}

	.trigger-icon {
		flex-shrink: 0;
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.75;
		stroke-linecap: round;
	}

	.trigger-label {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-align: start;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* Specimen rows: a rail naming the case, the hint beside it. */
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
		gap: 0.25rem;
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

	/* A narrow settings card. */
	.card {
		box-sizing: border-box;
		width: 15rem;
		padding: 1rem;
		border: 1px solid rgb(0 0 0 / 0.08);
		border-radius: 0.75rem;
	}

	.card[data-column='narrow'] {
		width: 12rem;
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

	.card-keys {
		margin-top: 0.75rem;
	}
</style>
