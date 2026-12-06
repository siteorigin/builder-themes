<script lang="ts">
	import type { Component, Snippet } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	/** One badge as a fixture describes it: its label, an icon name and the component's props. */
	interface BadgeSpec {
		label?: string;
		icon?: string;
		tone?: string;
		variant?: string;
		size?: string;
		dot?: boolean;
	}

	interface Row extends BadgeSpec {
		name?: string;
		note?: string;
		rail?: string;
		railNote?: string;
	}

	interface Scene extends BadgeSpec {
		scene?: string;
		title?: string;
		rows?: Row[];
		items?: Row[];
		tones?: string[];
		variants?: string[];
		labels?: Record<string, string>;
		name?: string;
		note?: string;
		heading?: string;
		subheading?: string;
		context?: string;
		intro?: string;
		column?: string;
		dir?: string;
		lang?: string;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * A badge is a primitive, so this wrapper plays the surface around it: a panel of feature
	 * rows, a specimen list with a rail naming each row, a card, a heading or a sidebar. Fixtures
	 * hold the label as text and the icon as a name; the wrapper turns them into snippets.
	 */
	const scene = $derived(fixture.props as Scene);
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);

	const badgeProps = (spec: BadgeSpec) => ({
		tone: spec.tone,
		variant: spec.variant,
		size: spec.size,
		dot: spec.dot,
		icon: spec.icon ? ICONS[spec.icon] : undefined
	});

	/** Split off the last word, so it and the badge after it wrap as one unit. */
	const lastWord = (value = '') => {
		const at = value.trimEnd().lastIndexOf(' ');
		return at < 0 ? ['', value] : [value.slice(0, at + 1), value.slice(at + 1)];
	};

	const ICONS: Record<string, Snippet> = { sparkle, lock, clock, check, alert };
</script>

