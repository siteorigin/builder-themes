<script lang="ts">
	import type { Component } from 'svelte';

	type Icon = 'info' | 'warning' | 'check' | 'note' | 'spark' | 'list';
	type ListItem = string | { text: string; list: string[] };
	type BodyItem =
		| string
		| { html: string }
		| { list: ListItem[]; ordered?: boolean }
		| { figure: string; unit: string };

	interface PanelData {
		tone?: 'neutral' | 'info' | 'success' | 'warning' | 'accent';
		title?: string;
		titleLevel?: 2 | 3 | 4 | null;
		icon?: Icon;
		as?: 'div' | 'aside' | 'section';
		padding?: 'sm' | 'md' | 'lg';
		body?: BodyItem[];
	}

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { props: Record<string, unknown> };
	}

	let { component: InsetPanel, fixture }: Props = $props();

	const panels = $derived((fixture.props.panels ?? []) as PanelData[]);
	const scene = $derived((fixture.props.scene ?? 'stack') as 'article' | 'stack');
	const article = $derived(
		fixture.props.article as
			{ eyebrow?: string; title: string; before: string[]; after: string[] } | undefined
	);
	const dir = $derived(fixture.props.dir as 'rtl' | undefined);
	const lang = $derived(fixture.props.lang as string | undefined);
</script>

<!-- Plain line icons, 16 px grid, 1.75 stroke, drawn inline so the preview needs no files. -->
{#snippet glyph(kind: Icon)}
	<svg
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.75"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		{#if kind === 'info'}
			<circle cx="8" cy="8" r="6.25" />
			<path d="M8 7.25v3.5M8 5.25h.01" />
		{:else if kind === 'warning'}
			<path d="M7.13 2.5a1 1 0 0 1 1.74 0l5.5 9.75a1 1 0 0 1-.87 1.5H2.5a1 1 0 0 1-.87-1.5Z" />
			<path d="M8 6.5v2.75M8 11.25h.01" />
		{:else if kind === 'check'}
			<circle cx="8" cy="8" r="6.25" />
			<path d="m5.5 8.25 1.75 1.75 3.25-3.5" />
		{:else if kind === 'note'}
			<path d="M3.5 2.75h9v10.5h-9z" />
			<path d="M6 6h4M6 8.5h4M6 11h2" />
		{:else if kind === 'spark'}
			<path
				d="M8 2.25c.4 2.6 1.15 3.35 3.75 3.75C9.15 6.4 8.4 7.15 8 9.75 7.6 7.15 6.85 6.4 4.25 6 6.85 5.6 7.6 4.85 8 2.25Z"
			/>
			<path
				d="M12 9.75c.2 1.3.55 1.65 1.75 1.75-1.2.1-1.55.45-1.75 1.75-.2-1.3-.55-1.65-1.75-1.75 1.2-.1 1.55-.45 1.75-1.75Z"
			/>
		{:else}
			<path d="M6.25 4.5h7M6.25 8h7M6.25 11.5h7M2.75 4.5h.01M2.75 8h.01M2.75 11.5h.01" />
		{/if}
	</svg>
{/snippet}

{#snippet panel(data: PanelData)}
	{#snippet icon()}
		{#if data.icon}{@render glyph(data.icon)}{/if}
	{/snippet}
	{#snippet body()}
		{#each data.body ?? [] as item, index (index)}
			{#if typeof item === 'string'}
				<p>{item}</p>
			{:else if 'html' in item}
				<!-- Fixture copy written in this repository, never user input. -->
				<!-- eslint-disable-next-line svelte/no-at-html-tags -->
				<p>{@html item.html}</p>
			{:else if 'figure' in item}
				<p class="scene-figure">
					<span class="scene-figure__value">{item.figure}</span>
					<span class="scene-figure__unit">{item.unit}</span>
				</p>
			{:else}
				<svelte:element this={item.ordered ? 'ol' : 'ul'}>
					{#each item.list as entry, i (i)}
						{#if typeof entry === 'string'}
							<li>{entry}</li>
						{:else}
							<li>
								{entry.text}
								<ul>
									{#each entry.list as sub, j (j)}<li>{sub}</li>{/each}
								</ul>
							</li>
						{/if}
					{/each}
				</svelte:element>
			{/if}
		{/each}
	{/snippet}
	<InsetPanel
		tone={data.tone}
		title={data.title}
		titleLevel={data.titleLevel}
		as={data.as}
		padding={data.padding}
		icon={data.icon ? icon : undefined}
		children={data.body?.length ? body : undefined}
	/>
{/snippet}

<div class="scene" {dir} {lang}>
	{#if scene === 'article' && article}
		<article class="scene-article">
			{#if article.eyebrow}<p class="scene-eyebrow">{article.eyebrow}</p>{/if}
			<h2 class="scene-title">{article.title}</h2>
			{#each article.before as paragraph, index (index)}<p class="scene-prose">
					{paragraph}
				</p>{/each}
			<div class="scene-inset">
				{#each panels as data, index (index)}{@render panel(data)}{/each}
			</div>
			{#each article.after as paragraph, index (index)}<p class="scene-prose">{paragraph}</p>{/each}
		</article>
	{:else}
		<div class="scene-stack">
			{#each panels as data, index (index)}{@render panel(data)}{/each}
		</div>
	{/if}
</div>

<!-- The scene styles itself: the preview stylesheet only compiles utilities found in the export. -->
<style>
	.scene {
		padding: 64px 16px;
		color: #18181b;
	}
	@media (min-width: 640px) {
		.scene {
			padding: 96px 24px;
		}
	}
	.scene-article,
	.scene-stack {
		max-width: 32rem;
		margin-inline: auto;
	}
	.scene-stack {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}
	.scene-eyebrow {
		margin: 0;
		font-size: 12px;
		line-height: 1;
		font-weight: 500;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #52525b;
	}
	.scene-title {
		margin: 8px 0 0;
		font-size: 30px;
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.scene-prose {
		margin: 16px 0 0;
		font-size: 16px;
		line-height: 1.6;
		color: #52525b;
		text-wrap: pretty;
	}
	.scene-inset {
		margin-block: 24px;
	}
	.scene-inset + .scene-prose {
		margin-top: 0;
	}
	.scene-figure {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 8px;
	}
	.scene-figure__value {
		font-size: 48px;
		line-height: 1.05;
		font-weight: 600;
		letter-spacing: -0.022em;
		font-variant-numeric: tabular-nums;
		color: #18181b;
	}
	.scene[dir='rtl'] :is(.scene-eyebrow, .scene-title, .scene-figure__value) {
		letter-spacing: 0;
		text-transform: none;
	}
</style>
