<script lang="ts">
	import type { Component } from 'svelte';

	interface Props {
		/** Generated export entry supplied by the preview system. */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		component: Component<any>;
		fixture: { id: string; props: Record<string, unknown> };
	}

	interface ImageNode {
		src: string;
		alt?: string;
		caption?: string;
		width?: number;
		height?: number;
	}

	let { component: Subject, fixture }: Props = $props();

	/*
	 * The scene plays the page around the content: an article header with its h1, so the
	 * content's h2s sit under a real page heading. Scene fields are not component props.
	 */
	const SCENE_KEYS = new Set([
		'scene',
		'size',
		'theme',
		'dir',
		'lang',
		'eyebrow',
		'title',
		'meta',
		'demoRenderers'
	]);
	const scene = $derived(fixture.props as Record<string, string | undefined>);
	const subjectProps = $derived(
		Object.fromEntries(Object.entries(fixture.props).filter(([key]) => !SCENE_KEYS.has(key)))
	);
	const demo = $derived(new Set((fixture.props.demoRenderers as string[] | undefined) ?? []));
	const dir = $derived(scene.dir === 'rtl' ? 'rtl' : undefined);
	const lang = $derived(scene.lang ?? 'en');
</script>

<!-- A consumer's image renderer: a numbered figure with its caption in a rail beside it. -->
{#snippet image(node: ImageNode)}
	<figure class="demo-figure">
		<img
			class="demo-figure__image"
			src={node.src}
			alt={node.alt ?? ''}
			width={node.width}
			height={node.height}
			loading="lazy"
		/>
		<figcaption class="demo-figure__caption">
			<span class="demo-figure__number">Figure 1</span>
			{node.caption}
		</figcaption>
	</figure>
{/snippet}

<div class="page" data-fixture={fixture.id} data-theme={scene.theme ?? 'light'} {dir} {lang}>
	<article class="article" data-size={scene.size ?? 'article'}>
		<header class="header">
			{#if scene.eyebrow}<p class="eyebrow">{scene.eyebrow}</p>{/if}
			<h1 class="title">{scene.title}</h1>
			{#if scene.meta}<p class="meta">{scene.meta}</p>{/if}
		</header>
		<Subject {...subjectProps} renderers={demo.has('image') ? { image } : undefined} />
	</article>
</div>

<style>
	/* Scoped CSS so the scene does not depend on the preview stylesheet scanning this file. */
	.page {
		color: #09090b;
		background: #fff;
	}

	.page[data-theme='dark'] {
		color: #fafafa;
		background: #09090b;
	}

	.article {
		box-sizing: border-box;
		max-width: 48rem;
		margin: 0 auto;
		padding: 4rem 1rem;
	}

	@media (min-width: 640px) {
		.article {
			padding: 6rem 2rem;
		}
	}

	.header {
		max-width: 36rem;
		margin-bottom: 2.5rem;
	}

	.eyebrow {
		margin: 0 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		line-height: 1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: color-mix(in srgb, currentColor 68%, transparent);
	}

	.title {
		margin: 0;
		font-size: 2.25rem;
		font-weight: 600;
		line-height: 1.1;
		letter-spacing: -0.022em;
		text-wrap: balance;
	}

	@media (min-width: 1024px) {
		.title {
			font-size: 3rem;
		}
	}

	.meta {
		margin: 1rem 0 0;
		font-size: 0.875rem;
		line-height: 1.4;
		color: color-mix(in srgb, currentColor 68%, transparent);
	}

	/* A product page: a narrower column and a smaller title over compact copy. */
	.article[data-size='product'] {
		max-width: 36rem;
	}

	.article[data-size='product'] .title {
		font-size: 1.875rem;
		letter-spacing: -0.02em;
	}

	.article[data-size='product'] .header {
		margin-bottom: 1.5rem;
	}

	.page[dir='rtl'] .eyebrow,
	.page[dir='rtl'] .title,
	.page:lang(ja) .eyebrow,
	.page:lang(ja) .title {
		letter-spacing: 0;
		text-transform: none;
	}

	.page:lang(ar) .title {
		line-height: 1.35;
	}

	.page:lang(ja) .title {
		line-height: 1.3;
		word-break: auto-phrase;
	}

	.demo-figure {
		grid-column: 1 / -1;
		display: grid;
		gap: 0.75rem;
		margin-inline: 0;
	}

	@media (min-width: 768px) {
		.demo-figure {
			grid-template-columns: minmax(0, 1fr) 11rem;
			gap: 1.5rem;
			align-items: end;
		}
	}

	.demo-figure__image {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 0.75rem;
		outline: 1px solid color-mix(in srgb, currentColor 12%, transparent);
		outline-offset: -1px;
	}

	.demo-figure__caption {
		font-size: 0.8125rem;
		line-height: 1.45;
		color: color-mix(in srgb, currentColor 68%, transparent);
	}

	.demo-figure__number {
		display: block;
		margin-bottom: 0.25rem;
		font-weight: 600;
		color: #09090b;
	}
</style>
