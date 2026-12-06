<script lang="ts">
	import type { RichBlock } from '../types';
	import CodeBlock from './CodeBlock.svelte';
	import Figure from './Figure.svelte';
	import Heading from './Heading.svelte';
	import List from './List.svelte';
	import Paragraph from './Paragraph.svelte';
	import Quote from './Quote.svelte';
	import Rule from './Rule.svelte';

	interface Props {
		/** Checked blocks from prepare(); unknown nodes are already gone. */
		blocks: RichBlock[];
	}

	let { blocks }: Props = $props();
</script>

{#each blocks as node, i (i)}
	{#if node.type === 'paragraph'}
		<Paragraph {node} />
	{:else if node.type === 'heading'}
		<Heading {node} />
	{:else if node.type === 'list'}
		<List {node} />
	{:else if node.type === 'quote'}
		<Quote {node} />
	{:else if node.type === 'image'}
		<Figure {node} />
	{:else if node.type === 'code'}
		<CodeBlock {node} />
	{:else if node.type === 'rule'}
		<Rule {node} />
	{/if}
{/each}
