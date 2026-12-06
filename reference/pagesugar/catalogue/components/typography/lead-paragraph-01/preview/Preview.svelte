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
		[prop: string]: unknown;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * Fixtures hold the lead's text rather than a snippet, so this wrapper supplies the
	 * children. It also plays the page around the lead: the title above it and the body copy
	 * below, so the step between the three is what the preview shows, or a specimen list with a
	 * rail naming each size and tone.
	 */
	const scene = $derived(fixture.props as Record<string, unknown> & { rows?: Row[] });
	/** Fields that describe the scene, not the component. */
	const SCENE_KEYS = new Set([
		'text',
		'eyebrow',
		'title',
		'body',
		'rows',
		'column',
		'scene',
		'dir',
		'lang',
		'measure'
	]);
	const ROW_KEYS = new Set(['label', 'note']);
	const without = (source: Record<string, unknown>, keys: Set<string>) =>
		Object.fromEntries(Object.entries(source).filter(([key]) => !keys.has(key)));
	const shared = $derived(without(scene, SCENE_KEYS));
	const rowProps = (row: Row) => ({ ...shared, ...without(row, ROW_KEYS) });
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);
	const centred = $derived(scene.align === 'center');
	/** A fixture can shorten the measure through the public token, as a consumer would. */
	const measure = $derived(
		typeof scene.measure === 'string' ? `--lead-paragraph-measure: ${scene.measure}` : undefined
	);
</script>

<div class="band" data-fixture={fixture.id} data-scene={scene.scene ?? 'plain'} {dir} {lang}>
	<div class="stage" data-column={scene.column ?? 'wide'} style={measure}>
		{#if scene.rows}
			<ul class="specimen" lang="en">
				{#each scene.rows as row (row.label)}
					<li class="row">
						<p class="rail">
							<span class="rail-label">{row.label}</span>
							{#if row.note}<span class="rail-note">{row.note}</span>{/if}
						</p>
						<Subject {...rowProps(row)}>{scene.text}</Subject>
					</li>
				{/each}
			</ul>
		{:else}
			<header class="intro" data-centred={centred ? '' : undefined}>
				{#if scene.eyebrow}<p class="eyebrow">{scene.eyebrow}</p>{/if}
				{#if scene.title}<h1 class="title">{scene.title}</h1>{/if}
				<Subject {...shared} class="lead">{scene.text}</Subject>
			</header>
			{#if scene.body}<p class="body"><span class="body-measure">{scene.body}</span></p>{/if}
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
		--lead-paragraph-muted: #6b4a33;
		background: #fbf7f0;
		color: #2f2118;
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
	 * An article header: one reading column centred on the page, its text on the column's
	 * left edge, so the title, the lead and the body share that edge at every width.
	 */
	.stage > .intro,
	.stage > .body,
	.stage > .specimen {
		max-width: 44rem;
		margin-inline: auto;
	}

	.stage > .specimen {
		max-width: 52rem;
	}

	/* A 320 px card column on the same left edge as the article column. */
	.stage[data-column='narrow'] > .intro > :global(*) {
		max-width: 20rem;
	}

	.intro[data-centred] {
		max-width: none;
		text-align: center;
	}

	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: color-mix(in srgb, currentColor 72%, transparent);
	}

	.title {
		margin: 0;
		font-size: 2.25rem;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.022em;
		text-wrap: balance;
	}

	@media (min-width: 640px) {
		.title {
			font-size: 3rem;
		}
	}

	.band[data-scene='hero'] .title {
		max-width: 16em;
		margin-inline: auto;
	}

	@media (min-width: 1024px) {
		.band[data-scene='hero'] .title {
			font-size: 3.75rem;
			line-height: 1.05;
		}
	}

	/* Title to lead 16 px: the two read as one introduction. */
	.intro :global(.lead) {
		margin-top: 1rem;
	}

	/* Body copy at 16 px in the full text colour, 48 px below the introduction it follows. */
	.stage > .body {
		margin-top: 3rem;
		margin-bottom: 0;
		font-size: 1rem;
		line-height: 1.625;
		text-wrap: pretty;
	}

	.body-measure {
		display: block;
		max-width: 30em;
	}

	/* Arabic packs more characters to the em; the body tightens with the lead. */
	[dir='rtl'] .body-measure {
		max-width: 24em;
	}

	/* Japanese headings break by phrase; a smaller phone size keeps the phrases together. */
	@media (max-width: 639px) {
		[lang='ja'] .title {
			font-size: 2rem;
		}
	}

	[dir='rtl'] .eyebrow,
	[dir='rtl'] .title,
	[lang='ja'] .title {
		letter-spacing: 0;
		text-transform: none;
	}

	[lang='ja'] .title {
		word-break: auto-phrase;
	}

	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* Rows are grouped by space alone; a rule between them would separate nothing new. */
	.row {
		display: grid;
		gap: 1rem;
		padding-block: 1.5rem;
	}

	@media (min-width: 768px) {
		.row {
			grid-template-columns: 10rem minmax(0, 1fr);
			align-items: baseline;
			gap: 3rem;
		}
	}

	.rail {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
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
		color: #71717a;
	}
</style>
