<script lang="ts">
	import { getContext } from 'svelte';
	import { SETTINGS, type RichTextSettings } from '../prepare';
	import type { RichQuoteNode } from '../types';
	import Paragraph from './Paragraph.svelte';

	interface Props {
		node: RichQuoteNode;
	}

	let { node }: Props = $props();

	const settings = getContext<RichTextSettings>(SETTINGS);
	const override = $derived(settings.renderers.quote);
	const compact = $derived(settings.density === 'compact');
</script>

{#snippet children()}
	<!-- prepare() has already gathered any loose inline nodes into paragraphs. -->
	{#each node.children as paragraph, i (i)}
		{#if paragraph.type === 'paragraph'}<Paragraph node={paragraph} />{/if}
	{/each}
{/snippet}

{#if override}
	{@render override(node, { children })}
{:else}
	<figure class="rich-text-display__quote">
		<blockquote
			cite={node.cite}
			class={[
				'grid gap-(--_flow) border-s border-(--_quote-border) ps-5 text-(--_ink) rtl:tracking-normal',
				compact
					? 'text-base leading-[1.55] tracking-[-0.011em]'
					: 'text-lg leading-[1.6] tracking-[-0.014em]'
			]}
		>
			{@render children()}
		</blockquote>
		{#if node.attribution}
			<figcaption class="mt-3 ps-5 text-[0.8125rem] leading-[1.45] tracking-normal text-(--_muted)">
				{node.attribution}
			</figcaption>
		{/if}
	</figure>
{/if}
