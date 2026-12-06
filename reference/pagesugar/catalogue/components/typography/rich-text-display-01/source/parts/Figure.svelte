<script lang="ts">
	import { getContext } from 'svelte';
	import { SETTINGS, type RichTextSettings } from '../prepare';
	import type { RichImageNode } from '../types';

	interface Props {
		node: RichImageNode;
	}

	let { node }: Props = $props();

	const settings = getContext<RichTextSettings>(SETTINGS);
	const override = $derived(settings.renderers.image);

	/*
	 * A decorative image gets alt="". An image with no alt that is not marked decorative keeps
	 * no alt attribute at all, so your own accessibility checks still catch it; the component
	 * warns about it in development instead of hiding it.
	 */
	const alt = $derived(node.decorative ? '' : node.alt?.trim() ? node.alt : undefined);
</script>

{#snippet children()}{/snippet}

{#if override}
	{@render override(node, { children })}
{:else}
	<!-- A subgrid of the root, so the caption keeps the reading column while the image steps out. -->
	<figure class="rich-text-display__figure col-span-full grid grid-cols-subgrid">
		<img
			src={node.src}
			{alt}
			width={node.width}
			height={node.height}
			loading="lazy"
			decoding="async"
			class="col-span-full block h-auto w-full rounded-xl bg-(--_surface) outline -outline-offset-1 outline-(--_hairline)"
		/>
		{#if node.caption}
			<figcaption class="mt-3 text-[0.8125rem] leading-[1.45] text-pretty text-(--_muted)">
				{node.caption}
			</figcaption>
		{/if}
	</figure>
{/if}
