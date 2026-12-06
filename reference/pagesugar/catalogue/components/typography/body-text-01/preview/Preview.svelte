<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	type Segment = string | { text: string; href: string };

	interface Block {
		segments?: Segment[];
		label?: string;
		note?: string;
		lead?: string;
		text?: string;
		[prop: string]: unknown;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * Fixtures hold the text as segments (plain strings and links) rather than a snippet, so this
	 * wrapper supplies the children. It also plays the page around the text: a section beside its
	 * title, a specimen list with a rail naming each step, a heading line, a form field or a card.
	 */
	const scene = $derived(fixture.props as Record<string, unknown> & Block);
	/** Fields that describe the scene, not the component. */
	const SCENE_KEYS = new Set([
		'scene',
		'theme',
		'eyebrow',
		'title',
		'blocks',
		'rows',
		'segments',
		'dir',
		'lang',
		'label',
		'value',
		'note',
		'lead',
		'text',
		'railLabel',
		'railNote'
	]);
	const without = (source: Record<string, unknown>, keys: Set<string>) =>
		Object.fromEntries(Object.entries(source).filter(([key]) => !keys.has(key)));
	const shared = $derived(without(scene, SCENE_KEYS));
	const blockProps = (block: Block) => ({ ...shared, ...without(block, SCENE_KEYS) });
	const blockSegments = (block: Block): Segment[] =>
		block.segments ?? (block.text ? [block.text] : (scene.segments ?? []));
	const kind = $derived(typeof scene.scene === 'string' ? scene.scene : 'plain');
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(typeof scene.lang === 'string' ? scene.lang : undefined);
	const blocks = $derived((scene.blocks as Block[] | undefined) ?? []);
	const rows = $derived((scene.rows as Block[] | undefined) ?? []);
	const helpId = $derived(typeof scene.id === 'string' ? scene.id : undefined);
</script>

{#snippet text(
	segments: Segment[]
)}{#each segments as segment, i (i)}{#if typeof segment === 'string'}{segment}{:else}<a
				href={segment.href}>{segment.text}</a
			>{/if}{/each}{/snippet}

<div class="band" data-fixture={fixture.id} data-theme={scene.theme ?? 'light'} {dir} {lang}>
	<div class="stage">
		{#if kind === 'split'}
			<div class="split">
				<hgroup class="intro">
					{#if scene.eyebrow}<p class="eyebrow">{scene.eyebrow}</p>{/if}
					<h2 class="title">{scene.title}</h2>
				</hgroup>
				<div class="copy">
					{#each blocks as block, i (i)}
						<Subject {...blockProps(block)}>{@render text(blockSegments(block))}</Subject>
					{/each}
				</div>
			</div>
		{:else if kind === 'specimen' || kind === 'line'}
			<ul class="specimen" lang="en">
				{#each rows as row (row.label)}
					<li class="row">
						<p class="rail">
							<span class="rail-label">{row.label}</span>
							{#if row.note}<span class="rail-note">{row.note}</span>{/if}
						</p>
						{#if kind === 'line'}
							<p class="line">
								{row.lead}
								<Subject {...blockProps(row)}>{row.text}</Subject>
							</p>
						{:else}
							<Subject {...blockProps(row)}>{@render text(blockSegments(row))}</Subject>
						{/if}
					</li>
				{/each}
			</ul>
		{:else}
			<!-- A single subject: a rail names the context on the left, so it never floats alone. -->
			<div class="row row--single">
				{#if scene.railLabel}
					<p class="rail" lang="en">
						<span class="rail-label">{scene.railLabel}</span>
						{#if scene.railNote}<span class="rail-note">{scene.railNote}</span>{/if}
					</p>
				{/if}
				{#if kind === 'field'}
					<div class="field">
						<label class="field-label" for="{fixture.id}-input">{scene.label}</label>
						<input
							class="field-input"
							id="{fixture.id}-input"
							type="text"
							value={scene.value}
							aria-describedby={helpId}
						/>
						<Subject {...shared}>{@render text(scene.segments ?? [])}</Subject>
					</div>
				{:else if kind === 'card'}
					<article class="card">
						<h3 class="card-title">{scene.title}</h3>
						<Subject {...shared}>{@render text(scene.segments ?? [])}</Subject>
					</article>
				{:else}
					<Subject {...shared}>{@render text(scene.segments ?? [])}</Subject>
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

	.band[data-theme='dark'] {
		background: #09090b;
		color: #fafafa;
	}

	.band[data-theme='cream'] {
		background: #fbf7f0;
		color: #1f1007;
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

	/* A section: the title holds the left rail and the copy reads in the wider right column. */
	.split {
		display: grid;
		gap: 1.5rem;
	}

	@media (min-width: 1024px) {
		.split {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			column-gap: 4rem;
		}
	}

	.intro {
		margin: 0;
	}

	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: color-mix(in srgb, currentColor 70%, transparent);
	}

	.title {
		max-width: 18ch;
		margin: 0;
		font-size: 1.875rem;
		font-weight: 600;
		line-height: 1.15;
		letter-spacing: -0.021em;
		text-wrap: balance;
	}

	@media (min-width: 1024px) {
		.title {
			font-size: 2.25rem;
		}
	}

	.band[dir='rtl'] .eyebrow,
	.band[dir='rtl'] .title,
	.band:lang(ja) .eyebrow,
	.band:lang(ja) .title {
		letter-spacing: 0;
		text-transform: none;
	}

	.band:lang(ja) .title {
		word-break: auto-phrase;
	}

	/* Paragraph spacing: one line of base text between blocks. */
	.copy {
		display: grid;
		gap: 1rem;
		align-content: start;
	}

	@media (min-width: 1024px) {
		.copy {
			padding-top: 1.25rem;
		}
	}

	.specimen {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.row {
		display: grid;
		align-items: start;
		gap: 0.75rem;
		padding-block: 1.5rem;
	}

	@media (min-width: 768px) {
		.row {
			grid-template-columns: 12rem minmax(0, 1fr);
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

	/* A heading-sized line that the span sits inside. */
	.line {
		margin: 0;
		font-size: 1.5rem;
		font-weight: 600;
		line-height: 1.25;
		letter-spacing: -0.019em;
		/* The prices on these lines are compared, so their figures share a width. */
		font-variant-numeric: tabular-nums;
	}

	.field {
		display: grid;
		gap: 0.375rem;
		max-width: 24rem;
	}

	.field-label {
		font-size: 0.875rem;
		font-weight: 500;
		line-height: 1.4;
	}

	.field-input {
		box-sizing: border-box;
		height: 2.75rem;
		padding: 0 0.75rem;
		border: 1px solid rgb(0 0 0 / 0.44);
		border-radius: 0.5rem;
		font: inherit;
		font-size: 0.875rem;
		color: inherit;
		background: #fff;
	}

	.field-input:focus-visible {
		outline: 2px solid #09090b;
		outline-offset: 2px;
	}

	.card {
		box-sizing: border-box;
		display: grid;
		gap: 0.25rem;
		max-width: 20rem;
		padding: 1.25rem;
		border: 1px solid rgb(0 0 0 / 0.1);
		border-radius: 0.75rem;
	}

	.card-title {
		margin: 0;
		font-size: 1rem;
		font-weight: 600;
		line-height: 1.4;
		letter-spacing: -0.011em;
	}
</style>