{#snippet sparkle()}
	<svg
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path
			d="M8 2.5v2.25M8 11.25v2.25M2.5 8h2.25M11.25 8h2.25M4.2 4.2l1.4 1.4M10.4 10.4l1.4 1.4M4.2 11.8l1.4-1.4M10.4 5.6l1.4-1.4"
		/>
	</svg>
{/snippet}

{#snippet lock()}
	<svg
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
		<path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
	</svg>
{/snippet}

{#snippet clock()}
	<svg
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<circle cx="8" cy="8" r="5.5" />
		<path d="M8 5v3l2 1.25" />
	</svg>
{/snippet}

{#snippet check()}
	<svg
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.75"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path d="M3.5 8.25 6.5 11l6-6.5" />
	</svg>
{/snippet}

{#snippet alert()}
	<svg
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.5"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path d="M8 2.75 14 13H2L8 2.75Z" />
		<path d="M8 6.75v2.5M8 11.25v.01" />
	</svg>
{/snippet}

{#snippet labelled(text: string | undefined, spec: BadgeSpec, gap: string)}
	{@const [head, tail] = lastWord(text)}
	{head}<span class="keep">{tail}<span class={gap}>{@render badge(spec)}</span></span>
{/snippet}

{#snippet badge(spec: BadgeSpec)}
	<Subject {...badgeProps(spec)}>{spec.label}</Subject>
{/snippet}

<div class="band" data-fixture={fixture.id} {dir} {lang}>
	<div class="stage" data-column={scene.column ?? 'wide'}>
		{#if scene.scene === 'rows' && scene.rows}
			<section class="panel" aria-label={scene.title}>
				<div class="panel-intro">
					<h2 class="panel-title">{scene.title}</h2>
					{#if scene.intro}<p class="panel-text">{scene.intro}</p>{/if}
				</div>
				<ul class="panel-rows">
					{#each scene.rows as row (row.name)}
						<li class="panel-row">
							<p class="row-name">
								{#if row.label}{@render labelled(row.name, row, 'row-badge')}{:else}{row.name}{/if}
							</p>
							{#if row.note}<p class="row-note">{row.note}</p>{/if}
						</li>
					{/each}
				</ul>
			</section>
		{:else if scene.scene === 'matrix' && scene.tones && scene.variants}
			<table class="matrix">
				<thead>
					<tr>
						<th scope="col"><span class="visually-hidden">Tone</span></th>
						{#each scene.variants as variant (variant)}
							<th scope="col">{variant}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each scene.tones as tone (tone)}
						<tr>
							<th scope="row">{tone}</th>
							{#each scene.variants as variant (variant)}
								<td>{@render badge({ tone, variant, label: scene.labels?.[tone] ?? tone })}</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		{:else if scene.scene === 'specimen' && scene.rows}
			<ul class="specimen">
				{#each scene.rows as row (row.rail)}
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
		{:else if scene.scene === 'heading'}
			<div class="heading-scene">
				<h2 class="section-title">
					{@render labelled(scene.heading, scene, 'title-badge')}
				</h2>
				<p class="section-context">{scene.context}</p>
				<h3 class="card-title subheading">
					{@render labelled(
						scene.subheading,
						{ ...scene, size: 'sm', tone: 'neutral' },
						'row-badge'
					)}
				</h3>
			</div>
		{:else if scene.scene === 'nav' && scene.items}
			<nav class="nav" aria-label="Workspace">
				<ul class="nav-list">
					{#each scene.items as item, index (item.name)}
						<li>
							<a
								class="nav-item"
								href="#{fixture.id}-{index}"
								aria-current={index === 0 ? 'page' : undefined}
							>
								<span class="nav-row">
									<span class="nav-name">{item.name}</span>
									{#if item.label}{@render badge(item)}{/if}
								</span>
							</a>
						</li>
					{/each}
				</ul>
			</nav>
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

	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/*
	 * A settings-style split: the section title and a sentence on the left, one bordered panel
	 * of hairline-divided rows on the right.
	 */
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

	/* The last word and its badge wrap together, so a badge never starts a line on its own. */
	.keep {
		white-space: nowrap;
	}

	.row-badge {
		margin-inline-start: 0.5rem;
	}

	.row-note {
		margin: 0.25rem 0 0;
		max-width: 30em;
		font-size: 0.875rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	[dir='rtl'] .row-name,
	[dir='rtl'] .section-title,
	[dir='rtl'] .card-title {
		letter-spacing: 0;
	}

	/* The tone matrix: a flush table with muted headers. */
	/* Japanese breaks at phrase boundaries where the browser can find them. */
	.band:lang(ja) :is(.panel-text, .row-note, .row-name) {
		line-break: strict;
	}

	@supports (word-break: auto-phrase) {
		.band:lang(ja) :is(.panel-text, .row-note, .row-name) {
			word-break: auto-phrase;
		}
	}

	.matrix {
		border-collapse: collapse;
		font-size: 0.75rem;
	}

	.matrix th {
		padding: 0 1.5rem 0.75rem 0;
		font-weight: 500;
		text-align: start;
		color: #71717a;
	}

	.matrix tbody th {
		padding: 0.5rem 1.5rem 0.5rem 0;
		font-family: ui-monospace, 'JetBrains Mono', SFMono-Regular, Menlo, monospace;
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

	/* Baseline alignment keeps each badge level with the first line of its rail label. */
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

	/* A narrow board card. */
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
	}

	/* A section heading with a badge after it, then a card title doing the same. */
	.heading-scene {
		max-width: 40rem;
	}

	.section-title {
		margin: 0;
		font-size: 1.875rem;
		font-weight: 600;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}

	.title-badge {
		margin-inline-start: 0.75rem;
	}

	.section-context {
		margin: 0.75rem 0 0;
		max-width: 30em;
		font-size: 1rem;
		line-height: 1.5;
		text-wrap: pretty;
		color: #52525b;
	}

	.subheading {
		margin-top: 2.5rem;
		text-wrap: balance;
	}

	/* A workspace sidebar. */
	.nav {
		max-width: 15rem;
	}

	.nav-list {
		display: grid;
		gap: 0.125rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.nav-item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		min-height: 2.25rem;
		padding: 0 0.75rem;
		border-radius: 0.5rem;
		font-size: 0.875rem;
		font-weight: 500;
		color: #52525b;
		text-decoration: none;
	}

	@media (pointer: coarse) {
		.nav-item {
			min-height: 2.75rem;
		}
	}

	/* Label and badge share a baseline; the link itself still centres the row vertically. */
	.nav-row {
		display: flex;
		flex: 1;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.5rem;
		min-width: 0;
	}

	.nav-item[aria-current='page'] {
		background: #f4f4f5;
		color: #09090b;
	}

	@media (hover: hover) {
		.nav-item:hover {
			background: #f4f4f5;
			color: #09090b;
		}
	}

	.nav-item:focus-visible {
		outline: 2px solid #18181b;
		outline-offset: 2px;
	}
</style>
