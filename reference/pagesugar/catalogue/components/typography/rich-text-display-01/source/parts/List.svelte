<script lang="ts">
	import { getContext } from 'svelte';
	import { SETTINGS, type RichTextSettings } from '../prepare';
	import type { RichInline, RichListItemNode, RichListNode } from '../types';
	import Inlines from './Inlines.svelte';
	import List from './List.svelte';

	interface Props {
		node: RichListNode;
		/** Nesting depth; 0 at the top. Picks the bullet shape. */
		depth?: number;
	}

	let { node, depth = 0 }: Props = $props();

	const settings = getContext<RichTextSettings>(SETTINGS);
	const override = $derived(settings.renderers.list);
	const itemOverride = $derived(settings.renderers.item);

	/* Bullets change shape with depth, as a reader expects; numbers stay numbers. */
	const BULLETS = ['list-disc', 'list-[circle]', 'list-[square]'];
	const marker = $derived(node.ordered ? 'list-decimal' : BULLETS[Math.min(depth, 2)]);

	/** Consecutive inline nodes stay together as one run of text. */
	function runs(children: RichListItemNode['children']) {
		const out: (RichInline[] | RichListNode)[] = [];
		for (const child of children) {
			if (child.type === 'list') out.push(child);
			else if (Array.isArray(out.at(-1))) (out.at(-1) as RichInline[]).push(child);
			else out.push([child]);
		}
		return out;
	}
</script>

{#snippet item(entry: RichListItemNode)}
	{#each runs(entry.children) as run, i (i)}
		{#if Array.isArray(run)}<Inlines nodes={run} />{:else}<List node={run} depth={depth + 1} />{/if}
	{/each}
{/snippet}

{#snippet items()}
	{#each node.children as entry, i (i)}
		{#if itemOverride}
			{#snippet children()}{@render item(entry)}{/snippet}
			{@render itemOverride(entry, { children })}
		{:else}
			<li class="ps-1">{@render item(entry)}</li>
		{/if}
	{/each}
{/snippet}

{#if override}
	{@render override(node, { children: items })}
{:else}
	<svelte:element
		this={node.ordered ? 'ol' : 'ul'}
		start={node.ordered && node.start !== 1 ? node.start : undefined}
		class={[
			'rich-text-display__list ps-5 marker:text-(--_muted)',
			node.ordered && 'marker:tabular-nums',
			marker,
			depth > 0 && 'mt-1'
		]}
	>
		{@render items()}
	</svelte:element>
{/if}

<style>
	/* Items are a relation between our own elements, kept here rather than as [&>li+li]. */
	.rich-text-display__list > :global(li + li) {
		margin-block-start: var(--_flow-item);
	}

	/* Inside a nested list the details sit closest of all, a third of the gap between steps. */
	.rich-text-display__list :global(.rich-text-display__list > li + li) {
		margin-block-start: 0.25rem;
	}

	/*
	 * After an item that holds a nested list, the next step sits a paragraph's space away, so
	 * the main sequence reads apart from the details under each step.
	 */
	.rich-text-display__list > :global(li:has(> :is(ul, ol)) + li),
	.rich-text-display__list :global(.rich-text-display__list > li:has(> :is(ul, ol)) + li) {
		margin-block-start: var(--_flow);
	}
</style>
